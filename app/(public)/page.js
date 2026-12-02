import Link from 'next/link';
import { Scissors } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MIN_ORDER = 12;
const EXTRA_FEE = 15000;

const SOCIAL = {
  wa: 'https://wa.me/6285920577796',
};

const NON_KATALOG_KEYWORDS = ['kancing', 'benang', 'resleting', 'jarum', 'paku'];

function isNonKatalogMaterial(nama = '') {
  const lower = String(nama).toLowerCase();
  return NON_KATALOG_KEYWORDS.some((kw) => lower.includes(kw));
}

function formatRupiah(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

function resolveGambarProduk(produk) {
  const candidates = [
    produk?.gambar,
    produk?.foto,
    produk?.image,
    produk?.thumbnail,
  ];

  for (const item of candidates) {
    const raw = String(item || '').trim();
    if (!raw) continue;

    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('data:image/') ||
      raw.startsWith('/')
    ) {
      return raw;
    }

    const clean = raw.replace(/^\.?\//, '').replace(/^public\//, '');
    if (clean.startsWith('images/produk/')) return `/${clean}`;
    if (clean.startsWith('produk/')) return `/images/${clean}`;
    if (clean.includes('/')) return `/${clean}`;
    return `/images/produk/${clean}`;
  }

  const key = `${produk?.id || ''} ${produk?.nama || ''} ${produk?.kategori || ''}`.toLowerCase();
  if (key.includes('almamater')) return '/images/produk/almameter.jpg';
  if (key.includes('coach')) return '/images/produk/coach-jaket.jpg';
  if (key.includes('varsity')) return '/images/produk/jaket-varsity.JPG';
  if (key.includes('bomber')) return '/images/produk/jaket-varsity.JPG';
  if (key.includes('polo')) return '/images/produk/polo-shirt.JPG';
  if (key.includes('rompi')) return '/images/produk/rompi.jpg';
  if (key.includes('pdh')) return '/images/produk/pdh.jpg';
  if (key.includes('jaket')) return '/images/produk/coach-jaket.jpg';
  if (key.includes('jersey') || key.includes('kaos')) return '/images/produk/polo-shirt.JPG';

  return '/images/produk/pdh.jpg';
}

function resolveGambarMaterial(material) {
  const candidates = [
    material?.gambar,
    material?.foto,
    material?.image,
    material?.thumbnail,
  ];

  for (const item of candidates) {
    const raw = String(item || '').trim();
    if (!raw) continue;

    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('data:image/') ||
      raw.startsWith('/')
    ) {
      return raw;
    }

    const clean = raw.replace(/^\.?\//, '').replace(/^public\//, '');
    if (clean.startsWith('images/material/')) return `/${clean}`;
    if (clean.startsWith('material/')) return `/images/${clean}`;
    if (clean.includes('/')) return `/${clean}`;
    return `/images/material/${clean}`;
  }

  const slug = String(material?.id || material?.nama || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (slug) return `/images/material/${slug}.jpg`;
  return null;
}

export default async function HomePage() {
  const produkDariDB = await prisma.produk.findMany({
    where: { isArchived: false },
    take: 4,
    include: {
      daftarHarga: {
        where: { bahan: { isArchived: false } },
        orderBy: { harga: 'asc' },
        take: 1,
        include: { bahan: true },
      },
    },
  });

  const semuaBahanAktif = await prisma.bahan.findMany({
    where: { isArchived: false },
    orderBy: { createdAt: 'desc' },
  });

  const bahanDariDB = semuaBahanAktif
    .filter((item) => !isNonKatalogMaterial(item.nama))
    .slice(0, 4);

  return (
    <div className="w-full overflow-x-clip">
      {/* FULL-VIEWPORT HERO BANNER + SMOOTH FADE KE BAWAH */}
      <section className="relative left-1/2 mb-10 min-h-[430px] w-screen -translate-x-1/2 overflow-hidden sm:min-h-[480px] md:mb-12 md:min-h-[calc(100vh-4.5rem)]">
        <img
          src="/images/produk/banner.jpg"
          alt="Banner RR Konveksi"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[62%_22%] [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] sm:object-[center_22%]"
        />

        {/* Gradasi lembut agar teks putih dan bayangannya tetap kontras */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-900/45 via-slate-900/25 to-[#d9eef7]" />

        <div className="relative z-10 mx-auto flex min-h-[430px] max-w-4xl flex-col items-center justify-center px-5 py-10 text-center sm:min-h-[480px] md:min-h-[calc(100vh-4.5rem)] md:py-12 lg:px-8">
          <div className="rounded-3xl border border-white/60 bg-slate-900/25 px-5 py-7 shadow-[0_8px_32px_rgba(1,72,113,0.12)] backdrop-blur-md sm:border-0 sm:bg-transparent sm:px-4 sm:py-0 sm:shadow-none sm:backdrop-blur-none">
            <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)] sm:text-5xl md:text-6xl">
              Wujudkan Seragam
              <br />
              Impianmu.
            </h1>

            <p className="mx-auto mt-3 max-w-md text-xs font-medium leading-relaxed text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] sm:mt-4 sm:max-w-xl sm:text-sm md:text-base">
              Pesan seragam custom dengan pilihan produk dan material sesuai kebutuhan. Kualitas
              terjamin, harga bersahabat.
            </p>

            <div className="mt-6 sm:mt-8">
              <a
                href="#top-produk"
                className="inline-flex items-center justify-center rounded-full border border-white/80 bg-white/80 px-6 py-3 text-xs font-bold text-[#014871] shadow-[0_8px_24px_rgba(1,72,113,0.18)] backdrop-blur-xl transition hover:bg-white sm:px-8 sm:py-3.5 sm:text-sm"
              >
                Lihat Katalog
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-5 lg:px-8">
        {/* TOP PRODUK */}
        <section id="top-produk" className="mb-16 scroll-mt-20 md:mb-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8 md:gap-4">
            <div>
              <h2 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                <span className="text-[#014871]">✦</span> Top Produk
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                Temukan produk yang sesuai dengan kebutuhanmu.
              </p>
            </div>
            <Link
              href="/katalog"
              className="text-xs font-semibold text-[#2c6a8a] transition hover:text-[#3d8fb5] sm:text-sm"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 lg:grid-cols-4">
            {produkDariDB.map((product) => {
              const hargaTermurah = product.daftarHarga[0]?.harga || 0;
              const gambarPath = resolveGambarProduk(product);

              return (
                <Link href={`/katalog/${product.id}`} key={product.id} className="group block">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-white/50 bg-slate-100 transition-transform duration-300 group-hover:scale-[1.02] sm:rounded-2xl">
                    <img
                      src={gambarPath}
                      alt={product.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  </div>

                  <div className="mt-2.5 sm:mt-4">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#2c6a8a] sm:text-[10px]">
                      {product.kategori}
                    </span>
                    <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-slate-900 sm:mt-1 sm:text-lg">
                      {product.nama}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:mt-1 sm:text-sm">
                      {product.deskripsi}
                    </p>

                    <div className="mt-2 sm:mt-3">
                      <p className="text-[9px] uppercase tracking-wider text-slate-400 sm:text-[10px]">
                        Mulai dari
                      </p>
                      <p className="text-sm font-extrabold text-[#2c6a8a] sm:text-lg">
                        {formatRupiah(hargaTermurah)}
                        <span className="ml-0.5 text-[10px] font-normal text-slate-400 sm:ml-1 sm:text-xs">
                          /pcs
                        </span>
                      </p>
                      <p className="mt-0.5 text-[9px] leading-snug text-slate-400 sm:mt-1 sm:text-[10px]">
                        Min. {MIN_ORDER} pcs ·{' '}
                        <span className="font-semibold text-amber-600">
                          +{formatRupiah(EXTRA_FEE)}/pcs
                        </span>{' '}
                        di bawah {MIN_ORDER}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* TOP MATERIAL */}
        <section className="mb-16 md:mb-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8 md:gap-4">
            <div>
              <h2 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                <span className="text-[#014871]">✦</span> Top Material
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                Pilihan material terbaik untuk kebutuhan seragam custom.
              </p>
            </div>
            <Link
              href="/material"
              className="text-xs font-semibold text-[#2c6a8a] transition hover:text-[#3d8fb5] sm:text-sm"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 lg:grid-cols-4">
            {bahanDariDB.map((material) => {
              const gambarPath = resolveGambarMaterial(material);

              return (
                <Link href="/material" key={material.id} className="group block">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-white/50 bg-slate-100 transition-transform duration-300 group-hover:scale-[1.02] sm:rounded-2xl">
                    {gambarPath ? (
                      <img
                        src={gambarPath}
                        alt={material.nama}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <Scissors
                        className="h-12 w-12 text-slate-800/20 transition duration-500 group-hover:scale-110 sm:h-16 sm:w-16"
                        strokeWidth={1.5}
                      />
                    )}
                  </div>

                  <div className="mt-2.5 sm:mt-4">
                    <h3 className="line-clamp-1 text-sm font-bold text-slate-900 sm:text-lg">
                      {material.nama}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:mt-1 sm:text-sm">
                      {material.deskripsi || 'Belum ada deskripsi.'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* BANNER KONSULTASI (SATU CARD: BARCODE DI KIRI, KONTEN DI KANAN) */}
        <section className="mb-16">
          <div className="relative grid grid-cols-1 items-center gap-8 overflow-hidden rounded-[2rem] border border-white/60 bg-white/30 p-6 shadow-[0_8px_32px_rgba(0,0,0,0.05)] backdrop-blur-2xl sm:p-8 md:grid-cols-12 md:p-12 lg:p-14">
            <div className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/30 blur-2xl" />

            <div className="relative z-10 flex flex-col items-center justify-center md:col-span-5">
              <div className="w-full max-w-[220px] rounded-2xl border border-white/70 bg-white p-3 shadow-md sm:max-w-[260px] sm:p-3.5">
                <img
                  src="/images/barcode.jpg"
                  alt="Barcode Konsultasi RR Konveksi"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              </div>
              <p className="mt-2.5 text-center text-xs font-semibold text-slate-600">
                Scan barcode untuk konsultasi cepat
              </p>
            </div>

            <div className="relative z-10 flex flex-col justify-center md:col-span-7">
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
                Punya Desain
                <br />
                <span className="text-[#014871]">Sendiri?</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-slate-700 md:text-base">
                Konsultasikan kebutuhan konveksimu bersama RR Konveksi. Tim kami siap membantu
                membahas pesanan custom mulai dari desain, bahan, hingga estimasi biaya.
              </p>
              <div className="mt-8">
                <a
                  href={SOCIAL.wa}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#014871] px-8 py-3 text-sm font-bold text-[#014871] transition hover:bg-[#014871] hover:text-white"
                >
                  Hubungi Admin <span className="text-lg leading-none">&rarr;</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}