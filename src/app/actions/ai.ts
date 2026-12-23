'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import type { JobAnalysis, ScreeningAnswer } from '@/lib/db';
import { runAnalysis, runCoverLetter, runScreeningAnswers } from '@/lib/ai';
import { analyzeAndSave, type AnalysisResult } from '@/lib/analyze';
import { getCV } from '@/lib/cv';
import { requireSession } from '@/lib/requireSession';

async function findJob(jobId: string) {
  await requireSession();
  if (!jobId || typeof jobId !== 'string') throw new Error('jobId required');

  const [job] = await sql<
    {
      external_id: string;
      title: string;
      company: string;
      location: string | null;
      search_keyword: string | null;
      description: string | null;
      analysis_json: JobAnalysis | null;
      match_score: number | null;
      match_reasoning: string | null;
      analyzed_at: Date | null;
      branch: string | null;
    }[]
  >`
    SELECT external_id, title, company, location, search_keyword, description,
           analysis_json, match_score, match_reasoning, analyzed_at, branch
    FROM jobs_seen WHERE external_id = ${jobId}
  `;
  if (!job) throw new Error(`Job ${jobId} not found`);
  return job;
}

export async function analyzeJob(jobId: string): Promise<AnalysisResult> {
  const job = await findJob(jobId);

  if (job.analyzed_at && job.analysis_json) {
    return {
      analysis: job.analysis_json,
      match: { score: job.match_score!, reasoning: job.match_reasoning! },
    };
  }

  const result = await analyzeAndSave(job, getCV(job.branch));
  revalidatePath('/');
  return result;
}

export async function generateCoverLetter(
  jobId: string,
  opts?: { tone?: 'formal' | 'cercano'; feedback?: string },
): Promise<string> {
  const job = await findJob(jobId);
  const analysis = job.analysis_json ?? (await runAnalysis(job));
  return runCoverLetter(job, analysis, getCV(job.branch), opts);
}

export async function generateScreeningAnswers(jobId: string): Promise<ScreeningAnswer[]> {
  const job = await findJob(jobId);
  const analysis = job.analysis_json ?? (await runAnalysis(job));
  return runScreeningAnswers(job, analysis, getCV(job.branch));
}
