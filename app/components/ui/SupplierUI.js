'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Trash2, X, Save, AlertCircle } from 'lucide-react';

export default function SupplierUI({
  suppliers = [],
  stok = [],
  onAddSupplier,
  onDeleteSupplier,
}) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ nama: '', kontak: '', alamat: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const countByName = useMemo(() => {
    const map = new Map();
    for (const item of stok) {
      const name = String(item?.supplier || '').trim().toLowerCase();
      if (!name || name === '-') continue;
      map.set(name, (map.get(name) || 0) + 1);
    }
    return map;
  }, [stok]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) =>
      `${s.nama || ''} ${s.kontak || ''} ${s.alamat || ''}`.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nama = form.nama.trim();
    if (!nama) return setError('Nama supplier wajib diisi.');

    const isDuplicate = suppliers.some(
      (s) => String(s.nama || '').trim().toLowerCase() === nama.toLowerCase()
    );
    if (isDuplicate) return setError('Supplier sudah ada.');

    setIsSubmitting(true);
    try {
      await onAddSupplier({
        nama,
        kontak: form.kontak.trim(),
        alamat: form.alamat.trim(),
      });
      setForm({ nama: '', kontak: '', alamat: '' });
      setIsOpen(false);
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan supplier ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari supplier..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#3d8fb5]"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setIsOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#014871] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#2c6a8a]"
        >
          <Plus className="h-3.5 w-3.5" /> Tambah Supplier
        </button>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((sup) => {
            const totalBahan = countByName.get(String(sup.nama || '').trim().toLowerCase()) || 0;
            return (
              <div
                key={sup.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{sup.nama}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {sup.kontak || 'Kontak belum diisi'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {totalBahan} bahan
                    </span>
                  </div>
                  {sup.alamat && (
                    <p className="mt-2.5 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                      {sup.alamat}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onDeleteSupplier(sup.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50/70"
                  >
                    <Trash2 className="h-3 w-3" /> Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200/90 bg-white p-12 text-center shadow-2xs">
          <p className="text-xs font-bold text-slate-600">Belum ada supplier.</p>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            onClick={() => !isSubmitting && setIsOpen(false)}
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <p className="text-sm font-bold text-slate-900">Tambah Supplier</p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isSubmitting}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Nama Supplier
                </label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#3d8fb5]"
                  autoFocus
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Kontak (Opsional)
                </label>
                <input
                  type="text"
                  value={form.kontak}
                  onChange={(e) => setForm({ ...form, kontak: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#3d8fb5]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Alamat (Opsional)
                </label>
                <input 
                  type="text"
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#3d8fb5]"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#014871] py-2.5 text-sm font-semibold text-white hover:bg-[#2c6a8a] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" /> {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}