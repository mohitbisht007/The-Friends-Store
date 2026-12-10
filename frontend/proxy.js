import { NextResponse } from 'next/server';

// First line of defence for private pages: no session cookie → go to the login page.
// (This only checks that a cookie exists. The API verifies it for real on every request,
//  and /admin additionally checks the "admin" role in the UI and on the server.)
export function proxy(request) {
  if (!request.cookies.get('fs_token')) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
};
