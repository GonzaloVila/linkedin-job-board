import Link from 'next/link';
import { loadProfile } from '@/lib/profile';
import { ProfileForm } from './ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const { profile, migrated } = await loadProfile();

  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-6 sm:px-10 py-12">
        <Link
          href="/"
          className="font-mono text-[11px] tracking-wider text-[color:var(--color-ink-dim)] hover:text-[color:var(--color-amber)]"
        >
          ← volver
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-4xl italic font-light mt-4 mb-3">
          perfil
        </h1>
        <p className="text-sm text-[color:var(--color-ink-muted)] mb-8">
          La IA compara cada aviso con esto. Lo que no esté escrito acá figura como «sin datos».
          Los CV arrancan con los que ya tenés cargados.
        </p>
        {migrated ? (
          <ProfileForm profile={profile} />
        ) : (
          <p className="text-sm text-[color:var(--color-ink-muted)]">
            Falta crear la tabla: en el repo del bot, Actions → Base de datos → migrar.
          </p>
        )}
      </div>
    </main>
  );
}
