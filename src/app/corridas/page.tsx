import Link from 'next/link';
import { loadRuns } from '@/lib/runs';
import { healthWarnings, isSource, SOURCES } from '@/lib/runHealth';

export const dynamic = 'force-dynamic';

const DIM = 'font-mono text-[11px] tracking-wider text-[color:var(--color-ink-dim)]';

const WHEN = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export default async function RunsPage() {
  const history = await loadRuns(30);

  return (
    <main className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12 sm:py-16">
        <Link href="/" className="font-mono text-xs text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]">
          ← volver
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-4xl italic font-light tracking-tight mt-6 mb-3">
          corridas
        </h1>
        <p className="text-sm text-[color:var(--color-ink-muted)] mb-8">
          Las últimas 30 veces que corrió el bot, con hora de Argentina. Las fuentes se prenden y apagan en{' '}
          <Link href="/config" className="underline">Configuración</Link>.
        </p>

        {!history ? (
          <p className="text-sm text-[color:var(--color-ink-muted)]">
            Falta crear la tabla: en el repo del bot, Actions → Base de datos → migrar.
          </p>
        ) : history.runs.length === 0 ? (
          <p className="text-sm text-[color:var(--color-ink-muted)]">
            Todavía no hay corridas registradas. Aparecen después de la próxima.
          </p>
        ) : (
          <>
            {healthWarnings(history.runs, Date.now(), history.off).map((warning) => (
              <p key={warning} className="text-sm mb-2" style={{ color: '#E07070' }}>⚠ {warning}</p>
            ))}
            <ul className="flex flex-col gap-3 mt-4">
              {history.runs.map((run) => (
                <li key={run.id} className="border border-[color:var(--color-border)] rounded-sm px-4 py-3">
                  <div className="flex justify-between gap-4 flex-wrap text-sm">
                    <span>{WHEN.format(run.started_at)}</span>
                    <span className="font-mono text-xs">{run.new_jobs} ofertas nuevas</span>
                  </div>
                  <ul className="mt-2 flex flex-col gap-0.5">
                    {run.reports.map((r) => (
                      <li key={r.source} className={DIM} style={r.down ? { color: '#E07070' } : undefined}>
                        {r.down ? '✗' : '✓'} {isSource(r.source) ? SOURCES[r.source] : r.source}: {r.fetched} leídas,{' '}
                        {r.accepted} pasaron el filtro, {r.failed} fallos de {r.attempted}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
