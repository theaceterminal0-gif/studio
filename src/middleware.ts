

import {NextResponse} from 'next/server';
import type {NextRequest} from 'next/server';

export function middleware(request: NextRequest) {
  const adminCookie = request.cookies.get('admin-auth');
  const pathname = request.nextUrl.pathname;

  // Protect all /admin routes except /admin/login and /admin/scan
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login') && !pathname.startsWith('/admin/scan')) {
    if (!adminCookie || adminCookie.value !== 'true') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Redirect logged-in admins from the login page
  if (pathname.startsWith('/admin/login')) {
    if (adminCookie && adminCookie.value === 'true') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  // The /verify/[bookingId] page should be publicly accessible for the scanner to work
  if (pathname.startsWith('/verify/')) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/admin/login', '/verify/:path*'],
};
