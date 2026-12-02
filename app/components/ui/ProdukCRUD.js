'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Archive,
  ArchiveRestore,
  Trash2,
  X,
  Save,
  Package,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';

const KATEGORI_LIST = [
  'Jersey',
  'Rompi',
  'Polo',
  'Kaos',
  'Almamater',
  'Jaket',
  'PDH',
  'Lainnya',
];

const ARCHIVE_STORAGE_KEY = 'rr_konveksi_archived_produk_ids';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

function getHargaProduk(item) {
  if (Array.isArray(item?.daftarHarga) && item.daftarHarga.length > 0) {
    const dasar = item.daftarHarga.find((d) =>
      (d.keterangan || '').toLowerCase().includes('dasar')
    );
    const target = dasar || item.daftarHarga[0];
    return Number(target?.harga ?? 0) || 0;
  }
  return Number(item?.harga ?? item?.price ?? 0) || 0;
}

function getGambarProduk(item) {
  const raw =
    item?.gambar ??
    item?.gambar_url ??
    item?.url_gambar ??
    item?.foto ??
    item?.image ??
    '';

  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }

  let cleanPath = trimmed.replace(/^\/+/, '');
  if (cleanPath.startsWith('public/')) {
    cleanPath = cleanPath.slice('public/'.length);
  }

  if (cleanPath.startsWith('images/produk/')) {
    return `/${cleanPath}`;
  }

  if (cleanPath.startsWith('produk/')) {
    return `/images/${cleanPath}`;
  }

  if (cleanPath.includes('/')) {
    return `/${cleanPath}`;
  }

  return `/images/produk/${cleanPath}`;
}

function getFallbackImageCandidates(src) {
  if (!src || src.startsWith('data:image/') || src.startsWith('http')) return [];
  const match = src.match(/^(.*?)(\.[a-zA-Z0-9]+)$/);
  if (!match) return [];
  const [, base, ext] = match;
  const variants = ['.jpg', '.JPG', '.jpeg', '.JPEG', '.png', '.PNG', '.webp', '.WEBP'];
  return variants
    .filter((v) => v !== ext)
    .map((v) => `${base}${v}`);
}

