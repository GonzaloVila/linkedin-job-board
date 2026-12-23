import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isValidSession, SESSION_COOKIE } from './lib/session';

export async function middleware(request: NextRequest) {
  if (!process.env.DASHBOARD_PASSWORD) {
    return new NextResponse('DASHBOARD_PASSWORD env var is not set.', { status: 500 });
  }

  if (request.nextUrl.pathname === '/login') {
    return NextResponse.next();
  }

  // API routes authenticate themselves (shared-secret header for the bot).
  // Any new /api/* route inherits this bypass and MUST check its own auth.
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  if (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
