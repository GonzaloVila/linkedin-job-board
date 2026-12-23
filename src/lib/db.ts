import postgres from 'postgres';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL env var is required');
}

// Reuse a single connection across server components / actions.
// Next.js in dev hot-reloads, so we cache on globalThis to avoid leaks.
const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

export const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL, {
    max: 5,
    idle_timeout: 30,
    connect_timeout: 10, // fail fast instead of hanging if the pooler is unreachable
    prepare: false, // Neon's pooler doesn't like prepared statements
  });

if (process.env.NODE_ENV !== 'production') globalForDb.sql = sql;

export type JobStatus = 'new' | 'reviewed' | 'interested' | 'applied' | 'interview' | 'rejected' | 'dismissed';

export type ScreeningAnswer = { question: string; answer: string };

export type Requirement = {
  text: string;
  kind: 'obligatorio' | 'deseable';
  met: 'si' | 'parcial' | 'no' | 'sin_datos';
};

/** A null score means there was not enough information. */
export type Match = { score: number | null; reasoning: string };

export type JobAnalysis = {
  // Missing in analyses made before the single-call evaluation.
  requirements?: Requirement[];
  apply_reasons?: string[];
  discard_reasons?: string[];
  experience_years_min?: number | null;
  required_skills: string[];
  nice_to_have: string[];
  seniority: 'junior' | 'ssr' | 'senior' | 'lead' | 'unknown';
  stack: string[];
  modality: 'remote' | 'hybrid' | 'onsite' | 'unknown';
  location: string | null;
  language_required: 'es' | 'en' | 'both' | 'unknown';
  salary_mentioned: string | null;
  red_flags: string[];
};

export type Job = {
  external_id: string;
  title: string;
  company: string;
  location: string | null;
  url: string;
  posted_at: Date | null;
  search_keyword: string | null;
  language_group: 'es' | 'en' | null;
  source: 'linkedin' | 'remoteok' | 'getonboard' | 'manual' | 'portal' | null;
  notified_at: Date;
  status: JobStatus;
  // AI cache columns (null until analyzed)
  analysis_json: JobAnalysis | null;
  match_score: number | null;
  match_reasoning: string | null;
  analyzed_at: Date | null;
  // Filled by linkedin-bot's enrichment pass
  description: string | null;
  // Absent until the database is migrated
  branch?: 'IT' | 'GENERAL' | null;
  category?: string | null;
};
