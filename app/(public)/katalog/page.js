import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function formatRupiah(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function KatalogPage() {
  const produkDariDB = await prisma.produk.findMany({
    include: {
      daftarHarga: {
        where: {
          bahan: {
            isArchived: false,
          },
        },
        orderBy: { harga: 'asc' },
        include: { bahan: true },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#3d8fb5]">Beranda</Link>
          <span>/</span>
          <span className="font-semibold text-slate-900">Produk</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Semua Produk</h1>
        <p className="mt-2 text-sm text-slate-500">
          Menampilkan <span className="font-semibold text-slate-900">{produkDariDB.length}</span> produk.
        </p>
      </div>

      {produkDariDB.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {produkDariDB.map((product) => {
            const hargaTermurah = product.daftarHarga[0]?.harga || 0;
            const bahanTermurah = product.daftarHarga[0]?.bahan?.nama || '-';

            return (
              <article
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
              >
                <Link href={`/katalog/${product.id}`} className="relative block">
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-100">
                    <img
                      src={`/images/produk/${product.gambar}`}
                      alt={product.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#2c6a8a] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                      {product.kategori}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="mt-2 text-base font-bold tracking-tight text-slate-900 line-clamp-1">
                    {product.nama}
                  </h3>
                  <p className="mt-1 min-h-10 text-xs leading-relaxed text-slate-500 line-clamp-2">
                    {product.deskripsi}
                  </p>

                  <div className="mt-auto border-t border-white/40 pt-4">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Mulai dari</p>
                    <p className="text-lg font-extrabold text-[#2c6a8a]">
                      {formatRupiah(hargaTermurah)}
                      <span className="ml-1 text-xs font-normal text-slate-400">/pcs</span>
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-400">
                      Bahan: <span className="font-semibold text-slate-700">{bahanTermurah}</span>
                    </p>
                  </div>

                  <Link
                    href={`/katalog/${product.id}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5aa8c9] to-[#3d8fb5] py-2.5 text-xs font-bold text-white shadow-md shadow-[#5aa8c9]/40 transition hover:shadow-lg active:scale-[0.98]"
                  >
                    Lihat Detail <ArrowRight className="h-3.5 w-3.5" />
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