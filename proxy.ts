import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { isLicensed } from '@/lib/license';

// These work without a license. The admin panel asks for the key by itself.
const LICENSE_SKIP_PATHS = [
  '/license-required',
  '/admin',
  '/api/admin',
  '/_next',
  '/favicon.ico',
];

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  const needsLicense = !LICENSE_SKIP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  if (needsLicense && !(await isLicensed((work) => event.waitUntil(work)))) {
    const url = request.nextUrl.clone();
    url.pathname = '/license-required';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
