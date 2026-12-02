'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Printer, Image as ImageIcon, Phone, User, Package, CheckCircle2, MessageCircle, RefreshCcw } from 'lucide-react';

const dummyData = {
  'RR-001': { customer: 'BEM UTM', wa: '6281234567890', produk: 'Almamater', qty: 50, total: 6500000, dp: 3250000, status: 'Produksi', tanggal: '20 Nov 2026', bahan: 'American Drill', keterangan: 'Bordir logo BEM di dada kiri, nama di punggung. Warna Navy.', gambar: '/images/material/amerikan-drill.jpg' },
  'RR-002': { customer: 'Aisyah', wa: '6281298765432', produk: 'PDH Basic', qty: 12, total: 1140000, dp: 1140000, status: 'Selesai', tanggal: '18 Nov 2026', bahan: 'Japan Drill', keterangan: 'Seragam dinas harian warna abu-abu, tanpa bordir.', gambar: '/images/material/japan-drill.png' },
  'RR-003': { customer: 'HIMA SI', wa: '6285612345678', produk: 'Jaket Custom', qty: 25, total: 4125000, dp: 2000000, status: 'Menunggu Pelunasan', tanggal: '17 Nov 2026', bahan: 'Milky Taslan', keterangan: 'Jaket bomber, furing hyget, warna hitam.', gambar: '/images/material/micro-s.jpeg' },
  'RR-004': { customer: 'Dina', wa: '6289987654321', produk: 'Polo Shirt', qty: 20, total: 1500000, dp: 500000, status: 'Menunggu DP', tanggal: '15 Nov 2026', bahan: 'Lacoste', keterangan: 'Polo shirt warna merah maroon, bordir logo komunitas.', gambar: '/images/material/24s.jpg' },
  'RR-005': { customer: 'BEM FEB', wa: '6281122334455', produk: 'PDH Basic', qty: 40, total: 3800000, dp: 0, status: 'Menunggu Konfirmasi', tanggal: '14 Nov 2026', bahan: 'Nagata Drill', keterangan: 'Belum ada detail desain, menunggu konfirmasi customer.', gambar: '/images/material/ribstop.jpeg' },
};

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka);
}

// Komponen Badge Status
function StatusBadge({ status }) {
  const styles = {
    Produksi: 'bg-blue-100 text-blue-800 border-blue-200',
    Selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Menunggu Pelunasan': 'bg-purple-100 text-purple-800 border-purple-200',
    'Menunggu Konfirmasi': 'bg-orange-100 text-orange-800 border-orange-200',
    'Menunggu DP': 'bg-amber-100 text-amber-800 border-amber-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
}

export default function DetailPesanan() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const data = dummyData[id] || dummyData['RR-001'];
  const sisaTagihan = data.total - data.dp;

  // State buat nampung status yang bisa diganti-ganti
  const [currentStatus, setCurrentStatus] = useState(data.status);

  // Pesan WhatsApp otomatis
  const waMessage = encodeURIComponent(`Halo ${data.customer}, kami dari RR Konveksi ingin mengonfirmasi pesanan Anda dengan ID ${id}.`);
  const waLink = `https://wa.me/${data.wa}?text=${waMessage}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* HEADER AKSI */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar
        </button>
        <div className="flex gap-3">
          <a 
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" /> Hubungi via WA
          </a>
          <Link 
            href={`/pesanan/${id}/invoice`}
            className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Cetak Invoice
          </Link>
        </div>
      </div>

      {/* KARTU UTAMA DETAIL */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        
        {/* Banner Atas */}
        <div className="bg-gradient-to-r from-[#3d8fb5] to-[#2c6a8a] p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Detail Pesanan</p>
              <h1 className="mt-1 text-3xl font-extrabold">{id}</h1>
            </div>
            
            {/* BAGIAN STATUS YANG BISA DIGANTI */}
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">Status Pesanan</p>
              <div className="flex items-center gap-2">
                <StatusBadge status={currentStatus} />
                
                {/* Dropdown buat ganti status */}
                <select 
                  value={currentStatus}
                  onChange={(e) => setCurrentStatus(e.target.value)}
                  className="cursor-pointer rounded-lg bg-white/20 px-2 py-1 text-xs font-semibold text-white outline-none backdrop-blur-md hover:bg-white/30 border border-white/30"
                  title="Ubah Status"
                >
                  <option value="Menunggu Konfirmasi" className="text-slate-900">Menunggu Konfirmasi</option>
                  <option value="Menunggu DP" className="text-slate-900">Menunggu DP</option>
                  <option value="Produksi" className="text-slate-900">Produksi</option>
                  <option value="Menunggu Pelunasan" className="text-slate-900">Menunggu Pelunasan</option>
                  <option value="Selesai" className="text-slate-900">Selesai</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          
          {/* Info Customer & Produk */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Kiri: Customer */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Informasi Customer</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><User className="h-4 w-4" /></div>
                  <div>
                    <p className="text-xs text-slate-500">Nama</p>
                    <p className="font-semibold text-slate-900">{data.customer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Phone className="h-4 w-4" /></div>
                  <div>
                    <p className="text-xs text-slate-500">WhatsApp</p>
                    <p className="font-semibold text-slate-900">{data.wa}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Kanan: Produk */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Informasi Pesanan</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Package className="h-4 w-4" /></div>
                  <div>
                    <p className="text-xs text-slate-500">Produk</p>
                    <p className="font-semibold text-slate-900">{data.produk} ({data.qty} pcs)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-4 w-4" /></div>
                  <div>
                    <p className="text-xs text-slate-500">Bahan</p>
                    <p className="font-semibold text-slate-900">{data.bahan}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Keterangan & Gambar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Keterangan Desain</h3>
                <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">{data.keterangan}</p>
              </div>
              
              {/* RINCIAN HARGA */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Rincian Pembayaran</h3>
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="flex justify-between p-4 bg-slate-50 border-b border-slate-200">
                    <span className="text-sm font-semibold text-slate-600">Total Harga</span>
                    <span className="text-base font-bold text-slate-900">{formatRupiah(data.total)}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-white border-b border-slate-100">
                    <span className="text-sm font-semibold text-emerald-600">DP Masuk</span>
                    <span className="text-base font-bold text-emerald-600">{formatRupiah(data.dp)}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-slate-50">
                    <span className="text-sm font-bold text-slate-900">Sisa Tagihan</span>
                    <span className={`text-lg font-extrabold ${sisaTagihan > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      {sisaTagihan > 0 ? formatRupiah(sisaTagihan) : 'LUNAS'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* GAMBAR */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Referensi Gambar</h3>
              {data.gambar ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  <img src={data.gambar} alt="Referensi Desain" className="w-full h-auto object-cover aspect-square" />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                  <ImageIcon className="h-10 w-10 mb-2 opacity-50" />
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