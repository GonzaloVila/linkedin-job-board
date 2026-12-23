import Link from 'next/link';
import { loadCategoryRows, loadSearchRows } from '@/lib/radarConfig';
import { loadRuns } from '@/lib/runs';
import { SOURCES } from '@/lib/runHealth';
import { toggleSearch, toggleSource } from './actions';
import { AddCategoryForm, AddSearchForm, CategoryForm } from './ConfigForms';

export const dynamic = 'force-dynamic';

const RADARS = [
  { id: 'IT', label: 'IT Radar' },
  { id: 'GENERAL', label: 'General Radar' },
] as const;

const DIM = 'font-mono text-[11px] tracking-wider text-[color:var(--color-ink-dim)]';
const BOX = 'border border-[color:var(--color-border)] rounded-sm px-4 py-3';

export default async function ConfigPage() {
  const [categories, searches, history] = await Promise.all([loadCategoryRows(), loadSearchRows(), loadRuns(1)]);

  return (
    <main className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12 sm:py-16">
        <Link href="/" className="font-mono text-xs text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]">
          ← volver
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-4xl italic font-light tracking-tight mt-6 mb-3">
          configuración
        </h1>
        <p className="text-sm text-[color:var(--color-ink-muted)] mb-8">
          Los cambios se aplican a los avisos que lleguen desde la próxima corrida, cada 4 horas.
          El perfil y los CV están en <Link href="/perfil" className="underline">Perfil</Link>. Las webs de
          empresas se apagan marcándolas como inactivas en <Link href="/empresas" className="underline">Empresas</Link>.
        </p>

        {!categories || !searches ? (
          <p className="text-sm text-[color:var(--color-ink-muted)]">
            Faltan las tablas: en el repo del bot, Actions → Base de datos → migrar.
          </p>
        ) : (
          <>
            {history && (
              <section className="mb-10">
                <h2 className="text-lg mb-2">Fuentes</h2>
                <ul className={`${BOX} flex flex-col gap-1`}>
                  {Object.entries(SOURCES).map(([source, label]) => (
                    <li key={source} className="flex items-center justify-between gap-3 text-sm">
                      <span className={history.off.has(source) ? 'line-through text-[color:var(--color-ink-dim)]' : ''}>
                        {label}
                      </span>
                      <form action={toggleSource}>
                        <input type="hidden" name="source" value={source} />
                        <button type="submit" className={`${DIM} hover:text-[color:var(--color-amber)]`}>
                          {history.off.has(source) ? 'prender' : 'apagar'}
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
                <Link href="/corridas" className={`${DIM} underline`}>VER HISTORIAL DE CORRIDAS</Link>
              </section>
            )}

            <h2 className="text-lg mb-2">Búsquedas en LinkedIn</h2>
            <p className={`${DIM} mb-3`}>MÁS BÚSQUEDAS ACTIVAS = CORRIDAS MÁS LARGAS Y MÁS BLOQUEOS DE LINKEDIN</p>
            {RADARS.map((radar) => {
              const rows = searches.filter((s) => s.branch === radar.id);
              return (
                <details key={radar.id} className={`${BOX} mb-2`}>
                  <summary className="cursor-pointer text-sm">
                    {radar.label} <span className={DIM}>{rows.filter((s) => s.enabled).length} de {rows.length} activas</span>
                  </summary>
                  <ul className="mt-3 flex flex-col gap-1">
                    {rows.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                        <span className={s.enabled ? '' : 'line-through text-[color:var(--color-ink-dim)]'}>{s.label}</span>
                        <form action={toggleSearch}>
                          <input type="hidden" name="id" value={s.id} />
                          <button type="submit" className={`${DIM} hover:text-[color:var(--color-amber)]`}>
                            {s.enabled ? 'apagar' : 'prender'}
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
            <details className="mb-10 mt-3">
              <summary className={`${DIM} cursor-pointer`}>AGREGAR BÚSQUEDA +</summary>
              <AddSearchForm />
            </details>

            <h2 className="text-lg mb-3">Categorías</h2>
            {RADARS.map((radar) => (
              <section key={radar.id} className="mb-5">
                <p className={`${DIM} mb-2`}>{radar.label.toUpperCase()}</p>
                {categories
                  .filter((c) => c.branch === radar.id)
                  .map((c) => (
                    <details key={c.slug} className={`${BOX} mb-2`}>
                      <summary className="cursor-pointer text-sm">
                        {c.name} {!c.enabled && <span className={DIM}>apagada</span>}
                      </summary>
                      {/* The key resets the fields when the saved values change. */}
                      <CategoryForm key={`${c.enabled} ${c.strong} ${c.weak}`} category={c} />
                    </details>
                  ))}
              </section>
            ))}
            <details>
              <summary className={`${DIM} cursor-pointer`}>AGREGAR CATEGORÍA +</summary>
              <AddCategoryForm />
            </details>
          </>
        )}
      </div>
    </main>
  );
}
