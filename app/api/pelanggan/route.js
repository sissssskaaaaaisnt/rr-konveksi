
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function normalizeWa(raw = '') {
  const digits = String(raw || '').replace(/[^0-9]/g, '');

  if (!digits) return '';

  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }

  return digits;
}

export async function GET() {
  try {
    const rows = await prisma.pesanan.findMany({
      orderBy: [
        { tanggal: 'desc' },
        { id: 'desc' },
      ],
    });

    const groupedMap = new Map();

    for (const row of rows) {
      const namaCustomer =
        String(row.customer || '').trim() || 'Pelanggan Tanpa Nama';

      const key = namaCustomer.toLowerCase();

      const tanggalOrder = row.tanggal || row.created_at || null;

      const kodeTampil = row.kode_order || String(row.id);

      // BigInt dikonversi menjadi string
      const rawId = String(row.id);

      // Gunakan kolom WhatsApp jika tersedia di Prisma
      const waValue = normalizeWa(
        row.wa || row.no_wa || row.telepon || ''
      );

      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          id: rawId,
          nama: namaCustomer,
          noWa: waValue,
          totalPesanan: 0,
          terakhirPesan: tanggalOrder,
          riwayat: [],
        });
      }

      const current = groupedMap.get(key);

      current.totalPesanan += 1;

      if (!current.noWa && waValue) {
        current.noWa = waValue;
      }

      if (
        tanggalOrder &&
        (
          !current.terakhirPesan ||
          new Date(tanggalOrder) > new Date(current.terakhirPesan)
        )
      ) {
        current.terakhirPesan = tanggalOrder;
      }

      current.riwayat.push({
        id: rawId,
        kodeOrder: kodeTampil,
        produk: row.produk || '-',
        qty: Number(row.qty) || 0,
        total: Number(row.total) || 0,
        tanggal: tanggalOrder,
        status: row.status || 'Menunggu Pelunasan',
      });
    }

    const result = Array.from(groupedMap.values());

    return NextResponse.json(result);

  } catch (error) {
    console.error('GET /api/pelanggan error:', error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          'Gagal mengambil data pelanggan dari database',
      },
      { status: 500 }
    );
  }
}
