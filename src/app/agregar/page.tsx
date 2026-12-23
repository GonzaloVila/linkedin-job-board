import Link from 'next/link';
import { AddJobForm } from './AddJobForm';

// The server action calls the AI provider.
export const maxDuration = 60;

export default function AddJobPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-xl mx-auto px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="font-mono text-xs text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]"
        >
          ← volver
        </Link>
        <h1
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-4xl italic font-light tracking-tight mt-6 mb-3"
        >
          agregar oferta
        </h1>
        <p className="text-sm text-[color:var(--color-ink-muted)] mb-8">
          Para avisos que el bot no puede traer: Computrabajo, Indeed, redes o un cartel.
        </p>
        <AddJobForm />
      </div>
    </main>
  );
}
