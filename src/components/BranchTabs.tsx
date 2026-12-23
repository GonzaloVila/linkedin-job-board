import Link from 'next/link';
import type { BranchCounts, BranchFilter } from '@/lib/branches';

const BRANCHES: { id: BranchFilter; label: string }[] = [
  { id: 'it', label: 'IT Radar' },
  { id: 'general', label: 'General Radar' },
  { id: 'none', label: 'Sin clasificar' },
];

export function BranchTabs({ active, counts }: { active: BranchFilter; counts: BranchCounts }) {
  return (
    <nav className="flex flex-wrap gap-6 mb-6 border-b border-[color:var(--color-border)]">
      {BRANCHES.filter((b) => b.id !== 'none' || counts.none > 0 || active === 'none').map((b) => (
        <Link
          key={b.id}
          href={`/?branch=${b.id}`}
          className={[
            'inline-flex items-baseline gap-2 pb-2 -mb-px text-sm border-b transition-colors',
            active === b.id
              ? 'border-[color:var(--color-amber)] text-[color:var(--color-ink)]'
              : 'border-transparent text-[color:var(--color-ink-muted)] hover:text-[color:var(--color-ink)]',
          ].join(' ')}
        >
          {b.label}
          <span className="font-mono text-[11px] tabular-nums text-[color:var(--color-ink-dim)]">
            {counts[b.id]}
          </span>
        </Link>
      ))}
    </nav>
  );
}
