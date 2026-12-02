import { NextResponse } from 'next/server';

export function middleware(request) {
  // Cek apakah ada cookie/token (sementara kita cek localStorage dari client nanti)
  // Untuk saat ini, kita biarkan dulu karena logic auth Next.js butuh NextAuth/cookies.
  // Ini hanya contoh placeholder agar folder owner terlindungi nanti.
  return NextResponse.next();
}

export const config = {
  matcher: ['/owner/:path*', '/admin/:path*'],
};