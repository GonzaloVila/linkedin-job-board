import Link from 'next/link';

type Counts = {
  pending: number;
  new: number;
  interested: number;
  applied: number;
  interview: number;
  rejected: number;
  dismissed: number;
  all: number;
};

const TABS = [
  { id: 'pending',    label: 'Pendientes' },
  { id: 'new',        label: 'Nuevas' },
  { id: 'interested', label: 'Favoritas' },
  { id: 'applied',    label: 'Aplicadas' },
  { id: 'interview',  label: 'Entrevistas' },
  { id: 'rejected',   label: 'Rechazadas' },
  { id: 'dismissed',  label: 'Descartadas' },
  { id: 'all',        label: 'Todas' },
] as const;

export function FilterTabs({
  active,
  counts,
  params: current,
}: {
  active: string;
  counts: Counts;
  /** The filters in use, kept when changing tab. */
  params: string;
}) {
  return (
    <nav className="flex flex-wrap gap-1 items-center">
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        const count = counts[tab.id as keyof Counts];
        const params = new URLSearchParams(current);
        params.set('status', tab.id);

        return (
          <Link
            key={tab.id}
            href={`/?${params.toString()}`}
            className={[
              'group inline-flex items-baseline gap-2 px-3 py-1.5 rounded-sm',
              'text-sm transition-colors',
              isActive
                ? 'bg-[color:var(--color-surface-2)] text-[color:var(--color-ink)]'
                : 'text-[color:var(--color-ink-muted)] hover:text-[color:var(--color-ink)]',
            ].join(' ')}
          >
            <span>{tab.label}</span>
            <span
              className={[
                'font-mono text-[11px] tabular-nums',
                isActive
                  ? 'text-[color:var(--color-amber)]'
                  : 'text-[color:var(--color-ink-dim)]',
              ].join(' ')}
            >
              {count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
