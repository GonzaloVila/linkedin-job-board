import { cookies } from 'next/headers';
import { isValidSession, SESSION_COOKIE } from './session';

/** Server Actions are public endpoints: each one checks the session itself. */
export async function requireSession(): Promise<void> {
  const cookieStore = await cookies();
  if (!(await isValidSession(cookieStore.get(SESSION_COOKIE)?.value))) {
    throw new Error('unauthorized');
  }
}
