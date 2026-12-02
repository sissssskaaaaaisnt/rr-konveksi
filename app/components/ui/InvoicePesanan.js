'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Printer } from 'lucide-react';

const dummyData = {
  'RR-001': {
    kodeOrder: 'RR-001',
    customer: 'BEM UTM',
    wa: '6281234567890',
    produk: 'Almamater',
    qty: 50,
    total: 6500000,
    dp: 3250000,
    status: 'Produksi',
    tanggal: '20 Nov 2026',
    bahan: 'American Drill',
    keterangan: 'Bordir logo BEM di dada kiri, nama di punggung. Warna Navy.',
  },
  'RR-002': {
    kodeOrder: 'RR-002',
    customer: 'Aisyah',
    wa: '6281298765432',
    produk: 'PDH Basic',
    qty: 12,
    total: 1140000,
    dp: 1140000,
    status: 'Selesai',
    tanggal: '18 Nov 2026',
    bahan: 'Japan Drill',
    keterangan: 'Seragam dinas harian warna abu-abu, tanpa bordir.',
  },
  'RR-003': {
    kodeOrder: 'RR-003',
    customer: 'HIMA SI',
    wa: '6285612345678',
    produk: 'Jaket Custom',
    qty: 25,
    total: 4125000,
    dp: 2000000,
    status: 'Menunggu Pelunasan',
    tanggal: '17 Nov 2026',
    bahan: 'Milky Taslan',
    keterangan: 'Jaket bomber, furing hyget, warna hitam.',
  },
  'RR-004': {
    kodeOrder: 'RR-004',
    customer: 'Dina',
    wa: '6289987654321',
    produk: 'Polo Shirt',
    qty: 20,
    total: 1500000,
    dp: 500000,
    status: 'Menunggu DP',
    tanggal: '15 Nov 2026',
    bahan: 'Lacoste',
    keterangan: 'Polo shirt warna merah maroon, bordir logo komunitas.',
  },
  'RR-005': {
    kodeOrder: 'RR-005',
    customer: 'BEM FEB',
    wa: '6281122334455',
    produk: 'PDH Basic',
    qty: 40,
    total: 3800000,
    dp: 0,
    status: 'Menunggu Konfirmasi',
    tanggal: '14 Nov 2026',
    bahan: 'Nagata Drill',
    keterangan: 'Belum ada detail desain, menunggu konfirmasi customer.',
  },
};

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(angka) || 0));
}

function LembarCetak({ data, id, role, tanggalCetak }) {
  const qty = Math.max(1, Number(data.qty) || 1);
  const total = Math.max(0, Number(data.total) || 0);
  const dp = Math.max(0, Number(data.dp) || 0);
  const sisa = Math.max(0, total - dp);
  const satuan = Math.round(total / qty);

  return (
    <div className="bg-white p-6 text-slate-900">
      {/* Header Simpel Ala Laporan */}
      <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            RR KONVEKSI · {role === 'owner' ? 'OWNER' : 'ADMIN'}
          </p>
          <h1 className="text-xl font-black uppercase text-slate-950">INVOICE PESANAN</h1>
          <p className="mt-0.5 text-xs text-slate-700">
            No. Order: <strong>{data.kodeOrder || id}</strong> · Tgl Order:{' '}
            <strong>{data.tanggal}</strong> · Tgl Cetak: {tanggalCetak}
          </p>
        </div>
        <img
          src="/images/LOGO RR CORP.png"
          alt="Logo RR Konveksi"
          className="h-11 w-auto shrink-0 object-contain"
        />
      </div>

      {/* Data Pencatatan */}
      <table className="mt-4 w-full border-collapse border border-slate-400 text-xs">
        <tbody>
          <tr className="border-b border-slate-300">
            <th className="w-32 border-r border-slate-300 bg-slate-50 px-2.5 py-1.5 text-left font-bold">
              Pelanggan
            </th>
            <td className="border-r border-slate-300 px-2.5 py-1.5 font-semibold">
              {data.customer}
            </td>
            <th className="w-28 border-r border-slate-300 bg-slate-50 px-2.5 py-1.5 text-left font-bold">
              No. WA
            </th>
            <td className="px-2.5 py-1.5">{data.wa}</td>
          </tr>
          <tr>
            <th className="border-r border-slate-300 bg-slate-50 px-2.5 py-1.5 text-left font-bold">
              Status
            </th>
            <td className="border-r border-slate-300 px-2.5 py-1.5 font-bold">{data.status}</td>
            <th className="border-r border-slate-300 bg-slate-50 px-2.5 py-1.5 text-left font-bold">
              Bahan
            </th>
            <td className="px-2.5 py-1.5">{data.bahan || '-'}</td>
          </tr>
        </tbody>
      </table>

      {/* Rincian Barang */}
      <table className="mt-4 w-full border-collapse border border-slate-400 text-xs">
        <thead>
          <tr className="border-b border-slate-400 bg-slate-100">
            <th className="border-r border-slate-300 px-2.5 py-1.5 text-left font-bold">Produk</th>
            <th className="border-r border-slate-300 px-2.5 py-1.5 text-left font-bold">Bahan</th>
            <th className="border-r border-slate-300 px-2.5 py-1.5 text-right font-bold">Qty</th>
            <th className="border-r border-slate-300 px-2.5 py-1.5 text-right font-bold">Satuan</th>
            <th className="px-2.5 py-1.5 text-right font-bold">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border-r border-slate-300 px-2.5 py-2 font-semibold">{data.produk}</td>
            <td className="border-r border-slate-300 px-2.5 py-2">{data.bahan || '-'}</td>
            <td className="border-r border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {qty} pcs
            </td>
            <td className="border-r border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {formatRupiah(satuan)}
            </td>
            <td className="px-2.5 py-2 text-right font-bold tabular-nums">{formatRupiah(total)}</td>
          </tr>
        </tbody>
      </table>

      {/* Catatan */}
      {data.keterangan && (
        <div className="mt-3 border border-slate-300 px-2.5 py-2 text-xs">
          <span className="font-bold">Catatan: </span>
          <span>{data.keterangan}</span>
        </div>
      )}

      {/* Rekap Pembayaran */}
      <table className="mt-4 w-full border-collapse border border-slate-400 text-xs">
        <tbody>
          <tr className="border-b border-slate-300">
            <td className="px-2.5 py-1.5 font-medium">Total Pesanan</td>
            <td className="px-2.5 py-1.5 text-right font-bold tabular-nums">
              {formatRupiah(total)}
            </td>
          </tr>
          <tr className="border-b border-slate-300">
            <td className="px-2.5 py-1.5 font-medium">DP Masuk</td>
            <td className="px-2.5 py-1.5 text-right tabular-nums">{formatRupiah(dp)}</td>
          </tr>
          <tr className="bg-slate-50">
            <td className="px-2.5 py-2 font-black">Sisa Tagihan</td>
            <td className="px-2.5 py-2 text-right font-black tabular-nums">
              {sisa > 0 ? formatRupiah(sisa) : 'LUNAS'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Tanda Tangan Owner */}
      <div className="mt-8 flex justify-end">
        <div className="w-48 text-center text-xs text-slate-800">
          <p>Mengetahui,</p>
          <p className="font-bold text-slate-950">Owner · RR Konveksi</p>
          <div className="h-16" />
          <p className="border-t border-slate-800 pt-1 font-extrabold text-slate-950">Ryan</p>
        </div>
      </div>
    </div>
  );
}

