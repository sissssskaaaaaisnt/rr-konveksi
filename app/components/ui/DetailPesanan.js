'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Printer,
  Image as ImageIcon,
  Phone,
  User,
  Package,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';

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
    gambar: '/images/material/amerikan-drill.jpg',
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
    gambar: '/images/material/japan-drill.png',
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
    gambar: '/images/material/micro-s.jpeg',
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
    gambar: '/images/material/24s.jpg',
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
    gambar: '/images/material/ribstop.jpeg',
  },
};

const glassCard =
  'rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl';

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(angka) || 0));
}

function getStatusSelectStyle(status) {
  const styles = {
    Produksi: 'bg-sky-100 text-[#014871] border-sky-200',
    Selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Menunggu Pelunasan': 'bg-amber-100 text-amber-800 border-amber-200',
    'Menunggu Konfirmasi': 'bg-white/95 text-[#014871] border-white',
    'Menunggu DP': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return styles[status] || 'bg-white/95 text-[#014871] border-white';
}

export default function DetailPesanan({ role = 'admin' }) {
  const params = useParams();
  const id = params?.id;
  const basePath = role === 'owner' ? '/owner/pesanan' : '/admin/pesanan';
  const invoiceHref = id ? `${basePath}/${id}/invoice` : `${basePath}/RR-001/invoice`;

  const fallback = id && dummyData[id] ? { ...dummyData[id], kodeOrder: id } : null;
  const [orderData, setOrderData] = useState(fallback);
  const [currentStatus, setCurrentStatus] = useState(fallback?.status || 'Produksi');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    const initial = id && dummyData[id] ? { ...dummyData[id], kodeOrder: id } : null;
    setOrderData(initial);
    if (initial?.status) {
      setCurrentStatus(initial.status);
    }

    if (!id) return undefined;

    async function loadOrderDetail() {
      try {
        const res = await fetch(`/api/pesanan/${id}`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        const row = json?.data || json;
        if (!active || !row || typeof row !== 'object') return;

        const base = initial || dummyData['RR-001'];
        const resolvedKodeOrder =
          row.kode_order || row.kode || row.nomor_order || row.order_code || initial?.kodeOrder || id;

        const merged = {
          ...base,
          kodeOrder: resolvedKodeOrder,
          customer: row.customer || base.customer,
          wa: row.wa || base.wa,
          produk: row.produk || row.product || base.produk,
          qty: Number(row.qty) || base.qty,
          total: Number(row.total) || base.total,
          dp: Number(row.dp) || base.dp,
          status: row.status || base.status,
          tanggal: row.tanggal
            ? new Date(row.tanggal).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : base.tanggal,
          bahan: row.bahan || base.bahan,
          keterangan: row.keterangan || base.keterangan,
          gambar: row.gambar || base.gambar,
        };

        setOrderData(merged);
        setCurrentStatus(merged.status);
      } catch {
        // Tetap gunakan data fallback bila endpoint belum tersedia
      }
    }

    loadOrderDetail();
    return () => {
      active = false;
    };
  }, [id]);

  const handleStatusChange = async (nextStatus) => {
    const prevStatus = currentStatus;
    setCurrentStatus(nextStatus);
    setOrderData((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    setIsUpdatingStatus(true);

    try {
      const res = await fetch(`/api/pesanan/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok && res.status !== 404 && res.status !== 405) {
        throw new Error('Gagal menyimpan status');
      }
    } catch {
      setCurrentStatus(prevStatus);
      setOrderData((prev) => (prev ? { ...prev, status: prevStatus } : prev));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (!orderData) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">
          Detail Pesanan Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Data untuk ID pesanan <span className="font-bold text-slate-800">{id || '-'}</span> belum
          tersedia saat ini.
        </p>
        <div className="mt-6">
          <Link
            href={`${basePath}/RR-001`}
            className="inline-flex items-center justify-center rounded-xl bg-[#014871] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2c6a8a]"
          >
            Buka Contoh Pesanan (RR-001)
          </Link>
        </div>
      </div>
    );
  }

  const sisaTagihan = Math.max(0, (Number(orderData.total) || 0) - (Number(orderData.dp) || 0));
  const displayKode = orderData.kodeOrder || id;

  const waMessage = encodeURIComponent(
    `Halo ${orderData.customer}, kami dari RR Konveksi ingin mengonfirmasi pesanan Anda dengan ID ${displayKode}.`
  );
  const waLink = `https://wa.me/${orderData.wa}?text=${waMessage}`;

  return (
    <div className="mx-auto max-w-4xl space-y-3.5 text-slate-800 sm:space-y-6">
      {/* HEADER AKSI */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end sm:gap-3">
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#014871] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Hubungi via WA</span>
        </a>

        <Link
          href={invoiceHref}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/95 bg-white/80 px-3 py-2 text-xs font-bold text-[#014871] shadow-2xs ring-1 ring-inset ring-[#014871]/15 backdrop-blur-xl transition hover:bg-white sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <Printer className="h-4 w-4 shrink-0" />
          <span>Cetak Invoice</span>
        </Link>
      </div>

      {/* KARTU UTAMA DETAIL */}
      <div className={`${glassCard} overflow-hidden`}>
        {/* Banner Atas */}
        <div className="bg-gradient-to-r from-[#014871] to-[#3d8fb5] p-4 text-white sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/75 sm:text-[11px]">
                Detail Pesanan · {orderData.tanggal}
              </p>
              <h1 className="mt-0.5 truncate text-xl font-extrabold tracking-tight sm:mt-1 sm:text-3xl">
                {displayKode}
              </h1>
            </div>

            <div className="w-full sm:w-auto sm:text-right">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/80 sm:mb-2 sm:text-[11px]">
                Status Pesanan
              </p>
              <select
                value={currentStatus}
                disabled={isUpdatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                aria-label="Ubah Status Pesanan"
                className={`w-full cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold shadow-xs outline-none transition disabled:opacity-60 sm:w-auto sm:rounded-full sm:py-1.5 ${getStatusSelectStyle(
                  currentStatus
                )}`}
                title="Ubah Status Pesanan"
              >
                <option value="Menunggu Konfirmasi" className="bg-white text-slate-900">
                  Menunggu Konfirmasi
                </option>
                <option value="Menunggu DP" className="bg-white text-slate-900">
                  Menunggu DP
                </option>
                <option value="Produksi" className="bg-white text-slate-900">
                  Produksi
                </option>
                <option value="Menunggu Pelunasan" className="bg-white text-slate-900">
                  Menunggu Pelunasan
                </option>
                <option value="Selesai" className="bg-white text-slate-900">
                  Selesai
                </option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:space-y-8 sm:p-8">
          {/* Info Customer & Produk: SAMPINGAN DI HP, ANTI KEPOTONG */}
          <div className="grid grid-cols-2 gap-2.5 md:gap-8">
            <div className="min-w-0 rounded-xl border border-white/90 bg-white/60 p-3 sm:rounded-2xl sm:p-5">
              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:mb-3.5 sm:text-xs">
                Informasi Customer
              </h3>
              <div className="space-y-2.5 sm:space-y-3.5">
                <div className="flex items-start gap-2 sm:items-center sm:gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871] sm:h-9 sm:w-9 sm:rounded-xl">
                    <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 sm:text-xs">Nama</p>
                    <p className="break-words text-xs font-bold leading-snug text-[#014871] sm:text-sm">
                      {orderData.customer}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 sm:items-center sm:gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871] sm:h-9 sm:w-9 sm:rounded-xl">
                    <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 sm:text-xs">WhatsApp</p>
                    <p className="break-all text-xs font-semibold leading-snug text-slate-800 sm:text-sm">
                      {orderData.wa}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-white/90 bg-white/60 p-3 sm:rounded-2xl sm:p-5">
              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:mb-3.5 sm:text-xs">
                Informasi Pesanan
              </h3>
              <div className="space-y-2.5 sm:space-y-3.5">
                <div className="flex items-start gap-2 sm:items-center sm:gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871] sm:h-9 sm:w-9 sm:rounded-xl">
                    <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 sm:text-xs">Produk</p>
                    <p className="break-words text-xs font-bold leading-snug text-[#014871] sm:text-sm">
                      {orderData.produk} ({orderData.qty} pcs)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 sm:items-center sm:gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871] sm:h-9 sm:w-9 sm:rounded-xl">
                    <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 sm:text-xs">Bahan</p>
                    <p className="break-words text-xs font-semibold leading-snug text-slate-800 sm:text-sm">
                      {orderData.bahan || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-200/70" />

          {/* Keterangan, Pembayaran & Gambar */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-8">
            <div className="space-y-4 md:col-span-2 sm:space-y-6">
              <div>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:mb-2.5 sm:text-xs">
                  Keterangan Desain
                </h3>
                <p className="rounded-xl border border-white/90 bg-white/65 p-3 text-xs leading-relaxed text-slate-700 sm:rounded-2xl sm:p-4 sm:text-sm">
                  {orderData.keterangan || '-'}
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:mb-2.5 sm:text-xs">
                  Rincian Pembayaran
                </h3>
                <div className="overflow-hidden rounded-xl border border-white/90 bg-white/65 sm:rounded-2xl">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 px-3.5 py-2.5 sm:px-4 sm:py-3.5">
                    <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                      Total Harga
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#014871] sm:text-base">
                      {formatRupiah(orderData.total)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 bg-white/50 px-3.5 py-2.5 sm:px-4 sm:py-3.5">
                    <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                      DP Masuk
                    </span>
                    <span className="text-xs font-bold tabular-nums text-slate-800 sm:text-base">
                      {formatRupiah(orderData.dp)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-[#014871]/5 px-3.5 py-2.5 sm:px-4 sm:py-3.5">
                    <span className="text-xs font-bold text-[#014871] sm:text-sm">
                      Sisa Tagihan
                    </span>
                    <span className="text-sm font-extrabold tabular-nums text-[#014871] sm:text-lg">
                      {sisaTagihan > 0 ? formatRupiah(sisaTagihan) : 'LUNAS'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:mb-2.5 sm:text-xs">
                Referensi Gambar
              </h3>
              {orderData.gambar ? (
                <div className="overflow-hidden rounded-xl border border-white/90 bg-white/65 p-1.5 sm:rounded-2xl sm:p-2">
                  <img
                    src={orderData.gambar}
                    alt="Referensi Desain"
                    className="aspect-[4/3] h-auto w-full rounded-lg object-cover sm:aspect-square sm:rounded-xl"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300/80 bg-white/50 text-slate-400 sm:aspect-square sm:rounded-2xl">
                  <ImageIcon className="mb-1.5 h-8 w-8 opacity-60 sm:mb-2 sm:h-10 sm:w-10" />
                  <p className="text-xs font-medium">Tidak ada gambar</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}