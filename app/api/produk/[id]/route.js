import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData = {};
    if (body.nama !== undefined) updateData.nama = body.nama;
    if (body.kategori !== undefined) updateData.kategori = body.kategori;
    if (body.deskripsi !== undefined) updateData.deskripsi = body.deskripsi;
    if (body.gambar !== undefined) updateData.gambar = body.gambar;
    // 👇 TAMBAHKAN INI UNTUK FITUR ARSIP
    if (body.isArchived !== undefined) updateData.isArchived = body.isArchived;

    const updateProduk = await prisma.produk.update({
      where: { id },
      data: updateData,
      include: { daftarHarga: { include: { bahan: true } } },
    });

    if (body.harga !== undefined && body.harga !== null && body.harga !== '') {
      const hargaBaru = Number(body.harga) || 0;
      const hargaPertama = await prisma.harga.findFirst({
        where: { produkId: id },
      });

      if (hargaPertama) {
        await prisma.harga.update({
          where: { id: hargaPertama.id },
          data: { harga: hargaBaru },
        });
      } else {
        const bahanDefault = await prisma.bahan.findFirst();
        if (bahanDefault) {
          await prisma.harga.create({
            data: {
              produkId: id,
              bahanId: bahanDefault.id,
              harga: hargaBaru,
              keterangan: 'Harga Dasar',
            },
          });
        }
      }
    }

    const produkTerbaru = await prisma.produk.findUnique({
      where: { id },
      include: { daftarHarga: { include: { bahan: true } } },
    });

    return NextResponse.json(produkTerbaru || updateProduk);
  } catch (error) {
    console.error('PUT /api/produk/[id] error:', error);
    return NextResponse.json({ error: 'Gagal update' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await prisma.harga.deleteMany({ where: { produkId: id } });
    await prisma.produk.delete({ where: { id } });
    return NextResponse.json({ message: 'Produk dihapus' });
  } catch (error) {
    console.error('DELETE /api/produk/[id] error:', error);
    return NextResponse.json({ error: 'Gagal hapus' }, { status: 500 });
  }
}