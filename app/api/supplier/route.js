import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.supplier.findMany({
      orderBy: { id: 'desc' },
    });
    return NextResponse.json({ data });
  } catch (error) {
    console.error('GET /api/supplier error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal mengambil supplier' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const nama = String(body?.nama || '').trim();
    const kontak = String(body?.kontak || '').trim();
    const alamat = String(body?.alamat || '').trim();

    if (!nama) {
      return NextResponse.json({ error: 'Nama supplier wajib diisi' }, { status: 400 });
    }

    const created = await prisma.supplier.create({
      data: {
        nama,
        kontak,
        alamat,
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/supplier error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal menyimpan supplier' },
      { status: 500 }
    );
  }
}