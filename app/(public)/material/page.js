import Link from 'next/link';
import { ChevronRight, Info } from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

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
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      {/* HEADER KATALOG */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#3d8fb5]">Beranda</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-slate-900">Material</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Katalog Material</h1>
        <p className="mt-2 text-sm text-slate-500">
          Menampilkan <span className="font-semibold text-slate-900">{daftarBahan.length}</span> material tersedia di database.
        </p>
      </div>

      {/* INFO BANNER */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 shadow-sm backdrop-blur-xl">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="text-xs leading-relaxed text-amber-800">
          <p className="font-bold">Bingung pilih material?</p>
          <p className="mt-0.5">
            Setiap material punya karakter berbeda. <strong>Konsultasikan dulu</strong> kebutuhan Anda ke admin — kami bantu rekomendasi material yang paling cocok untuk desain &amp; budget Anda.
          </p>
        </div>
      </div>

      {/* GRID MATERIAL */}
      {daftarBahan.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {daftarBahan.map((material) => {
            const gambarPath = resolveGambarMaterial(material);

            return (
              <article
                key={material.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={gambarPath}
                    alt={material.nama}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold tracking-tight text-slate-900">{material.nama}</h3>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-4">
                    {material.deskripsi || 'Belum ada deskripsi untuk material ini.'}
                  </p>

                  <div className="mt-auto pt-4">
                    <a
                      href={`https://wa.me/6285231404820?text=Halo%20RR%20Konveksi!%20Saya%20mau%20tanya%20tentang%20material%20*${material.nama}*.`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition hover:shadow-lg active:scale-[0.98]"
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