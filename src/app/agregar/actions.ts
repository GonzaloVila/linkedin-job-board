'use server';

import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { analyzeAndSave } from '@/lib/analyze';
import { candidateText } from '@/lib/profile';
import { requireSession } from '@/lib/requireSession';
import { parseManualJob } from '@/lib/manualJob';

export type AddState = { ok: boolean; message: string } | null;

/** Saves a job found elsewhere (Computrabajo, Indeed, a poster) and scores it. */
export async function addManualJob(_previous: AddState, form: FormData): Promise<AddState> {
  await requireSession();

  const parsed = parseManualJob(form);
  if ('error' in parsed) return { ok: false, message: parsed.error };
  const job = parsed.job;

  const externalId = `man_${createHash('sha256').update(job.url).digest('hex').slice(0, 16)}`;
  const inserted = await sql`
    INSERT INTO jobs_seen (external_id, title, company, location, url, language_group, source,
                           description, enrichment_status, enriched_at, branch, classified_by)
    VALUES (${externalId}, ${job.title}, ${job.company}, ${job.location}, ${job.url}, 'es', 'manual',
            ${job.description}, 'done', NOW(), ${job.branch}, 'manual')
    ON CONFLICT (external_id) DO NOTHING
    RETURNING external_id
  `;
  if (inserted.length === 0) return { ok: false, message: 'Esa oferta ya estaba cargada.' };

  revalidatePath('/');
  try {
    const { match } = await analyzeAndSave(
      { external_id: externalId, ...job, search_keyword: null },
      await candidateText(job.branch),
    );
    return { ok: true, message: match.score === null ? `Guardada. ${match.reasoning}` : `Guardada. Match: ${match.score}%.` };
  } catch (err) {
    console.error('[agregar] analysis failed', externalId, err);
    return { ok: true, message: 'Guardada. El análisis quedó pendiente.' };
  }
}
