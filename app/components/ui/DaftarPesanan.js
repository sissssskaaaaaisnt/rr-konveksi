'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, Trash2, Search, Loader2 } from 'lucide-react';

const glassCard =
  'rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(n) || 0));
}

function getStatusBadgeStyle(status) {
  if (status === 'Produksi') return 'bg-sky-100/90 text-[#014871] ring-1 ring-inset ring-[#3d8fb5]/25';
  if (status === 'Menunggu Pelunasan') {
    return 'bg-amber-100/90 text-amber-800 ring-1 ring-inset ring-amber-300/60';
  }
  if (status === 'Selesai') {
    return 'bg-emerald-100/90 text-emerald-800 ring-1 ring-inset ring-emerald-300/60';
  }
  if (status === 'Menunggu Konfirmasi') {
    return 'bg-blue-100/80 text-[#014871] ring-1 ring-inset ring-[#014871]/15';
  }
  return 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200';
}

export default function DaftarPesanan({ role = 'admin' }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua Status');

  const isOwner = role === 'owner';
  const detailPath = isOwner ? '/owner/pesanan' : '/admin/pesanan';

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/pesanan', { cache: 'no-store' });
      const json = await res.json();
      const rows = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      setOrders(rows);
    } catch (error) {
      console.error('Gagal ambil pesanan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDelete = async (id) => {
    if (!isOwner) return;
    if (!window.confirm('Yakin mau hapus pesanan ini? Data detailnya juga bakal hilang loh.')) return;

    try {
      const res = await fetch(`/api/pesanan/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus');
      setOrders((prev) => prev.filter((o) => o.id !== id && o.rawId !== id));
    } catch (error) {
      alert('Gagal menghapus pesanan: ' + error.message);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      (order.customer || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.kode_order || order.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.produk || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = filterStatus === 'Semua Status' || order.status === filterStatus;

    return matchSearch && matchStatus;
  });

  const totalPesanan = orders.length;
  const sedangProduksi = orders.filter((o) => o.status === 'Produksi').length;
  const menungguPelunasan = orders.filter((o) => o.status === 'Menunggu Pelunasan').length;
  const selesai = orders.filter((o) => o.status === 'Selesai').length;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#014871]" />
      </div>
    );
  }

  return (
    <div className="space-y-5 text-slate-800 sm:space-y-6">
      {/* HEADER & SEARCH */}
      <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#014871] sm:text-2xl">Daftar Pesanan</h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Pantau status produksi, pembayaran, dan detail pesanan pelanggan.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kode, nama, produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-white/95 bg-white/85 py-2 pl-9 pr-3.5 text-xs text-slate-800 shadow-2xs outline-none backdrop-blur-md transition focus:border-[#014871] focus:bg-white sm:text-sm"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter status pesanan"
            className="w-full rounded-xl border border-white/95 bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#014871] shadow-2xs outline-none backdrop-blur-md transition focus:border-[#014871] focus:bg-white sm:w-auto sm:text-sm"
          >
            <option value="Semua Status">Semua Status</option>
            <option value="Menunggu Konfirmasi">Menunggu Konfirmasi</option>
            <option value="Menunggu DP">Menunggu DP</option>
            <option value="Produksi">Produksi</option>
            <option value="Menunggu Pelunasan">Menunggu Pelunasan</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>

      {/* CARD RINGKASAN */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className={`${glassCard} p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Total Pesanan
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-[#014871] sm:text-2xl">
            {totalPesanan}
          </p>
        </div>

        <div className={`${glassCard} p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Sedang Produksi
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-[#014871] sm:text-2xl">
            {sedangProduksi}
          </p>
        </div>

        <div className={`${glassCard} p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Menunggu Pelunasan
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-[#014871] sm:text-2xl">
            {menungguPelunasan}
          </p>
        </div>

        <div className={`${glassCard} p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Selesai
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-[#014871] sm:text-2xl">
            {selesai}
          </p>
        </div>
      </div>

      {/* MODE HP (< md): LIST CARD RINGKAS */}
      <div className="space-y-3 md:hidden">
        {filteredOrders.length === 0 ? (
          <div className={`${glassCard} p-6 text-center text-xs text-slate-600`}>
            Tidak ada pesanan yang cocok.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const orderKey = order.id || order.rawId;
            const targetId = order.rawId || order.id;
            const tanggalFormatted = order.tanggal
              ? new Date(order.tanggal).toLocaleDateString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : '-';

            return (
              <div key={orderKey} className={`${glassCard} space-y-3 p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded-md bg-[#014871]/10 px-2 py-0.5 text-[10px] font-bold text-[#014871]">
                      {order.kode_order || order.id}
                    </span>
                    <h3 className="mt-1 truncate text-sm font-bold text-[#014871]">
                      {order.customer}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <p className="truncate font-medium text-slate-700">
                    {order.produk} ({order.qty || 0} pcs)
                  </p>
                  <span className="shrink-0 text-[11px] text-slate-500">{tanggalFormatted}</span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                  <span className="text-sm font-extrabold tabular-nums text-[#014871]">
                    {formatRupiah(order.total)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`${detailPath}/${targetId}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#014871] shadow-2xs transition hover:bg-white"
                    >
                      <Eye className="h-3.5 w-3.5" /> Detail
                    </Link>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => handleDelete(targetId)}
                        className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50/90 p-1.5 text-rose-600 transition hover:bg-rose-100"
                        title="Hapus Pesanan"
                        aria-label="Hapus Pesanan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div className={`${glassCard} px-4 py-3 text-center text-xs text-slate-600`}>
          Menampilkan {filteredOrders.length} pesanan
        </div>
      </div>

      {/* MODE TABLET & DESKTOP (md+): TABEL LENGKAP */}
      <div className={`${glassCard} hidden overflow-hidden md:block`}>
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-white/80 bg-white/60 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Kode Order</th>
                <th className="px-6 py-4 font-semibold">Pelanggan</th>
                <th className="px-6 py-4 font-semibold">Produk</th>
                <th className="px-6 py-4 text-right font-semibold">Total</th>
                <th className="px-6 py-4 text-center font-semibold">Tanggal</th>
                <th className="px-6 py-4 text-center font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-600">
                    Tidak ada pesanan yang cocok.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const orderKey = order.id || order.rawId;
                  const targetId = order.rawId || order.id;

                  return (
                    <tr key={orderKey} className="transition hover:bg-white/65">
                      <td className="px-6 py-4 font-bold text-[#014871]">
                        {order.kode_order || order.id}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{order.customer}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-800">{order.produk}</p>
                        <p className="text-xs text-slate-500">{order.qty} pcs</p>
                      </td>
                      <td className="px-6 py-4 text-right font-bold tabular-nums text-[#014871]">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="px-6 py-4 text-center text-slate-600">
                        {order.tanggal
                          ? new Date(order.tanggal).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '-'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`${detailPath}/${targetId}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-white bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#014871] shadow-2xs transition hover:bg-white"
                          >
                            <Eye className="h-3.5 w-3.5" /> Detail
                          </Link>

                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => handleDelete(targetId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/90 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                              title="Hapus Pesanan"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/80 bg-white/50 px-6 py-4 text-xs text-slate-600">
          Menampilkan {filteredOrders.length} pesanan
        </div>
      </div>
    </div>
  );
}