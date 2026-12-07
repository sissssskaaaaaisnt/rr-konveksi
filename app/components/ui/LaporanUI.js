'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Printer, Search, Filter, ChevronDown, FileText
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsLoading(false);
  }, [router]);

  const availableYears = useMemo(() => {
    const years = new Set(allOrders.map((o) => o.tanggal.slice(0, 4)));
    return ['all', ...Array.from(years).sort().reverse()];
  }, []);

  const filteredOrders = useMemo(() => {
    let result = allOrders.filter((o) => o.status === 'Selesai');
    if (selectedYear !== 'all') result = result.filter((o) => o.tanggal.startsWith(selectedYear));
    if (selectedMonth !== 'all') result = result.filter((o) => o.tanggal.slice(5, 7) === selectedMonth);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((o) => `${o.id} ${o.customer} ${o.produk}`.toLowerCase().includes(q));
    }
    return result.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  }, [selectedMonth, selectedYear, search]);

  const totalRevenue = filteredOrders.reduce((s, o) => s + o.total, 0);
  const totalQty = filteredOrders.reduce((s, o) => s + o.qty, 0);
  const avgOrder = filteredOrders.length > 0 ? Math.round(totalRevenue / filteredOrders.length) : 0;

  const periodeLabel = useMemo(() => {
    if (selectedMonth === 'all' && selectedYear === 'all') return 'Semua Periode';
    const monthLabel = MONTHS.find((m) => m.value === selectedMonth)?.label;
    if (selectedMonth === 'all') return `Tahun ${selectedYear}`;
    if (selectedYear === 'all') return `Bulan ${monthLabel}`;
    return `${monthLabel} ${selectedYear}`;
  }, [selectedMonth, selectedYear]);

  if (isLoading) {
    return <div className="p-8 text-center text-xs font-medium text-slate-500">Memuat data laporan...</div>;
  }

  return (
    <div className="w-full space-y-4 text-slate-900 print:space-y-0">
      
      {/* CSS PRINT */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 15mm; }
          body * { visibility: hidden; }
          .print-report, .print-report * { visibility: visible; }
          .print-report {
            position: absolute; left: 0; top: 0;
            width: 100% !important; display: block !important; background: white !important;
          }
          .print-report table { width: 100% !important; table-layout: auto !important; word-break: break-word !important; }
        }
      `}</style>

      {/* HEADER & FILTER (Disatukan dalam satu baris putih) */}
      <div className="no-print bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-center justify-between">
        <div className="w-full lg:w-auto">
          <h2 className="text-sm font-bold text-slate-900">{role === 'owner' ? 'Laporan Transaksi' : 'Laporan Transaksi'}</h2>
          <p className="text-[10px] text-slate-500 mt-0.5">Periode: {periodeLabel}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#014871]"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#014871]"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>{y === 'all' ? 'Semua Tahun' : y}</option>
            ))}
          </select>
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pesanan..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-700 outline-none focus:border-[#014871]"
            />
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#014871] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2c6a8a] transition"
        >
          <Printer className="h-3.5 w-3.5" /> Cetak PDF
        </button>
      </div>

      {/* RINGKASAN KARTU */}
      <div className="no-print grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Pesanan</p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">{filteredOrders.length}</h3>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Pemasukan</p>
          <h3 className="mt-1 text-lg font-extrabold text-[#014871] truncate">{formatRupiah(totalRevenue)}</h3>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Qty</p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">{totalQty} pcs</h3>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Rata-rata / Order</p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900 truncate">{formatRupiah(avgOrder)}</h3>
        </div>
      </div>

      {/* TABEL WEB */}
      <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase text-[10px] text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-bold">No. Transaksi</th>
                <th className="px-4 py-2.5 font-bold">Tanggal</th>
                <th className="px-4 py-2.5 font-bold">Pelanggan</th>
                <th className="px-4 py-2.5 font-bold">Produk</th>
                <th className="px-4 py-2.5 text-right font-bold">Qty</th>
                <th className="px-4 py-2.5 text-right font-bold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-4 py-2.5 font-bold text-[#014871]">{o.id}</td>
                  <td className="px-4 py-2.5">{formatTanggal(o.tanggal)}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{o.customer}</td>
                  <td className="px-4 py-2.5 text-slate-500">{o.produk}</td>
                  <td className="px-4 py-2.5 text-right">{o.qty} pcs</td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900">{formatRupiah(o.total)}</td>
                </tr>
              ))}
            </tbody>
            {filteredOrders.length > 0 && (
              <tfoot className="border-t-2 border-slate-200 bg-slate-50">
                <tr>
                  <td colSpan={4} className="px-4 py-2.5 text-right font-bold text-slate-900">TOTAL</td>
                  <td className="px-4 py-2.5 text-right font-bold">{totalQty} pcs</td>
                  <td className="px-4 py-2.5 text-right font-extrabold text-[#014871]">{formatRupiah(totalRevenue)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* VERSI CETAK (PORTAL) */}
      {mounted && createPortal(
        <div className="print-report hidden text-black font-sans">
          <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-slate-600">RR KONVEKSI · ADMIN</p>
              <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-tight text-black">
                Laporan Rekapitulasi Transaksi
              </h1>
              <p className="mt-1 text-xs text-slate-700">Jl. Raya Telang, Bangkalan, Madura · WA: 0852-3140-4820</p>
            </div>
            <div className="text-right">
              <img src="/LOGO RR CORP.png" alt="Logo" className="h-12 w-auto object-contain" />
            </div>
          </div>

          <div className="mb-6 flex justify-between text-xs text-slate-800">
            <div className="space-y-1">
              <p><span className="inline-block w-24 font-semibold">Periode</span>: {periodeLabel}</p>
              <p><span className="inline-block w-24 font-semibold">Status</span>: Selesai</p>
            </div>
            <div className="space-y-1 text-right">
              <p><span className="font-semibold">Tanggal Cetak</span>: {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              <p><span className="font-semibold">Total Transaksi</span>: {filteredOrders.length} transaksi</p>
            </div>
          </div>

          <table className="w-full border-collapse text-left text-xs mb-6">
            <thead>
              <tr className="bg-slate-50 border border-black">
                <th className="border border-black px-3 py-2 font-bold text-center w-10">No</th>
                <th className="border border-black px-3 py-2 font-bold">No. Transaksi</th>
                <th className="border border-black px-3 py-2 font-bold">Tanggal</th>
                <th className="border border-black px-3 py-2 font-bold">Pelanggan</th>
                <th className="border border-black px-3 py-2 font-bold">Produk</th>
                <th className="border border-black px-3 py-2 font-bold text-right">Qty</th>
                <th className="border border-black px-3 py-2 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((o, idx) => (
                  <tr key={o.id} className="border border-black">
                    <td className="border border-black px-3 py-2 text-center">{idx + 1}</td>
                    <td className="border border-black px-3 py-2 font-semibold">{o.id}</td>
                    <td className="border border-black px-3 py-2">{formatTanggal(o.tanggal)}</td>
                    <td className="border border-black px-3 py-2">{o.customer}</td>
                    <td className="border border-black px-3 py-2">{o.produk}</td>
                    <td className="border border-black px-3 py-2 text-right">{o.qty} pcs</td>
                    <td className="border border-black px-3 py-2 text-right">{formatRupiah(o.total)}</td>
                  </tr>
                ))
              ) : (
                <tr className="border border-black">
                  <td colSpan={7} className="border border-black px-3 py-8 text-center text-slate-500 italic">
                    Tidak ada data transaksi pada periode {periodeLabel}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="flex justify-end mb-12">
            <div className="w-1/2 border border-black text-xs">
              <div className="flex justify-between bg-slate-50 px-4 py-2">
                <span className="font-bold uppercase tracking-wide">Total Pemasukan</span>
                <span className="font-extrabold">{formatRupiah(totalRevenue)}</span>
              </div>
            </div>
          </div>

          <div className="mt-16 flex justify-between px-4 text-xs">
            <div className="text-center">
              <p className="mb-1">Dibuat Oleh,</p>
              <div className="h-16" />
              <p className="border-t border-black pt-1 font-semibold inline-block px-8">Admin</p>
            </div>
            <div className="text-center">
              <p className="mb-1">Mengetahui,</p>
              <div className="h-16" />
              <p className="border-t border-black pt-1 font-semibold inline-block px-8">Ryan</p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}