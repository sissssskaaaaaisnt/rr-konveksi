import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    if (!user || user.password !== password) {
      return NextResponse.json(
        { message: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    const { password: _, ...userWithoutPassword } = user;

    // 1. Buat response sukses
    const response = NextResponse.json({ user: userWithoutPassword });

    // 2. TANAMKAN COOKIE! (Ini tiket masuknya)
    // Catatan: Ini contoh sederhana. Untuk produksi, sebaiknya gunakan library seperti 'jose' atau NextAuth untuk token yang aman.
    response.cookies.set({
      name: 'token_login', // Nama cookie-nya
      value: String(user.id), // Isinya (bisa ID user atau token JWT)
      httpOnly: true, // Biar tidak bisa diakses lewat JavaScript (aman dari XSS)
      secure: process.env.NODE_ENV === 'production', // Hanya via HTTPS saat production
      path: '/', // Berlaku untuk seluruh halaman
      maxAge: 60 * 60 * 24, // Umur cookie: 1 hari (dalam detik)
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}