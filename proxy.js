import { NextResponse } from 'next/server';

export function proxy(request) {
  const tokenCookie = request.cookies.get('token_login')?.value;
  const { pathname } = request.nextUrl;

  // 1. Jika tidak ada cookie sama sekali, tendang ke login
  if (!tokenCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Baca data role dari dalam cookie
  let userRole;
  try {
    const userData = JSON.parse(tokenCookie);
    userRole = userData.role;
  } catch (error) {
    // Jika cookie rusak/formatnya salah, hapus saja dan suruh login ulang
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. ATURAN AKSES: 
  // Jika mau masuk /admin, role harus 'admin'
  if (pathname.startsWith('/admin') && userRole !== 'admin') {
    return NextResponse.redirect(new URL('/login', request.url)); // Atau bisa dilempar ke halaman 403 Forbidden
  }

  // Jika mau masuk /owner, role harus 'owner'
  if (pathname.startsWith('/owner') && userRole !== 'owner') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 4. Jika semua aturan terlewati, silakan masuk
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/owner/:path*'],
};