import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const KATEGORI_ADMIN = [
  'Pembelian kain',
  'Benang',
  'Kancing dan resleting',
  'Aksesori',
  'Bordir',
  'Sablon',
  'Packaging',
  'Perlengkapan produksi',
  'Kebutuhan bahan lainnya',
];

const KATEGORI_OWNER = [
  'Gaji admin',
  'Gaji pegawai',
  'Listrik',
  'Air',
  'Internet',
  'Sewa tempat',
  'Transportasi',
  'Perawatan peralatan',
  'Biaya operasional lainnya',
];

function getCaller(request) {
  const rawRole = String(request.headers.get('x-user-role') || '').trim().toUpperCase();
  const role = rawRole === 'OWNER' ? 'OWNER' : rawRole === 'ADMIN' ? 'ADMIN' : null;
  return { role };
}

function serializeRow(row) {
  return {
    id: row.id,
    kode: row.kode,
    jenis: row.jenis,
    kelompok: row.kelompok,
    kategori: row.kategori,
    nominal: Number(row.nominal) || 0,
    tanggal: row.tanggal ? new Date(row.tanggal).toISOString() : null,
    penanggung_jawab: row.penanggungJawab,
    keterangan: row.keterangan || '',
    bukti: row.bukti || null,
    pesanan_id: row.pesananId !== null && row.pesananId !== undefined ? String(row.pesananId) : null,
    created_at: row.createdAt ? new Date(row.createdAt).toISOString() : null,
  };
}

export async function PUT(request, { params }) {
  try {
    const { role } = getCaller(request);
    if (!role) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'ID transaksi tidak valid.' }, { status: 400 });
    }

    const existing = await prisma.transaksiKeuangan.findUnique({ where: { id: numericId } });
    if (!existing || existing.jenis !== 'PENGELUARAN') {
      return NextResponse.json({ error: 'Data pengeluaran tidak ditemukan.' }, { status: 404 });
    }

    if (
      role === 'ADMIN' &&
      (existing.kelompok !== 'BAHAN_PRODUKSI' || existing.penanggungJawab !== 'ADMIN')
    ) {
      return NextResponse.json(
        { error: 'Admin hanya dapat mengubah pengeluaran bahan produksi miliknya.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const kategori = String(body?.kategori || '').trim();
    const nominal = Number(body?.nominal);
    const tanggalInput = body?.tanggal ? new Date(body.tanggal) : new Date(existing.tanggal);
    const keterangan =
      body?.keterangan !== undefined ? String(body.keterangan).trim() : existing.keterangan;
    const bukti =
      body?.bukti !== undefined
        ? body.bukti
          ? String(body.bukti).trim()
          : null
        : existing.bukti;

    const allowedCategories =
      role === 'ADMIN' ? KATEGORI_ADMIN : [...KATEGORI_OWNER, ...KATEGORI_ADMIN];

    if (!allowedCategories.includes(kategori)) {
      return NextResponse.json(
        { error: 'Kategori pengeluaran tidak valid untuk role ini.' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(nominal) || nominal <= 0) {
      return NextResponse.json(
        { error: 'Nominal pengeluaran harus lebih dari 0.' },
        { status: 400 }
      );
    }

    if (Number.isNaN(tanggalInput.getTime())) {
      return NextResponse.json({ error: 'Tanggal transaksi tidak valid.' }, { status: 400 });
    }

    const lockedPenanggung = role === 'ADMIN' ? 'ADMIN' : existing.penanggungJawab || 'OWNER';
    const lockedKelompok =
      role === 'ADMIN'
        ? 'BAHAN_PRODUKSI'
        : KATEGORI_ADMIN.includes(kategori)
        ? 'BAHAN_PRODUKSI'
        : 'OPERASIONAL';

    const updated = await prisma.transaksiKeuangan.update({
      where: { id: numericId },
      data: {
        kategori,
        nominal: nominal.toFixed(2),
        tanggal: tanggalInput,
        keterangan: keterangan || null,
        bukti,
        jenis: 'PENGELUARAN',
        kelompok: lockedKelompok,
        penanggungJawab: lockedPenanggung,
      },
    });

    return NextResponse.json({ data: serializeRow(updated) });
  } catch (error) {
    console.error('PUT /api/keuangan/pengeluaran/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui pengeluaran di database.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { role } = getCaller(request);
    if (!role) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'ID transaksi tidak valid.' }, { status: 400 });
    }

    const existing = await prisma.transaksiKeuangan.findUnique({ where: { id: numericId } });
    if (!existing || existing.jenis !== 'PENGELUARAN') {
      return NextResponse.json({ error: 'Data pengeluaran tidak ditemukan.' }, { status: 404 });
    }

    if (
      role === 'ADMIN' &&
      (existing.kelompok !== 'BAHAN_PRODUKSI' || existing.penanggungJawab !== 'ADMIN')
    ) {
      return NextResponse.json(
        { error: 'Admin hanya dapat menghapus pengeluaran bahan produksi miliknya.' },
        { status: 403 }
      );
    }

    await prisma.transaksiKeuangan.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/keuangan/pengeluaran/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus pengeluaran dari database.' },
      { status: 500 }
    );
  }
}