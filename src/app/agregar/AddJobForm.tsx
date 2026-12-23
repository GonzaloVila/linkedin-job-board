'use client';

import { useActionState } from 'react';
import { addManualJob } from './actions';

const INPUT = [
  'w-full px-3 py-2 rounded-sm text-sm',
  'bg-[color:var(--color-surface)] border border-[color:var(--color-border)]',
  'text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-dim)]',
  'focus:outline-none focus:border-[color:var(--color-amber-dim)] transition-colors',
].join(' ');

export function AddJobForm() {
  const [state, action, pending] = useActionState(addManualJob, null);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input name="url" type="url" required placeholder="Link del aviso" className={INPUT} />
      <input name="title" required placeholder="Puesto" className={INPUT} />
      <input name="company" required placeholder="Empresa" className={INPUT} />
      <input name="location" placeholder="Ubicación (opcional)" className={INPUT} />
      <select name="branch" defaultValue="GENERAL" className={INPUT} aria-label="Radar">
        <option value="GENERAL">General Radar</option>
        <option value="IT">IT Radar</option>
      </select>
      <textarea
        name="description"
        rows={10}
        placeholder="Texto del aviso (con esto el puntaje es mucho más preciso)"
        className={INPUT}
      />
      <button
        type="submit"
        disabled={pending}
        className="py-2 px-3 rounded-sm text-sm font-mono tracking-wider bg-[color:var(--color-amber)] text-[color:var(--color-canvas)] hover:opacity-90 disabled:opacity-50"
      >
        {pending ? 'guardando…' : 'agregar oferta'}
      </button>
      {state && (
        <p
          role="status"
          className="text-sm font-mono"
          style={{ color: state.ok ? '#C9D9A3' : '#E07070' }}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
