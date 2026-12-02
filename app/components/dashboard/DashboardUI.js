'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Package,
  Plus,
  X,
  Save,
  Image as ImageIcon,
} from 'lucide-react';

function buildOrderChartData(orders, period) {
  const now = new Date();
  const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  if (period === 'Weekly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(now.getDate() - now.getDay());

    const counts = Array(7).fill(0);
    orders.forEach((order) => {
      if (!order.tanggal) return;
      const date = new Date(order.tanggal);
      if (Number.isNaN(date.getTime())) return;
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const diff = Math.floor((dayStart - start) / 86400000);
      if (diff >= 0 && diff < 7) counts[diff] += 1;
    });

    const max = Math.max(1, ...counts);
    return counts.map((count, index) => ({
      day: dayLabels[index],
      value: (count / max) * 100,
      count,
    }));
  }

  const counts = [0, 0, 0, 0];
  orders.forEach((order) => {
    if (!order.tanggal) return;
    const date = new Date(order.tanggal);
    if (Number.isNaN(date.getTime())) return;
    const ageDays = Math.floor((now - date) / 86400000);
    if (ageDays >= 0 && ageDays < 28) {
      const bucket = 3 - Math.floor(ageDays / 7);
      counts[bucket] += 1;
    }
  });
  const max = Math.max(1, ...counts);
  return counts.map((count, index) => ({
    day: `M${index + 1}`,
    value: (count / max) * 100,
    count,
  }));
}

const statusProgressMap = {
  'Menunggu Konfirmasi': 10,
  'Menunggu DP': 20,
  Produksi: 50,
  'Menunggu Pelunasan': 80,
  Selesai: 100,
};

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(n) || 0));
}

