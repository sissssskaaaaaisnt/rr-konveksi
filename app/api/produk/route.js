import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const produk = await prisma.produk.findMany({
      orderBy: { createdAt: 'desc' },
      include: { daftarHarga: { include: { bahan: true } } }
    });
    return NextResponse.json(produk);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal narik data' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.nama.toLowerCase().replace(/\s+/g, '-');
    const bahanDefault = await prisma.bahan.findFirst();
    
    const produkBaru = await prisma.produk.create({
      data: {
        id: id,
        nama: body.nama,
        kategori: body.kategori,
        deskripsi: body.deskripsi,
        gambar: body.gambar,
        isArchived: false, // 👈 Otomatis aktif saat dibuat
        daftarHarga: {
          create: {
            bahanId: bahanDefault?.id || '',
            harga: Number(body.harga) || 0,
            keterangan: 'Harga Dasar'
          }
        }
      }
    });
    return NextResponse.json(produkBaru);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal nyimpen produk' }, { status: 500 });
  }
}