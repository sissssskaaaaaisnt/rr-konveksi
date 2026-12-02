import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const bahan = await prisma.bahan.findMany({
      orderBy: { createdAt: 'desc' },
      include: { daftarHarga: true },
    });
    return NextResponse.json(bahan);
  } catch (error) {
    console.error('GET /api/material error:', error);
    return NextResponse.json(
      { error: 'Gagal narik data material dari database' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body?.nama || !String(body.nama).trim()) {
      return NextResponse.json(
        { error: 'Nama material wajib diisi' },
        { status: 400 }
      );
    }

    const bahanBaru = await prisma.bahan.create({
      data: {
        nama: String(body.nama).trim(),
        deskripsi: body.deskripsi ? String(body.deskripsi).trim() : null,
        gambar: body.gambar ? String(body.gambar).trim() : '',
      },
      include: { daftarHarga: true },
    });

    return NextResponse.json(bahanBaru, { status: 201 });
  } catch (error) {
    console.error('POST /api/material error:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan material ke database' },
      { status: 500 }
    );
  }
}