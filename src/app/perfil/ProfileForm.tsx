'use client';

import { useActionState, useState } from 'react';
import { saveProfile } from './actions';
import { PROFILE_FIELDS, PROFILE_KEYS, type Profile } from '@/lib/profileText';

const INPUT = [
  'w-full px-3 py-2 rounded-sm text-sm',
  'bg-[color:var(--color-surface)] border border-[color:var(--color-border)]',
  'text-[color:var(--color-ink)]',
  'focus:outline-none focus:border-[color:var(--color-amber-dim)] transition-colors',
].join(' ');

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(saveProfile, null);
  // Controlled, because React clears uncontrolled forms after an action.
  const [values, setValues] = useState(profile);

  return (
    <form action={action} className="flex flex-col gap-4">
      {PROFILE_KEYS.map((key) => {
        const field = PROFILE_FIELDS[key];
        const props = {
          name: key,
          value: values[key],
          maxLength: field.max,
          className: INPUT,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setValues((v) => ({ ...v, [key]: e.target.value })),
        };
        return (
          <label key={key} className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] tracking-wider text-[color:var(--color-ink-muted)]">
              {field.label}
            </span>
            {field.rows === 1 ? <input {...props} /> : <textarea {...props} rows={field.rows} />}
          </label>
        );
      })}
      <button
        type="submit"
        disabled={pending}
        className="py-2 px-3 rounded-sm text-sm font-mono tracking-wider bg-[color:var(--color-amber)] text-[color:var(--color-canvas)] hover:opacity-90 disabled:opacity-50"
      >
        {pending ? 'guardando…' : 'guardar perfil'}
      </button>
      {state && (
        <p role="status" className="text-sm font-mono" style={{ color: state.ok ? '#C9D9A3' : '#E07070' }}>
          {state.message}
        </p>
      )}
    </form>
  );
}
