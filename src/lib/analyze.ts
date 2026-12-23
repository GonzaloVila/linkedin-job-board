import { sql, type JobAnalysis } from './db';
import { runAnalysis, runMatch } from './ai';

export type AnalysisResult = {
  analysis: JobAnalysis;
  match: { score: number; reasoning: string };
};

type AnalyzableJob = {
  external_id: string;
  title: string;
  company: string;
  location: string | null;
  search_keyword: string | null;
  description: string | null;
};

/** Shared by the dashboard button and the bot webhook, so both use the description. */
export async function analyzeAndSave(job: AnalyzableJob, cv: string): Promise<AnalysisResult> {
  const analysis = await runAnalysis(job);
  const match = await runMatch(analysis, cv);

  await sql`
    UPDATE jobs_seen SET
      analysis_json   = ${sql.json(analysis)},
      match_score     = ${match.score},
      match_reasoning = ${match.reasoning},
      analyzed_at     = NOW()
    WHERE external_id = ${job.external_id}
  `;

  return { analysis, match };
}
