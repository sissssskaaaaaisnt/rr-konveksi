'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, X, Save, Trash2, Edit2 } from 'lucide-react';

const KATEGORI_PENGELUARAN_OWNER = [
  'Gaji admin',
  'Gaji pegawai',
  'Listrik',
  'Air',
  'Internet',
  'Sewa tempat',
  'Transportasi',
  'Perawatan peralatan',
  'Biaya operasional lainnya',
];

const KATEGORI_PENGELUARAN_BAHAN = [
  'Pembelian kain',
  'Benang',
  'Kancing dan resleting',
  'Aksesori',
  'Bordir',
  'Sablon',
  'Packaging',
  'Perlengkapan produksi',
  'Kebutuhan bahan lainnya',
];

const MONTHS = [
  { value: 'all', label: 'Semua Bulan' },
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

const glassCard =
  'rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

function formatTanggal(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

export default function OwnerPengeluaranPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [totalPengeluaran, setTotalPengeluaran] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filter
  const [tanggalFilter, setTanggalFilter] = useState('');
  const [bulanFilter, setBulanFilter] = useState('all');
  const [penanggungFilter, setPenanggungFilter] = useState('all');
  const [kategoriFilter, setKategoriFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modal Tambah / Edit Pengeluaran
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    kategori: KATEGORI_PENGELUARAN_OWNER[0],
    nominal: '',
    tanggal: todayInput(),
    keterangan: '',
    bukti: '',
  });

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) {
      router.push('/login');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const role = String(parsed?.role || '').toUpperCase();
      if (role !== 'OWNER') {
        router.push('/admin');
        return;
      }
      setUser(parsed);
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadPengeluaran = async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (tanggalFilter) params.set('tanggal', tanggalFilter);
      if (bulanFilter !== 'all') params.set('bulan', bulanFilter);
      if (penanggungFilter !== 'all') params.set('penanggung_jawab', penanggungFilter);
      if (kategoriFilter !== 'all') params.set('kategori', kategoriFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/keuangan/pengeluaran?${params.toString()}`, {
        cache: 'no-store',
        headers: { 'x-user-role': 'OWNER' },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || 'Gagal memuat pengeluaran.');
      setItems(Array.isArray(json?.data) ? json.data : []);
      setTotalPengeluaran(Number(json?.ringkasan?.totalPengeluaran) || 0);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memuat pengeluaran.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadPengeluaran();
  }, [user, tanggalFilter, bulanFilter, penanggungFilter, kategoriFilter, search]);

  const openModal = (row = null) => {
    setFormError('');
    if (row) {
      setEditingRow(row);
      setForm({
        kategori: row.kategori,
        nominal: String(Number(row.nominal) || ''),
        tanggal: row.tanggal
          ? new Date(row.tanggal).toISOString().slice(0, 10)
          : todayInput(),
        keterangan: row.keterangan || '',
        bukti: row.bukti || '',
      });
    } else {
      setEditingRow(null);
      setForm({
        kategori: KATEGORI_PENGELUARAN_OWNER[0],
        nominal: '',
        tanggal: todayInput(),
        keterangan: '',
        bukti: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nom = Number(form.nominal);
    if (!Number.isFinite(nom) || nom <= 0) {
      return setFormError('Nominal pengeluaran harus lebih dari 0.');
    }

    setSaving(true);
    try {
      const url = editingRow
        ? `/api/keuangan/pengeluaran/${editingRow.id}`
        : '/api/keuangan/pengeluaran';
      const method = editingRow ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'OWNER',
        },
        body: JSON.stringify({
          kategori: form.kategori,
          nominal: nom,
          tanggal: form.tanggal,
          keterangan: form.keterangan.trim(),
          bukti: form.bukti.trim() || null,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || 'Gagal menyimpan pengeluaran.');
      setModalOpen(false);
      await loadPengeluaran();
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan pengeluaran.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    try {
      const res = await fetch(`/api/keuangan/pengeluaran/${row.id}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'OWNER' },
      });
      if (res.ok) await loadPengeluaran();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !user) {
    return (
      <div className={`${glassCard} p-8 text-center text-xs font-semibold text-slate-600 sm:p-10 sm:text-sm`}>
        Memuat data pengeluaran...
      </div>
    );
  }

  return (
    <div className="w-full space-y-3.5 text-slate-900 sm:space-y-5">
      {/* HEADER */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-[#014871] sm:text-xl">Pengeluaran</h1>
          <p className="text-xs text-slate-600">
            Catatan pengeluaran operasional Owner dan riwayat pengeluaran bahan Admin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#014871] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a] sm:w-auto"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Tambah Pengeluaran</span>
        </button>
      </div>

      {/* RINGKASAN PENGELUARAN */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <div className={`${glassCard} min-w-0 p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Total Pengeluaran
          </p>
          <p className="mt-1 break-words text-sm font-extrabold tabular-nums text-[#014871] sm:text-lg">
            {formatRupiah(totalPengeluaran)}
          </p>
        </div>
        <div className={`${glassCard} min-w-0 p-3.5 sm:p-4`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            Jumlah Transaksi
          </p>
          <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900 sm:text-lg">
            {items.length} Transaksi
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className={`${glassCard} space-y-2.5 p-3 sm:p-3.5`}>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 shrink-0 text-[#014871] sm:h-4 sm:w-4" />
          <input
            type="date"
            value={tanggalFilter}
            onChange={(e) => setTanggalFilter(e.target.value)}
            aria-label="Filter tanggal"
            className="min-w-0 flex-1 rounded-xl border border-white/90 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#014871] sm:flex-none"
          />
          <select
            value={bulanFilter}
            onChange={(e) => setBulanFilter(e.target.value)}
            aria-label="Filter bulan"
            className="min-w-0 flex-1 rounded-xl border border-white/90 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#014871] sm:flex-none"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value} className="bg-white text-slate-900">
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={penanggungFilter}
            onChange={(e) => setPenanggungFilter(e.target.value)}
            aria-label="Filter penanggung jawab"
            className="min-w-0 flex-1 rounded-xl border border-white/90 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#014871] sm:flex-none"
          >
            <option value="all" className="bg-white text-slate-900">
              Semua PJ
            </option>
            <option value="OWNER" className="bg-white text-slate-900">
              OWNER
            </option>
            <option value="ADMIN" className="bg-white text-slate-900">
              ADMIN
            </option>
          </select>
          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            aria-label="Filter kategori"
            className="w-full rounded-xl border border-white/90 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#014871] sm:w-auto"
          >
            <option value="all" className="bg-white text-slate-900">
              Semua Kategori
            </option>
            {[...KATEGORI_PENGELUARAN_OWNER, ...KATEGORI_PENGELUARAN_BAHAN].map((k) => (
              <option key={k} value={k} className="bg-white text-slate-900">
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, kategori, keterangan..."
            className="w-full rounded-xl border border-white/90 bg-white/80 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871] focus:bg-white"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* DAFTAR MODE HP (CARD) */}
      <div className="space-y-2.5 sm:hidden">
        {items.map((row) => (
          <div key={row.id} className={`${glassCard} min-w-0 p-3.5`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#014871]">
                  {row.kode || `#${row.id}`} · {row.penanggung_jawab}
                </p>
                <p className="mt-0.5 break-words text-sm font-bold text-slate-900">
                  {row.kategori}
                </p>
                <p className="text-[11px] text-slate-500">{formatTanggal(row.tanggal)}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => openModal(row)}
                  aria-label="Edit pengeluaran"
                  className="rounded-lg border border-white/90 bg-white/85 p-1.5 text-slate-700 hover:bg-white"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  aria-label="Hapus pengeluaran"
                  className="rounded-lg border border-rose-100 bg-rose-50/90 p-1.5 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {row.keterangan && (
              <p className="mt-2 break-words text-xs text-slate-600">{row.keterangan}</p>
            )}

            <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-xs">
              <span className="text-slate-500">Nominal</span>
              <span className="font-extrabold tabular-nums text-[#014871]">
                {formatRupiah(row.nominal)}
              </span>
            </div>
          </div>
        ))}

        {items.length === 0 && !loading && (
          <div className={`${glassCard} p-8 text-center text-xs font-semibold text-slate-500`}>
            Belum ada data pengeluaran pada filter ini.
          </div>
        )}
      </div>

      {/* TABEL MODE DESKTOP / TABLET */}
      <div className={`${glassCard} hidden overflow-x-auto sm:block`}>
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="border-b border-slate-200/80 bg-white/70 uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-bold">Kode</th>
              <th className="px-4 py-3 font-bold">Tanggal</th>
              <th className="px-4 py-3 font-bold">Kategori</th>
              <th className="px-4 py-3 font-bold">Penanggung Jawab</th>
              <th className="px-4 py-3 font-bold">Keterangan</th>
              <th className="px-4 py-3 text-right font-bold">Nominal</th>
              <th className="px-4 py-3 text-right font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 bg-white/50">
            {items.map((row) => (
              <tr key={row.id} className="hover:bg-white/80">
                <td className="px-4 py-3 font-bold text-[#014871]">
                  {row.kode || `#${row.id}`}
                </td>
                <td className="px-4 py-3">{formatTanggal(row.tanggal)}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{row.kategori}</td>
                <td className="px-4 py-3">{row.penanggung_jawab}</td>
                <td className="px-4 py-3">{row.keterangan || '-'}</td>
                <td className="px-4 py-3 text-right font-extrabold tabular-nums">
                  {formatRupiah(row.nominal)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openModal(row)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && !loading && (
          <div className="p-10 text-center text-xs font-semibold text-slate-500">
            Belum ada data pengeluaran pada filter ini.
          </div>
        )}
      </div>

      {/* MODAL TAMBAH / EDIT PENGELUARAN */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-2.5 sm:items-center sm:p-4">
          <div
            onClick={() => !saving && setModalOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/90 bg-white p-5 text-slate-900 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingRow ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#014871]"
                >
                  {[...KATEGORI_PENGELUARAN_OWNER, ...KATEGORI_PENGELUARAN_BAHAN].map((k) => (
                    <option key={k} value={k} className="bg-white text-slate-900">
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.nominal}
                    onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#014871]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Bukti Transaksi (Opsional)
                </label>
                <input
                  type="text"
                  value={form.bukti}
                  onChange={(e) => setForm({ ...form, bukti: e.target.value })}
                  placeholder="Link atau nama file bukti"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Catatan pengeluaran"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#014871]"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600">{formError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#014871] px-4 py-2 text-xs font-bold text-white hover:bg-[#2c6a8a]"
                >
                  <Save className="h-3.5 w-3.5" /> {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}