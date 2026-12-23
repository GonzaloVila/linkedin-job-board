'use server';

// Nothing here deletes: the bot would bring its built-in searches back, and a
// disabled row says the same thing without losing it.

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireSession } from '@/lib/requireSession';
import { nameKey } from '@/lib/companies';
import { buildSearch, isBranch, parseTerms } from '@/lib/radarInput';
import { isSource } from '@/lib/runHealth';

export type ConfigFormState = { ok: boolean; message: string } | null;

const SAVED = { ok: true, message: 'Guardado. Se usa desde la próxima corrida.' };

export async function toggleSource(form: FormData): Promise<void> {
  await requireSession();
  const source = String(form.get('source') ?? '');
  if (!isSource(source)) return;
  // No row means on, so the first click switches it off.
  await sql`
    INSERT INTO source_settings (source, enabled) VALUES (${source}, FALSE)
    ON CONFLICT (source) DO UPDATE SET enabled = NOT source_settings.enabled
  `;
  revalidatePath('/config');
}

export async function toggleSearch(form: FormData): Promise<void> {
  await requireSession();
  const id = Number(form.get('id'));
  if (!Number.isInteger(id)) return;
  await sql`UPDATE search_configs SET enabled = NOT enabled WHERE id = ${id}`;
  revalidatePath('/config');
}

export async function addSearch(_previous: ConfigFormState, form: FormData): Promise<ConfigFormState> {
  await requireSession();
  const s = buildSearch(
    String(form.get('branch') ?? ''),
    String(form.get('keyword') ?? ''),
    String(form.get('location') ?? ''),
    form.get('remote') === 'on',
  );
  if ('error' in s) return { ok: false, message: s.error! };

  const inserted = await sql`
    INSERT INTO search_configs (branch, keyword, location, geo_id, remote, label, language_group, local)
    VALUES (${s.branch}, ${s.keyword}, ${s.location}, ${s.geoId}, ${s.remote}, ${s.label}, 'es', ${s.local})
    ON CONFLICT DO NOTHING
    RETURNING id
  `;
  if (inserted.length === 0) return { ok: false, message: 'Esa búsqueda ya existe.' };
  revalidatePath('/config');
  return SAVED;
}

export async function saveCategory(_previous: ConfigFormState, form: FormData): Promise<ConfigFormState> {
  await requireSession();
  const slug = String(form.get('slug') ?? '');
  const strong = parseTerms(String(form.get('strong') ?? ''));
  const weak = parseTerms(String(form.get('weak') ?? ''));

  await sql`
    UPDATE categories SET strong = ${strong}, weak = ${weak}, enabled = ${form.get('enabled') === 'on'}
    WHERE slug = ${slug}
  `;
  revalidatePath('/config');
  return SAVED;
}

export async function addCategory(_previous: ConfigFormState, form: FormData): Promise<ConfigFormState> {
  await requireSession();
  const branch = String(form.get('branch') ?? '');
  const name = String(form.get('name') ?? '').trim().slice(0, 60);
  const strong = parseTerms(String(form.get('strong') ?? ''));
  const slug = nameKey(name);
  if (!isBranch(branch) || !slug) return { ok: false, message: 'Faltan el radar o el nombre.' };
  if (strong.length === 0) return { ok: false, message: 'Poné al menos una palabra del puesto.' };

  const inserted = await sql`
    INSERT INTO categories (slug, branch, name, strong, position)
    VALUES (${slug}, ${branch}, ${name}, ${strong}, (SELECT COALESCE(MAX(position), 0) + 1 FROM categories))
    ON CONFLICT DO NOTHING
    RETURNING slug
  `;
  if (inserted.length === 0) return { ok: false, message: 'Esa categoría ya existe.' };
  revalidatePath('/config');
  return SAVED;
}
