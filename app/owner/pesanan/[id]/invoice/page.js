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

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka);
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

export default function DetailPesanan() {
  const params = useParams();
  const id = params?.id;

  const data = id ? dummyData[id] : null;
  const [currentStatus, setCurrentStatus] = useState(data?.status || 'Produksi');

  useEffect(() => {
    if (data?.status) {
      setCurrentStatus(data.status);
    }
  }, [data?.status]);

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">
          Detail Pesanan Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Data untuk ID pesanan <span className="font-bold text-slate-800">{id || '-'}</span> belum tersedia di data dummy saat ini.
        </p>
        <div className="mt-6">
          <Link
            href="/pesanan/RR-001"
            className="inline-flex items-center justify-center rounded-xl bg-[#014871] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2c6a8a]"
          >
            Buka Contoh Pesanan (RR-001)
          </Link>
        </div>
      </div>
    );
  }

  const sisaTagihan = data.total - data.dp;

  const waMessage = encodeURIComponent(
    `Halo ${data.customer}, kami dari RR Konveksi ingin mengonfirmasi pesanan Anda dengan ID ${id}.`
  );
  const waLink = `https://wa.me/${data.wa}?text=${waMessage}`;

  return (
    <div className="mx-auto max-w-4xl">
      {/* KARTU UTAMA DETAIL */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Banner Atas: ID Pesanan, Status & Tombol Aksi */}
        <div className="bg-gradient-to-r from-[#014871] to-[#3d8fb5] p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
                Detail Pesanan · {data.tanggal}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{id}</h1>
            </div>

            <div className="flex flex-col gap-3 lg:items-end">
              {/* Status & Dropdown */}
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={currentStatus} />
                <select
                  value={currentStatus}
                  onChange={(e) => setCurrentStatus(e.target.value)}
                  aria-label="Ubah Status"
                  title="Ubah Status"
                  className="cursor-pointer rounded-xl border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white outline-none backdrop-blur-md transition hover:bg-white/25"
                >
                  <option value="Menunggu Konfirmasi" className="text-slate-900">
                    Menunggu Konfirmasi
                  </option>
                  <option value="Menunggu DP" className="text-slate-900">
                    Menunggu DP
                  </option>
                  <option value="Produksi" className="text-slate-900">
                    Produksi
                  </option>
                  <option value="Menunggu Pelunasan" className="text-slate-900">
                    Menunggu Pelunasan
                  </option>
                  <option value="Selesai" className="text-slate-900">
                    Selesai
                  </option>
                </select>
              </div>

              {/* Tombol Hubungi via WA & Cetak Invoice */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" /> Hubungi via WA
                </a>
                <Link
                  href={`/pesanan/${id}/invoice`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white px-4 py-2 text-xs font-bold text-[#014871] shadow-2xs transition hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" /> Cetak Invoice
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Isi Utama Tanpa Card Bersarang */}
        <div className="divide-y divide-slate-100 p-6 sm:p-8">
          {/* Baris 1: Informasi Customer & Informasi Pesanan */}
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
                    <p className="font-semibold text-slate-900">{data.customer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#014871]/10 text-[#014871]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">WhatsApp</p>
                    <p className="font-semibold text-slate-900">{data.wa}</p>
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
                      {data.produk} ({data.qty} pcs)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3d8fb5]/15 text-[#014871]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Bahan</p>
                    <p className="font-semibold text-slate-900">{data.bahan}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Baris 2: Keterangan Desain, Rincian Pembayaran & Referensi Gambar */}
          <div className="grid grid-cols-1 gap-8 pt-7 md:grid-cols-3">
            <div className="divide-y divide-slate-100 md:col-span-2">
              <div className="pb-6">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Keterangan Desain
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">{data.keterangan}</p>
              </div>

              <div className="pt-6">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Rincian Pembayaran
                </h3>
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="flex items-center justify-between py-3">
                    <dt className="font-medium text-slate-600">Total Harga</dt>
                    <dd className="font-bold text-slate-900">{formatRupiah(data.total)}</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="font-medium text-emerald-700">DP Masuk</dt>
                    <dd className="font-bold text-emerald-700">{formatRupiah(data.dp)}</dd>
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
              {data.gambar ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={data.gambar}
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
    </div>
  );
}