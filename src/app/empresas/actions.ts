'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireSession } from '@/lib/requireSession';
import { isCompanyStatus, nameKey, parseWebLink } from '@/lib/companies';

export type CompanyFormState = { ok: boolean; message: string } | null;

export async function saveCompany(_previous: CompanyFormState, form: FormData): Promise<CompanyFormState> {
  await requireSession();

  const id = Number(form.get('id'));
  const status = String(form.get('status') ?? '');
  const link = parseWebLink(String(form.get('careers_url') ?? '').slice(0, 2000));
  if (!Number.isInteger(id) || !isCompanyStatus(status)) return { ok: false, message: 'Datos inválidos.' };
  if ('error' in link) return { ok: false, message: link.error };

  await sql`
    UPDATE companies
    SET status = ${status}, careers_url = ${link.url}, last_checked_at = NOW()
    WHERE id = ${id}
  `;
  revalidatePath('/empresas');
  return { ok: true, message: 'Guardado.' };
}

export async function addCompany(_previous: CompanyFormState, form: FormData): Promise<CompanyFormState> {
  await requireSession();

  const name = String(form.get('name') ?? '').trim().slice(0, 200);
  const sector = String(form.get('sector') ?? '').trim().slice(0, 100);
  const link = parseWebLink(String(form.get('careers_url') ?? '').slice(0, 2000));
  if (!nameKey(name)) return { ok: false, message: 'Falta el nombre.' };
  if ('error' in link) return { ok: false, message: link.error };

  const inserted = await sql`
    INSERT INTO companies (name, name_key, sector, careers_url, status)
    VALUES (${name}, ${nameKey(name)}, ${sector}, ${link.url},
            ${link.url ? 'fuente_encontrada' : 'pendiente'})
    ON CONFLICT (name_key) DO NOTHING
    RETURNING id
  `;
  if (inserted.length === 0) return { ok: false, message: 'Esa empresa ya está en la lista.' };

  revalidatePath('/empresas');
  return { ok: true, message: 'Agregada.' };
}
