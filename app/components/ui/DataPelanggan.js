'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  User,
  Phone,
  MessageCircle,
  X,
  Package,
  Calendar,
  ChevronRight,
  AlertCircle,
  Trash2, // Tambahan icon untuk hapus
} from 'lucide-react';

function formatTanggal(tgl) {
  if (!tgl) return '-';
  const date = new Date(tgl);
  if (Number.isNaN(date.getTime())) return String(tgl);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getStatusColor(status = '') {
  const s = status.toLowerCase();
  if (s.includes('selesai')) return 'text-emerald-600';
  if (s.includes('produksi')) return 'text-[#014871]';
  return 'text-amber-600';
}

// Tambahkan prop role
export default function DataPelanggan({ role = 'admin' }) {
  const router = useRouter();
  const isOwner = role === 'owner';
  const detailPath = isOwner ? '/owner/pesanan' : '/admin/pesanan';

  const [pelangganList, setPelangganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPelanggan, setSelectedPelanggan] = useState(null);

  const fetchPelanggan = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/pelanggan', { cache: 'no-store' });
      const raw = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(raw?.error || 'Gagal memuat data pelanggan dari database.');
      }

      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : [];

      setPelangganList(list);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Gagal memuat data pelanggan.');
      setPelangganList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const u = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!u) {
      router.push('/login');
      return;
    }
    fetchPelanggan();
  }, [router]);

  const filteredPelanggan = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pelangganList;
    return pelangganList.filter(
      (p) =>
        String(p.nama || '').toLowerCase().includes(q) ||
        String(p.noWa || '').toLowerCase().includes(q)
    );
  }, [pelangganList, search]);

  // Logic Hapus (Khusus Owner)
  const handleDeletePelanggan = async (id, nama) => {
    if (!isOwner) return;
    if (!window.confirm(`Yakin mau menghapus data pelanggan "${nama}"?`)) return;

    try {
      const res = await fetch(`/api/pelanggan/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const raw = await res.json();
        throw new Error(raw?.error || 'Gagal menghapus pelanggan');
      }
      // Refresh list setelah hapus
      setPelangganList((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      alert('Gagal menghapus pelanggan: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-semibold text-slate-500 shadow-2xs">
        Memuat data pelanggan...
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* SEARCH BAR */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau nomor WhatsApp..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#3d8fb5] focus:ring-1 focus:ring-[#3d8fb5]"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* GRID PELANGGAN */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPelanggan.length > 0 ? (
          filteredPelanggan.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#014871]/10 text-[#014871]">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{p.nama}</h3>
                  </div>
                </div>

                {/* TOMBOL HAPUS (KHUSUS OWNER) */}
                {isOwner && (
                  <button
                    onClick={() => handleDeletePelanggan(p.id, p.nama)}
                    className="rounded-lg border border-rose-100 bg-rose-50 p-2 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700"
                    title="Hapus Pelanggan"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{p.noWa || 'Belum tercatat'}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPelanggan(p)}
                  className="group flex items-center gap-2 text-sm text-slate-600 transition hover:text-[#014871]"
                >
                  <span className="font-bold text-slate-900 group-hover:text-[#014871]">
                    {p.totalPesanan}x
                  </span>
                  <span className="underline decoration-slate-300 underline-offset-4 group-hover:decoration-[#014871]">
                    Lihat Riwayat Pesanan
                  </span>
                </button>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  Terakhir pesan: {formatTanggal(p.terakhirPesan)}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                {p.noWa ? (
                  <a
                    href={`https://wa.me/${p.noWa}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-sm font-bold text-emerald-600 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4" /> Hubungi
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-bold text-slate-400"
                  >
                    <MessageCircle className="h-4 w-4" /> No. WA Kosong
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-500">Tidak ada pelanggan yang ditemukan.</p>
          </div>
        )}
      </div>

      {/* MODAL RIWAYAT PESANAN */}
      {selectedPelanggan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSelectedPelanggan(null)}
          />

          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Riwayat Pesanan</h3>
                <p className="text-sm text-slate-500">{selectedPelanggan.nama}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPelanggan(null)}
                aria-label="Tutup modal"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto p-6">
              {selectedPelanggan.riwayat.map((riwayat) => (
                <Link
                  key={riwayat.id}
                  // Link disesuaikan dengan role
                  href={`${detailPath}/${riwayat.id}`}
                  onClick={() => setSelectedPelanggan(null)}
                  className="group flex items-start gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-[#3d8fb5]/40 hover:bg-slate-50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871]">
                    <Package className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900 transition group-hover:text-[#014871]">
                        {riwayat.produk}
                      </p>
                      <span className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-[#014871] group-hover:text-[#3d8fb5]">
                        {riwayat.kodeOrder}
                        <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500">{riwayat.qty} pcs</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {formatTanggal(riwayat.tanggal)}
                      </span>
                      <span>•</span>
                      <span className={`font-medium ${getStatusColor(riwayat.status)}`}>
                        {riwayat.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => setSelectedPelanggan(null)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}