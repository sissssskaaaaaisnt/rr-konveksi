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

export async function GET(request) {
  try {
    const { role } = getCaller(request);
    if (!role) return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    if (role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Hanya Owner yang dapat mengakses data pemasukan.' },
        { status: 403 }
      );
    }

    const rows = await prisma.transaksiKeuangan.findMany({
      where: { jenis: 'PEMASUKAN' },
      orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    });

    const items = rows.map(serializeRow);
    const totalPemasukan = items.reduce((sum, item) => sum + item.nominal, 0);

    return NextResponse.json({
      data: items,
      ringkasan: {
        totalTransaksi: items.length,
        totalPemasukan,
      },
    });
  } catch (error) {
    console.error('GET /api/keuangan/pemasukan error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data pemasukan dari database.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { role } = getCaller(request);
    if (!role) return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    if (role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Admin tidak diizinkan menambahkan pemasukan.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const kategori = String(body?.kategori || '').trim();
    const nominal = Number(body?.nominal);
    const tanggalInput = body?.tanggal ? new Date(body.tanggal) : new Date();
    const keterangan = body?.keterangan ? String(body.keterangan).trim() : '';
    const pesananIdRaw = body?.pesanan_id ?? body?.pesananId ?? null;
    const pesananId =
      pesananIdRaw !== null && pesananIdRaw !== undefined && String(pesananIdRaw).trim() !== ''
        ? BigInt(String(pesananIdRaw).trim())
        : null;

    if (!KATEGORI_PEMASUKAN.includes(kategori)) {
      return NextResponse.json({ error: 'Kategori pemasukan tidak valid.' }, { status: 400 });
    }

    if (!Number.isFinite(nominal) || nominal <= 0) {
      return NextResponse.json(
        { error: 'Nominal pemasukan harus lebih dari 0.' },
        { status: 400 }
      );
    }

    if (Number.isNaN(tanggalInput.getTime())) {
      return NextResponse.json({ error: 'Tanggal transaksi tidak valid.' }, { status: 400 });
    }

    const kode = `INC-OWN-${Date.now().toString().slice(-6)}`;

    const created = await prisma.transaksiKeuangan.create({
      data: {
        kode,
        jenis: 'PEMASUKAN',
        kelompok: 'PESANAN',
        kategori,
        nominal: nominal.toFixed(2),
        tanggal: tanggalInput,
        penanggungJawab: 'OWNER',
        keterangan: keterangan || null,
        bukti: null,
        pesananId,
      },
    });

    return NextResponse.json({ data: serializeRow(created) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/keuangan/pemasukan error:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan pemasukan ke database.' },
      { status: 500 }
    );
  }
}