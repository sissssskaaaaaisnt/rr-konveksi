import Link from 'next/link';
import { Shirt, Scissors, Star } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MIN_ORDER = 12;
const EXTRA_FEE = 15000;

const SOCIAL = {
  wa: 'https://wa.me/6285231404820',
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

export default async function HomePage() {
  const produkDariDB = await prisma.produk.findMany({
    take: 4,
    include: {
      daftarHarga: {
        where: {
          bahan: {
            isArchived: false,
          },
        },
        orderBy: { harga: 'asc' },
        take: 1,
        include: { bahan: true },
      },
    },
  });

  const semuaBahanAktif = await prisma.bahan.findMany({
    where: {
      isArchived: false,
    },
    orderBy: { createdAt: 'desc' },
  });

  const bahanDariDB = semuaBahanAktif
    .filter((item) => !isNonKatalogMaterial(item.nama))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      {/* HERO SECTION */}
      <section className="relative mb-16 min-h-[440px] overflow-hidden rounded-[2rem] border border-white/60 bg-slate-900 shadow-[0_8px_32px_rgba(0,0,0,0.08)] md:min-h-[540px]">
        <img
          src="/images/produk/banner.jpg"
          alt="Banner RR Konveksi"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#e8f4fa]/95 via-[#e8f4fa]/75 to-[#014871]/25 md:via-[#e8f4fa]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#014871]/25 via-transparent to-white/20" />

        <div className="relative z-10 flex min-h-[440px] max-w-2xl flex-col justify-center p-8 sm:p-12 md:min-h-[540px] md:p-16">
          <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/70 bg-white/65 px-3.5 py-1 text-xs font-bold text-[#014871] backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-current" /> RR Konveksi Custom
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#014871] sm:text-5xl md:text-7xl">
            Wujudkan<br />Seragam<br />Impianmu.
          </h1>

          <p className="mt-5 max-w-md text-sm font-medium leading-relaxed text-[#014871]/85 md:text-base">
            Pesan seragam custom dengan pilihan produk dan material sesuai kebutuhan. Kualitas terjamin, harga bersahabat.
          </p>

          <div className="mt-8">
            <Link
              href="/katalog"
              className="inline-flex items-center gap-2 rounded-full bg-[#014871] px-8 py-3.5 text-sm font-bold text-white shadow-xl transition hover:bg-[#2c6a8a]"
            >
              Lihat Katalog <span className="text-lg leading-none">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* TOP PRODUK */}
      <section className="mb-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-900">
              <span className="text-[#014871]">✦</span> Top Produk
            </h2>
            <p className="mt-2 text-sm text-slate-500">Temukan produk yang sesuai dengan kebutuhanmu.</p>
          </div>
          <Link href="/katalog" className="text-sm font-semibold text-[#2c6a8a] transition hover:text-[#3d8fb5]">
            Lihat Semua &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
          {produkDariDB.map((product) => {
            const hargaTermurah = product.daftarHarga[0]?.harga || 0;
            const gambarPath = `/images/produk/${product.gambar}`;

            return (
              <Link href={`/katalog/${product.id}`} key={product.id} className="group block">
                <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-white/50 bg-slate-100 transition-transform duration-300 group-hover:scale-[1.02]">
                  {product.gambar ? (
                    <img
                      src={gambarPath}
                      alt={product.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <Shirt className="h-20 w-20 text-slate-800/20 transition duration-500 group-hover:scale-110" strokeWidth={1.5} />
                  )}
                </div>

                <div className="mt-4">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#2c6a8a]">
                    {product.kategori}
                  </span>
                  <h3 className="mt-1 line-clamp-1 text-lg font-bold text-slate-900">{product.nama}</h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">{product.deskripsi}</p>

                  <div className="mt-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Mulai dari</p>
                    <p className="text-lg font-extrabold text-[#2c6a8a]">
                      {formatRupiah(hargaTermurah)}
                      <span className="ml-1 text-xs font-normal text-slate-400">/pcs</span>
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-400">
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
      <section className="mb-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-900">
              <span className="text-[#014871]">✦</span> Material Populer
            </h2>
            <p className="mt-2 text-sm text-slate-500">Pilihan material terbaik untuk kebutuhan seragam custom.</p>
          </div>
          <Link href="/material" className="text-sm font-semibold text-[#2c6a8a] transition hover:text-[#3d8fb5]">
            Lihat Semua &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
          {bahanDariDB.map((material) => {
            const gambarPath = `/images/material/${material.gambar}`;

            return (
              <Link href="/material" key={material.id} className="group block">
                <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-white/50 bg-slate-100 transition-transform duration-300 group-hover:scale-[1.02]">
                  {material.gambar ? (
                    <img
                      src={gambarPath}
                      alt={material.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <Scissors className="h-16 w-16 text-slate-800/20 transition duration-500 group-hover:scale-110" strokeWidth={1.5} />
                  )}
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold text-slate-900">{material.nama}</h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                    {material.deskripsi || 'Belum ada deskripsi.'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BANNER KONSULTASI */}
      <section className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="relative flex min-h-[300px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[2rem] border border-white/60 bg-white/30 p-8 shadow-[0_8px_32px_rgba(0,0,0,0.05)] backdrop-blur-xl md:min-h-[420px]">
          <div className="rounded-2xl bg-white p-4 shadow-md">
            <img
              src="/images/barcode.jpg"
              alt="QR / Barcode Konsultasi RR Konveksi"
              className="h-52 w-52 object-contain md:h-64 md:w-64"
            />
          </div>
          <p className="text-center text-xs font-semibold text-slate-600">
            Scan kode untuk konsultasi cepat
          </p>
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden rounded-[2rem] border border-white/60 bg-white/30 p-10 shadow-[0_8px_32px_rgba(0,0,0,0.05)] backdrop-blur-2xl md:p-16">
          <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/30 blur-2xl" />

          <h2 className="relative z-10 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-5xl">
            Punya Desain<br />
            <span className="text-[#014871]">Sendiri?</span>
          </h2>
          <p className="relative z-10 mt-4 max-w-sm text-sm font-medium leading-relaxed text-slate-700 md:text-base">
            Konsultasikan kebutuhan konveksimu bersama RR Konveksi. Tim kami siap membantu membahas pesanan custom mulai dari desain, bahan, hingga estimasi biaya.
          </p>
          <div className="relative z-10 mt-8">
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
      </section>
    </div>
  );
}