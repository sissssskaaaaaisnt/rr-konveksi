'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Printer,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const allOrders = [
  { id: 'RR-001', tanggal: '2026-10-01', customer: 'Aisyah', produk: 'PDH Basic', qty: 15, total: 1425000, status: 'Selesai' },
  { id: 'RR-002', tanggal: '2026-10-02', customer: 'BEM UTM', produk: 'Jaket Custom', qty: 30, total: 4950000, status: 'Selesai' },
  { id: 'RR-004', tanggal: '2026-10-04', customer: 'Dina', produk: 'Polo Shirt', qty: 12, total: 900000, status: 'Selesai' },
  { id: 'RR-008', tanggal: '2026-10-06', customer: 'HIMA Akuntansi', produk: 'Jaslab', qty: 18, total: 2610000, status: 'Selesai' },
  { id: 'RR-011', tanggal: '2026-09-15', customer: 'BEM FEB', produk: 'PDH Basic', qty: 25, total: 2375000, status: 'Selesai' },
  { id: 'RR-012', tanggal: '2026-09-20', customer: 'HMJ TI', produk: 'Almamater', qty: 35, total: 5425000, status: 'Selesai' },
  { id: 'RR-013', tanggal: '2026-09-28', customer: 'Karawitan', produk: 'T-Shirt / Kaos', qty: 40, total: 2600000, status: 'Selesai' },
  { id: 'RR-014', tanggal: '2026-08-10', customer: 'UKM Basket', produk: 'Jaket Custom', qty: 20, total: 3300000, status: 'Selesai' },
];

