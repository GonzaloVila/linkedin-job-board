import { sql, type JobAnalysis, type Match } from './db';
import { runAnalysis } from './ai';
import { normalizeAnalysis, scoreAnalysis } from './evaluation';

export type AnalysisResult = {
  analysis: JobAnalysis;
  match: Match;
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
export async function analyzeAndSave(job: AnalyzableJob, candidate: string): Promise<AnalysisResult> {
  // Without the posting's text there is nothing to compare. Nothing is saved,
  // so the job is evaluated once the description arrives.
  if (!job.description?.trim()) {
    return {
      analysis: normalizeAnalysis({}),
      match: { score: null, reasoning: 'Información insuficiente: todavía no tengo la descripción del aviso.' },
    };
  }

  const analysis = await runAnalysis(job, candidate);
  const match = scoreAnalysis(analysis);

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
