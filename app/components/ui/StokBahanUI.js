'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, AlertTriangle,
  ChevronDown, AlertCircle, Save, Boxes, ArrowDownToLine,
  ArrowUpFromLine, Filter, Users,
} from 'lucide-react';
import SupplierUI from './SupplierUI';

const KATEGORI_BAHAN = ['Kain', 'Benang', 'Aksesoris', 'Sablon', 'Bordir', 'Lainnya'];
const SATUAN = ['meter', 'kg', 'pcs', 'roll', 'lusin'];

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

function getStatus(stok = 0, stokMin = 0) {
  const s = Number(stok) || 0;
  const min = Number(stokMin) || 0;
  if (s === 0) return { label: 'Habis', tone: 'red' };
  if (min > 0 && s < min * 0.5) return { label: 'Kritis', tone: 'red' };
  if (min > 0 && s < min) return { label: 'Menipis', tone: 'orange' };
  return { label: 'Aman', tone: 'emerald' };
}

function extractSupplierName(item) {
  return item?.supplier || item?.supplier_nama || item?.supplierNama || item?.mitra || '';
}

export default function StokBahanUI() {
  const [isLoading, setIsLoading] = useState(true);
  const [stok, setStok] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [activeTab, setActiveTab] = useState('bahan');

  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    nama: '', kategori: 'Kain', satuan: 'meter',
    stok: '', stok_min: '', harga_satuan: '', supplier: '',
  });
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [updateTarget, setUpdateTarget] = useState(null);
  const [updateType, setUpdateType] = useState('masuk');
  const [jumlahUpdate, setJumlahUpdate] = useState('');
  const [updateError, setUpdateError] = useState('');

  const fetchSuppliers = async () => {
    try {
      const res = await fetch('/api/supplier', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      setSuppliers(list);
    } catch (error) {
      console.error('Gagal mengambil supplier:', error);
    }
  };

  const fetchMaterial = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/material', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      setStok(list);
    } catch (error) {
      console.error('Gagal mengambil bahan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterial();
    fetchSuppliers();
  }, []);

  const handleAddSupplier = async ({ nama, kontak, alamat }) => {
    const res = await fetch('/api/supplier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama, kontak, alamat }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Gagal menyimpan supplier ke database.');
    }
    await fetchSuppliers();
  };

  const handleDeleteSupplier = async (id) => {
    try {
      const res = await fetch(`/api/supplier/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchSuppliers();
      }
    } catch (error) {
      console.error('Gagal menghapus supplier:', error);
    }
  };

  const totalItems = stok.length;
  const itemsAman = stok.filter((s) => getStatus(s.stok, s.stok_min).label === 'Aman').length;
  const itemsMenipis = stok.filter((s) =>
    ['Menipis', 'Kritis'].includes(getStatus(s.stok, s.stok_min).label)
  ).length;
  const itemsHabis = stok.filter((s) => getStatus(s.stok, s.stok_min).label === 'Habis').length;
  const perluRestock = itemsMenipis + itemsHabis;
  const totalNilaiStok = stok.reduce(
    (sum, item) => sum + ((Number(item.stok) || 0) * (Number(item.harga) || 0)),
    0
  );

  const filtered = useMemo(() => {
    return stok.filter((s) => {
      if (filterKategori !== 'all' && s.kategori !== filterKategori) return false;
      if (filterStatus !== 'all' && getStatus(s.stok, s.stok_min).label !== filterStatus) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return `${s.nama || ''} ${s.kategori || ''} ${extractSupplierName(s)}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [stok, filterKategori, filterStatus, search]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      nama: '', kategori: 'Kain', satuan: 'meter',
      stok: '', stok_min: '', harga_satuan: '', supplier: '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    const sup = extractSupplierName(item);
    setEditingItem(item);
    setFormData({
      nama: item.nama || '',
      kategori: item.kategori || 'Kain',
      satuan: item.satuan || 'meter',
      stok: String(item.stok ?? 0),
      stok_min: String(item.stok_min ?? 0),
      harga_satuan: String(item.harga ?? 0),
      supplier: sup && sup !== '-' ? sup : '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.nama.trim()) return setFormError('Nama bahan wajib diisi.');

    const cleanSupplier = formData.supplier.trim() || '-';
    if (
      cleanSupplier !== '-' &&
      !suppliers.some((s) => String(s.nama || '').trim().toLowerCase() === cleanSupplier.toLowerCase())
    ) {
      try {
        await handleAddSupplier({ nama: cleanSupplier, kontak: '', alamat: '' });
      } catch (err) {
        console.error(err);
      }
    }

    const payload = {
      nama: formData.nama.trim(),
      kategori: formData.kategori,
      satuan: formData.satuan,
      stok: Number(formData.stok) || 0,
      stok_min: Number(formData.stok_min) || 0,
      harga: Number(formData.harga_satuan) || 0,
      supplier: cleanSupplier,
    };

    try {
      const url = editingItem ? `/api/material/${editingItem.id}` : '/api/material';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) return setFormError(data?.error || 'Gagal menyimpan data ke database.');

      const savedRow = data?.data || data;
      setStok((prev) =>
        editingItem
          ? prev.map((row) =>
              row.id === editingItem.id
                ? { ...row, ...payload, ...(savedRow || {}), supplier: savedRow?.supplier || payload.supplier }
                : row
            )
          : savedRow?.id
          ? [savedRow, ...prev]
          : prev
      );
      setIsModalOpen(false);
    } catch (error) {
      setFormError(error?.message || 'Terjadi kesalahan jaringan.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/material/${deleteTarget.id}`, { method: 'DELETE' });
    if (res.ok) {
      setStok((prev) => prev.filter((row) => row.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const handleUpdateStok = async (e) => {
    e.preventDefault();
    setUpdateError('');
    const qty = Number(jumlahUpdate);
    const currentStok = Number(updateTarget?.stok) || 0;
    if (!qty || qty <= 0) return setUpdateError('Jumlah harus lebih dari 0.');
    if (updateType === 'keluar' && qty > currentStok) {
      return setUpdateError(`Stok tersedia hanya ${currentStok} ${updateTarget.satuan}.`);
    }
    const newStok = updateType === 'masuk' ? currentStok + qty : currentStok - qty;

    const res = await fetch(`/api/material/${updateTarget.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama: updateTarget.nama,
        kategori: updateTarget.kategori,
        satuan: updateTarget.satuan,
        stok: newStok,
        stok_min: Number(updateTarget.stok_min) || 0,
        harga: Number(updateTarget.harga) || 0,
        supplier: extractSupplierName(updateTarget) || '-',
      }),
    });
    if (res.ok) {
      setStok((prev) => prev.map((row) => (row.id === updateTarget.id ? { ...row, stok: newStok } : row)));
      setIsUpdateModalOpen(false);
    } else {
      setUpdateError('Gagal update stok di database.');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-[#3d8fb5]';

  if (isLoading) return <div className="p-10 text-center text-sm text-slate-500">Memuat data stok...</div>;

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Inventori Bahan</h2>
          <p className="mt-1 text-xs text-slate-500">Kelola persediaan bahan, supplier, &amp; stok masuk/keluar.</p>
        </div>
      </div>

      {/* RINGKASAN 4 KOTAK */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => { setActiveTab('bahan'); setFilterStatus('all'); }}
          className="flex items-baseline justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left hover:border-[#3d8fb5]"
        >
          <span className="text-xs font-semibold text-slate-600">Total Bahan</span>
          <span className="text-base font-extrabold text-slate-900">{totalItems}</span>
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('bahan'); setFilterStatus('Aman'); }}
          className="flex items-baseline justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left hover:border-emerald-300"
        >
          <span className="text-xs font-semibold text-slate-600">Stok Aman</span>
          <span className="text-base font-extrabold text-emerald-700">{itemsAman}</span>
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('bahan'); setFilterStatus('Menipis'); }}
          className="flex items-baseline justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left hover:border-amber-300"
        >
          <span className="text-xs font-semibold text-slate-600">Perlu Restock</span>
          <span className="text-base font-extrabold text-amber-700">{perluRestock}</span>
        </button>
        <div className="flex items-baseline justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left">
          <span className="text-xs font-semibold text-slate-600">Nilai Stok</span>
          <span className="truncate text-sm font-extrabold text-[#014871]">{formatRupiah(totalNilaiStok)}</span>
        </div>
      </div>

      {perluRestock > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-xs text-amber-900">
            <strong>Perlu Restock Segera:</strong> Ada <strong>{perluRestock} bahan</strong> menipis/habis.
          </p>
        </div>
      )}

      {/* TAB */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('bahan')}
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
            activeTab === 'bahan' ? 'border-[#014871]/20 bg-[#014871]/10 text-[#014871]' : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <Boxes className="h-3.5 w-3.5 text-[#3d8fb5]" /> Daftar Bahan
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#014871]">{stok.length}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('supplier')}
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
            activeTab === 'supplier' ? 'border-[#014871]/20 bg-[#014871]/10 text-[#014871]' : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <Users className="h-3.5 w-3.5 text-[#3d8fb5]" /> Daftar Supplier
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#014871]">{suppliers.length}</span>
        </button>
      </div>

      {activeTab === 'bahan' && (
        <>
          <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Filter className="h-4 w-4 text-[#3d8fb5]" />
                <div className="relative">
                  <select
                    value={filterKategori}
                    onChange={(e) => setFilterKategori(e.target.value)}
                    className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none"
                  >
                    <option value="all">Semua Kategori</option>
                    {KATEGORI_BAHAN.map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
                <div className="relative">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Aman">Aman</option>
                    <option value="Menipis">Menipis</option>
                    <option value="Kritis">Kritis</option>
                    <option value="Habis">Habis</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari bahan atau supplier..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#014871] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#2c6a8a]"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Bahan
                </button>
              </div>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((item) => {
                const currentStok = Number(item.stok) || 0;
                const minStok = Number(item.stok_min) || 0;
                const st = getStatus(currentStok, minStok);
                const supplierLabel = extractSupplierName(item);
                const percent = minStok > 0 ? Math.min(100, (currentStok / (minStok * 3)) * 100) : 0;
                const badgeTone =
                  st.tone === 'emerald'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    : st.tone === 'orange'
                    ? 'bg-amber-50 text-amber-700 border-amber-200/80'
                    : 'bg-rose-50 text-rose-700 border-rose-200/80';

                return (
                  <div key={item.id} className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{item.nama}</p>
                          <p className="text-[11px] text-slate-400">{item.kategori || '-'}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeTone}`}>
                            {st.label}
                          </span>
                          <button type="button" onClick={() => openEditModal(item)} className="rounded-md p-1 text-slate-400 hover:bg-slate-100">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-base font-extrabold text-slate-900">
                            {currentStok} <span className="text-xs font-medium text-slate-500">{item.satuan}</span>
                          </p>
                          <span className="text-[11px] text-slate-400">Min: {minStok}</span>
                        </div>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#3d8fb5]" style={{ width: `${percent}%` }} />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                        <span className="font-bold text-[#014871]">{formatRupiah(item.harga || 0)}</span>
                        <span className="truncate text-[11px] text-slate-500">
                          {supplierLabel && supplierLabel !== '-' ? supplierLabel : 'Tanpa supplier'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => { setUpdateTarget(item); setUpdateType('masuk'); setJumlahUpdate(''); setUpdateError(''); setIsUpdateModalOpen(true); }}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-[#014871] hover:bg-slate-50"
                      >
                        <ArrowDownToLine className="h-3 w-3 text-[#3d8fb5]" /> Masuk
                      </button>
                      <button
                        type="button"
                        disabled={currentStok === 0}
                        onClick={() => { setUpdateTarget(item); setUpdateType('keluar'); setJumlahUpdate(''); setUpdateError(''); setIsUpdateModalOpen(true); }}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ArrowUpFromLine className="h-3 w-3 text-slate-500" /> Keluar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50/70"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/90 bg-white p-12 text-center">
              <p className="text-xs font-bold text-slate-600">Bahan tidak ditemukan.</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'supplier' && (
        <SupplierUI
          suppliers={suppliers}
          stok={stok}
          onAddSupplier={handleAddSupplier}
          onDeleteSupplier={handleDeleteSupplier}
        />
      )}

      {/* MODAL TAMBAH / EDIT BAHAN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <p className="text-sm font-bold text-slate-900">{editingItem ? 'Edit Bahan' : 'Tambah Bahan'}</p>
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Nama Bahan</label>
                <input type="text" value={formData.nama} onChange={(e) => setFormData({ ...formData, nama: e.target.value })} className={inputClass} autoFocus />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Kategori</label>
                  <select value={formData.kategori} onChange={(e) => setFormData({ ...formData, kategori: e.target.value })} className={`${inputClass} appearance-none`}>
                    {KATEGORI_BAHAN.map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Satuan</label>
                  <select value={formData.satuan} onChange={(e) => setFormData({ ...formData, satuan: e.target.value })} className={`${inputClass} appearance-none`}>
                    {SATUAN.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Stok Saat Ini</label>
                  <input type="number" min="0" value={formData.stok} onChange={(e) => setFormData({ ...formData, stok: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Stok Minimum</label>
                  <input type="number" min="0" value={formData.stok_min} onChange={(e) => setFormData({ ...formData, stok_min: e.target.value })} className={inputClass} />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Harga Satuan (Rp)</label>
                <input type="number" min="0" value={formData.harga_satuan} onChange={(e) => setFormData({ ...formData, harga_satuan: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Supplier</label>
                <input
                  type="text"
                  list="supplier-list"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Ketik atau pilih supplier..."
                  className={inputClass}
                />
                <datalist id="supplier-list">
                  {suppliers.map((s) => <option key={s.id} value={s.nama} />)}
                </datalist>
              </div>
              {formError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600">Batal</button>
                <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#014871] py-2.5 text-sm font-semibold text-white hover:bg-[#2c6a8a]">
                  <Save className="h-4 w-4" /> Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UPDATE STOK */}
      {isUpdateModalOpen && updateTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setIsUpdateModalOpen(false)} className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <p className="text-sm font-bold text-slate-900">{updateType === 'masuk' ? 'Stok Masuk' : 'Stok Keluar'}</p>
              <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateStok} className="p-6 space-y-4">
              <div className="rounded-xl bg-slate-50 p-3 text-xs">
                <p className="font-bold text-slate-900">{updateTarget.nama}</p>
                <p className="mt-1 text-slate-500">Stok saat ini: <strong className="text-[#014871]">{updateTarget.stok} {updateTarget.satuan}</strong></p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Jumlah ({updateTarget.satuan})</label>
                <input type="number" min="1" value={jumlahUpdate} onChange={(e) => setJumlahUpdate(e.target.value)} className={inputClass} autoFocus />
              </div>
              {updateError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600">Batal</button>
                <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#014871] py-2.5 text-sm font-semibold text-white hover:bg-[#2c6a8a]">
                  <Save className="h-4 w-4" /> Simpan Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setDeleteTarget(null)} className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Hapus Bahan?</h3>
            <p className="mt-1.5 text-xs text-slate-500">Yakin hapus <strong>{deleteTarget.nama}</strong>?</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600">Batal</button>
              <button type="button" onClick={handleDelete} className="flex-1 rounded-xl bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}