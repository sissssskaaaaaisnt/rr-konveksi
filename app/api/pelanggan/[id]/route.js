import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    // Cari pelanggan ada atau nggak
    const target = await prisma.pelanggan.findUnique({
      where: { id: id }, // Sesuaikan tipe id (String/BigInt) dengan schema
    });

    if (!target) {
      return NextResponse.json({ error: 'Pelanggan tidak ditemukan' }, { status: 404 });
    }

    await prisma.pelanggan.delete({
      where: { id: id },
    });

    return NextResponse.json({ message: 'Pelanggan berhasil dihapus' });
  } catch (error) {
    console.error('DELETE /api/pelanggan/[id] error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal menghapus pelanggan' },
      { status: 500 }
    );
  }
}