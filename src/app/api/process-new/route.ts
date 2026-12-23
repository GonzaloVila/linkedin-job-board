import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { analyzeAndSave } from '@/lib/analyze';
import { candidateText } from '@/lib/profile';

export const maxDuration = 60;

// Groq's free tier caps output tokens per minute at about 1000 on this
// account; each job requests 500, so two jobs fit in one call.
const BATCH_SIZE = 2;

/**
 * Called by linkedin-bot after each scrape. Computes the AI analysis and match
 * score for new jobs. It never contacts anyone: you apply from the dashboard.
 */
export async function POST(request: Request) {
  const secret = process.env.BOT_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'BOT_WEBHOOK_SECRET not configured' }, { status: 500 });
  }
  if (request.headers.get('x-webhook-secret') !== secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  // Only jobs whose description arrived. Newest first, alternating Argentina
  // and the rest, so neither queue can take every slot.
  // Jobs whose answer couldn't be processed carry an 'analysis:' error and are
  // skipped, so one bad posting never blocks the queue.
  const pending = await sql<
    {
      external_id: string;
      title: string;
      company: string;
      location: string | null;
      search_keyword: string | null;
      description: string | null;
      branch: string | null;
    }[]
  >`
    SELECT external_id, title, company, location, search_keyword, description, branch
    FROM jobs_seen
    WHERE analyzed_at IS NULL
      AND status IN ('new', 'reviewed', 'interested')
      AND (
        COALESCE(submission_error, '') NOT LIKE 'analysis:%'
        OR submission_error ~ '^analysis: (401|403|404) '
        -- Answers cut off by the old token limit: one more try. New failures
        -- are stored with 'v2' and don't match again.
        OR (submission_error LIKE 'analysis: 400 Failed to call a function%'
            AND submission_error NOT LIKE '%| v2 answer:%')
      )
      -- Without the posting's text there is nothing to compare.
      AND COALESCE(description, '') <> ''
    ORDER BY
      ROW_NUMBER() OVER (
        PARTITION BY COALESCE(location ILIKE '%argentina%', FALSE)
        ORDER BY notified_at DESC
      ),
      COALESCE(location ILIKE '%argentina%', FALSE) DESC
    LIMIT ${BATCH_SIZE}
  `;

  const result = { picked: pending.length, analyzed: 0, failed: 0, rateLimited: false };
  if (pending.length === 0) return NextResponse.json(result);

  for (const job of pending) {
    try {
      await analyzeAndSave(job, await candidateText(job.branch));
      result.analyzed++;
    } catch (err) {
      console.error('[process-new] analysis failed', job.external_id, err);
      const status = (err as { status?: number }).status;
      // Rate limits affect every job: stop and try again on the next call.
      if (status === 429) {
        result.rateLimited = true;
        break;
      }
      result.failed++;
      // A rejected key or a retired model is our problem, not the posting's.
      if (status === 401 || status === 403 || status === 404) break;
      const transient = status !== undefined ? status >= 500 : (err as Error).name?.includes('Connection');
      if (!transient) {
        // Groq sends what the model wrote; its end shows whether it was cut off.
        const generation = (err as { error?: { failed_generation?: string } }).error?.failed_generation;
        const message =
          `analysis: ${err instanceof Error ? err.message : String(err)}` +
          ` | v2 answer: ${generation?.slice(-200) ?? 'none'}`;
        await sql`UPDATE jobs_seen SET submission_error = ${message} WHERE external_id = ${job.external_id}`;
      }
    }
  }

  return NextResponse.json(result);
}