function buildSmoothPath(points, width, height, paddingTop = 18, paddingBottom = 18) {
  if (!points.length) return { line: '', area: '', coords: [] };

  const usableHeight = height - paddingTop - paddingBottom;
  const stepX = points.length > 1 ? width / (points.length - 1) : 0;

  const coords = points.map((item, idx) => {
    const x = idx * stepX;
    const clamped = Math.max(0, Math.min(100, item.value));
    const y = paddingTop + usableHeight - (clamped / 100) * usableHeight;
    return { ...item, x, y };
  });

  let line = `M ${coords[0].x},${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const current = coords[i];
    const next = coords[i + 1];
    const midX = (current.x + next.x) / 2;
    line += ` C ${midX},${current.y} ${midX},${next.y} ${next.x},${next.y}`;
  }

  const last = coords[coords.length - 1];
  const first = coords[0];
  const area = `${line} L ${last.x},${height} L ${first.x},${height} Z`;

  return { line, area, coords };
}

const glassCard =
  'rounded-2xl border border-white/95 bg-white/80 shadow-[0_10px_28px_-10px_rgba(1,72,113,0.16)] ring-1 ring-inset ring-[#014871]/10 backdrop-blur-2xl';

export default function DashboardUI({ role = 'admin' }) {
  const isOwner = role === 'owner';

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const [period, setPeriod] = useState('Weekly');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [newOrder, setNewOrder] = useState({
    customer: '',
    wa: '',
    product: '',
    bahan: '',
    qty: '',
    total: '',
    skemaBayar: 'dp',
    dp: '',
    keterangan: '',
    gambar: '',
    status: 'Menunggu Konfirmasi',
  });

  useEffect(() => {
    let active = true;

    async function loadProductsFromDB() {
      setIsLoadingProducts(true);
      try {
        const res = await fetch('/api/produk');
        if (!res.ok) throw new Error('Gagal memuat produk dari database');
        const json = await res.json();
        const rawList = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : [];

        const normalized = rawList.map((item) => {
          const firstPrice = Array.isArray(item.daftarHarga) ? item.daftarHarga[0] : null;
          return {
            id: item.id,
            nama: item.nama || item.name || item.produk || 'Produk',
            harga: Number(item.harga ?? item.harga_satuan ?? item.price ?? firstPrice?.harga ?? 0),
            bahan:
              item.bahan?.nama ||
              item.bahan ||
              item.material ||
              firstPrice?.bahan?.nama ||
              '',
          };
        });

        if (active) setProducts(normalized);
      } catch (error) {
        console.error('Gagal memuat produk:', error);
        if (active) setProducts([]);
      } finally {
        if (active) setIsLoadingProducts(false);
      }
    }

    async function loadOrdersFromDB() {
      try {
        const res = await fetch('/api/pesanan', { cache: 'no-store' });
        const raw = await res.text();
        let json;
        try {
          json = JSON.parse(raw);
        } catch {
          json = { error: raw };
        }

        if (!res.ok) {
          console.error('DETAIL ERROR API PESANAN:', { status: res.status, response: json });
          throw new Error(json?.error || `Gagal mengambil pesanan. HTTP ${res.status}`);
        }

        const rows = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        if (!active) return;

        setOrders(
          rows.map((row) => {
            const status = row.status || 'Menunggu Konfirmasi';
            const qty = Number(row.qty) || 0;
            const product = row.produk || row.product || '-';
            const note = row.keterangan ? ` · ${row.keterangan}` : '';
            return {
              id: row.kode_order || row.id,
              rawId: row.rawId || row.id,
              customer: row.customer || '-',
              product,
              qty,
              detail: `${product} (${qty} pcs)${note}`,
              status,
              total: Number(row.total) || 0,
              dp: Number(row.dp) || 0,
              tanggal: row.tanggal || null,
              progress: statusProgressMap[status] ?? 10,
            };
          })
        );
      } catch (error) {
        console.error('Gagal memuat pesanan:', error);
        if (active) setOrders([]);
      }
    }

    loadProductsFromDB();
    loadOrdersFromDB();
    return () => {
      active = false;
    };
  }, []);

  const activeOrders = orders.filter((order) => order.status !== 'Selesai');
  const totalActiveOrders = activeOrders.length;

  const activeData = buildOrderChartData(orders, period);
  const { line, area, coords } = buildSmoothPath(activeData, 560, 180);

  const produksiCount = orders.filter((o) => o.status === 'Produksi').length;

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const selesaiPelunasanCount = orders.filter((o) => {
    const isDone = o.status === 'Selesai' || o.status === 'Menunggu Pelunasan';
    if (!isDone) return false;
    if (!o.tanggal) return false;
    const orderDate = new Date(o.tanggal);
    if (Number.isNaN(orderDate.getTime())) return false;
    return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
  }).length;

  const openAddModal = () => {
    setFormError('');
    setNewOrder({
      customer: '',
      wa: '',
      product: '',
      bahan: '',
      qty: '',
      total: '',
      skemaBayar: 'dp',
      dp: '',
      keterangan: '',
      gambar: '',
      status: 'Menunggu Konfirmasi',
    });
    setIsAddModalOpen(true);
  };

  const handleProductChange = (selectedName) => {
    const found = products.find((p) => p.nama === selectedName);
    const qtyNum = Number(newOrder.qty) || 0;
    const autoTotal = found?.harga > 0 && qtyNum > 0 ? found.harga * qtyNum : 0;
    setNewOrder((prev) => ({
      ...prev,
      product: selectedName,
      bahan: found?.bahan || '',
      total: autoTotal > 0 ? String(autoTotal) : prev.total,
      dp: prev.skemaBayar === 'lunas' && autoTotal > 0 ? String(autoTotal) : prev.dp,
    }));
  };

  const handleQtyChange = (val) => {
    const qtyNum = Number(val) || 0;
    const found = products.find((p) => p.nama === newOrder.product);
    const autoTotal = found?.harga > 0 && qtyNum > 0 ? found.harga * qtyNum : 0;
    setNewOrder((prev) => ({
      ...prev,
      qty: val,
      total: autoTotal > 0 ? String(autoTotal) : prev.total,
      dp: prev.skemaBayar === 'lunas' && autoTotal > 0 ? String(autoTotal) : prev.dp,
    }));
  };

  const handleTotalChange = (val) => {
    const nextDp = newOrder.skemaBayar === 'lunas' ? val : newOrder.dp;
    setNewOrder((prev) => ({ ...prev, total: val, dp: nextDp }));
  };

  const handleSkemaBayarChange = (skema) => {
    setNewOrder((prev) => ({
      ...prev,
      skemaBayar: skema,
      dp: skema === 'lunas' ? prev.total : prev.dp === prev.total ? '' : prev.dp,
    }));
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('File referensi harus berupa gambar.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 4 MB.');
      return;
    }
    setFormError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewOrder((prev) => ({ ...prev, gambar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const totalAngka = Math.max(0, Number(newOrder.total) || 0);
  const dpAngka =
    newOrder.skemaBayar === 'lunas' ? totalAngka : Math.max(0, Number(newOrder.dp) || 0);
  const sisaAngka = Math.max(0, totalAngka - dpAngka);

  const handleAddOrder = async (e) => {
    e.preventDefault();
    if (!newOrder.customer.trim()) return setFormError('Nama pelanggan / instansi wajib diisi.');
    if (!newOrder.product) return setFormError('Pilih produk dari database terlebih dahulu.');

    const qtyNum = Number(newOrder.qty);
    if (!qtyNum || qtyNum <= 0) return setFormError('Jumlah (qty) minimal 1 pcs.');
    if (totalAngka <= 0) return setFormError('Total harga wajib diisi lebih dari 0.');
    if (newOrder.skemaBayar === 'dp' && dpAngka <= 0)
      return setFormError('Nominal DP wajib diisi jika customer memilih bayar DP.');
    if (dpAngka > totalAngka) return setFormError('Nominal DP tidak boleh melebihi total harga.');

    const resolvedStatus =
      newOrder.skemaBayar === 'lunas' && newOrder.status === 'Menunggu DP'
        ? 'Produksi'
        : newOrder.status;

    setIsSavingOrder(true);
    setFormError('');
    try {
      const response = await fetch('/api/pesanan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: newOrder.customer.trim(),
          wa: newOrder.wa.trim(),
          produk: newOrder.product,
          bahan: newOrder.bahan,
          qty: qtyNum,
          total: totalAngka,
          dp: dpAngka,
          skema_bayar: newOrder.skemaBayar,
          keterangan: newOrder.keterangan.trim(),
          gambar: newOrder.gambar,
          status: resolvedStatus,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || 'Gagal menyimpan pesanan');

      const listResponse = await fetch('/api/pesanan', { cache: 'no-store' });
      if (listResponse.ok) {
        const listJson = await listResponse.json();
        const rows = Array.isArray(listJson)
          ? listJson
          : Array.isArray(listJson?.data)
          ? listJson.data
          : [];
        setOrders(
          rows.map((row) => {
            const status = row.status || 'Menunggu Konfirmasi';
            const qty = Number(row.qty) || 0;
            const product = row.produk || '-';
            const note = row.keterangan ? ` · ${row.keterangan}` : '';
            return {
              id: row.kode_order || row.id,
              rawId: row.rawId || row.id,
              customer: row.customer || '-',
              product,
              qty,
              detail: `${product} (${qty} pcs)${note}`,
              status,
              total: Number(row.total) || 0,
              dp: Number(row.dp) || 0,
              tanggal: row.tanggal || null,
              progress: statusProgressMap[status] ?? 10,
            };
          })
        );
      }
      setIsAddModalOpen(false);
    } catch (error) {
      setFormError(error.message || 'Terjadi kesalahan saat menyimpan pesanan.');
    } finally {
      setIsSavingOrder(false);
    }
  };

  return (
    <div className="space-y-5 text-slate-800 sm:space-y-6">
      {/* HEADER DASHBOARD + TOMBOL GLASS */}
      <div className="space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:space-y-0">
        <div>
          <h1 className="text-xl font-extrabold text-[#014871] sm:text-2xl">
            {isOwner ? 'Dashboard Owner' : 'Dashboard Admin'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Ringkasan aktivitas &amp; pesanan terbaru RR Konveksi
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/95 bg-white/80 px-4 py-2 text-xs font-bold text-[#014871] shadow-[0_6px_18px_-6px_rgba(1,72,113,0.18)] ring-1 ring-inset ring-[#014871]/15 backdrop-blur-xl transition hover:bg-white sm:w-auto sm:py-2.5"
        >
          <Plus className="h-4 w-4 text-[#014871]" />
          <span>Tambah Pesanan</span>
        </button>
      </div>

      {/* RINGKASAN ATAS: GLASS TEGAS */}
      {isOwner ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className={`${glassCard} p-3.5 sm:p-5`}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Total Pesanan
            </p>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {totalActiveOrders} Pesanan
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Pesanan aktif (belum selesai)
            </p>
          </div>

          <div className={`${glassCard} p-3.5 sm:p-5`}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Nilai Total Pesanan
            </p>
            <p className="mt-1.5 text-base font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {formatRupiah(orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0))}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Nilai order, bukan kas masuk
            </p>
          </div>

          <div className={`${glassCard} col-span-2 p-3.5 sm:col-span-1 sm:p-5`}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Total DP Tercatat
            </p>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {formatRupiah(orders.reduce((sum, order) => sum + (Number(order.dp) || 0), 0))}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Berdasarkan detail pembayaran pesanan
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className={`${glassCard} p-3.5 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                Total Pesanan Aktif
              </p>
              <Package className="h-4 w-4 shrink-0 text-[#014871]" />
            </div>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {totalActiveOrders} Pesanan
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Pesanan yang belum selesai
            </p>
          </div>

          <div className={`${glassCard} p-3.5 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                Dalam Produksi
              </p>
              <Clock className="h-4 w-4 shrink-0 text-[#014871]" />
            </div>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {produksiCount} Pesanan
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Sedang dijahit &amp; disiapkan
            </p>
          </div>

          <div className={`${glassCard} col-span-2 p-3.5 sm:col-span-1 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                Selesai / Pelunasan
              </p>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#014871]" />
            </div>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-[#014871] sm:mt-2 sm:text-2xl">
              {selesaiPelunasanCount} Pesanan
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:mt-1 sm:text-xs">
              Status selesai &amp; menunggu pelunasan
            </p>
          </div>
        </div>
      )}

      {/* KONTEN UTAMA */}
      <div
        className={`grid grid-cols-1 gap-5 sm:gap-6 ${isOwner ? 'lg:grid-cols-3' : 'lg:grid-cols-1'}`}
      >
        {/* KOLOM RIWAYAT / PESANAN TERBARU */}
        <div
          className={
            isOwner ? 'space-y-3 sm:space-y-4 lg:col-span-1' : 'space-y-3 sm:space-y-4'
          }
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {isOwner ? 'Pesanan Aktif Terbaru' : 'Riwayat Pesanan Aktif'}
            </h2>
            <div className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-[#014871]" />
              <span className="h-2 w-2 rounded-full bg-[#3d8fb5]/60" />
            </div>
          </div>

          <div
            className={
              isOwner
                ? 'space-y-3 sm:space-y-4'
                : 'grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2'
            }
          >
            {activeOrders.length === 0 ? (
              <div className={`${glassCard} border-dashed p-6 text-center text-xs text-slate-600 sm:p-8 sm:text-sm`}>
                Belum ada pesanan aktif di database.
              </div>
            ) : (
              activeOrders.map((order, i) => {
                const isHighlighted = i % 2 !== 0;
                const detailLink = isOwner
                  ? `/owner/pesanan/${order.id}`
                  : `/admin/pesanan/${order.id}`;

                return (
                  <div
                    key={order.id}
                    className={`${glassCard} relative overflow-hidden p-4 transition hover:bg-white/90 sm:p-5 ${
                      isHighlighted ? 'bg-white/85' : 'bg-white/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-block rounded-md bg-[#014871]/10 px-2 py-0.5 text-[10px] font-bold text-[#014871]">
                          {order.id}
                        </span>
                        <h3 className="mt-1 text-base font-bold text-[#014871] sm:mt-1.5 sm:text-lg">
                          {order.customer}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:mt-1">
                          {order.detail}
                        </p>
                      </div>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white bg-white/95 text-xs font-extrabold tabular-nums text-[#014871] shadow-xs sm:h-11 sm:w-11 sm:text-sm">
                        {order.progress}%
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/90">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#014871] to-[#3d8fb5] transition-all duration-300"
                          style={{ width: `${order.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 flex justify-end sm:mt-3">
                      <Link
                        href={detailLink}
                        className="flex items-center text-xs font-semibold text-[#014871] transition hover:text-[#3d8fb5]"
                      >
                        Detail <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* KHUSUS OWNER: PERFORMANCE CHART, STATUS & PESANAN TERBARU */}
        {isOwner && (
          <div className="space-y-5 sm:space-y-6 lg:col-span-2">
            <div className={`${glassCard} p-4 sm:p-6`}>
              <div className="mb-4 flex items-start justify-between gap-2 sm:mb-5 sm:items-center sm:gap-3">
                <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#014871]/10 text-[#014871] sm:h-9 sm:w-9">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#014871] sm:text-lg">
                      Performance Chart
                    </h2>
                    <p className="text-[11px] leading-snug text-slate-600 sm:text-xs">
                      Grafik jumlah pesanan dari tanggal yang tercatat di database.
                    </p>
                  </div>
                </div>

                <select
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value);
                    setHoveredIndex(null);
                  }}
                  aria-label="Periode grafik performa"
                  className="shrink-0 rounded-xl border border-white bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#014871] shadow-2xs outline-none transition hover:bg-white sm:px-3"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              <div className="relative h-40 w-full sm:h-48">
                <svg viewBox="0 0 560 180" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="rrPerfGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#014871" stopOpacity="0.28" />
                      <stop offset="65%" stopColor="#3d8fb5" stopOpacity="0.10" />
                      <stop offset="100%" stopColor="#3d8fb5" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[36, 74, 112, 150].map((gridY) => (
                    <line
                      key={gridY}
                      x1="0"
                      y1={gridY}
                      x2="560"
                      y2={gridY}
                      stroke="#014871"
                      strokeOpacity="0.1"
                      strokeDasharray="4 4"
                    />
                  ))}

                  <path d={area} fill="url(#rrPerfGradient)" />
                  <path
                    d={line}
                    fill="none"
                    stroke="#014871"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {coords.map((pt, idx) => {
                    const isActive = hoveredIndex === idx;
                    return (
                      <g
                        key={pt.day}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onClick={() => setHoveredIndex(isActive ? null : idx)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 6 : 4}
                          fill="#ffffff"
                          stroke="#014871"
                          strokeWidth="2.5"
                        />
                        {isActive && (
                          <g
                            transform={`translate(${Math.min(Math.max(pt.x - 28, 4), 496)}, ${Math.max(pt.y - 34, 4)})`}
                          >
                            <rect width="56" height="22" rx="6" fill="#014871" />
                            <text
                              x="28"
                              y="14.5"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="10"
                              fontWeight="700"
                            >
                              {pt.count} psn
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-2.5 flex justify-between px-1 text-[11px] font-bold text-slate-600 sm:mt-3">
                {activeData.map((d, idx) => (
                  <span key={d.day} className={hoveredIndex === idx ? 'text-[#014871]' : ''}>
                    {d.day}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <div className={`${glassCard} p-4 sm:p-6`}>
                <div className="mb-3.5 flex items-center justify-between sm:mb-4">
                  <h3 className="text-sm font-bold text-[#014871] sm:text-base">Status Pesanan</h3>
                  <span className="text-xs font-medium text-slate-500">Database</span>
                </div>
                <div className="space-y-3">
                  {Object.keys(statusProgressMap).map((status) => {
                    const count = orders.filter((order) => order.status === status).length;
                    const width = orders.length ? (count / orders.length) * 100 : 0;
                    return (
                      <div key={status}>
                        <div className="mb-1 flex justify-between text-xs sm:text-sm">
                          <span className="font-medium text-slate-700">{status}</span>
                          <span className="font-bold tabular-nums text-[#014871]">{count}</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                          <div
                            className="h-full rounded-full bg-[#014871]"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`${glassCard} p-4 sm:p-6`}>
                <div className="mb-3.5 flex items-center justify-between sm:mb-4">
                  <h3 className="text-sm font-bold text-[#014871] sm:text-base">Pesanan Terbaru</h3>
                  <span className="text-xs font-medium text-slate-500">Database</span>
                </div>
                <div className="space-y-3">
                  {orders.slice(0, 4).length === 0 ? (
                    <p className="text-xs text-slate-600 sm:text-sm">Belum ada pesanan.</p>
                  ) : (
                    orders.slice(0, 4).map((order) => (
                      <div key={order.id} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                            {order.customer}
                          </p>
                          <p className="text-[11px] text-slate-500 sm:text-xs">
                            {order.id} · {order.status}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-[#014871] sm:text-sm">
                          {formatRupiah(order.total)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL TAMBAH PESANAN (ADMIN & OWNER) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsAddModalOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-base font-extrabold text-[#014871]">Tambah Pesanan Baru</h3>
                <p className="text-xs text-slate-500">
                  Role aktif: {isOwner ? 'Owner' : 'Admin'} · Simpan detail agar tidak perlu cari di chat
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Tutup modal tambah pesanan"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddOrder} className="space-y-4 p-5 sm:p-6">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Nama Customer / Instansi *
                  </label>
                  <input
                    type="text"
                    value={newOrder.customer}
                    onChange={(e) => setNewOrder({ ...newOrder, customer: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871] focus:ring-2 focus:ring-[#3d8fb5]/25"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    No. WhatsApp (Opsional)
                  </label>
                  <input
                    type="text"
                    value={newOrder.wa}
                    onChange={(e) => setNewOrder({ ...newOrder, wa: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871] focus:ring-2 focus:ring-[#3d8fb5]/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Produk {isLoadingProducts ? '(Memuat...)' : '(Database)'} *
                  </label>
                  <select
                    value={newOrder.product}
                    disabled={isLoadingProducts || products.length === 0}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                  >
                    <option value="" disabled hidden>
                      Pilih produk
                    </option>
                    {products.length === 0 && (
                      <option value="" disabled>
                        Tidak ada produk tersedia
                      </option>
                    )}
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.nama}>
                        {prod.nama}
                        {prod.harga > 0 ? ` — ${formatRupiah(prod.harga)}/pcs` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Jumlah (pcs) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newOrder.qty}
                    onChange={(e) => handleQtyChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871] focus:ring-2 focus:ring-[#3d8fb5]/25"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Bahan</label>
                <input
                  type="text"
                  value={newOrder.bahan}
                  onChange={(e) => setNewOrder({ ...newOrder, bahan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Total Harga (Rp) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newOrder.total}
                      onChange={(e) => handleTotalChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Skema Pembayaran
                    </label>
                    <select
                      value={newOrder.skemaBayar}
                      onChange={(e) => handleSkemaBayarChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                    >
                      <option value="dp">Bayar DP</option>
                      <option value="lunas">Lunas</option>
                    </select>
                  </div>
                </div>

                {newOrder.skemaBayar === 'dp' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Nominal DP (Rp) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newOrder.dp}
                      onChange={(e) => setNewOrder({ ...newOrder, dp: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                  <span className="text-slate-600">Sisa Pembayaran</span>
                  <span className="font-bold tabular-nums text-[#014871]">
                    {formatRupiah(sisaAngka)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Status Awal
                  </label>
                  <select
                    value={newOrder.status}
                    onChange={(e) => setNewOrder({ ...newOrder, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                  >
                    {Object.keys(statusProgressMap).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Gambar Referensi
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#014871] hover:text-[#014871]">
                    <ImageIcon className="h-4 w-4" />
                    <span>{newOrder.gambar ? 'Ganti Gambar' : 'Upload Gambar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {newOrder.gambar && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={newOrder.gambar}
                      alt="Preview referensi"
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      Gambar referensi terlampir
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewOrder((prev) => ({ ...prev, gambar: '' }))}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Keterangan / Catatan Desain
                </label>
                <textarea
                  rows="3"
                  value={newOrder.keterangan}
                  onChange={(e) => setNewOrder({ ...newOrder, keterangan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#014871]"
                  placeholder="Ukuran, bordir, sablon, deadline..."
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingOrder}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#014871] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#2c6a8a] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSavingOrder ? 'Menyimpan...' : 'Simpan Pesanan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}