'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom'; // <-- Tambahan untuk Portal
import {
  FileText,
  Printer,
  Search,
  Filter,
  ChevronDown,
  Plus,
  X,
  Save,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const KATEGORI_PENGELUARAN_BAHAN = [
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
  }).format(Number(n) || 0);
}

function formatTanggal(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminLaporanPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [search, setSearch] = useState('');

  // State untuk Portal Print
  const [mounted, setMounted] = useState(false);

  // Modal Tambah Pengeluaran Bahan Produksi
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    kategori: KATEGORI_PENGELUARAN_BAHAN[0],
    nominal: '',
    tanggal: todayInput(),
    keterangan: '',
    bukti: '',
  });

  useEffect(() => {
    setMounted(true); // Set mounted untuk Portal
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) {
      router.push('/login');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const role = String(parsed?.role || '').toUpperCase();
      if (role === 'OWNER') {
        router.push('/owner/laporan');
        return;
      }
      setUser(parsed);
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadData = async () => {
    if (!user) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (selectedMonth !== 'all') params.set('bulan', selectedMonth);
      if (selectedYear !== 'all') params.set('tahun', selectedYear);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/keuangan/pengeluaran?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          'x-user-role': String(user?.role || 'ADMIN').toUpperCase(),
        },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal memuat data dari database.');
      }
      setItems(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memuat data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user, selectedMonth, selectedYear, search]);

  const openModal = () => {
    setFormError('');
    setForm({
      kategori: KATEGORI_PENGELUARAN_BAHAN[0],
      nominal: '',
      tanggal: todayInput(),
      keterangan: '',
      bukti: '',
    });
    setModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nom = Number(form.nominal);
    if (!Number.isFinite(nom) || nom <= 0) {
      return setFormError('Nominal pengeluaran harus lebih dari 0.');
    }

    setSaving(true);
    try {
      const res = await fetch('/api/keuangan/pengeluaran', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': String(user?.role || 'ADMIN').toUpperCase(),
        },
        body: JSON.stringify({
          kategori: form.kategori,
          nominal: nom,
          tanggal: form.tanggal,
          keterangan: form.keterangan.trim(),
          bukti: form.bukti.trim() || null,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal menyimpan pengeluaran.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan pengeluaran.');
    } finally {
      setSaving(false);
    }
  };

  const availableYears = useMemo(() => {
    const years = new Set(
      items
        .map((i) => (i.tanggal ? String(i.tanggal).slice(0, 4) : ''))
        .filter(Boolean)
    );
    return ['all', ...Array.from(years).sort().reverse()];
  }, [items]);

  const totalPengeluaran = useMemo(
    () => items.reduce((s, o) => s + (Number(o.nominal) || 0), 0),
    [items]
  );

  const avgTransaksi = useMemo(
    () => (items.length > 0 ? Math.round(totalPengeluaran / items.length) : 0),
    [items, totalPengeluaran]
  );

  const periodeLabel = useMemo(() => {
    if (selectedMonth === 'all' && selectedYear === 'all') return 'Semua Periode';
    const monthLabel = MONTHS.find((m) => m.value === selectedMonth)?.label;
    if (selectedMonth === 'all') return `Tahun ${selectedYear}`;
    if (selectedYear === 'all') return `Bulan ${monthLabel}`;
    return `${monthLabel} ${selectedYear}`;
  }, [selectedMonth, selectedYear]);

  if (isLoading && !user) {
    return (
      <div className="p-10 text-center text-sm text-slate-600">
        Memuat data laporan...
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 text-slate-900 print:space-y-0">
      {/* CSS PRINT YANG SUDAH DIOPTIMASI */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          
          /* Sembunyikan seluruh isi body (termasuk Sidebar dari layout.js) */
          body * {
            visibility: hidden;
          }

          /* Tampilkan HANYA elemen laporan (print-report) dan isinya */
          .print-report, .print-report * {
            visibility: visible;
          }

          /* Posisikan laporan di pojok kiri atas kertas */
          .print-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            display: block !important;
            background: white !important;
          }

          /* Pastikan tabel tidak meluber ke kanan */
          .print-report table {
            width: 100% !important;
            table-layout: auto !important;
            word-break: break-word !important;
          }
        }
      `}</style>

      {/* HEADER + TOMBOL AKSI */}
      <div className="no-print flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
            Laporan Pengeluaran Bahan Produksi
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Rekapitulasi pengeluaran bahan produksi yang dicatat Admin ({periodeLabel}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#014871] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#2c6a8a]"
          >
            <Plus className="h-4 w-4" /> Tambah Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
          >
            <Printer className="h-4 w-4 text-[#014871]" /> Export / Cetak PDF
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="no-print rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Filter className="h-4 w-4 text-[#014871]" /> Periode:
            </div>

            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-slate-900 outline-none transition focus:border-[#014871]"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value} className="bg-white text-slate-900">
                    {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-slate-900 outline-none transition focus:border-[#014871]"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y} className="bg-white text-slate-900">
                    {y === 'all' ? 'Semua Tahun' : y}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>

            {(selectedMonth !== 'all' || selectedYear !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth('all');
                  setSelectedYear('all');
                  setSearch('');
                }}
                className="text-xs font-semibold text-[#014871] hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, kategori, keterangan..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#014871]"
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="no-print rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* RINGKASAN 3 KARTU */}
      <div className="no-print grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Transaksi', value: items.length, sub: 'pengeluaran bahan produksi' },
          {
            label: 'Total Pengeluaran',
            value: formatRupiah(totalPengeluaran),
            sub: 'bahan produksi admin',
          },
          {
            label: 'Rata-rata / Transaksi',
            value: formatRupiah(avgTransaksi),
            sub: 'per catatan pengeluaran',
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {s.label}
            </p>
            <h3 className="mt-1.5 text-xl font-extrabold text-slate-900">{s.value}</h3>
            <p className="mt-0.5 text-[11px] text-slate-500">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* TABEL LAPORAN (TAMPILAN WEB) */}
      <div className="no-print overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Mengambil data dari database...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Kode</th>
                    <th className="px-5 py-3.5 font-bold">Tanggal</th>
                    <th className="px-5 py-3.5 font-bold">Kategori</th>
                    <th className="px-5 py-3.5 font-bold">Keterangan</th>
                    <th className="px-5 py-3.5 text-right font-bold">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((o) => (
                    <tr key={o.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-[#014871]">
                        {o.kode || `#${o.id}`}
                      </td>
                      <td className="px-5 py-3.5">{formatTanggal(o.tanggal)}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{o.kategori}</td>
                      <td className="px-5 py-3.5">{o.keterangan || '-'}</td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-slate-900">
                        {formatRupiah(o.nominal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {items.length > 0 && (
                  <tfoot className="border-t-2 border-slate-200 bg-slate-50">
                    <tr>
                      <td colSpan={4} className="px-5 py-3.5 text-right font-bold text-slate-900">
                        TOTAL PENGELUARAN
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-[#014871]">
                        {formatRupiah(totalPengeluaran)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {items.length === 0 && (
              <div className="p-10 text-center">
                <Search className="mx-auto h-10 w-10 text-slate-300" strokeWidth={1.5} />
                <p className="mt-3 text-xs font-bold text-slate-700">
                  Belum ada catatan pengeluaran bahan produksi di periode ini.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* VERSI CETAK / PRINT MENGGUNAKAN PORTAL */}
      {mounted && createPortal(
        <div className="print-report hidden text-black font-sans">
          {/* HEADER */}
          <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-slate-600">RR KONVEKSI · ADMIN</p>
              <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-tight text-black">
                Laporan Pengeluaran Bahan
              </h1>
              <p className="mt-1 text-xs text-slate-700">
                Jl. Raya Telang, Bangkalan, Madura · WA: 0852-3140-4820
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold text-[#014871] tracking-tighter">RR</div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Konveksi</p>
            </div>
          </div>

          {/* INFO LAPORAN */}
          <div className="mb-6 flex justify-between text-xs text-slate-800">
            <div className="space-y-1">
              <p><span className="inline-block w-24 font-semibold">Periode</span>: {periodeLabel}</p>
              <p><span className="inline-block w-24 font-semibold">Kelompok</span>: Bahan Produksi (Admin)</p>
              <p><span className="inline-block w-24 font-semibold">Total Transaksi</span>: {items.length} transaksi</p>
            </div>
            <div className="space-y-1 text-right">
              <p><span className="font-semibold">Tanggal Cetak</span>: {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              <p><span className="font-semibold">Dicetak Oleh</span>: {user?.nama || 'Admin'}</p>
            </div>
          </div>

          {/* TABEL UTAMA PRINT */}
          <table className="w-full border-collapse text-left text-xs mb-6">
            <thead>
              <tr className="bg-slate-50 border border-black">
                <th className="border border-black px-3 py-2 font-bold text-center w-10">No</th>
                <th className="border border-black px-3 py-2 font-bold">Kode</th>
                <th className="border border-black px-3 py-2 font-bold">Tanggal</th>
                <th className="border border-black px-3 py-2 font-bold">Kategori</th>
                <th className="border border-black px-3 py-2 font-bold">Keterangan</th>
                <th className="border border-black px-3 py-2 font-bold text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? (
                items.map((o, idx) => (
                  <tr key={o.id} className="border border-black">
                    <td className="border border-black px-3 py-2 text-center">{idx + 1}</td>
                    <td className="border border-black px-3 py-2 font-semibold">{o.kode || `#${o.id}`}</td>
                    <td className="border border-black px-3 py-2">{formatTanggal(o.tanggal)}</td>
                    <td className="border border-black px-3 py-2">{o.kategori}</td>
                    <td className="border border-black px-3 py-2 break-words">{o.keterangan || '-'}</td>
                    <td className="border border-black px-3 py-2 text-right">{formatRupiah(o.nominal)}</td>
                  </tr>
                ))
              ) : (
                <tr className="border border-black">
                  <td colSpan={6} className="border border-black px-3 py-8 text-center text-slate-500 italic">
                    Tidak ada data pengeluaran pada periode {periodeLabel}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* RINGKASAN TOTAL */}
          <div className="flex justify-end mb-12">
            <div className="w-1/2 border border-black text-xs">
              <div className="flex justify-between border-b border-black px-4 py-2">
                <span className="font-semibold">Total Pengeluaran</span>
                <span className="font-semibold">{formatRupiah(totalPengeluaran)}</span>
              </div>
              <div className="flex justify-between bg-slate-50 px-4 py-2">
                <span className="font-bold uppercase tracking-wide">Total Akhir</span>
                <span className="font-extrabold">{formatRupiah(totalPengeluaran)}</span>
              </div>
            </div>
          </div>

          {/* TANDA TANGAN */}
          <div className="mt-16 flex justify-end pr-8">
            <div className="text-center text-xs">
              <p className="mb-1">Mengetahui,</p>
              <p className="font-bold mb-16">Owner · RR Konveksi</p>
              <p className="border-t border-black pt-1 font-semibold inline-block px-8">
                Ryan
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL TAMBAH PENGELUARAN */}
      {modalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !saving && setModalOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Tambah Pengeluaran Bahan
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori Bahan
                </label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
                >
                  {KATEGORI_PENGELUARAN_BAHAN.map((k) => (
                    <option key={k} value={k} className="bg-white text-slate-900">
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.nominal}
                    onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Bukti Transaksi (Opsional)
                </label>
                <input
                  type="text"
                  value={form.bukti}
                  onChange={(e) => setForm({ ...form, bukti: e.target.value })}
                  placeholder="Link atau nama file bukti"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Catatan pengeluaran bahan"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600">{formError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#014871] px-4 py-2 text-xs font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}