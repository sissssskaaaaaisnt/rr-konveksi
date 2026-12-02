'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, Trash2, Search, Loader2 } from 'lucide-react';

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
  const sedangProduksi = orders.filter(o => o.status === 'Produksi').length;
  const menungguPelunasan = orders.filter(o => o.status === 'Menunggu Pelunasan').length;
  const selesai = orders.filter(o => o.status === 'Selesai').length;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#014871]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER & SEARCH */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Daftar Pesanan</h1>
          <p className="text-xs text-slate-500">Pantau status produksi, pembayaran, dan detail pesanan pelanggan.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari kode, nama, produk..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-slate-900 outline-none transition focus:border-[#014871]"
            />
          </div>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#014871]"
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#014871]/20 bg-[#014871]/5 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#014871]">Total Pesanan</p>
          <p className="mt-1 text-2xl font-extrabold text-[#014871]">{totalPesanan}</p>
        </div>
        <div className="rounded-2xl border border-white/60 bg-white/45 p-4 shadow-sm backdrop-blur-xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sedang Produksi</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{sedangProduksi}</p>
        </div>
        <div className="rounded-2xl border border-white/60 bg-white/45 p-4 shadow-sm backdrop-blur-xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Menunggu Pelunasan</p>
          <p className="mt-1 text-2xl font-extrabold text-orange-600">{menungguPelunasan}</p>
        </div>
        <div className="rounded-2xl border border-white/60 bg-white/45 p-4 shadow-sm backdrop-blur-xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Selesai</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{selesai}</p>
        </div>
      </div>

      {/* TABEL PESANAN */}
      <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/45 shadow-sm backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Kode Order</th>
                <th className="px-6 py-4 font-semibold">Pelanggan</th>
                <th className="px-6 py-4 font-semibold">Produk</th>
                <th className="px-6 py-4 font-semibold text-right">Total</th>
                <th className="px-6 py-4 font-semibold text-center">Tanggal</th>
                <th className="px-6 py-4 font-semibold text-center">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                    Tidak ada pesanan yang cocok.
                  </td>
                </tr>
              ) : filteredOrders.map((order) => {
                let statusStyle = "bg-slate-100 text-slate-600";
                if (order.status === 'Produksi') statusStyle = "bg-blue-100 text-blue-700";
                if (order.status === 'Menunggu Pelunasan') statusStyle = "bg-orange-100 text-orange-700";
                if (order.status === 'Selesai') statusStyle = "bg-emerald-100 text-emerald-700";
                if (order.status === 'Menunggu Konfirmasi') statusStyle = "bg-amber-100 text-amber-700";

                return (
                  <tr key={order.id || order.rawId} className="transition hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-800">{order.kode_order || order.id}</td>
                    <td className="px-6 py-4 text-slate-700">{order.customer}</td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{order.produk}</p>
                      <p className="text-xs text-slate-500">{order.qty} pcs</p>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(order.total)}
                    </td>
                    <td className="px-6 py-4 text-center text-slate-500">
                      {order.tanggal ? new Date(order.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          href={`${detailPath}/${order.rawId || order.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> Detail
                        </Link>
                        
                        {isOwner && (
                          <button
                            onClick={() => handleDelete(order.rawId || order.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                            title="Hapus Pesanan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4 text-xs text-slate-500">
          Menampilkan {filteredOrders.length} pesanan
        </div>
      </div>
    </div>
  );
}