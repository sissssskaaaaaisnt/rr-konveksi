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
  Trash2,
  Pencil,
} from 'lucide-react';

const glassCard =
  'rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl';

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
  if (s.includes('selesai')) return 'text-emerald-700';
  if (s.includes('produksi')) return 'text-[#014871]';
  return 'text-amber-700';
}

export default function DataPelanggan({ role = 'admin' }) {
  const router = useRouter();
  const isOwner = role === 'owner';
  const detailPath = isOwner ? '/owner/pesanan' : '/admin/pesanan';

  const [pelangganList, setPelangganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPelanggan, setSelectedPelanggan] = useState(null);

  // State Edit Khusus Owner
  const [editingPelanggan, setEditingPelanggan] = useState(null);
  const [editNama, setEditNama] = useState('');
  const [editNoWa, setEditNoWa] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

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

  const openEditModal = (p) => {
    if (!isOwner) return;
    setEditingPelanggan(p);
    setEditNama(p.nama || '');
    setEditNoWa(p.noWa || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!isOwner || !editingPelanggan) return;
    if (!editNama.trim()) {
      alert('Nama pelanggan wajib diisi.');
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        nama: editNama.trim(),
        noWa: editNoWa.trim(),
      };
      const res = await fetch(`/api/pelanggan/${editingPelanggan.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const raw = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(raw?.error || 'Gagal memperbarui pelanggan');
      }

      const updatedRow = raw?.data || raw;
      setPelangganList((prev) =>
        prev.map((item) =>
          item.id === editingPelanggan.id
            ? {
                ...item,
                ...payload,
                ...(typeof updatedRow === 'object' ? updatedRow : {}),
              }
            : item
        )
      );
      setEditingPelanggan(null);
    } catch (error) {
      alert('Gagal mengedit pelanggan: ' + error.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeletePelanggan = async (id, nama) => {
    if (!isOwner) return;
    if (!window.confirm(`Yakin mau menghapus data pelanggan "${nama}"?`)) return;

    try {
      const res = await fetch(`/api/pelanggan/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const raw = await res.json().catch(() => ({}));
        throw new Error(raw?.error || 'Gagal menghapus pelanggan');
      }
      setPelangganList((prev) => prev.filter((p) => p.id !== id));
      if (selectedPelanggan?.id === id) {
        setSelectedPelanggan(null);
      }
    } catch (error) {
      alert('Gagal menghapus pelanggan: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div
        className={`${glassCard} p-8 text-center text-xs font-semibold text-slate-600 sm:p-12 sm:text-sm`}
      >
        Memuat data pelanggan...
      </div>
    );
  }

  return (
    <div className="w-full space-y-3.5 text-slate-800 sm:space-y-6">
      {/* SEARCH BAR */}
      <div className={`${glassCard} p-3 sm:p-4`}>
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau nomor WhatsApp..."
            className="w-full rounded-xl border border-white/90 bg-white/80 py-2 pl-9 pr-3.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#014871] focus:bg-white sm:py-2.5 sm:pl-10 sm:pr-4 sm:text-sm"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span className="break-words">{errorMsg}</span>
        </div>
      )}

      {/* GRID PELANGGAN: 1 KOLOM DI HP AGAR LEGA, 2-3 KOLOM DI LAYAR LEBAR */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {filteredPelanggan.length > 0 ? (
          filteredPelanggan.map((p) => {
            const riwayatList = Array.isArray(p.riwayat) ? p.riwayat : [];

            return (
              <div
                key={p.id}
                className={`${glassCard} flex min-w-0 flex-col justify-between p-4 transition hover:bg-white/90 sm:p-5`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#014871]/10 text-[#014871] sm:h-11 sm:w-11">
                        <User className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <h3 className="min-w-0 break-words text-sm font-bold leading-snug text-[#014871] sm:text-base">
                        {p.nama}
                      </h3>
                    </div>

                    {/* AKSI EDIT & HAPUS (KHUSUS OWNER) */}
                    {isOwner && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="rounded-lg border border-sky-200/80 bg-sky-50/90 p-2 text-[#014871] transition hover:bg-sky-100"
                          title="Edit Pelanggan"
                          aria-label={`Edit ${p.nama}`}
                        >
                          <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePelanggan(p.id, p.nama)}
                          className="rounded-lg border border-rose-100 bg-rose-50/90 p-2 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700"
                          title="Hapus Pelanggan"
                          aria-label={`Hapus ${p.nama}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 space-y-2 sm:mt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-700 sm:text-sm">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400 sm:h-4 sm:w-4" />
                      <span className="min-w-0 break-all font-medium">
                        {p.noWa || 'Belum tercatat'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPelanggan(p)}
                      className="group flex items-center gap-1.5 text-left text-xs text-slate-700 transition hover:text-[#014871] sm:text-sm"
                    >
                      <span className="font-bold text-[#014871]">
                        {p.totalPesanan ?? riwayatList.length}x
                      </span>
                      <span className="underline decoration-slate-300 underline-offset-4 group-hover:decoration-[#014871]">
                        Lihat Riwayat Pesanan
                      </span>
                    </button>

                    <p className="text-[11px] text-slate-500 sm:text-xs">
                      Terakhir pesan: {formatTanggal(p.terakhirPesan)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-200/70 pt-3 sm:mt-5 sm:pt-4">
                  {p.noWa ? (
                    <a
                      href={`https://wa.me/${p.noWa}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 sm:py-2.5 sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Hubungi</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-400 sm:py-2.5 sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>No. WA Kosong</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className={`${glassCard} col-span-full border-dashed p-8 text-center sm:p-10`}>
            <p className="text-xs text-slate-500 sm:text-sm">
              Tidak ada pelanggan yang ditemukan.
            </p>
          </div>
        )}
      </div>

      {/* MODAL EDIT PELANGGAN (KHUSUS OWNER) */}
      {isOwner && editingPelanggan && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-2.5 sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => !savingEdit && setEditingPelanggan(null)}
          />

          <form
            onSubmit={handleSaveEdit}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/90 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  Edit Pelanggan
                </h3>
                <p className="text-xs text-slate-500">Perbarui data kontak pelanggan</p>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingPelanggan(null)}
                aria-label="Tutup modal edit"
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            <div className="space-y-3.5 p-4 sm:space-y-4 sm:p-6">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Nama Pelanggan
                </label>
                <input
                  type="text"
                  required
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#014871] sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Nomor WhatsApp
                </label>
                <input
                  type="text"
                  value={editNoWa}
                  onChange={(e) => setEditNoWa(e.target.value)}
                  placeholder="Contoh: 6281234567890"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#014871] sm:text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingPelanggan(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-xl bg-[#014871] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#2c6a8a] disabled:opacity-60 sm:text-sm"
              >
                {savingEdit ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL RIWAYAT PESANAN */}
      {selectedPelanggan && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-2.5 sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSelectedPelanggan(null)}
          />

          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/90 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  Riwayat Pesanan
                </h3>
                <p className="truncate text-xs text-slate-500 sm:text-sm">
                  {selectedPelanggan.nama}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPelanggan(null)}
                aria-label="Tutup modal"
                className="shrink-0 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600 sm:p-2"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-2.5 overflow-y-auto p-4 sm:space-y-3 sm:p-6">
              {(selectedPelanggan.riwayat || []).length > 0 ? (
                selectedPelanggan.riwayat.map((riwayat) => (
                  <Link
                    key={riwayat.id}
                    href={`${detailPath}/${riwayat.id}`}
                    onClick={() => setSelectedPelanggan(null)}
                    className="group flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-[#3d8fb5]/40 hover:bg-slate-50 sm:gap-4 sm:p-4"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#014871]/10 text-[#014871] sm:h-10 sm:w-10">
                      <Package className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="break-words text-xs font-bold text-slate-900 transition group-hover:text-[#014871] sm:text-sm">
                          {riwayat.produk}
                        </p>
                        <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[#014871] group-hover:text-[#3d8fb5] sm:text-xs">
                          {riwayat.kodeOrder}
                          <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{riwayat.qty} pcs</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 sm:gap-3 sm:text-xs">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatTanggal(riwayat.tanggal)}
                        </span>
                        <span>•</span>
                        <span className={`font-semibold ${getStatusColor(riwayat.status)}`}>
                          {riwayat.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-slate-500 sm:text-sm">
                  Belum ada riwayat pesanan tercatat.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-right sm:px-6 sm:py-4">
              <button
                type="button"
                onClick={() => setSelectedPelanggan(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:px-5 sm:py-2 sm:text-sm"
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