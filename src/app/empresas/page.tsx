import Link from 'next/link';
import { sql } from '@/lib/db';
import { COMPANY_STATUS, isCompanyStatus, nameKey } from '@/lib/companies';
import { AddCompanyForm, EditCompanyForm } from './CompanyForms';

export const dynamic = 'force-dynamic';

type Company = {
  id: number;
  name: string;
  sector: string;
  zone: string;
  careers_url: string | null;
  website: string | null;
  platform: string | null;
  status: string;
  note: string | null;
  last_checked_at: Date | null;
};

type SearchParams = Promise<{ estado?: string; zona?: string; q?: string }>;

const FIELD =
  'px-3 py-2 rounded-sm text-sm bg-[color:var(--color-surface)] border border-[color:var(--color-border)] ' +
  'text-[color:var(--color-ink)]';
const DIM = 'font-mono text-[11px] tracking-wider text-[color:var(--color-ink-dim)]';

export default async function CompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  const { estado = '', zona = '', q = '' } = await searchParams;
  const status = isCompanyStatus(estado) ? estado : '';
  const zone = zona === 'concordia' || zona === 'nacional' ? zona : '';
  const query = q.trim();

  let companies: Company[];
  try {
    companies = await sql<Company[]>`
      SELECT id, name, sector, zone, website, careers_url, platform, status, note, last_checked_at
      FROM companies
      WHERE ${status ? sql`status = ${status}` : sql`TRUE`}
        AND ${zone ? sql`zone = ${zone}` : sql`TRUE`}
        AND ${query ? sql`(name ILIKE ${'%' + query + '%'} OR sector ILIKE ${'%' + query + '%'})` : sql`TRUE`}
      ORDER BY careers_url IS NULL, sector, name
    `;
  } catch (err) {
    // 42P01: the table does not exist until the database migration runs.
    if ((err as { code?: string }).code !== '42P01') throw err;
    return (
      <Shell>
        <p className="text-sm text-[color:var(--color-ink-muted)]">
          Falta crear la tabla: en el repo del bot, Actions → Base de datos → migrar.
        </p>
      </Shell>
    );
  }

  // Jobs are matched to a company by its name, ignoring case and punctuation.
  const offers = new Map<string, number>();
  for (const row of await sql<{ company: string; total: string }[]>`
    SELECT company, COUNT(*) AS total FROM jobs_seen GROUP BY company
  `) {
    const key = nameKey(row.company);
    offers.set(key, (offers.get(key) ?? 0) + Number(row.total));
  }

  const withLink = companies.filter((c) => c.careers_url).length;

  return (
    <Shell>
      <form className="flex flex-col sm:flex-row gap-2 mb-4">
        <input name="q" defaultValue={query} placeholder="Buscar nombre o rubro" className={`${FIELD} flex-1`} />
        <select name="estado" defaultValue={status} className={FIELD} aria-label="Estado">
          <option value="">Todos los estados</option>
          {Object.entries(COMPANY_STATUS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select name="zona" defaultValue={zone} className={FIELD} aria-label="Zona">
          <option value="">Todas las zonas</option>
          <option value="concordia">Concordia</option>
          <option value="nacional">Nacional</option>
        </select>
        <button type="submit" className={`${FIELD} font-mono`}>filtrar</button>
      </form>

      <p className={`${DIM} mb-4`}>
        {companies.length} EMPRESAS · {withLink} CON PÁGINA DE EMPLEOS
      </p>

      <details className="mb-6">
        <summary className={`${DIM} cursor-pointer`}>AGREGAR EMPRESA +</summary>
        <AddCompanyForm />
      </details>

      <ul className="flex flex-col gap-3">
        {companies.map((c) => (
          <li key={c.id} className="border border-[color:var(--color-border)] rounded-sm px-4 py-3">
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
              <span className="text-[color:var(--color-ink)]">{c.name}</span>
              {c.careers_url ? (
                <a
                  href={c.careers_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-[color:var(--color-amber)] hover:underline"
                >
                  ver empleos ↗
                </a>
              ) : (
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(`${c.name} ${c.zone === 'concordia' ? 'Concordia ' : ''}trabajá con nosotros`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]"
                >
                  buscar en Google ↗
                </a>
              )}
            </div>
            <p className={`${DIM} mt-1`}>
              {[
                c.sector,
                isCompanyStatus(c.status) ? COMPANY_STATUS[c.status] : c.status,
                c.platform,
                offers.has(nameKey(c.name)) && `${offers.get(nameKey(c.name))} oferta(s) encontradas`,
                c.last_checked_at && `revisada ${c.last_checked_at.toLocaleDateString('es-AR', { timeZone: 'UTC' })}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {c.website && /^https?:\/\//.test(c.website) && (
              <a href={c.website} target="_blank" rel="noopener noreferrer" className={`${DIM} hover:underline`}>
                sitio oficial ↗
              </a>
            )}
            {c.note && <p className="text-sm text-[color:var(--color-ink-muted)] mt-1">{c.note}</p>}
            <details className="mt-1">
              <summary className={`${DIM} cursor-pointer`}>editar</summary>
              {/* The key resets the fields when the saved values change. */}
              <EditCompanyForm
                key={`${c.status} ${c.careers_url}`}
                id={c.id}
                status={c.status}
                careersUrl={c.careers_url}
              />
            </details>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12 sm:py-16">
        <Link href="/" className="font-mono text-xs text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]">
          ← volver
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-4xl italic font-light tracking-tight mt-6 mb-3">
          empresas
        </h1>
        <p className="text-sm text-[color:var(--color-ink-muted)] mb-8">
          Dónde postularte directo. Si ves un aviso que te sirve, cargalo con “Agregar oferta”.
        </p>
        {children}
      </div>
    </main>
  );
}