export default function InvoicePesanan({ role = 'admin' }) {
  const params = useParams();
  const router = useRouter();
  const id = params?.id || 'RR-001';
  const [mounted, setMounted] = useState(false);

  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const [invoiceData, setInvoiceData] = useState({
    ...(dummyData[id] || dummyData['RR-001']),
    kodeOrder: (dummyData[id] || dummyData['RR-001']).kodeOrder || id,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    const fallback = {
      ...(dummyData[id] || dummyData['RR-001']),
      kodeOrder: (dummyData[id] || dummyData['RR-001']).kodeOrder || id,
    };
    setInvoiceData(fallback);

    async function loadOrder() {
      try {
        const res = await fetch(`/api/pesanan/${id}`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        const row = json?.data || json;
        if (!active || !row || typeof row !== 'object') return;

        setInvoiceData({
          ...fallback,
          kodeOrder:
            row.kode_order || row.kode || row.nomor_order || row.order_code || fallback.kodeOrder || id,
          customer: row.customer || fallback.customer,
          wa: row.wa || fallback.wa,
          produk: row.produk || row.product || fallback.produk,
          qty: Number(row.qty) || fallback.qty,
          total: Number(row.total) || fallback.total,
          dp: Number(row.dp) || fallback.dp,
          status: row.status || fallback.status,
          tanggal: row.tanggal
            ? new Date(row.tanggal).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : fallback.tanggal,
          bahan: row.bahan || fallback.bahan,
          keterangan: row.keterangan || fallback.keterangan,
        });
      } catch {
        // Pakai fallback jika API belum siap
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <style jsx global>{`
        .portal-print-only {
          display: none;
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          body > *:not(.portal-print-only) {
            display: none !important;
          }

          .portal-print-only {
            display: block !important;
            width: 100% !important;
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* Tombol Navigasi & Cetak */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#014871] hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#014871] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#2c6a8a]"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Cetak Invoice</span>
        </button>
      </div>

      {/* Tampilan di Layar */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs print:hidden">
        <LembarCetak data={invoiceData} id={id} role={role} tanggalCetak={tanggalCetak} />
      </div>

      {/* Hasil Cetak Bersih di Root Body (Tanpa Sidebar / Wrapper Numpuk) */}
      {mounted &&
        createPortal(
          <div className="portal-print-only">
            <LembarCetak data={invoiceData} id={id} role={role} tanggalCetak={tanggalCetak} />
          </div>,
          document.body
        )}
    </div>
  );
}