'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

/** A select that writes its value into one query parameter of the job list. */
export function ParamSelect(props: {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  return (
    <select
      aria-label={props.label}
      value={props.value}
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        if (e.target.value) next.set(props.name, e.target.value);
        else next.delete(props.name);
        next.delete('page');
        startTransition(() => router.replace(`/?${next}`, { scroll: false }));
      }}
      className={[
        'px-3 py-1.5 rounded-sm text-sm font-mono',
        'bg-[color:var(--color-surface)] border border-[color:var(--color-border)]',
        props.value ? 'text-[color:var(--color-ink)]' : 'text-[color:var(--color-ink-dim)]',
        'focus:outline-none focus:border-[color:var(--color-amber-dim)] transition-colors',
      ].join(' ')}
    >
      {props.options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
