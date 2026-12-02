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
    const response = NextResponse.json({ user: userWithoutPassword });

    // 👇 KITA UBAH BAGIAN INI
    // Kita simpan role user di dalam cookie (dalam bentuk JSON string)
    // Pastikan di database Prisma kamu, tabel User punya kolom 'role' (misal: 'admin' atau 'owner')
    const cookieValue = JSON.stringify({ 
      id: user.id, 
      role: user.role // <-- Ambil role dari database
    });

    response.cookies.set({
      name: 'token_login', 
      value: cookieValue, // Simpan data role di sini
      httpOnly: true, 
      path: '/', 
      maxAge: 60 * 60 * 24, 
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}