'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Archive,
  ArchiveRestore,
  X,
  Save,
  Package,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';

const MATERIAL_IMAGE_MAP = {
  '24s': '/images/material/24s.jpg',
  'cotton-combed-24s': '/images/material/24s.jpg',
  '30s': '/images/material/30s.jpg',
  'cotton-combed-30s': '/images/material/30s.jpg',
  'amerikan-drill': '/images/material/amerikan-drill.jpg',
  'american-drill': '/images/material/amerikan-drill.jpg',
  catton: '/images/material/catton.jpg',
  cotton: '/images/material/catton.jpg',
  'catton-fleece': '/images/material/catton-fleece.jpg',
  fleece: '/images/material/catton-fleece.jpg',
  cvc: '/images/material/cvc.jpg',
  embosh: '/images/material/embosh.jpg',
  'japan-drill': '/images/material/japan-drill.jpg',
  'micro-s': '/images/material/micro-s.jpg',
  milano: '/images/material/milano.jpg',
  'milky-taslan': '/images/material/milky-taslan.jpg',
  taslan: '/images/material/milky-taslan.jpg',
  'nagata-drill': '/images/material/nagata-drill.jpg',
  pe: '/images/material/pe.jpg',
  ribstob: '/images/material/ribstob.jpg',
  ripstop: '/images/material/ribstob.jpg',
};

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

function getHargaBahan(item) {
  if (Array.isArray(item?.daftarHarga) && item.daftarHarga.length > 0) {
    const hargaValid = item.daftarHarga
      .map((d) => Number(d?.harga ?? 0))
      .filter((h) => Number.isFinite(h) && h > 0);
    if (hargaValid.length > 0) return Math.min(...hargaValid);
  }
  return Number(item?.harga ?? 0) || 0;
}

function slugifyMaterialName(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getGambarMaterial(item) {
  const raw =
    item?.gambar ??
    item?.gambar_url ??
    item?.url_gambar ??
    item?.foto ??
    item?.image ??
    '';

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed) {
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

      const fileOnly = cleanPath.split('/').pop()?.toLowerCase() || '';
      const baseName = fileOnly.replace(/\.[a-z0-9]+$/, '');

      if (MATERIAL_IMAGE_MAP[baseName]) {
        return MATERIAL_IMAGE_MAP[baseName];
      }

      if (cleanPath.startsWith('images/material/')) {
        return `/${cleanPath}`;
      }

      if (cleanPath.startsWith('material/')) {
        return `/images/${cleanPath}`;
      }

      if (cleanPath.includes('/')) {
        return `/${cleanPath}`;
      }

      return `/images/material/${cleanPath}`;
    }
  }

  const slug = slugifyMaterialName(item?.id || item?.nama || '');
  if (slug && MATERIAL_IMAGE_MAP[slug]) {
    return MATERIAL_IMAGE_MAP[slug];
  }

  for (const [key, path] of Object.entries(MATERIAL_IMAGE_MAP)) {
    if (slug.includes(key)) {
      return path;
    }
  }

  return '';
}

