import { sql } from './db';
import { getCV } from './cv';
import { mergeProfile, profileText, type Profile } from './profileText';

function serverCV(branch: string): string {
  try {
    return getCV(branch);
  } catch {
    return '';
  }
}

/** `migrated` is false until the profile table exists. */
export async function loadProfile(): Promise<{ profile: Profile; migrated: boolean }> {
  let saved: Record<string, unknown> = {};
  let migrated = true;
  try {
    const [row] = await sql<{ data: Record<string, unknown> }[]>`SELECT data FROM profile WHERE id = 1`;
    saved = row?.data ?? {};
  } catch (err) {
    // 42P01: undefined table.
    if ((err as { code?: string }).code !== '42P01') throw err;
    migrated = false;
  }
  return { profile: mergeProfile(saved, serverCV('IT'), serverCV('GENERAL')), migrated };
}

/** What the model is told about the candidate for a job of this radar. */
export async function candidateText(branch?: string | null): Promise<string> {
  const text = profileText((await loadProfile()).profile, branch);
  if (!text) throw new Error('No hay CV cargado. Completalo en la página Perfil.');
  return text;
}
