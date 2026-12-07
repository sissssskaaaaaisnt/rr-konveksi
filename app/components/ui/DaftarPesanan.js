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
    <div className="space-y-4 text-slate-800">
      
      {/* FILTER & SEARCH BAR (Langsung di atas, tanpa teks judul) */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pesanan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-700 outline-none focus:border-[#014871]"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          aria-label="Filter status pesanan"
          className="w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#014871]"
        >
          <option value="Semua Status">Semua Status</option>
          <option value="Menunggu Konfirmasi">Menunggu Konfirmasi</option>
          <option value="Menunggu DP">Menunggu DP</option>
          <option value="Produksi">Produksi</option>
          <option value="Menunggu Pelunasan">Menunggu Pelunasan</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>

      {/* CARD RINGKASAN (Sejajar & Compact) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <div className={`${glassCard} p-3`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Pesanan</p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-[#014871]">{totalPesanan}</p>
        </div>

        <div className={`${glassCard} p-3`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sedang Produksi</p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-[#014871]">{sedangProduksi}</p>
        </div>

        <div className={`${glassCard} p-3`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Menunggu Pelunasan</p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-[#014871]">{menungguPelunasan}</p>
        </div>

        <div className={`${glassCard} p-3`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Selesai</p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-[#014871]">{selesai}</p>
        </div>
      </div>

      {/* MODE HP (< md): LIST CARD RINGKAS */}
      <div className="space-y-2.5 md:hidden">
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
              <div key={orderKey} className={`${glassCard} space-y-2.5 p-3.5`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-[#014871]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#014871]">
                      {order.kode_order || order.id}
                    </span>
                    <h3 className="mt-1 truncate text-sm font-bold text-[#014871]">
                      {order.customer}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                  <p className="truncate font-medium text-slate-700">
                    {order.produk} ({order.qty || 0} pcs)
                  </p>
                  <span className="shrink-0 text-[10px] text-slate-500">{tanggalFormatted}</span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2">
                  <span className="text-sm font-extrabold tabular-nums text-[#014871]">
                    {formatRupiah(order.total)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`${detailPath}/${targetId}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#014871] shadow-sm transition hover:bg-slate-50"
                    >
                      <Eye className="h-3 w-3" /> Detail
                    </Link>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => handleDelete(targetId)}
                        className="inline-flex items-center justify-center rounded-md border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100"
                        title="Hapus Pesanan"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        <div className={`${glassCard} px-4 py-2 text-center text-[11px] text-slate-500`}>
          Menampilkan {filteredOrders.length} pesanan
        </div>
      </div>

      {/* MODE TABLET & DESKTOP (md+): TABEL LENGKAP */}
      <div className={`${glassCard} hidden overflow-hidden md:block`}>
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode Order</th>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 text-center font-semibold">Tanggal</th>
                <th className="px-4 py-3 text-center font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                    Tidak ada pesanan yang cocok.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const orderKey = order.id || order.rawId;
                  const targetId = order.rawId || order.id;

                  return (
                    <tr key={orderKey} className="transition hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-bold text-[#014871]">
                        {order.kode_order || order.id}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{order.customer}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{order.produk}</p>
                        <p className="text-[10px] text-slate-500">{order.qty} pcs</p>
                      </td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-[#014871]">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-600">
                        {order.tanggal
                          ? new Date(order.tanggal).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`${detailPath}/${targetId}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#014871] shadow-sm transition hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" /> Detail
                          </Link>

                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => handleDelete(targetId)}
                              className="inline-flex items-center justify-center rounded-md border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100"
                              title="Hapus Pesanan"
                            >
                              <Trash2 className="h-3 w-3" />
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
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500">
          Menampilkan {filteredOrders.length} pesanan
        </div>
      </div>
    </div>
  );
}