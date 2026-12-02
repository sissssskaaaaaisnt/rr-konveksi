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

function buildDateFilter(searchParams) {
  const tanggalExact = (searchParams.get('tanggal') || '').trim();
  const bulan = searchParams.get('bulan') || 'all';
  const tahun = searchParams.get('tahun') || 'all';

  if (tanggalExact) {
    const start = new Date(`${tanggalExact}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      return { gte: start, lt: end };
    }
  }

  if (tahun !== 'all' || bulan !== 'all') {
    const y = tahun !== 'all' ? Number(tahun) : new Date().getFullYear();
    if (bulan !== 'all') {
      const m = Number(bulan) - 1;
      return {
        gte: new Date(Date.UTC(y, m, 1, 0, 0, 0)),
        lt: new Date(Date.UTC(y, m + 1, 1, 0, 0, 0)),
      };
    }
    return {
      gte: new Date(Date.UTC(y, 0, 1, 0, 0, 0)),
      lt: new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0)),
    };
  }

  return null;
}

export async function GET(request) {
  try {
    const { role } = getCaller(request);
    if (!role) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get('kategori') || 'all';
    const penanggung = (searchParams.get('penanggung_jawab') || 'all').toUpperCase();
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const where = { jenis: 'PENGELUARAN' };

    if (role === 'ADMIN') {
      where.kelompok = 'BAHAN_PRODUKSI';
      where.penanggungJawab = 'ADMIN';
    } else if (penanggung === 'ADMIN' || penanggung === 'OWNER') {
      where.penanggungJawab = penanggung;
    }

    if (kategori !== 'all' && kategori.trim() !== '') {
      where.kategori = kategori;
    }

    const dateFilter = buildDateFilter(searchParams);
    if (dateFilter) {
      where.tanggal = dateFilter;
    }

    const rows = await prisma.transaksiKeuangan.findMany({
      where,
      orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    });

    let items = rows.map(serializeRow);
    if (search) {
      items = items.filter((item) =>
        `${item.kode || ''} ${item.kategori || ''} ${item.keterangan || ''}`
          .toLowerCase()
          .includes(search)
      );
    }

    const totalPengeluaran = items.reduce((sum, item) => sum + item.nominal, 0);

    return NextResponse.json({
      data: items,
      ringkasan: {
        totalTransaksi: items.length,
        totalPengeluaran,
      },
    });
  } catch (error) {
    console.error('GET /api/keuangan/pengeluaran error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data pengeluaran dari database.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { role } = getCaller(request);
    if (!role) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const kategori = String(body?.kategori || '').trim();
    const nominal = Number(body?.nominal);
    const tanggalInput = body?.tanggal ? new Date(body.tanggal) : new Date();
    const keterangan = body?.keterangan ? String(body.keterangan).trim() : '';
    const bukti = body?.bukti ? String(body.bukti).trim() : null;

    if (!Number.isFinite(nominal) || nominal <= 0) {
      return NextResponse.json(
        { error: 'Nominal pengeluaran harus lebih dari 0.' },
        { status: 400 }
      );
    }

    if (Number.isNaN(tanggalInput.getTime())) {
      return NextResponse.json({ error: 'Tanggal transaksi tidak valid.' }, { status: 400 });
    }

    const allowedCategories =
      role === 'ADMIN' ? KATEGORI_ADMIN : [...KATEGORI_OWNER, ...KATEGORI_ADMIN];

    if (!allowedCategories.includes(kategori)) {
      return NextResponse.json(
        { error: 'Kategori pengeluaran tidak valid untuk role ini.' },
        { status: 400 }
      );
    }

    const penanggungJawab = role === 'ADMIN' ? 'ADMIN' : 'OWNER';
    const kelompok =
      role === 'ADMIN'
        ? 'BAHAN_PRODUKSI'
        : KATEGORI_ADMIN.includes(kategori)
        ? 'BAHAN_PRODUKSI'
        : 'OPERASIONAL';

    const prefix = role === 'ADMIN' ? 'EXP-ADM' : 'EXP-OWN';
    const kode = `${prefix}-${Date.now().toString().slice(-6)}`;

    const created = await prisma.transaksiKeuangan.create({
      data: {
        kode,
        jenis: 'PENGELUARAN',
        kelompok,
        kategori,
        nominal: nominal.toFixed(2),
        tanggal: tanggalInput,
        penanggungJawab,
        keterangan: keterangan || null,
        bukti,
        pesananId: null,
      },
    });

    return NextResponse.json({ data: serializeRow(created) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/keuangan/pengeluaran error:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan pengeluaran ke database.' },
      { status: 500 }
    );
  }
}