'use client';

import { useActionState } from 'react';
import { addCompany, saveCompany, type CompanyFormState } from './actions';
import { COMPANY_STATUS } from '@/lib/companies';

const INPUT = [
  'w-full px-3 py-2 rounded-sm text-sm',
  'bg-[color:var(--color-surface)] border border-[color:var(--color-border)]',
  'text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-dim)]',
  'focus:outline-none focus:border-[color:var(--color-amber-dim)] transition-colors',
].join(' ');

const BUTTON =
  'py-2 px-3 rounded-sm text-sm font-mono tracking-wider bg-[color:var(--color-amber)] ' +
  'text-[color:var(--color-canvas)] hover:opacity-90 disabled:opacity-50';

function Message({ state }: { state: CompanyFormState }) {
  if (!state) return null;
  return (
    <p role="status" className="text-sm font-mono" style={{ color: state.ok ? '#C9D9A3' : '#E07070' }}>
      {state.message}
    </p>
  );
}

export function EditCompanyForm(props: { id: number; status: string; careersUrl: string | null }) {
  const [state, action, pending] = useActionState(saveCompany, null);

  return (
    <form action={action} className="flex flex-col gap-2 mt-2">
      <input type="hidden" name="id" value={props.id} />
      <input
        name="careers_url"
        type="url"
        defaultValue={props.careersUrl ?? ''}
        placeholder="Link de su página de empleos"
        className={INPUT}
      />
      <select name="status" defaultValue={props.status} className={INPUT} aria-label="Estado">
        {Object.entries(COMPANY_STATUS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <button type="submit" disabled={pending} className={BUTTON}>
        {pending ? 'guardando…' : 'guardar'}
      </button>
      <Message state={state} />
    </form>
  );
}

export function AddCompanyForm() {
  const [state, action, pending] = useActionState(addCompany, null);

  return (
    <form action={action} className="flex flex-col gap-2 mt-3">
      <input name="name" required placeholder="Nombre de la empresa" className={INPUT} />
      <input name="sector" placeholder="Rubro (opcional)" className={INPUT} />
      <input name="careers_url" type="url" placeholder="Link de empleos (opcional)" className={INPUT} />
      <button type="submit" disabled={pending} className={BUTTON}>
        {pending ? 'guardando…' : 'agregar empresa'}
      </button>
      <Message state={state} />
    </form>
  );
}
