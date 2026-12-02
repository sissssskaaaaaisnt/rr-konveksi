import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData = {};
    if (body.nama !== undefined) updateData.nama = String(body.nama).trim();
    if (body.deskripsi !== undefined) {
      updateData.deskripsi = body.deskripsi ? String(body.deskripsi).trim() : null;
    }
    if (body.gambar !== undefined) {
      updateData.gambar = String(body.gambar).trim();
    }

    const rawArchived =
      body.isArchived !== undefined
        ? body.isArchived
        : body.archived !== undefined
        ? body.archived
        : body.is_archived;

    if (rawArchived !== undefined) {
      updateData.isArchived = Boolean(rawArchived);
    }

    const updated = await prisma.bahan.update({
      where: { id },
      data: updateData,
      include: { daftarHarga: true },
    });

    return NextResponse.json({
      ...updated,
      archived: Boolean(updated.isArchived),
      is_archived: Boolean(updated.isArchived),
    });
  } catch (error) {
    console.error('PUT /api/material/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal mengupdate material' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    await prisma.harga.deleteMany({ where: { bahanId: id } });
    await prisma.bahan.delete({ where: { id } });

    return NextResponse.json({ message: 'Material dihapus' });
  } catch (error) {
    console.error('DELETE /api/material/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus material' },
      { status: 500 }
    );
  }
}