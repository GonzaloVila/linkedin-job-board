'use server';

import { revalidatePath } from 'next/cache';
import { sql, type JobStatus } from '@/lib/db';
import { requireSession } from '@/lib/requireSession';

const ALLOWED: JobStatus[] = ['new', 'reviewed', 'interested', 'applied', 'interview', 'rejected', 'dismissed'];

export async function updateJobStatus(externalId: string, status: JobStatus) {
  await requireSession();
  if (!ALLOWED.includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }
  if (!externalId || typeof externalId !== 'string') {
    throw new Error('externalId required');
  }

  await sql`
    UPDATE jobs_seen
    SET status = ${status}
    WHERE external_id = ${externalId}
  `;

  revalidatePath('/');
}

/** Moves a job to the other radar. The bot never overwrites a manual choice. */
export async function setJobBranch(externalId: string, branch: 'IT' | 'GENERAL') {
  await requireSession();
  if (branch !== 'IT' && branch !== 'GENERAL') {
    throw new Error(`Invalid branch: ${branch}`);
  }
  if (!externalId || typeof externalId !== 'string') {
    throw new Error('externalId required');
  }

  await sql`
    UPDATE jobs_seen
    SET branch = ${branch}, category = NULL, classified_by = 'manual'
    WHERE external_id = ${externalId}
  `;

  revalidatePath('/');
}
