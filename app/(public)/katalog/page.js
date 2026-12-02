import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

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

function formatRupiah(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function KatalogPage() {
  const produkDariDB = await prisma.produk.findMany({
    where: { isArchived: false },
    include: {
      daftarHarga: {
        where: { bahan: { isArchived: false } },
        orderBy: { harga: 'asc' },
        include: { bahan: true },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-5 sm:py-8 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#3d8fb5]">
            Beranda
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-900">Produk</span>
        </div>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:mt-3 sm:text-3xl md:text-4xl">
          Semua Produk
        </h1>
        <p className="mt-1.5 text-xs text-slate-500 sm:mt-2 sm:text-sm">
          Menampilkan <span className="font-semibold text-slate-900">{produkDariDB.length}</span>{' '}
          produk.
        </p>
      </div>

      {produkDariDB.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          {produkDariDB.map((product) => {
            const hargaTermurah = product.daftarHarga[0]?.harga || 0;
            const bahanTermurah = product.daftarHarga[0]?.bahan?.nama || '-';

            return (
              <article
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-white/60 bg-white/80 shadow-md transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl sm:rounded-2xl sm:shadow-lg"
              >
                <Link href={`/katalog/${product.id}`} className="relative block">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-slate-100 sm:aspect-[4/3]">
                    <img
                      src={resolveGambarProduk(product)}
                      alt={product.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-[#2c6a8a] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white shadow-sm sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-[10px] sm:shadow-md">
                      {product.kategori}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <h3 className="line-clamp-1 text-xs font-bold tracking-tight text-slate-900 sm:mt-2 sm:text-base">
                    {product.nama}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 sm:min-h-10 sm:text-xs">
                    {product.deskripsi}
                  </p>

                  <div className="mt-auto border-t border-slate-100/80 pt-2.5 sm:border-white/40 sm:pt-4">
                    <p className="text-[9px] uppercase tracking-wider text-slate-400 sm:text-[10px]">
                      Mulai dari
                    </p>
                    <p className="text-sm font-extrabold text-[#2c6a8a] sm:text-lg">
                      {formatRupiah(hargaTermurah)}
                      <span className="ml-0.5 text-[10px] font-normal text-slate-400 sm:ml-1 sm:text-xs">
                        /pcs
                      </span>
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[9px] leading-snug text-slate-400 sm:mt-1 sm:text-[10px]">
                      Bahan:{' '}
                      <span className="font-semibold text-slate-700">{bahanTermurah}</span>
                    </p>
                  </div>

                  <Link
                    href={`/katalog/${product.id}`}
                    className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-[#5aa8c9] to-[#3d8fb5] py-2 text-[11px] font-bold text-white shadow-sm shadow-[#5aa8c9]/30 transition hover:shadow-lg active:scale-[0.98] sm:mt-4 sm:gap-2 sm:rounded-xl sm:py-2.5 sm:text-xs sm:shadow-md sm:shadow-[#5aa8c9]/40"
                  >
                    Lihat Detail <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/60 bg-white/30 p-16 text-center backdrop-blur-xl">
          <p className="mt-4 font-bold text-slate-900">Belum ada produk di database.</p>
        </div>
      )}
    </div>
  );
}