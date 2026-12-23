'use client';

import { useActionState } from 'react';
import { addCategory, addSearch, saveCategory, type ConfigFormState } from './actions';
import type { CategoryRow } from '@/lib/radarConfig';

const INPUT = [
  'w-full px-3 py-2 rounded-sm text-sm',
  'bg-[color:var(--color-surface)] border border-[color:var(--color-border)]',
  'text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-dim)]',
  'focus:outline-none focus:border-[color:var(--color-amber-dim)] transition-colors',
].join(' ');

const BUTTON =
  'py-2 px-3 rounded-sm text-sm font-mono tracking-wider bg-[color:var(--color-amber)] ' +
  'text-[color:var(--color-canvas)] hover:opacity-90 disabled:opacity-50';

const LABEL = 'font-mono text-[11px] tracking-wider text-[color:var(--color-ink-muted)]';

function Footer({ state, pending, text }: { state: ConfigFormState; pending: boolean; text: string }) {
  return (
    <>
      <button type="submit" disabled={pending} className={BUTTON}>
        {pending ? 'guardando…' : text}
      </button>
      {state && (
        <p role="status" className="text-sm font-mono" style={{ color: state.ok ? '#C9D9A3' : '#E07070' }}>
          {state.message}
        </p>
      )}
    </>
  );
}

function BranchSelect() {
  return (
    <select name="branch" className={INPUT} aria-label="Radar">
      <option value="IT">IT Radar</option>
      <option value="GENERAL">General Radar</option>
    </select>
  );
}

export function AddSearchForm() {
  const [state, action, pending] = useActionState(addSearch, null);
  return (
    <form action={action} className="flex flex-col gap-2 mt-3">
      <BranchSelect />
      <input name="keyword" required placeholder="Qué buscar (ej.: Analista QA)" className={INPUT} />
      <input name="location" required placeholder="Dónde (ej.: Argentina)" className={INPUT} />
      <label className={`${LABEL} flex items-center gap-2`}>
        <input type="checkbox" name="remote" /> solo remoto
      </label>
      <Footer state={state} pending={pending} text="agregar búsqueda" />
    </form>
  );
}

export function CategoryForm({ category }: { category: CategoryRow }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  return (
    <form action={action} className="flex flex-col gap-2 mt-2">
      <input type="hidden" name="slug" value={category.slug} />
      <label className={LABEL}>
        Palabras que definen el puesto, separadas por comas
        <textarea name="strong" rows={4} defaultValue={category.strong.join(', ')} className={`${INPUT} mt-1`} />
      </label>
      <label className={LABEL}>
        Palabras de contexto (solo cuentan si no hay ninguna de las anteriores)
        <textarea name="weak" rows={2} defaultValue={category.weak.join(', ')} className={`${INPUT} mt-1`} />
      </label>
      <label className={`${LABEL} flex items-center gap-2`}>
        <input type="checkbox" name="enabled" defaultChecked={category.enabled} /> activa
      </label>
      <Footer state={state} pending={pending} text="guardar" />
    </form>
  );
}

export function AddCategoryForm() {
  const [state, action, pending] = useActionState(addCategory, null);
  return (
    <form action={action} className="flex flex-col gap-2 mt-3">
      <BranchSelect />
      <input name="name" required placeholder="Nombre de la categoría" className={INPUT} />
      <textarea name="strong" required rows={2} placeholder="Palabras del puesto, separadas por comas" className={INPUT} />
      <Footer state={state} pending={pending} text="agregar categoría" />
    </form>
  );
}
