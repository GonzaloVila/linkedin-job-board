// Web Crypto only, so this works in the Edge middleware and in Node.
export const SESSION_COOKIE = 'auth';

/** Cookie value: an HMAC keyed by the password, so the cookie never contains it. */
export async function sessionToken(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode('job-board-session-v1'));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function isValidSession(cookie: string | undefined): Promise<boolean> {
  const password = process.env.DASHBOARD_PASSWORD;
  return !!password && !!cookie && cookie === (await sessionToken(password));
}
