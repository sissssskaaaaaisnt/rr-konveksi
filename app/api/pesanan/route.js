import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function serializeBigInt(value) {
  return JSON.parse(
    JSON.stringify(value, (_, item) =>
      typeof item === 'bigint' ? item.toString() : item
    )
  );
}

function formatPesanan(row) {
  // Ambil detail pertama jika ada
  const detail = Array.isArray(row.detailPesanan) ? row.detailPesanan[0] : row.detailPesanan;

  return {
    id: row.kode_order || String(row.id),
    rawId: String(row.id),
    kode_order: row.kode_order || null,
    tanggal: row.tanggal || row.created_at || null,
    customer: row.customer || '-',
    produk: row.produk || '-',
    qty: Number(row.qty) || 0,
    total: Number(row.total) || 0,
    dp: Number(detail?.dp) || 0,
    status: row.status || 'Menunggu Konfirmasi',
    keterangan: detail?.keterangan || '',
    gambar: detail?.gambar || '',
  };
}

// GET: membaca semua pesanan beserta detailnya
export async function GET() {
  try {
    const rows = await prisma.pesanan.findMany({
      orderBy: { id: 'desc' },
      include: { detailPesanan: true },
    });

    return NextResponse.json(serializeBigInt(rows.map(formatPesanan)));
  } catch (error) {
    console.error('GET /api/pesanan error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal mengambil data pesanan dari database.' },
      { status: 500 }
    );
  }
}

// POST: Simpan ke tabel pesanan DAN detail_pesanan sekaligus
export async function POST(request) {
  try {
    const body = await request.json();

    const customer = String(body?.customer || '').trim();
    const produk = String(body?.produk || body?.product || '').trim();
    const qty = Number(body?.qty);
    const total = Number(body?.total);
    const status = String(body?.status || 'Menunggu Konfirmasi').trim();
    const dp = Number(body?.dp) || 0;
    const skema_bayar = String(body?.skema_bayar || 'dp').trim();
    const wa = String(body?.wa || '').trim();
    const bahan = String(body?.bahan || '').trim();
    const keterangan = String(body?.keterangan || '').trim();
    const gambar = String(body?.gambar || '').trim();

    // --- VALIDASI ---
    if (!customer) {
      return NextResponse.json({ error: 'Nama customer / instansi wajib diisi.' }, { status: 400 });
    }
    if (!produk) {
      return NextResponse.json({ error: 'Produk wajib dipilih.' }, { status: 400 });
    }
    if (!Number.isInteger(qty) || qty < 1) {
      return NextResponse.json({ error: 'Jumlah pesanan minimal 1 pcs.' }, { status: 400 });
    }
    if (!Number.isFinite(total) || total <= 0) {
      return NextResponse.json({ error: 'Total harga harus lebih dari 0.' }, { status: 400 });
    }

    const allowedStatuses = [
      'Menunggu Konfirmasi', 'Menunggu DP', 'Produksi', 'Menunggu Pelunasan', 'Selesai',
    ];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: 'Status pesanan tidak valid.' }, { status: 400 });
    }

    // --- SIMPAN KE DATABASE (TRANSAKSI) ---
    const created = await prisma.$transaction(async (tx) => {
      // 1. Generate kode_order
      const latest = await tx.pesanan.findFirst({
        orderBy: { id: 'desc' },
        select: { id: true, kode_order: true },
      });

      const lastCodeNumber = Number(
        String(latest?.kode_order || '').match(/(\d+)$/)?.[1]
      );
      const sequence = Number.isFinite(lastCodeNumber) && lastCodeNumber > 0
        ? lastCodeNumber + 1
        : Number(latest?.id || 0) + 1;
      const kode_order = `RR-${String(sequence).padStart(3, '0')}`;

      // 2. Simpan ke tabel pesanan
      const pesananBaru = await tx.pesanan.create({
        data: {
          kode_order,
          tanggal: new Date(),
          customer,
          produk,
          qty,
          total,
          status,
        },
      });

      // 3. Simpan ke tabel detail_pesanan
      await tx.detailPesanan.create({
        data: {
          id_pesanan: pesananBaru.id,
          id_wa: wa,
          dp: dp,
          skema_bayar: skema_bayar,
          bahan: bahan,
          keterangan: keterangan,
          gambar: gambar,
        },
      });

      return pesananBaru;
    }, { isolationLevel: 'Serializable' });

    return NextResponse.json(
      serializeBigInt(formatPesanan(created)),
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/pesanan error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal menyimpan pesanan ke database.' },
      { status: 500 }
    );
  }
}