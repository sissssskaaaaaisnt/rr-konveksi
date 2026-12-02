import Link from 'next/link';
import { ChevronRight, Info } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const WA_ADMIN_NUMBER = '6285920577796';

// Sesuaikan kata kunci jika ada aksesori/bahan mentah lain yang tidak ingin masuk katalog customer
const NON_KATALOG_KEYWORDS = ['kancing', 'benang', 'resleting', 'jarum', 'paku'];

function isNonKatalogMaterial(nama = '') {
  const lower = String(nama).toLowerCase();
  return NON_KATALOG_KEYWORDS.some((kw) => lower.includes(kw));
}

function resolveGambarMaterial(material) {
  const raw = String(material?.gambar || '').trim();
  if (raw) {
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    const clean = raw.replace(/^\/+/, '').replace(/^public\//, '');
    if (clean.startsWith('images/material/')) return `/${clean}`;
    if (clean.startsWith('material/')) return `/images/${clean}`;
    if (clean.includes('/')) return `/${clean}`;
    return `/images/material/${clean}`;
  }
  return `/images/material/${material.id}.jpg`;
}

export default async function MaterialPage() {
  const semuaBahan = await prisma.bahan.findMany({
    where: {
      isArchived: false,
    },
    orderBy: { nama: 'asc' },
  });

  const daftarBahan = semuaBahan.filter((item) => !isNonKatalogMaterial(item.nama));

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-5 sm:py-8 lg:px-8">
      {/* HEADER KATALOG */}
      <div className="mb-5 sm:mb-6">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#3d8fb5]">
            Beranda
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-slate-900">Material</span>
        </div>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:mt-3 sm:text-3xl md:text-4xl">
          Katalog Material
        </h1>
        <p className="mt-1.5 text-xs text-slate-500 sm:mt-2 sm:text-sm">
          Menampilkan <span className="font-semibold text-slate-900">{daftarBahan.length}</span>{' '}
          material tersedia di database.
        </p>
      </div>

      {/* INFO BANNER */}
      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-100 bg-amber-50/75 p-3.5 shadow-sm backdrop-blur-xl sm:mb-8 sm:gap-3 sm:p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:h-5 sm:w-5" />
        <div className="text-[11px] leading-relaxed text-amber-800 sm:text-xs">
          <p className="font-bold">Bingung pilih material?</p>
          <p className="mt-0.5">
            Setiap material punya karakter berbeda. <strong>Konsultasikan dulu</strong> kebutuhan
            Anda ke admin — kami bantu rekomendasi material yang paling cocok untuk desain &amp;
            budget Anda.
          </p>
        </div>
      </div>

      {/* GRID MATERIAL (2 KOLOM DI HP, RAPI & PROPORSIONAL) */}
      {daftarBahan.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {daftarBahan.map((material) => {
            const gambarPath = resolveGambarMaterial(material);
            const waMessage = encodeURIComponent(
              `Halo RR Konveksi! Saya mau tanya tentang material *${material.nama}*.`
            );

            return (
              <article
                key={material.id}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-white/60 bg-white/80 shadow-md transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl sm:rounded-2xl sm:shadow-lg"
              >
                <div className="relative aspect-square overflow-hidden bg-slate-100 sm:aspect-[4/3]">
                  <img
                    src={gambarPath}
                    alt={material.nama}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <h3 className="line-clamp-1 text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                    {material.nama}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 sm:mt-2 sm:line-clamp-4 sm:text-sm">
                    {material.deskripsi || 'Belum ada deskripsi untuk material ini.'}
                  </p>

                  <div className="mt-auto pt-3 sm:pt-4">
                    <a
                      href={`https://wa.me/${WA_ADMIN_NUMBER}?text=${waMessage}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 py-2 text-[11px] font-bold text-white shadow-sm shadow-emerald-500/25 transition hover:shadow-md active:scale-[0.98] sm:rounded-xl sm:py-3 sm:text-sm sm:shadow-md sm:shadow-emerald-500/30"
                    >
                      Tanya Material Ini
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/60 bg-white/30 p-16 text-center backdrop-blur-xl">
          <p className="mt-4 font-bold text-slate-900">Belum ada data material.</p>
          <p className="mt-1 text-sm text-slate-500">Silakan cek kembali database Anda.</p>
        </div>
      )}
    </div>
  );
}