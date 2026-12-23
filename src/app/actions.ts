'use server';

import { revalidatePath } from 'next/cache';
import { sql, type JobStatus } from '@/lib/db';
import { requireSession } from '@/lib/requireSession';

const ALLOWED: JobStatus[] = ['new', 'interested', 'applied', 'dismissed'];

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
