import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )
  );
}

function buildWhereCondition(rawId) {
  const decoded = decodeURIComponent(String(rawId || '')).trim();

  if (/^\d+$/.test(decoded)) {
    return {
      OR: [
        { id: BigInt(decoded) },
        { kode_order: decoded },
      ],
    };
  }

  return { kode_order: decoded };
}

// GET DETAIL PESANAN
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const row = await prisma.pesanan.findFirst({
      where: buildWhereCondition(id),
      include: { detailPesanan: true },
    });

    if (!row) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan di database' },
        { status: 404 }
      );
    }

    const detail = Array.isArray(row.detailPesanan) ? row.detailPesanan[0] : row.detailPesanan;

    const formatted = {
      id: String(row.id),
      kode_order: row.kode_order || String(row.id),
      customer: row.customer || '-',
      wa: detail?.id_wa || '',
      produk: row.produk || '-',
      qty: Number(row.qty) || 0,
      total: Number(row.total) || 0,
      dp: Number(detail?.dp) || 0,
      status: row.status || 'Menunggu Pelunasan',
      tanggal: row.tanggal || row.created_at || null,
      bahan: detail?.bahan || '-',
      keterangan: detail?.keterangan || '-',
      gambar: detail?.gambar || '',
      skema_bayar: detail?.skema_bayar || 'dp',
    };

    return NextResponse.json(serializeBigInt(formatted));
  } catch (error) {
    console.error('GET /api/pesanan/[id] error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal mengambil detail pesanan' },
      { status: 500 }
    );
  }
}

// UPDATE STATUS PESANAN
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const target = await prisma.pesanan.findFirst({
      where: buildWhereCondition(id),
    });

    if (!target) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
    }

    const dataToUpdate = {};
    if (body?.status !== undefined && String(body.status).trim()) {
      dataToUpdate.status = String(body.status).trim();
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json({ error: 'Tidak ada data yang diperbarui' }, { status: 400 });
    }

    const updated = await prisma.pesanan.update({
      where: { id: target.id },
      data: dataToUpdate,
    });

    return NextResponse.json(
      serializeBigInt({
        id: String(updated.id),
        kode_order: updated.kode_order || String(updated.id),
        status: updated.status,
      })
    );
  } catch (error) {
    console.error('PATCH /api/pesanan/[id] error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal memperbarui pesanan' },
      { status: 500 }
    );
  }
}

// ==========================================
// TAMBAHAN BARU: DELETE PESANAN (KHUSUS OWNER)
// ==========================================
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    
    // Cari dulu pesanannya ada atau nggak
    const target = await prisma.pesanan.findFirst({
      where: buildWhereCondition(id),
    });

    if (!target) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
    }

    // Hapus pesanan (Detail akan otomatis terhapus karena onDelete: Cascade di Prisma)
    await prisma.pesanan.delete({
      where: { id: target.id },
    });

    return NextResponse.json({ message: 'Pesanan berhasil dihapus' });
  } catch (error) {
    console.error('DELETE /api/pesanan/[id] error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal menghapus pesanan' },
      { status: 500 }
    );
  }
}