function readLocalArchivedIds() {
  if (typeof window === 'undefined') return [];
  try {
    const saved = JSON.parse(localStorage.getItem(ARCHIVE_STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function writeLocalArchivedIds(ids) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Abaikan jika storage penuh
  }
}

export default function ProdukCRUD({ role = 'admin' }) {
  const [products, setProducts] = useState([]);
  const [archivedIds, setArchivedIds] = useState([]);
  const [imageOverrides, setImageOverrides] = useState({});
  const [brokenImages, setBrokenImages] = useState({});

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [viewTab, setViewTab] = useState('aktif'); // 'aktif' | 'arsip'
  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('all');

  // Modal Tambah / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [formData, setFormData] = useState({
    nama: '',
    kategori: 'Jersey',
    harga: '',
    bahan: '',
    deskripsi: '',
    gambar: '',
    archived: false,
  });

  const isArchived = (item) => {
    if (typeof item?.archived === 'boolean') return item.archived;
    if (typeof item?.is_archived === 'boolean') return item.is_archived;
    return archivedIds.includes(String(item?.id));
  };

  const syncArchivedState = (id, shouldArchive) => {
    const strId = String(id);
    setArchivedIds((prev) => {
      const next = shouldArchive
        ? Array.from(new Set([...prev, strId]))
        : prev.filter((x) => x !== strId);
      writeLocalArchivedIds(next);
      return next;
    });
  };

  const fetchProducts = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/produk', { cache: 'no-store' });
      if (!res.ok) throw new Error('Gagal narik data produk dari database.');
      const data = await res.json();
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setProducts(list);
      setImageOverrides({});
      setBrokenImages({});
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat produk.');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setArchivedIds(readLocalArchivedIds());
    fetchProducts();
  }, []);

  const aktifCount = useMemo(
    () => products.filter((p) => !isArchived(p)).length,
    [products, archivedIds]
  );

  const arsipCount = useMemo(
    () => products.filter((p) => isArchived(p)).length,
    [products, archivedIds]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const archived = isArchived(item);
      if (viewTab === 'aktif' && archived) return false;
      if (viewTab === 'arsip' && !archived) return false;

      if (kategoriFilter !== 'all') {
        if ((item.kategori || '').toLowerCase() !== kategoriFilter.toLowerCase()) {
          return false;
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const nama = (item.nama || '').toLowerCase();
        const kat = (item.kategori || '').toLowerCase();
        const desk = (item.deskripsi || '').toLowerCase();
        if (!nama.includes(q) && !kat.includes(q) && !desk.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [products, archivedIds, viewTab, kategoriFilter, search]);

  const handleImageError = (itemId, originalSrc) => {
    const candidates = getFallbackImageCandidates(originalSrc);
    const currentOverride = imageOverrides[itemId];
    const nextCandidate = candidates.find((c) => c !== currentOverride && c !== originalSrc);

    if (nextCandidate) {
      setImageOverrides((prev) => ({ ...prev, [itemId]: nextCandidate }));
    } else {
      setBrokenImages((prev) => ({ ...prev, [itemId]: true }));
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setConfirmDelete(false);
    setFormError('');
    setFormData({
      nama: '',
      kategori: 'Jersey',
      harga: '',
      bahan: '',
      deskripsi: '',
      gambar: '',
      archived: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingProduct(item);
    setConfirmDelete(false);
    setFormError('');
    setFormData({
      nama: item.nama || '',
      kategori: item.kategori || 'Jersey',
      harga: String(getHargaProduk(item) || ''),
      bahan: item.daftarHarga?.[0]?.bahan?.nama || '',
      deskripsi: item.deskripsi || '',
      gambar: imageOverrides[item.id] || getGambarProduk(item),
      archived: isArchived(item),
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setConfirmDelete(false);
    setFormError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, gambar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.nama.trim()) {
      setFormError('Nama produk wajib diisi.');
      return;
    }

    const hargaNum = Number(formData.harga);
    if (Number.isNaN(hargaNum) || hargaNum < 0) {
      setFormError('Harga tidak valid.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        nama: formData.nama.trim(),
        kategori: formData.kategori,
        harga: hargaNum,
        deskripsi: formData.deskripsi.trim(),
        gambar: formData.gambar.trim(),
      };

      const url = editingProduct
        ? `/api/produk/${editingProduct.id}`
        : '/api/produk';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const savedData = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(savedData?.error || 'Gagal menyimpan produk.');
      }

      if (editingProduct) {
        syncArchivedState(editingProduct.id, Boolean(formData.archived));
      }

      await fetchProducts();
      closeModal();
    } catch (err) {
      setFormError(err.message || 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleArchive = (item) => {
    const nextArchived = !isArchived(item);
    syncArchivedState(item.id, nextArchived);
  };

  const handleDeletePermanent = async () => {
    if (!editingProduct) return;
    setIsSaving(true);
    setFormError('');
    try {
      const res = await fetch(`/api/produk/${editingProduct.id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Gagal menghapus produk.');
      }

      syncArchivedState(editingProduct.id, false);
      await fetchProducts();
      closeModal();
    } catch (err) {
      setFormError(err.message || 'Terjadi kesalahan saat menghapus.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Katalog Produk ({role === 'owner' ? 'Owner' : 'Admin'})
          </h1>
          <p className="text-xs text-slate-500">
            Kelola daftar produk katalog, arsip, edit harga/detail, maupun hapus permanen.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#014871] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a]"
        >
          <Plus className="h-4 w-4" /> Tambah Produk
        </button>
      </div>

      {/* TAB AKTIF / ARSIP + FILTER & PENCARIAN */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewTab('aktif')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              viewTab === 'aktif'
                ? 'bg-[#014871] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Aktif ({aktifCount})
          </button>
          <button
            type="button"
            onClick={() => setViewTab('arsip')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              viewTab === 'arsip'
                ? 'bg-[#014871] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Arsip ({arsipCount})
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#014871]"
          >
            <option value="all">Semua Kategori</option>
            {KATEGORI_LIST.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#014871]"
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* GRID DAFTAR PRODUK ALA SHOPEE */}
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-semibold text-slate-500">
          Memuat katalog dari database...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-9 w-9 text-[#3d8fb5]" />
          <p className="mt-3 text-sm font-bold text-slate-800">
            {viewTab === 'arsip' ? 'Belum ada produk di arsip.' : 'Belum ada produk aktif.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredProducts.map((item) => {
            const archived = isArchived(item);
            const harga = getHargaProduk(item);
            const baseSrc = getGambarProduk(item);
            const activeSrc = imageOverrides[item.id] || baseSrc;
            const showImg = Boolean(activeSrc) && !brokenImages[item.id];

            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs transition hover:border-[#3d8fb5] hover:shadow-md"
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                    {showImg ? (
                      <img
                        src={activeSrc}
                        alt={item.nama}
                        onError={() => handleImageError(item.id, baseSrc)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                        <ImageIcon className="h-6 w-6" />
                        <span className="text-[10px]">Tanpa Gambar</span>
                      </div>
                    )}

                    <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#014871] shadow-2xs">
                      {item.kategori || 'Umum'}
                    </span>

                    {archived && (
                      <span className="absolute right-2 top-2 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Arsip
                      </span>
                    )}
                  </div>

                  <div className="p-3">
                    <h3 className="line-clamp-2 text-xs font-bold leading-snug text-slate-900">
                      {item.nama}
                    </h3>
                    <p className="mt-2 text-sm font-extrabold text-[#014871]">
                      {formatRupiah(harga)}
                    </p>
                  </div>
                </div>

                {/* AKSI EDIT & ARSIP */}
                <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 bg-slate-50/70 p-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-[#014871] transition hover:bg-slate-100"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleArchive(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    {archived ? (
                      <>
                        <ArchiveRestore className="h-3 w-3 text-[#3d8fb5]" /> Pulihkan
                      </>
                    ) : (
                      <>
                        <Archive className="h-3 w-3 text-amber-600" /> Arsip
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT (DENGAN HAPUS PERMANEN DI DALAM EDIT) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <h2 className="text-sm font-extrabold text-slate-900">
                {editingProduct ? `Edit Produk (${editingProduct.nama})` : 'Tambah Produk'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Contoh: Jersey Full Printing"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#014871]"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Kategori
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#014871]"
                  >
                    {KATEGORI_LIST.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Harga Dasar (Rp) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.harga}
                    onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                    placeholder="135000"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#014871]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  placeholder="Detail bahan, jahitan, atau keterangan katalog..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#014871]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Gambar Produk
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-xs text-slate-500 file:mr-2.5 file:rounded-lg file:border-0 file:bg-[#014871]/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#014871]"
                  />
                  <input
                    type="text"
                    value={formData.gambar.startsWith('data:') ? '' : formData.gambar}
                    onChange={(e) => setFormData({ ...formData, gambar: e.target.value })}
                    placeholder="Atau path gambar (/images/produk/...)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#014871]"
                  />
                  {formData.gambar && (
                    <img
                      src={formData.gambar}
                      alt="Preview"
                      className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </div>

              {editingProduct && (
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.archived}
                    onChange={(e) =>
                      setFormData({ ...formData, archived: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#014871]"
                  />
                  Arsipkan produk (pindahkan ke tab Arsip)
                </label>
              )}

              {formError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#014871] py-2.5 text-xs font-bold text-white hover:bg-[#2c6a8a] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isSaving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>

              {/* HAPUS PERMANEN DI DALAM MODAL EDIT */}
              {editingProduct && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus Produk Permanen
                    </button>
                  ) : (
                    <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                      <p className="text-xs font-semibold text-rose-700">
                        Hapus permanen <strong>{editingProduct.nama}</strong> dari database?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="flex-1 rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleDeletePermanent}
                          disabled={isSaving}
                          className="flex-1 rounded-lg bg-rose-600 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          Ya, Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}