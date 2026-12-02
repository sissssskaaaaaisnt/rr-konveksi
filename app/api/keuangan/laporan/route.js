import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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
        { error: 'Hanya Owner yang dapat melihat laporan keuangan keseluruhan.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const jenis = (searchParams.get('jenis') || 'all').toUpperCase();
    const kategori = searchParams.get('kategori') || 'all';
    const tanggalExact = (searchParams.get('tanggal') || '').trim();
    const bulan = searchParams.get('bulan') || 'all';
    const tahun = searchParams.get('tahun') || 'all';
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const where = {};
    if (jenis === 'PEMASUKAN' || jenis === 'PENGELUARAN') {
      where.jenis = jenis;
    }
    if (kategori !== 'all' && kategori.trim() !== '') {
      where.kategori = kategori;
    }

    if (tanggalExact) {
      const start = new Date(`${tanggalExact}T00:00:00.000Z`);
      if (!Number.isNaN(start.getTime())) {
        where.tanggal = {
          gte: start,
          lt: new Date(start.getTime() + 24 * 60 * 60 * 1000),
        };
      }
    } else if (tahun !== 'all' || bulan !== 'all') {
      const y = tahun !== 'all' ? Number(tahun) : new Date().getFullYear();
      if (bulan !== 'all') {
        const m = Number(bulan) - 1;
        where.tanggal = {
          gte: new Date(Date.UTC(y, m, 1, 0, 0, 0)),
          lt: new Date(Date.UTC(y, m + 1, 1, 0, 0, 0)),
        };
      } else {
        where.tanggal = {
          gte: new Date(Date.UTC(y, 0, 1, 0, 0, 0)),
          lt: new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0)),
        };
      }
    }

    const rows = await prisma.transaksiKeuangan.findMany({
      where,
      orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    });

    let items = rows.map(serializeRow);
    if (search) {
      items = items.filter((item) =>
        `${item.kode || ''} ${item.kategori || ''} ${item.keterangan || ''} ${item.penanggung_jawab || ''}`
          .toLowerCase()
          .includes(search)
      );
    }

    const totalPemasukan = items
      .filter((i) => i.jenis === 'PEMASUKAN')
      .reduce((s, i) => s + i.nominal, 0);

    const totalPengeluaranAdmin = items
      .filter((i) => i.jenis === 'PENGELUARAN' && i.penanggung_jawab === 'ADMIN')
      .reduce((s, i) => s + i.nominal, 0);

    const totalPengeluaranOwner = items
      .filter((i) => i.jenis === 'PENGELUARAN' && i.penanggung_jawab === 'OWNER')
      .reduce((s, i) => s + i.nominal, 0);

    const totalPengeluaran = items
      .filter((i) => i.jenis === 'PENGELUARAN')
      .reduce((s, i) => s + i.nominal, 0);

    const saldoBersih = totalPemasukan - totalPengeluaran;

    return NextResponse.json({
      data: items,
      ringkasan: {
        totalPemasukan,
        totalPengeluaran,
        totalPengeluaranAdmin,
        totalPengeluaranOwner,
        saldoBersih,
      },
    });
  } catch (error) {
    console.error('GET /api/keuangan/laporan error:', error);
    return NextResponse.json(
      { error: 'Gagal memuat laporan keuntungan dari database.' },
      { status: 500 }
    );
  }
}