export default function MaterialCRUD({ role = 'admin' }) {
  const isOwner = role === 'owner';

  const [materials, setMaterials] = useState([]);
  const [imageOverrides, setImageOverrides] = useState({});
  const [brokenImages, setBrokenImages] = useState({});

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [viewTab, setViewTab] = useState('aktif'); // 'aktif' | 'arsip'
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    id: '',
    nama: '',
    deskripsi: '',
    gambar: '',
    archived: false,
  });

  const isArchived = (item) => {
    if (typeof item?.isArchived === 'boolean') return item.isArchived;
    if (typeof item?.archived === 'boolean') return item.archived;
    if (typeof item?.is_archived === 'boolean') return item.is_archived;
    return false;
  };

  const fetchMaterial = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/material', { cache: 'no-store' });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || 'Gagal memuat data material.');
      }

      if (Array.isArray(data)) {
        setMaterials(data);
      } else if (data?.data && Array.isArray(data.data)) {
        setMaterials(data.data);
      } else {
        setMaterials([]);
      }
      setImageOverrides({});
      setBrokenImages({});
    } catch (error) {
      setErrorMsg(error.message || 'Gagal memuat material.');
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterial();
  }, []);

  const aktifCount = useMemo(
    () => materials.filter((m) => !isArchived(m)).length,
    [materials]
  );

  const arsipCount = useMemo(
    () => materials.filter((m) => isArchived(m)).length,
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      const archived = isArchived(item);
      if (viewTab === 'aktif' && archived) return false;
      if (viewTab === 'arsip' && !archived) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const nama = (item.nama || '').toLowerCase();
        const desk = (item.deskripsi || '').toLowerCase();
        if (!nama.includes(q) && !desk.includes(q)) return false;
      }

      return true;
    });
  }, [materials, viewTab, search]);

  const handleImageError = (itemId) => {
    setBrokenImages((prev) => ({ ...prev, [itemId]: true }));
  };

  const handleTambah = () => {
    setEditingItem(null);
    setFormError('');
    setFormData({
      id: '',
      nama: '',
      deskripsi: '',
      gambar: '',
      archived: false,
    });
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormError('');
    setFormData({
      id: item.id,
      nama: item.nama || '',
      deskripsi: item.deskripsi || '',
      gambar: imageOverrides[item.id] || getGambarMaterial(item),
      archived: isArchived(item),
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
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

  const handleSimpan = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.nama.trim()) {
      setFormError('Nama material wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        nama: formData.nama.trim(),
        deskripsi: formData.deskripsi.trim(),
        gambar: formData.gambar.trim(),
        ...(editingItem
          ? { isArchived: Boolean(formData.archived) }
          : { isArchived: false }),
      };

      const url = editingItem
        ? `/api/material/${editingItem.id}`
        : '/api/material';
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const saved = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(saved?.error || 'Gagal menyimpan material.');
      }

      await fetchMaterial();
      closeModal();
    } catch (error) {
      setFormError(error.message || 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleArchive = async (item) => {
    const nextArchived = !isArchived(item);
    setBusyId(item.id);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/material/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: nextArchived }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Gagal mengubah status arsip.');
      }
      await fetchMaterial();
    } catch (error) {
      setErrorMsg(error.message || 'Gagal mengubah status arsip.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Katalog Material ({isOwner ? 'Owner' : 'Admin'})
          </h1>
          <p className="text-xs text-slate-500">
            Kelola daftar bahan/material, arsip, maupun edit detail katalog.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTambah}
          className="inline-flex items-center gap-2 rounded-xl bg-[#014871] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a]"
        >
          <Plus className="h-4 w-4" /> Tambah Material
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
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

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari material..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#014871]"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-semibold text-slate-500">
          Memuat data material...
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-9 w-9 text-[#3d8fb5]" />
          <p className="mt-3 text-sm font-bold text-slate-800">
            {viewTab === 'arsip'
              ? 'Belum ada material di arsip.'
              : 'Belum ada material yang ditambahkan.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredMaterials.map((item) => {
            const archived = isArchived(item);
            const harga = getHargaBahan(item);
            const baseSrc = getGambarMaterial(item);
            const activeSrc = imageOverrides[item.id] || baseSrc;
            const showImg = Boolean(activeSrc) && !brokenImages[item.id];
            const isRowBusy = busyId === item.id;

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
                        onError={() => handleImageError(item.id)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                        <ImageIcon className="h-6 w-6" />
                        <span className="text-[10px]">Tanpa Gambar</span>
                      </div>
                    )}

                    <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#014871] shadow-2xs">
                      Bahan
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
                    {item.deskripsi && (
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                        {item.deskripsi}
                      </p>
                    )}
                    {harga > 0 && (
                      <p className="mt-2 text-sm font-extrabold text-[#014871]">
                        {formatRupiah(harga)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 bg-slate-50/70 p-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-[#014871] transition hover:bg-slate-100"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </button>

                  <button
                    type="button"
                    disabled={isRowBusy}
                    onClick={() => handleToggleArchive(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingItem ? `Edit Material (${editingItem.nama})` : 'Tambah Material'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSimpan} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Material *
                </label>
                <input
                  required
                  type="text"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  placeholder="Contoh: Kain Cotton Combed 30s"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#014871] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={formData.deskripsi}
                  onChange={(e) =>
                    setFormData({ ...formData, deskripsi: e.target.value })
                  }
                  placeholder="Keterangan bahan, gramasi, atau karakteristik..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#014871] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Gambar Material (Opsional)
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
                    value={
                      formData.gambar.startsWith('data:') ? '' : formData.gambar
                    }
                    onChange={(e) =>
                      setFormData({ ...formData, gambar: e.target.value })
                    }
                    placeholder="Contoh: kain.jpg atau /images/material/..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#014871] focus:outline-none"
                  />
                  {formData.gambar && (
                    <img
                      src={formData.gambar}
                      alt="Preview Material"
                      className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </div>

              {editingItem && (
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.archived}
                    onChange={(e) =>
                      setFormData({ ...formData, archived: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#014871]"
                  />
                  Arsipkan material (pindahkan ke tab Arsip)
                </label>
              )}

              {formError && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#014871] px-4 py-2 text-xs font-bold text-white hover:bg-[#2c6a8a] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isSaving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}