'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Printer,
  Image as ImageIcon,
  Phone,
  User,
  Package,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  Save,
} from 'lucide-react';

const STATUS_OPTIONS = [
  'Menunggu Konfirmasi',
  'Menunggu DP',
  'Produksi',
  'Menunggu Pelunasan',
  'Selesai',
];

function formatTanggal(tgl) {
  if (!tgl) return '-';
  const date = new Date(tgl);
  if (Number.isNaN(date.getTime())) return String(tgl);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
}

function StatusBadge({ status }) {
  const styles = {
    Produksi: 'bg-blue-100 text-blue-800 border-blue-200',
    Selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Menunggu Pelunasan': 'bg-purple-100 text-purple-800 border-purple-200',
    'Menunggu Konfirmasi': 'bg-orange-100 text-orange-800 border-orange-200',
    'Menunggu DP': 'bg-amber-100 text-amber-800 border-amber-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${
        styles[status] || 'bg-slate-100 text-slate-800 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

export default function DetailPesananPage() {
  const params = useParams();
  const router = useRouter();
  const idParam = params?.id;

  const [detail, setDetail] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('Menunggu Pelunasan');
  const [showInvoice, setShowInvoice] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    const u = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!u) {
      router.push('/login');
      return;
    }
    if (!idParam) return;

    const loadDetail = async () => {
      setLoading(true);
      setErrorMsg('');
      setNotFound(false);
      setSavedMsg('');
      setShowInvoice(false);

      try {
        const res = await fetch(`/api/pesanan/${encodeURIComponent(idParam)}`, {
          cache: 'no-store',
        });
        const data = await res.json().catch(() => null);

        if (res.status === 404) {
          setNotFound(true);
          setDetail(null);
          return;
        }

        if (!res.ok) {
          throw new Error(data?.error || 'Gagal memuat detail pesanan.');
        }

        setDetail(data);
        setCurrentStatus(data?.status || 'Menunggu Pelunasan');
      } catch (err) {
        setErrorMsg(err.message || 'Terjadi kesalahan saat memuat data.');
      } finally {
        setLoading(false);
      }
    };

    loadDetail();
  }, [idParam, router]);

  const handleSimpanStatus = async () => {
    if (!detail) return;
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');

    try {
      const res = await fetch(`/api/pesanan/${encodeURIComponent(detail.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: currentStatus }),
      });
      const updated = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(updated?.error || 'Gagal memperbarui status pesanan.');
      }

      const nextStatus = updated?.status || currentStatus;
      setDetail((prev) => ({ ...prev, status: nextStatus }));
      setCurrentStatus(nextStatus);
      setSavedMsg('Status pesanan berhasil disimpan ke database.');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan perubahan status.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    setShowInvoice(true);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-semibold text-slate-500 shadow-2xs">
        Memuat detail pesanan...
      </div>
    );
  }

  if (notFound || !detail) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">
          Detail Pesanan Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Data untuk pesanan <span className="font-bold text-slate-800">{idParam || '-'}</span>{' '}
          tidak ditemukan di database.
        </p>
        <div className="mt-6">
          <Link
            href="/admin/pesanan"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#014871] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2c6a8a]"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const kodeTampil = detail.kode_order || detail.id;
  const tanggalTampil = formatTanggal(detail.tanggal);
  const sisaTagihan = Math.max((Number(detail.total) || 0) - (Number(detail.dp) || 0), 0);
  const hargaSatuan = detail.qty > 0 ? (Number(detail.total) || 0) / detail.qty : 0;
  const cleanWa = String(detail.wa || '').replace(/[^0-9]/g, '');

  const waMessage = encodeURIComponent(
    `Halo ${detail.customer}, kami dari RR Konveksi ingin mengonfirmasi pesanan Anda dengan kode ${kodeTampil}.`
  );
  const waLink = cleanWa ? `https://wa.me/${cleanWa}?text=${waMessage}` : '';

  return (
    <div className="mx-auto max-w-4xl space-y-4 print:max-w-none">
      {!showInvoice && (
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/admin/pesanan"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-[#3d8fb5] hover:text-[#014871]"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Pesanan
          </Link>
          <span className="text-xs font-medium text-slate-400">ID Database: #{detail.id}</span>
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 print:hidden">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 print:hidden">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="break-all">{errorMsg}</span>
        </div>
      )}

      {showInvoice ? (
        <div className="space-y-6 print:space-y-0">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <button
              type="button"
              onClick={() => setShowInvoice(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Detail
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl bg-[#014871] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2c6a8a]"
            >
              <Printer className="h-4 w-4" /> Print / Simpan PDF
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
            <div className="mb-8 flex flex-col justify-between gap-6 border-b-2 border-slate-900 pb-7 sm:flex-row sm:items-start">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#014871] sm:text-4xl">
                  INVOICE
                </h1>
                <p className="mt-2 text-sm font-semibold text-slate-700">No. {kodeTampil}</p>
                <p className="text-sm text-slate-500">Tanggal: {tanggalTampil}</p>
              </div>

              <div className="sm:text-right">
                <h2 className="text-xl font-bold text-slate-900">RR Konveksi</h2>
                <p className="mt-1 text-xs text-slate-500">Jl. Raya Telang, Bangkalan, Madura</p>
                <p className="text-xs text-slate-500">WA: 0852-3140-4820</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                Ditagihkan Kepada:
              </p>
              <p className="text-lg font-bold text-slate-900">{detail.customer}</p>
              {detail.wa && <p className="text-sm text-slate-600">{detail.wa}</p>}
            </div>

            <div className="mb-8 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3">Deskripsi Produk</th>
                    <th className="py-3 text-center">Qty</th>
                    <th className="py-3 text-right">Harga Satuan</th>
                    <th className="py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-4 pr-4 align-top">
                      <p className="font-bold text-slate-900">{detail.produk}</p>
                      <p className="mt-0.5 text-xs text-slate-500">Bahan: {detail.bahan}</p>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                        {detail.keterangan}
                      </p>
                    </td>
                    <td className="py-4 text-center align-top text-sm text-slate-700">
                      {detail.qty} pcs
                    </td>
                    <td className="py-4 text-right align-top text-sm text-slate-700">
                      {formatRupiah(hargaSatuan)}
                    </td>
                    <td className="py-4 text-right align-top text-sm font-bold text-slate-900">
                      {formatRupiah(detail.total)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mb-12 flex justify-end">
              <div className="w-full sm:w-1/2">
                <div className="flex justify-between border-b border-slate-100 py-2.5">
                  <span className="text-sm text-slate-600">Total Harga</span>
                  <span className="text-sm font-bold text-slate-900">
                    {formatRupiah(detail.total)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 py-2.5">
                  <span className="text-sm text-slate-600">DP Masuk</span>
                  <span className="text-sm font-bold text-emerald-600">
                    - {formatRupiah(detail.dp)}
                  </span>
                </div>
                <div className="flex justify-between border-b-2 border-slate-900 py-3">
                  <span className="text-base font-bold text-slate-900">Sisa Tagihan</span>
                  <span className="text-base font-extrabold text-[#014871]">
                    {sisaTagihan > 0 ? formatRupiah(sisaTagihan) : 'LUNAS'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col justify-between gap-8 sm:flex-row sm:items-end print:flex-row print:items-end">
              <div className="max-w-xs">
                <p className="mb-1 text-xs font-bold text-slate-900">Catatan:</p>
                <p className="text-xs leading-relaxed text-slate-500">
                  Mohon lakukan pembayaran ke rekening:
                  <br />
                  <strong>Bank BCA 1234567890</strong>
                  <br />
                  a.n. RR Konveksi
                </p>
              </div>

              <div className="sm:text-center print:text-center">
                <p className="mb-14 text-sm text-slate-600">Hormat Kami,</p>
                <p className="border-t border-slate-300 px-8 pt-2 text-sm font-bold text-slate-900">
                  RR Konveksi
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:hidden">
          <div className="bg-gradient-to-r from-[#014871] to-[#3d8fb5] p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
                  Detail Pesanan · {tanggalTampil}
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{kodeTampil}</h1>
              </div>

              <div className="flex flex-col gap-3 lg:items-end">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={detail.status} />
                  <select
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    aria-label="Ubah Status"
                    title="Ubah Status"
                    className="cursor-pointer rounded-xl border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white outline-none backdrop-blur-md transition hover:bg-white/25"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="text-slate-900">
                        {opt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleSimpanStatus}
                    disabled={saving || currentStatus === detail.status}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? 'Menyimpan...' : 'Simpan Status'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-600"
                    >
                      <MessageCircle className="h-4 w-4" /> Hubungi via WA
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowInvoice(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white px-4 py-2 text-xs font-bold text-[#014871] shadow-2xs transition hover:bg-slate-50"
                  >
                    <Printer className="h-4 w-4" /> Cetak Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 pb-7 md:grid-cols-2">
              <div>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Informasi Customer
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#014871]/10 text-[#014871]">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Nama</p>
                      <p className="font-semibold text-slate-900">{detail.customer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#014871]/10 text-[#014871]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">WhatsApp</p>
                      <p className="font-semibold text-slate-900">{detail.wa || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Informasi Pesanan
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3d8fb5]/15 text-[#014871]">
                      <Package className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Produk</p>
                      <p className="font-semibold text-slate-900">
                        {detail.produk} ({detail.qty} pcs)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3d8fb5]/15 text-[#014871]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Bahan</p>
                      <p className="font-semibold text-slate-900">{detail.bahan}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 pt-7 md:grid-cols-3">
              <div className="divide-y divide-slate-100 md:col-span-2">
                <div className="pb-6">
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Keterangan Desain
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700">{detail.keterangan}</p>
                </div>

                <div className="pt-6">
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Rincian Pembayaran
                  </h3>
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="flex items-center justify-between py-3">
                      <dt className="font-medium text-slate-600">Total Harga</dt>
                      <dd className="font-bold text-slate-900">{formatRupiah(detail.total)}</dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="font-medium text-emerald-700">DP Masuk</dt>
                      <dd className="font-bold text-emerald-700">{formatRupiah(detail.dp)}</dd>
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <dt className="font-bold text-slate-900">Sisa Tagihan</dt>
                      <dd
                        className={`text-base font-extrabold ${
                          sisaTagihan > 0 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {sisaTagihan > 0 ? formatRupiah(sisaTagihan) : 'LUNAS'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Referensi Gambar
                </h3>
                {detail.gambar ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    <img
                      src={detail.gambar}
                      alt="Referensi Desain"
                      className="aspect-square h-auto w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <ImageIcon className="mb-2 h-10 w-10 opacity-50" />
                    <p className="text-xs font-medium">Tidak ada gambar</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}