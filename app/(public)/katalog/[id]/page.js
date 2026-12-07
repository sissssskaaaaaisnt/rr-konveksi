import Link from 'next/link';
import { ChevronRight, Shirt, MessageCircle, ArrowRight, Info } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MIN_ORDER = 12;
const EXTRA_FEE = 15000;
const SOCIAL = { wa: 'https://wa.me/6285231404820' };

function formatRupiah(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

function resolveGambarProduk(produk) {
  const raw = String(
    produk?.gambar ||
      produk?.foto ||
      produk?.image ||
      produk?.thumbnail ||
      ''
  ).trim();

  if (!raw) return '';

  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:image/')
  ) {
    return raw;
  }

  const clean = raw.replace(/^\/+/, '').replace(/^public\//, '');

  if (clean.startsWith('images/')) return `/${clean}`;
  if (clean.startsWith('produk/')) return `/images/${clean}`;
  if (clean.includes('/')) return `/${clean}`;

  return `/images/produk/${clean}`;
}

export default async function ProdukDetailPage({ params }) {
  const { id } = await params;

  // 👇 MENGGUNAKAN findFirst DAN FILTER PRODUK YANG DIARSIPKAN
  const produk = await prisma.produk.findFirst({
    where: {
      id: id,
      isArchived: false,
    },
    include: {
      daftarHarga: {
        where: {
          bahan: {
            isArchived: false,
          },
        },
        include: { bahan: true },
      },
    },
  });

  if (!produk) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-20 text-center">
        <div className="inline-block rounded-3xl border border-white/60 bg-white/30 p-10 shadow-xl backdrop-blur-xl">
          <Shirt className="mx-auto h-16 w-16 text-[#3d8fb5]/50" strokeWidth={1.5} />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Produk tidak ditemukan</h1>
          <Link
            href="/katalog"
            className="mt-6 inline-block rounded-xl bg-[#3d8fb5] px-6 py-3 text-sm font-bold text-white shadow-md"
          >
            &larr; Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const gambarUrl = resolveGambarProduk(produk);
  const hargaTermurah = produk.daftarHarga[0]?.harga || 0;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#3d8fb5]">Beranda</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/katalog" className="hover:text-[#3d8fb5]">Produk</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-slate-900">{produk.nama}</span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-white/60 bg-slate-100 shadow-xl backdrop-blur-xl">
            {gambarUrl && (
              <img
                src={gambarUrl}
                alt={produk.nama}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
            <span className="absolute left-4 top-4 rounded-full bg-[#2c6a8a] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md">
              {produk.kategori}
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-4xl">
            {produk.nama}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{produk.deskripsi}</p>

          <div className="mt-6 rounded-2xl border border-white/60 bg-white/30 p-5 shadow-xl backdrop-blur-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Harga per pcs mulai dari
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#2c6a8a] md:text-4xl">
              {formatRupiah(hargaTermurah)}
            </p>
            <p className="mt-2 text-[11px] leading-snug text-slate-500">
              Min. {MIN_ORDER} pcs ·{' '}
              <span className="font-semibold text-amber-600">
                +{formatRupiah(EXTRA_FEE)}/pcs
              </span>{' '}
              di bawah {MIN_ORDER} pcs
            </p>
          </div>

          <div className="mt-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Pilihan Bahan &amp; Harga
            </h3>
            <ul className="mt-3 space-y-2">
              {produk.daftarHarga.map((item, index) => (
                <li
                  key={item.id ?? index}
                  className="flex items-center justify-between border-b border-white/40 py-2"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{item.bahan?.nama}</span>
                    {item.keterangan && (
                      <span className="ml-2 rounded bg-[#ADD8E6]/50 px-2 py-0.5 text-[10px] font-bold text-[#2c6a8a]">
                        {item.keterangan}
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-[#2c6a8a]">{formatRupiah(item.harga)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-4 backdrop-blur">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div className="text-xs leading-relaxed text-amber-800">
              <p className="font-bold">Sebelum Order</p>
              <ul className="mt-1 space-y-0.5">
                <li>• Konsultasikan dulu kebutuhan Anda ke admin via WhatsApp.</li>
                <li>• Setelah fix (desain, material, harga), baru lakukan pemesanan.</li>
                <li>• DP yang sudah masuk dikembalikan 100% jika batal.</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-white/60 pt-6">
            <a
              href={`${SOCIAL.wa}?text=Halo Admin RR Konveksi, saya ingin konsultasi tentang produk *${produk.nama}*.`}
              target="_blank"
              rel="noreferrer"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/40 transition hover:shadow-xl active:scale-[0.98]"
            >
              <MessageCircle className="h-5 w-5" />
              Konsultasi via WhatsApp
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}