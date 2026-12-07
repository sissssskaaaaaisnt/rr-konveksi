'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, AlertTriangle,
  ChevronDown, AlertCircle, Save, Boxes, ArrowDownToLine,
  ArrowUpFromLine, Filter, Users, Package, RefreshCw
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
  if (s === 0) return { label: 'Habis', tone: 'red', color: 'bg-rose-100 text-rose-700' };
  if (min > 0 && s < min * 0.5) return { label: 'Kritis', tone: 'red', color: 'bg-rose-100 text-rose-700' };
  if (min > 0 && s < min) return { label: 'Menipis', tone: 'orange', color: 'bg-amber-100 text-amber-700' };
  return { label: 'Aman', tone: 'emerald', color: 'bg-emerald-100 text-emerald-700' };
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
    'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#014871] focus:bg-white transition';

  if (isLoading) return <div className="p-8 text-center text-xs font-medium text-slate-500">Memuat data stok...</div>;

  return (
    <div className="w-full space-y-4">
      
      {/* HEADER & TABS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Inventori Bahan</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Kelola persediaan bahan & supplier</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('bahan')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'bahan' ? 'bg-white text-[#014871] shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Boxes className="h-3.5 w-3.5" /> Bahan
          </button>
          <button
            onClick={() => setActiveTab('supplier')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'supplier' ? 'bg-white text-[#014871] shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Supplier
          </button>
        </div>
      </div>

      {/* RINGKASAN 4 KOTAK (Sejajar & Compact) */}
      {activeTab === 'bahan' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Bahan</p>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900">{totalItems}</h3>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Stok Aman</p>
            <h3 className="mt-1 text-lg font-extrabold text-emerald-600">{itemsAman}</h3>
          </div>
          <button onClick={() => { setFilterStatus('Menipis'); setActiveTab('bahan'); }} className="text-left rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-amber-300 transition">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Perlu Restock</p>
            <h3 className="mt-1 text-lg font-extrabold text-amber-600">{perluRestock}</h3>
          </button>
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Nilai Stok</p>
            <h3 className="mt-1 text-sm font-extrabold text-[#014871] truncate">{formatRupiah(totalNilaiStok)}</h3>
          </div>
        </div>
      )}

      {perluRestock > 0 && activeTab === 'bahan' && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <p><strong>{perluRestock} bahan</strong> menipis atau habis. Segera lakukan restock.</p>
        </div>
      )}

      {/* KONTEN TAB BAHAN */}
      {activeTab === 'bahan' && (
        <>
          {/* FILTER & ACTION BAR */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#014871]"
              >
                <option value="all">Semua Kategori</option>
                {KATEGORI_BAHAN.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#014871]"
              >
                <option value="all">Semua Status</option>
                <option value="Aman">Aman</option>
                <option value="Menipis">Menipis</option>
                <option value="Kritis">Kritis</option>
                <option value="Habis">Habis</option>
              </select>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari bahan/supplier..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-700 outline-none focus:border-[#014871]"
                />
              </div>
              <button
                onClick={openAddModal}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#014871] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2c6a8a] transition"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>
          </div>

          {/* TABEL BAHAN (Menggantikan Card agar tidak makan tempat) */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="border-b border-slate-200 bg-slate-50 uppercase text-[10px] text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Nama Bahan</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">Stok</th>
                    <th className="px-4 py-3 font-bold text-right">Harga</th>
                    <th className="px-4 py-3 font-bold">Supplier</th>
                    <th className="px-4 py-3 font-bold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => {
                    const currentStok = Number(item.stok) || 0;
                    const st = getStatus(currentStok, item.stok_min);
                    const supplierLabel = extractSupplierName(item);
                    
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{item.nama}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{item.kategori}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${st.color}`}>
                            {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="font-bold text-slate-900">{currentStok} <span className="text-[10px] font-normal text-slate-500">{item.satuan}</span></p>
                          <p className="text-[10px] text-slate-400">Min: {item.stok_min}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#014871]">
                          {formatRupiah(item.harga || 0)}
                        </td>
                        <td className="px-4 py-3 text-slate-600 truncate max-w-[120px]">
                          {supplierLabel && supplierLabel !== '-' ? supplierLabel : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => { setUpdateTarget(item); setUpdateType('masuk'); setJumlahUpdate(''); setUpdateError(''); setIsUpdateModalOpen(true); }}
                              className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition"
                              title="Stok Masuk"
                            >
                              <ArrowDownToLine className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={currentStok === 0}
                              onClick={() => { setUpdateTarget(item); setUpdateType('keluar'); setJumlahUpdate(''); setUpdateError(''); setIsUpdateModalOpen(true); }}
                              className="p-1.5 rounded-md text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition disabled:opacity-40"
                              title="Stok Keluar"
                            >
                              <ArrowUpFromLine className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => openEditModal(item)} className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 transition" title="Edit">
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => setDeleteTarget(item)} className="p-1.5 rounded-md text-rose-500 hover:bg-rose-50 transition" title="Hapus">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="p-8 text-center">
                <Package className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                <p className="text-xs font-medium text-slate-500">Tidak ada bahan yang cocok dengan pencarian.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* KONTEN TAB SUPPLIER */}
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
          <div onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-bold text-slate-900">{editingItem ? 'Edit Bahan' : 'Tambah Bahan Baru'}</p>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto">
              <form id="formBahan" onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">Nama Bahan</label>
                  <input type="text" value={formData.nama} onChange={(e) => setFormData({ ...formData, nama: e.target.value })} className={inputClass} autoFocus placeholder="Contoh: Kain Katun" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">Kategori</label>
                    <select value={formData.kategori} onChange={(e) => setFormData({ ...formData, kategori: e.target.value })} className={`${inputClass} appearance-none`}>
                      {KATEGORI_BAHAN.map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">Satuan</label>
                    <select value={formData.satuan} onChange={(e) => setFormData({ ...formData, satuan: e.target.value })} className={`${inputClass} appearance-none`}>
                      {SATUAN.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">Stok Awal</label>
                    <input type="number" min="0" value={formData.stok} onChange={(e) => setFormData({ ...formData, stok: e.target.value })} className={inputClass} placeholder="0" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">Stok Minimum</label>
                    <input type="number" min="0" value={formData.stok_min} onChange={(e) => setFormData({ ...formData, stok_min: e.target.value })} className={inputClass} placeholder="0" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">Harga Satuan (Rp)</label>
                  <input type="number" min="0" value={formData.harga_satuan} onChange={(e) => setFormData({ ...formData, harga_satuan: e.target.value })} className={inputClass} placeholder="0" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">Supplier</label>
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
                  <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-2 text-[11px] text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
              </form>
            </div>

            <div className="p-4 border-t border-slate-100 flex gap-2">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Batal</button>
              <button type="submit" form="formBahan" className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#014871] py-2 text-xs font-bold text-white hover:bg-[#2c6a8a]">
                <Save className="h-3.5 w-3.5" /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL UPDATE STOK */}
      {isUpdateModalOpen && updateTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setIsUpdateModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-bold text-slate-900">
                {updateType === 'masuk' ? 'Catat Stok Masuk' : 'Catat Stok Keluar'}
              </p>
              <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateStok} className="p-4 space-y-3">
              <div className="rounded-lg bg-slate-50 p-3 text-xs border border-slate-100">
                <p className="font-bold text-slate-900">{updateTarget.nama}</p>
                <p className="mt-1 text-slate-500">Stok saat ini: <strong className="text-[#014871]">{updateTarget.stok} {updateTarget.satuan}</strong></p>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">Jumlah ({updateTarget.satuan})</label>
                <input type="number" min="1" value={jumlahUpdate} onChange={(e) => setJumlahUpdate(e.target.value)} className={inputClass} autoFocus placeholder="0" />
              </div>
              {updateError && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-2 text-[11px] text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Batal</button>
                <button type="submit" className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#014871] py-2 text-xs font-bold text-white hover:bg-[#2c6a8a]">
                  <Save className="h-3.5 w-3.5" /> Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setDeleteTarget(null)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-xs rounded-xl border border-slate-200 bg-white p-5 text-center shadow-xl">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 mb-3">
              <Trash2 className="h-5 w-5 text-rose-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Hapus Bahan?</h3>
            <p className="mt-1 text-[11px] text-slate-500">Yakin ingin menghapus <strong>{deleteTarget.nama}</strong> dari daftar?</p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Batal</button>
              <button type="button" onClick={handleDelete} className="flex-1 rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}