const MONTHS = [
  { value: 'all', label: 'Semua Bulan' },
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

function formatTanggal(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function LaporanUI({ role = 'admin' }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setIsLoading(false);
  }, [router]);

  const availableYears = useMemo(() => {
    const years = new Set(allOrders.map((o) => o.tanggal.slice(0, 4)));
    return ['all', ...Array.from(years).sort().reverse()];
  }, []);

  const filteredOrders = useMemo(() => {
    let result = allOrders.filter((o) => o.status === 'Selesai');
    if (selectedYear !== 'all') {
      result = result.filter((o) => o.tanggal.startsWith(selectedYear));
    }
    if (selectedMonth !== 'all') {
      result = result.filter((o) => o.tanggal.slice(5, 7) === selectedMonth);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((o) =>
        `${o.id} ${o.customer} ${o.produk}`.toLowerCase().includes(q)
      );
    }
    return result.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  }, [selectedMonth, selectedYear, search]);

  const totalRevenue = filteredOrders.reduce((s, o) => s + o.total, 0);
  const totalQty = filteredOrders.reduce((s, o) => s + o.qty, 0);
  const avgOrder =
    filteredOrders.length > 0 ? Math.round(totalRevenue / filteredOrders.length) : 0;

  const periodeLabel = useMemo(() => {
    if (selectedMonth === 'all' && selectedYear === 'all') return 'Semua Periode';
    const monthLabel = MONTHS.find((m) => m.value === selectedMonth)?.label;
    if (selectedMonth === 'all') return `Tahun ${selectedYear}`;
    if (selectedYear === 'all') return `Bulan ${monthLabel}`;
    return `${monthLabel} ${selectedYear}`;
  }, [selectedMonth, selectedYear]);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Memuat data laporan...
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 print:space-y-0">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 14mm;
          }
          html, body, main {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            color: #000000 !important;
          }
          aside, header, .no-print {
            display: none !important;
          }
          .print-report {
            display: block !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* HEADER & TOMBOL PRINT (LAYAR SAJA) */}
      <div className="no-print flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <FileText className="h-5 w-5 text-[#014871]" />
            {role === 'owner' ? 'Laporan Keuntungan & Transaksi' : 'Laporan Transaksi'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Rekapitulasi bulanan/tahunan pesanan berstatus Selesai · <strong>{periodeLabel}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-[#014871] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2c6a8a]"
        >
          <Printer className="h-4 w-4" /> Cetak Laporan (PDF)
        </button>
      </div>

      {/* FILTER BULAN & TAHUN (LAYAR SAJA) */}
      <div className="no-print rounded-2xl border border-white/60 bg-white/75 p-4 shadow-sm backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <Filter className="h-4 w-4 text-[#014871]" /> Periode:
            </div>

            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Pilih bulan laporan"
                className="appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3 pr-9 text-sm font-semibold text-slate-700 outline-none focus:border-[#014871]"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Pilih tahun laporan"
                className="appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3 pr-9 text-sm font-semibold text-slate-700 outline-none focus:border-[#014871]"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y === 'all' ? 'Semua Tahun' : y}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pesanan..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 outline-none focus:border-[#014871]"
            />
          </div>
        </div>
      </div>

      {/* RINGKASAN STATISTIK (LAYAR SAJA) */}
      <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Pesanan', value: filteredOrders.length, sub: 'selesai' },
          { label: 'Total Pemasukan', value: formatRupiah(totalRevenue), sub: 'dari order selesai' },
          { label: 'Total Qty', value: `${totalQty} pcs`, sub: 'seragam diproduksi' },
          { label: 'Rata-rata / Order', value: formatRupiah(avgOrder), sub: 'per pesanan' },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-white/60 bg-white/75 p-5 shadow-sm backdrop-blur-md"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {s.label}
            </p>
            <h3 className="mt-1.5 text-xl font-extrabold text-[#014871]">{s.value}</h3>
            <p className="mt-0.5 text-[11px] text-slate-400">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* TABEL RINGKASAN DI LAYAR (LAYAR SAJA) */}
      <div className="no-print overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-900">
            Rekap Transaksi ({periodeLabel})
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            {filteredOrders.length} transaksi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">No. Transaksi</th>
                <th className="px-6 py-3.5">Tanggal</th>
                <th className="px-6 py-3.5">Pelanggan</th>
                <th className="px-6 py-3.5">Produk</th>
                <th className="px-6 py-3.5 text-right">Qty</th>
                <th className="px-6 py-3.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((o) => (
                  <tr key={o.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-bold text-[#014871]">{o.id}</td>
                    <td className="px-6 py-3.5 text-slate-600">{formatTanggal(o.tanggal)}</td>
                    <td className="px-6 py-3.5 font-medium text-slate-900">{o.customer}</td>
                    <td className="px-6 py-3.5 text-slate-700">{o.produk}</td>
                    <td className="px-6 py-3.5 text-right text-slate-700">{o.qty} pcs</td>
                    <td className="px-6 py-3.5 text-right font-bold text-slate-900">
                      {formatRupiah(o.total)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-400">
                    Tidak ada transaksi selesai pada periode ini.
                  </td>
                </tr>
              )}
            </tbody>
            {filteredOrders.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                  <td colSpan={4} className="px-6 py-3.5 text-right">
                    TOTAL
                  </td>
                  <td className="px-6 py-3.5 text-right">{totalQty} pcs</td>
                  <td className="px-6 py-3.5 text-right text-[#014871]">
                    {formatRupiah(totalRevenue)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* DOKUMEN LAPORAN BULANAN / TAHUNAN (KHUSUS CETAK / PRINT) */}
      <div className="print-report hidden text-black">
        {/* Kop / Judul Laporan */}
        <div className="border-b-2 border-black pb-3 text-center">
          <p className="text-xs font-bold uppercase tracking-widest">RR Konveksi</p>
          <h1 className="mt-1 text-xl font-extrabold uppercase tracking-wide">
            Laporan Rekapitulasi Transaksi Penjualan
          </h1>
          <p className="mt-1 text-xs">
            Jl. Raya Telang, Bangkalan, Madura · WA: 0852-3140-4820
          </p>
        </div>

        {/* Metadata Periode */}
        <div className="mt-4 mb-4 flex flex-wrap justify-between gap-2 text-xs">
          <div>
            <p>
              <strong>Periode Laporan:</strong> {periodeLabel}
            </p>
            <p className="mt-0.5">
              <strong>Status Data:</strong> Pesanan Selesai
            </p>
          </div>
          <div className="text-right">
            <p>
              <strong>Tanggal Cetak:</strong>{' '}
              {new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="mt-0.5">
              <strong>Jumlah Transaksi:</strong> {filteredOrders.length} transaksi
            </p>
          </div>
        </div>

        {/* Tabel Laporan */}
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-10 border border-black px-2 py-2 text-center font-bold">No</th>
              <th className="border border-black px-2 py-2 font-bold">No. Transaksi</th>
              <th className="border border-black px-2 py-2 font-bold">Tanggal</th>
              <th className="border border-black px-2 py-2 font-bold">Pelanggan</th>
              <th className="border border-black px-2 py-2 font-bold">Produk</th>
              <th className="border border-black px-2 py-2 text-right font-bold">Qty</th>
              <th className="border border-black px-2 py-2 text-right font-bold">Total</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((o, idx) => (
                <tr key={o.id}>
                  <td className="border border-black px-2 py-1.5 text-center">{idx + 1}</td>
                  <td className="border border-black px-2 py-1.5 font-semibold">{o.id}</td>
                  <td className="border border-black px-2 py-1.5">{formatTanggal(o.tanggal)}</td>
                  <td className="border border-black px-2 py-1.5">{o.customer}</td>
                  <td className="border border-black px-2 py-1.5">{o.produk}</td>
                  <td className="border border-black px-2 py-1.5 text-right">{o.qty} pcs</td>
                  <td className="border border-black px-2 py-1.5 text-right">
                    {formatRupiah(o.total)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="border border-black px-3 py-6 text-center">
                  Tidak ada transaksi selesai untuk periode {periodeLabel}.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold">
              <td colSpan={5} className="border border-black px-2 py-2 text-right">
                TOTAL PERIODE ({periodeLabel.toUpperCase()})
              </td>
              <td className="border border-black px-2 py-2 text-right">{totalQty} pcs</td>
              <td className="border border-black px-2 py-2 text-right">
                {formatRupiah(totalRevenue)}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* Tanda Tangan Pengesahan */}
        <div className="mt-12 flex justify-between px-4 text-xs">
          <div className="text-center">
            <p>Dibuat Oleh,</p>
            <div className="h-16" />
            <p className="border-t border-black px-6 pt-1 font-semibold">Admin RR Konveksi</p>
          </div>
          <div className="text-center">
            <p>Disetujui Oleh,</p>
            <div className="h-16" />
            <p className="border-t border-black px-6 pt-1 font-semibold">Owner RR Konveksi</p>
          </div>
        </div>
      </div>
    </div>
  );
}