'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Printer,
  ChevronDown,
  Filter,
  Plus,
  X,
  Save,
  Trash2,
} from 'lucide-react';

const KATEGORI_PEMASUKAN = [
  'Pembayaran DP',
  'Pembayaran cicilan',
  'Pelunasan pesanan',
  'Pemasukan lainnya',
];

const KATEGORI_PENGELUARAN_OWNER = [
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

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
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

function formatSignedRupiah(n, jenis) {
  const absFormatted = formatRupiah(Math.abs(Number(n) || 0));
  if (String(jenis || '').toUpperCase() === 'PENGELUARAN') {
    return `-${absFormatted}`;
  }
  return `+${absFormatted}`;
}

function formatTanggal(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseDateMs(val) {
  if (!val) return 0;
  const raw = String(val).trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw;
  const ms = new Date(normalized).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function compareTransactionsNewestFirst(a, b) {
  const dateDiff = parseDateMs(b?.tanggal) - parseDateMs(a?.tanggal);
  if (dateDiff !== 0) return dateDiff;

  const createdA = parseDateMs(a?.created_at || a?.createdAt || a?.updated_at);
  const createdB = parseDateMs(b?.created_at || b?.createdAt || b?.updated_at);
  if (createdB !== createdA) return createdB - createdA;

  const numA = Number(a?.id);
  const numB = Number(b?.id);
  if (Number.isFinite(numA) && Number.isFinite(numB) && numB !== numA) {
    return numB - numA;
  }

  return String(b?.kode || b?.id || '').localeCompare(String(a?.kode || a?.id || ''));
}

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

export default function OwnerLaporanKeuntunganPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [transactions, setTransactions] = useState([]);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [pjFilter, setPjFilter] = useState('ALL'); // 'ALL' | 'OWNER' | 'ADMIN'

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    jenis: 'PEMASUKAN',
    kategori: KATEGORI_PEMASUKAN[0],
    nominal: '',
    tanggal: todayInput(),
    keterangan: '',
    pesanan_id: '',
    bukti: '',
  });

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) {
      window.location.replace('/login');
      return;
    }
    try {
      const parsed = JSON.parse(u);
      if (String(parsed.role || '').toUpperCase() !== 'OWNER') {
        window.location.replace('/login');
        return;
      }
    } catch {
      window.location.replace('/login');
      return;
    }
    setIsLoading(false);
  }, []);

  const fetchTransactions = async () => {
    setErrorMsg('');
    try {
      const res = await fetch('/api/keuangan/laporan', {
        cache: 'no-store',
        headers: { 'x-user-role': 'OWNER' },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || 'Gagal memuat data keuangan.');
      setTransactions(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memuat data keuangan.');
    }
  };

  useEffect(() => {
    if (isLoading) return;
    fetchTransactions();
  }, [isLoading]);

  const availableYears = useMemo(() => {
    const years = new Set([new Date().getFullYear().toString()]);
    transactions.forEach((t) => {
      if (t.tanggal) {
        const y = new Date(t.tanggal).getFullYear().toString();
        if (y) years.add(y);
      }
    });
    return Array.from(years).sort().reverse();
  }, [transactions]);

  const txTahunIni = useMemo(() => {
    return transactions.filter((t) => {
      if (!t.tanggal) return false;
      return new Date(t.tanggal).getFullYear().toString() === selectedYear;
    });
  }, [transactions, selectedYear]);

  const dataPerBulan = useMemo(() => {
    return MONTHS_SHORT.map((label, idx) => {
      const monthNum = String(idx + 1).padStart(2, '0');
      const key = `${selectedYear}-${monthNum}`;
      const listBulanIni = txTahunIni.filter((t) => {
        const d = new Date(t.tanggal);
        return String(d.getMonth() + 1).padStart(2, '0') === monthNum;
      });

      const pemasukan = listBulanIni
        .filter((t) => t.jenis === 'PEMASUKAN')
        .reduce((s, t) => s + (Number(t.nominal) || 0), 0);

      const pengeluaran = listBulanIni
        .filter((t) => t.jenis === 'PENGELUARAN')
        .reduce((s, t) => s + (Number(t.nominal) || 0), 0);

      const saldo = pemasukan - pengeluaran;
      return { bulan: label, bulanNum: monthNum, key, pemasukan, pengeluaran, saldo };
    });
  }, [txTahunIni, selectedYear]);

  const txPeriodeAktif = useMemo(() => {
    const filtered =
      selectedMonth === 'all'
        ? txTahunIni
        : txTahunIni.filter((t) => {
            const d = new Date(t.tanggal);
            return String(d.getMonth() + 1).padStart(2, '0') === selectedMonth;
          });

    return [...filtered].sort(compareTransactionsNewestFirst);
  }, [txTahunIni, selectedMonth]);

  const txOwner = useMemo(
    () => txPeriodeAktif.filter((t) => String(t.penanggung_jawab || '').toUpperCase() === 'OWNER'),
    [txPeriodeAktif]
  );

  const txAdmin = useMemo(
    () => txPeriodeAktif.filter((t) => String(t.penanggung_jawab || '').toUpperCase() === 'ADMIN'),
    [txPeriodeAktif]
  );

  const txTampilHp = useMemo(() => {
    if (pjFilter === 'OWNER') return txOwner;
    if (pjFilter === 'ADMIN') return txAdmin;
    return txPeriodeAktif;
  }, [pjFilter, txOwner, txAdmin, txPeriodeAktif]);

  const totalPemasukan = useMemo(
    () =>
      txPeriodeAktif
        .filter((t) => t.jenis === 'PEMASUKAN')
        .reduce((s, t) => s + (Number(t.nominal) || 0), 0),
    [txPeriodeAktif]
  );

  const totalPengeluaranAdmin = useMemo(
    () =>
      txPeriodeAktif
        .filter((t) => t.jenis === 'PENGELUARAN' && t.penanggung_jawab === 'ADMIN')
        .reduce((s, t) => s + (Number(t.nominal) || 0), 0),
    [txPeriodeAktif]
  );

  const totalPengeluaranOwner = useMemo(
    () =>
      txPeriodeAktif
        .filter((t) => t.jenis === 'PENGELUARAN' && t.penanggung_jawab === 'OWNER')
        .reduce((s, t) => s + (Number(t.nominal) || 0), 0),
    [txPeriodeAktif]
  );

  const totalPengeluaran = totalPengeluaranAdmin + totalPengeluaranOwner;
  const saldoBersih = totalPemasukan - totalPengeluaran;

  const rincianPemasukan = useMemo(() => {
    const map = {};
    txPeriodeAktif
      .filter((t) => t.jenis === 'PEMASUKAN')
      .forEach((t) => {
        const kat = t.kategori || 'Pemasukan lainnya';
        map[kat] = (map[kat] || 0) + (Number(t.nominal) || 0);
      });
    return Object.entries(map)
      .map(([kategori, jumlah]) => ({ kategori, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [txPeriodeAktif]);

  const rincianPengeluaran = useMemo(() => {
    const map = {};
    txPeriodeAktif
      .filter((t) => t.jenis === 'PENGELUARAN')
      .forEach((t) => {
        const kat = t.kategori || 'Biaya operasional lainnya';
        map[kat] = (map[kat] || 0) + (Number(t.nominal) || 0);
      });
    return Object.entries(map)
      .map(([kategori, jumlah]) => ({ kategori, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [txPeriodeAktif]);

  const maxGrafik = Math.max(
    ...dataPerBulan.map((m) => Math.max(m.pemasukan, m.pengeluaran)),
    1
  );

  const periodeLabel = useMemo(() => {
    if (selectedMonth === 'all') return `Tahun ${selectedYear}`;
    const m = MONTHS.find((x) => x.value === selectedMonth)?.label;
    return `${m} ${selectedYear}`;
  }, [selectedYear, selectedMonth]);

  const tanggalCetak = useMemo(
    () =>
      new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const openModal = (jenisDefault = 'PEMASUKAN') => {
    setFormError('');
    setForm({
      jenis: jenisDefault,
      kategori:
        jenisDefault === 'PEMASUKAN'
          ? KATEGORI_PEMASUKAN[0]
          : KATEGORI_PENGELUARAN_OWNER[0],
      nominal: '',
      tanggal: todayInput(),
      keterangan: '',
      pesanan_id: '',
      bukti: '',
    });
    setModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nom = Number(form.nominal);
    if (!Number.isFinite(nom) || nom <= 0) {
      return setFormError('Nominal harus lebih dari 0.');
    }

    setSaving(true);
    try {
      const isPemasukan = form.jenis === 'PEMASUKAN';
      const url = isPemasukan ? '/api/keuangan/pemasukan' : '/api/keuangan/pengeluaran';
      const payload = isPemasukan
        ? {
            kategori: form.kategori,
            nominal: nom,
            tanggal: form.tanggal,
            keterangan: form.keterangan.trim(),
            pesanan_id: form.pesanan_id.trim() || null,
          }
        : {
            kategori: form.kategori,
            nominal: nom,
            tanggal: form.tanggal,
            keterangan: form.keterangan.trim(),
            bukti: form.bukti.trim() || null,
          };

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'OWNER',
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || 'Gagal menyimpan transaksi.');
      setModalOpen(false);
      await fetchTransactions();
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan transaksi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRow = async (row) => {
    try {
      const url =
        row.jenis === 'PEMASUKAN'
          ? `/api/keuangan/pemasukan/${row.id}`
          : `/api/keuangan/pengeluaran/${row.id}`;
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { 'x-user-role': 'OWNER' },
      });
      if (res.ok) await fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const renderMobileRow = (row) => {
    const isOut = String(row.jenis || '').toUpperCase() === 'PENGELUARAN';
    return (
      <div key={row.id} className="flex items-start justify-between gap-2.5 py-3">
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-bold leading-snug text-slate-900">
            {row.kategori}
          </p>
          <p className="mt-0.5 break-words text-xs leading-snug text-slate-500">
            {row.kode || `#${row.id}`} · {formatTanggal(row.tanggal)}
            {row.keterangan ? ` · ${row.keterangan}` : ''}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 pt-0.5">
          <span
            className={`whitespace-nowrap text-sm font-extrabold tabular-nums ${
              isOut ? 'text-rose-600' : 'text-[#014871]'
            }`}
          >
            {formatSignedRupiah(row.nominal, row.jenis)}
          </span>
          <button
            type="button"
            onClick={() => handleDeleteRow(row)}
            aria-label="Hapus transaksi"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-xs text-slate-500">Memeriksa akses...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full space-y-3 overflow-x-clip text-slate-900 sm:space-y-4">
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 14mm;
        }
        @media print {
          html,
          body {
            background: #ffffff !important;
            color: #111827 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          aside,
          nav,
          header,
          .layar-web {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            transform: none !important;
          }
          #lembar-laporan-cetak {
            display: block !important;
            position: fixed;
            inset: 0;
            width: 100%;
            background: #ffffff !important;
            color: #111827 !important;
            z-index: 9999;
          }
          thead {
            display: table-header-group;
          }
          tr,
          .cetak-blok {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      {/* ==================== TAMPILAN LAYAR WEB ==================== */}
      <div className="layar-web space-y-3 sm:space-y-4">
        {/* HEADER & TOMBOL AKSI */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-white/95 bg-white/80 p-3.5 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <h1 className="text-base font-extrabold text-[#014871] sm:text-xl">
              Laporan Keuntungan
            </h1>
            <p className="text-xs text-slate-600">
              Ringkasan pemasukan, pengeluaran Admin &amp; Owner, dan saldo bersih.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => openModal('PEMASUKAN')}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#014871] px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a] sm:w-auto"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Tambah Transaksi</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:w-auto"
            >
              <Printer className="h-3.5 w-3.5 shrink-0 text-[#014871]" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        {/* FILTER PERIODE */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/95 bg-white/80 px-3.5 py-2.5 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 shrink-0 text-[#014871]" />
            <span className="text-xs font-semibold text-slate-600">Periode:</span>

            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Pilih bulan"
                className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pl-2.5 pr-7 text-xs font-semibold text-slate-900 outline-none focus:border-[#014871] sm:h-9"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value} className="bg-white text-slate-900">
                    {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Pilih tahun"
                className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pl-2.5 pr-7 text-xs font-bold text-slate-900 outline-none focus:border-[#014871] sm:h-9"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y} className="bg-white text-slate-900">
                    {y}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            Aktif: <strong className="text-[#014871]">{periodeLabel}</strong> ·{' '}
            <strong className="text-slate-800">{txPeriodeAktif.length} transaksi</strong>
          </span>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* RINGKASAN 4 KARTU */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
          <div className="min-w-0 rounded-2xl border border-white/95 bg-white/80 p-3 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Total Pemasukan
            </p>
            <p className="mt-1 break-words text-sm font-extrabold tabular-nums text-[#014871] sm:mt-1.5 sm:text-lg">
              +{formatRupiah(totalPemasukan)}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[11px]">{periodeLabel}</p>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/95 bg-white/80 p-3 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Total Pengeluaran
            </p>
            <p className="mt-1 break-words text-sm font-extrabold tabular-nums text-rose-600 sm:mt-1.5 sm:text-lg">
              -{formatRupiah(totalPengeluaran)}
            </p>
            <p className="mt-0.5 break-words text-[10px] leading-tight text-slate-500 sm:text-[11px]">
              Owner: -{formatRupiah(totalPengeluaranOwner)} · Admin: -{formatRupiah(totalPengeluaranAdmin)}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/95 bg-white/80 p-3 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Saldo Bersih
            </p>
            <p
              className={`mt-1 break-words text-sm font-extrabold tabular-nums sm:mt-1.5 sm:text-lg ${
                saldoBersih < 0 ? 'text-rose-600' : 'text-[#014871]'
              }`}
            >
              {saldoBersih < 0
                ? `-${formatRupiah(Math.abs(saldoBersih))}`
                : `+${formatRupiah(saldoBersih)}`}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[11px]">
              Pemasukan − Pengeluaran
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/95 bg-white/80 p-3 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Jumlah Transaksi
            </p>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900 sm:mt-1.5 sm:text-lg">
              {txPeriodeAktif.length} Transaksi
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[11px]">
              Owner ({txOwner.length}) · Admin ({txAdmin.length})
            </p>
          </div>
        </div>

        {/* GRAFIK BULANAN */}
        <section className="rounded-2xl border border-white/95 bg-white/80 p-3.5 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold text-slate-900 sm:text-sm">
                Pemasukan vs Pengeluaran — {selectedYear}
              </h2>
              <p className="text-[11px] text-slate-500">Perbandingan bulanan dari database</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-600 sm:gap-4 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#014871]" />
                Pemasukan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#3d8fb5]/60" />
                Pengeluaran
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="flex h-36 min-w-[420px] items-end gap-1.5 border-b border-slate-200/80 px-1 sm:gap-2">
              {dataPerBulan.map((m) => {
                const hMasuk =
                  m.pemasukan > 0 ? Math.max(8, Math.round((m.pemasukan / maxGrafik) * 115)) : 3;
                const hKeluar =
                  m.pengeluaran > 0
                    ? Math.max(8, Math.round((m.pengeluaran / maxGrafik) * 115))
                    : 3;
                const isDimmed = selectedMonth !== 'all' && m.bulanNum !== selectedMonth;

                return (
                  <div
                    key={m.key}
                    className={`flex flex-1 flex-col items-center justify-end ${
                      isDimmed ? 'opacity-25' : ''
                    }`}
                  >
                    <div className="flex w-full items-end justify-center gap-1">
                      <div
                        title={`Pemasukan ${m.bulan}: +${formatRupiah(m.pemasukan)}`}
                        style={{ height: `${hMasuk}px` }}
                        className={`w-full max-w-[14px] rounded-t-sm ${
                          m.pemasukan > 0 ? 'bg-[#014871]' : 'bg-slate-200/70'
                        }`}
                      />
                      <div
                        title={`Pengeluaran ${m.bulan}: -${formatRupiah(m.pengeluaran)}`}
                        style={{ height: `${hKeluar}px` }}
                        className={`w-full max-w-[14px] rounded-t-sm ${
                          m.pengeluaran > 0 ? 'bg-[#3d8fb5]/60' : 'bg-slate-200/70'
                        }`}
                      />
                    </div>
                    <span className="mt-1.5 text-[10px] font-semibold text-slate-600">{m.bulan}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RINCIAN PEMASUKAN & PENGELUARAN */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="rounded-2xl border border-white/95 bg-white/80 p-3.5 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-5">
            <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Rincian Pemasukan
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white/75">
              <table className="w-full border-collapse text-xs text-slate-900">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-left">
                    <th className="px-3 py-2 font-bold">Kategori</th>
                    <th className="px-3 py-2 text-right font-bold">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {rincianPemasukan.map((item) => (
                    <tr key={item.kategori}>
                      <td className="px-3 py-2">{item.kategori}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-[#014871]">
                        +{formatRupiah(item.jumlah)}
                      </td>
                    </tr>
                  ))}
                  {rincianPemasukan.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-3 py-3 text-center text-slate-500">
                        Tidak ada data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-white/95 bg-white/80 p-3.5 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl sm:p-5">
            <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Rincian Pengeluaran
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white/75">
              <table className="w-full border-collapse text-xs text-slate-900">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-left">
                    <th className="px-3 py-2 font-bold">Kategori</th>
                    <th className="px-3 py-2 text-right font-bold">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {rincianPengeluaran.map((item) => (
                    <tr key={item.kategori}>
                      <td className="px-3 py-2">{item.kategori}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-rose-600">
                        -{formatRupiah(item.jumlah)}
                      </td>
                    </tr>
                  ))}
                  {rincianPengeluaran.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-3 py-3 text-center text-slate-500">
                        Tidak ada data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* RIWAYAT TRANSAKSI (URUT TANGGAL TERBARU, TAB OWNER & ADMIN) */}
        <section className="overflow-hidden rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-3 sm:px-5 sm:py-3.5">
            <h3 className="text-sm font-bold text-[#014871]">
              Riwayat Transaksi · {periodeLabel}
            </h3>

            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1 sm:hidden">
              {[
                { key: 'ALL', label: `Semua (${txPeriodeAktif.length})` },
                { key: 'OWNER', label: `Owner (${txOwner.length})` },
                { key: 'ADMIN', label: `Admin (${txAdmin.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPjFilter(tab.key)}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    pjFilter === tab.key
                      ? 'bg-[#014871] text-white shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAMPILAN HP */}
          <div className="px-4 py-1 sm:hidden">
            {txTampilHp.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                Belum ada transaksi pada filter ini.
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70">
                {txTampilHp.map(renderMobileRow)}
              </div>
            )}
          </div>

          {/* TAMPILAN DESKTOP */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="border-b border-slate-200/70 bg-white/50 uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Kode</th>
                  <th className="px-4 py-2.5 font-bold">Tanggal</th>
                  <th className="px-4 py-2.5 font-bold">Kategori</th>
                  <th className="px-4 py-2.5 font-bold">Penanggung Jawab</th>
                  <th className="px-4 py-2.5 font-bold">Keterangan</th>
                  <th className="px-4 py-2.5 text-right font-bold">Nominal</th>
                  <th className="px-4 py-2.5 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {txPeriodeAktif.map((row) => {
                  const isOut = String(row.jenis || '').toUpperCase() === 'PENGELUARAN';
                  return (
                    <tr key={row.id} className="hover:bg-white/50">
                      <td className="px-4 py-2.5 font-bold text-[#014871]">
                        {row.kode || `#${row.id}`}
                      </td>
                      <td className="px-4 py-2.5">{formatTanggal(row.tanggal)}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{row.kategori}</td>
                      <td className="px-4 py-2.5">{row.penanggung_jawab}</td>
                      <td className="px-4 py-2.5">{row.keterangan || '-'}</td>
                      <td
                        className={`px-4 py-2.5 text-right font-extrabold tabular-nums ${
                          isOut ? 'text-rose-600' : 'text-[#014871]'
                        }`}
                      >
                        {formatSignedRupiah(row.nominal, row.jenis)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(row)}
                          aria-label="Hapus transaksi"
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {txPeriodeAktif.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">
                Belum ada transaksi pada periode ini.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ==================== LEMBAR DOKUMEN CETAK RAPI GAYA INVOICE ==================== */}
      <article id="lembar-laporan-cetak" className="hidden bg-white text-slate-900">
        {/* KOP DOKUMEN */}
        <div className="cetak-blok flex items-center justify-between gap-4 border-b border-slate-300 pb-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              RR KONVEKSI · OWNER
            </p>
            <h1 className="mt-0.5 text-lg font-extrabold uppercase tracking-tight text-slate-900">
              LAPORAN KEUNTUNGAN
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Periode: <strong className="text-slate-900">{periodeLabel}</strong> · Tgl Cetak:{' '}
              <strong className="text-slate-900">{tanggalCetak}</strong> · Total:{' '}
              <strong className="text-slate-900">{txPeriodeAktif.length} Transaksi</strong>
            </p>
          </div>
          <img
            src="/images/LOGO RR CORP.png"
            alt="Logo RR Corp"
            className="h-12 w-auto shrink-0 object-contain"
          />
        </div>

        {/* RINGKASAN 3 KOLOM SEJAJAR */}
        <div className="cetak-blok mt-4 grid grid-cols-3 border border-slate-300 text-xs">
          <div className="border-r border-slate-300 px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">Total Pemasukan</p>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900">
              +{formatRupiah(totalPemasukan)}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">{periodeLabel}</p>
          </div>
          <div className="border-r border-slate-300 px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">Total Pengeluaran</p>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900">
              -{formatRupiah(totalPengeluaran)}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Owner -{formatRupiah(totalPengeluaranOwner)} · Admin -{formatRupiah(totalPengeluaranAdmin)}
            </p>
          </div>
          <div className="px-3.5 py-2.5 text-right">
            <p className="text-[11px] text-slate-500">Saldo Bersih</p>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900">
              {saldoBersih < 0
                ? `-${formatRupiah(Math.abs(saldoBersih))}`
                : `+${formatRupiah(saldoBersih)}`}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Owner ({txOwner.length}) · Admin ({txAdmin.length})
            </p>
          </div>
        </div>

        {/* TABEL TRANSAKSI BERSIH */}
        <table className="mt-4 w-full border-collapse text-xs text-slate-900">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-100 text-left">
              <th className="whitespace-nowrap px-3 py-2 font-bold">Kode &amp; Tanggal</th>
              <th className="px-3 py-2 font-bold">Kategori &amp; Keterangan</th>
              <th className="whitespace-nowrap px-3 py-2 font-bold">PJ</th>
              <th className="whitespace-nowrap px-3 py-2 text-right font-bold">Nominal</th>
            </tr>
          </thead>
          <tbody>
            {txPeriodeAktif.map((row) => (
              <tr key={row.id} className="border-b border-slate-200">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <p className="font-semibold text-slate-900">{row.kode || `#${row.id}`}</p>
                  <p className="text-[11px] text-slate-500">{formatTanggal(row.tanggal)}</p>
                </td>
                <td className="px-3 py-2 align-top">
                  <p className="font-bold text-slate-900">{row.kategori}</p>
                  {row.keterangan && (
                    <p className="mt-0.5 text-[11px] text-slate-600">{row.keterangan}</p>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top text-slate-700">
                  {row.penanggung_jawab}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right align-top font-extrabold tabular-nums text-slate-900">
                  {formatSignedRupiah(row.nominal, row.jenis)}
                </td>
              </tr>
            ))}
            {txPeriodeAktif.length === 0 && (
              <tr>
                <td colSpan={4} className="border-b border-slate-200 px-3 py-4 text-center text-slate-500">
                  Belum ada transaksi pada periode ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </article>

      {/* MODAL TAMBAH TRANSAKSI */}
      {modalOpen && (
        <div className="layar-web fixed inset-0 z-50 flex items-end justify-center p-2.5 sm:items-center sm:p-4">
          <div
            onClick={() => !saving && setModalOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/90 bg-white p-4 text-slate-900 shadow-xl sm:p-6">
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Tambah Transaksi</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Jenis Transaksi
                </label>
                <select
                  value={form.jenis}
                  onChange={(e) => {
                    const nextJenis = e.target.value;
                    setForm({
                      ...form,
                      jenis: nextJenis,
                      kategori:
                        nextJenis === 'PEMASUKAN'
                          ? KATEGORI_PEMASUKAN[0]
                          : KATEGORI_PENGELUARAN_OWNER[0],
                    });
                  }}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-[#014871]"
                >
                  <option value="PEMASUKAN" className="bg-white text-slate-900">
                    PEMASUKAN
                  </option>
                  <option value="PENGELUARAN" className="bg-white text-slate-900">
                    PENGELUARAN
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-[#014871]"
                >
                  {form.jenis === 'PEMASUKAN'
                    ? KATEGORI_PEMASUKAN.map((k) => (
                        <option key={k} value={k} className="bg-white text-slate-900">
                          {k}
                        </option>
                      ))
                    : [...KATEGORI_PENGELUARAN_OWNER, ...KATEGORI_PENGELUARAN_BAHAN].map((k) => (
                        <option key={k} value={k} className="bg-white text-slate-900">
                          {k}
                        </option>
                      ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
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
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-[#014871]"
                  />
                </div>
              </div>

              {form.jenis === 'PEMASUKAN' ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ID / Kode Pesanan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.pesanan_id}
                    onChange={(e) => setForm({ ...form, pesanan_id: e.target.value })}
                    placeholder="Contoh: RR-001"
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                  />
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Bukti Transaksi (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.bukti}
                    onChange={(e) => setForm({ ...form, bukti: e.target.value })}
                    placeholder="Link atau nama file bukti"
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Catatan transaksi"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600">{formError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:h-9"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#014871] px-4 text-xs font-bold text-white hover:bg-[#2c6a8a] disabled:opacity-60 sm:h-9"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}