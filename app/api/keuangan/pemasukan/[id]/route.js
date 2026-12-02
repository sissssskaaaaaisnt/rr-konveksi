import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const KATEGORI_PEMASUKAN = [
  'Pembayaran DP',
  'Pembayaran cicilan',
  'Pelunasan pesanan',
  'Pemasukan lainnya',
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
    if (!role) return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    if (role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Hanya Owner yang dapat mengubah data pemasukan.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'ID transaksi tidak valid.' }, { status: 400 });
    }

    const existing = await prisma.transaksiKeuangan.findUnique({ where: { id: numericId } });
    if (!existing || existing.jenis !== 'PEMASUKAN') {
      return NextResponse.json({ error: 'Data pemasukan tidak ditemukan.' }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const kategori = String(body?.kategori || '').trim();
    const nominal = Number(body?.nominal);
    const tanggalInput = body?.tanggal ? new Date(body.tanggal) : new Date(existing.tanggal);
    const keterangan =
      body?.keterangan !== undefined ? String(body.keterangan).trim() : existing.keterangan;
    const pesananIdRaw = body?.pesanan_id ?? body?.pesananId;
    const pesananId =
      pesananIdRaw !== undefined
        ? pesananIdRaw !== null && String(pesananIdRaw).trim() !== ''
          ? BigInt(String(pesananIdRaw).trim())
          : null
        : existing.pesananId;

    if (!KATEGORI_PEMASUKAN.includes(kategori)) {
      return NextResponse.json({ error: 'Kategori pemasukan tidak valid.' }, { status: 400 });
    }

    if (!Number.isFinite(nominal) || nominal <= 0) {
      return NextResponse.json({ error: 'Nominal harus lebih dari 0.' }, { status: 400 });
    }

    if (Number.isNaN(tanggalInput.getTime())) {
      return NextResponse.json({ error: 'Tanggal transaksi tidak valid.' }, { status: 400 });
    }

    const updated = await prisma.transaksiKeuangan.update({
      where: { id: numericId },
      data: {
        kategori,
        nominal: nominal.toFixed(2),
        tanggal: tanggalInput,
        keterangan: keterangan || null,
        pesananId,
        jenis: 'PEMASUKAN',
        penanggungJawab: 'OWNER',
      },
    });

    return NextResponse.json({ data: serializeRow(updated) });
  } catch (error) {
    console.error('PUT /api/keuangan/pemasukan/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui pemasukan di database.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { role } = getCaller(request);
    if (!role) return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    if (role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Hanya Owner yang dapat menghapus data pemasukan.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'ID transaksi tidak valid.' }, { status: 400 });
    }

    const existing = await prisma.transaksiKeuangan.findUnique({ where: { id: numericId } });
    if (!existing || existing.jenis !== 'PEMASUKAN') {
      return NextResponse.json({ error: 'Data pemasukan tidak ditemukan.' }, { status: 404 });
    }

    await prisma.transaksiKeuangan.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/keuangan/pemasukan/[id] error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus pemasukan dari database.' },
      { status: 500 }
    );
  }
}