import { NextRequest, NextResponse } from 'next/server';
import { portalRole } from './portal/lib/portalHost';

export function middleware(req: NextRequest) {
  const host = (req.headers.get('host') || '').toLowerCase();
  const role = portalRole(host);
  const path = req.nextUrl.pathname;
  const section = path.split('/')[2];
  const protectedPage = ['member', 'admin', 'staff'].includes(section);
  const wrongSection = protectedPage && section !== role;
  const internalHome = role !== 'member' && (path === '/' || path === '/portal/onboarding');
  const legacyLogin = path === '/portal/login' && req.nextUrl.searchParams.has('role');
  if (wrongSection || internalHome || legacyLogin) {
    const destination = new URL(internalHome ? '/portal' : '/portal/login', req.url);
    // Only trust explicit VSYK hosts and local test origins behind the proxy.
    if (/^(?:(?:admin|staff|www)\.)?vsykchits\.in$/.test(host)) {
      destination.protocol = 'https:';
      destination.hostname = host;
      destination.port = '';
    } else if (/^(?:(?:admin|staff)\.)?localhost(:\d+)?$/.test(host)) {
      destination.host = host;
    }
    return NextResponse.redirect(destination, {headers: {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    }});
  }
  return NextResponse.next();
}

export const config = { matcher: ['/', '/portal', '/portal/login', '/portal/onboarding',
  '/portal/admin/:path*', '/portal/staff/:path*', '/portal/member/:path*'] };
