'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireSession } from '@/lib/requireSession';
import { PROFILE_FIELDS, PROFILE_KEYS } from '@/lib/profileText';

export type ProfileFormState = { ok: boolean; message: string } | null;

export async function saveProfile(_previous: ProfileFormState, form: FormData): Promise<ProfileFormState> {
  await requireSession();

  const data = Object.fromEntries(
    PROFILE_KEYS.map((key) => [key, String(form.get(key) ?? '').trim().slice(0, PROFILE_FIELDS[key].max)]),
  );
  await sql`
    INSERT INTO profile (id, data) VALUES (1, ${sql.json(data)})
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
  revalidatePath('/perfil');
  return { ok: true, message: 'Guardado. Se usa desde la próxima evaluación.' };
}
