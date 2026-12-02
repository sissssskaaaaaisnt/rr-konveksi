import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  Handshake,
  Factory,
  Award,
  Scale,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const CONTACTS = {
  waAdmin: 'https://wa.me/6285920577796',
  waOwner: 'https://wa.me/6285231404820',
  emailResmi: 'rrcorporation30@gmail.com',
  emailOwner: 'ryan.dhembeg05@gmail.com',
  mapsUrl: 'https://goo.gl/maps/e9EAnga92UMz8NBKA',
};

const values = [
  {
    icon: Scale,
    title: 'Legalitas Jelas',
    desc: 'Berbadan hukum PT Tretan Keta Group. Bekerja sama dengan banyak instansi & organisasi.',
  },
  {
    icon: Award,
    title: 'Kualitas Terjamin',
    desc: 'Bahan tekstil pilihan, bordir rapi, dan jahitan presisi untuk hasil maksimal.',
  },
  {
    icon: Factory,
    title: 'Pabrik Sendiri',
    desc: 'Produksi mandiri dengan peralatan lengkap, menjamin ketepatan waktu.',
  },
  {
    icon: ShieldCheck,
    title: 'Garansi Produk',
    desc: 'Kami memberikan garansi untuk setiap pesanan jika ada cacat produksi.',
  },
  {
    icon: Users,
    title: 'Ahli & Berpengalaman',
    desc: 'Berdiri sejak 2019 dengan rata-rata produksi 800 pcs per bulan.',
  },
  {
    icon: Handshake,
    title: 'Harga & Waktu Nego',
    desc: 'Pengerjaan efisien di pabrik sendiri sehingga lebih hemat biaya.',
  },
];

const stats = [
  { value: '2019', label: 'Berdiri Sejak' },
  { value: '800+', label: 'Pcs / Bulan' },
  { value: '500+', label: 'Pelanggan' },
];

const legalitas = [
  { title: 'Badan Hukum', value: 'PT TRETAN KETA GROUP', desc: 'AHU-009261 AH.01.31.Tahun 2023' },
  { title: 'NIB (Nomor Induk Berusaha)', value: '0603240080189', desc: 'Diterbitkan BKPM RI, 6 Maret 2024' },
  { title: 'Skala Usaha', value: 'Usaha Mikro', desc: 'Berlaku di seluruh wilayah Indonesia' },
  { title: 'Alamat Terdaftar', value: 'Dusun Pesisir, Prenduan', desc: 'Kec. Pragaan, Kab. Sumenep, Jawa Timur' },
];

const dokumenResmi = [
  {
    src: '/images/legalitas-nib.png',
    title: 'Nomor Induk Berusaha (NIB)',
    desc: 'Diterbitkan BKPM RI, 6 Maret 2024',
  },
  {
    src: '/images/legalitas-pt.png',
    title: 'Sertifikat Pendaftaran PT',
    desc: 'Kemenkumham RI, 27 Desember 2023',
  },
];

export default function TentangPage() {
  return (
    <div className="w-full overflow-x-clip">
      {/* 1. FULL-BLEED HERO BANNER + SMOOTH BLEND KE SEGALA ARAH */}
      <section className="relative left-1/2 mb-10 min-h-[400px] w-screen -translate-x-1/2 overflow-hidden sm:min-h-[450px] md:mb-14 md:min-h-[540px] lg:min-h-[600px]">
        <img
          src="/images/pabrik.jpg"
          alt="Pabrik RR Konveksi"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_45%] opacity-75 [mask-image:radial-gradient(ellipse_78%_70%_at_50%_46%,black_25%,transparent_100%)]"
        />

        {/* Gradasi lembut supaya tepi gambar tidak terlihat ngotak */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#e8f4fa]/75 via-[#e8f4fa]/55 to-[#d6ecf3]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#d6ecf3] via-[#d6ecf3]/75 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[400px] max-w-4xl flex-col items-center justify-center px-5 py-10 text-center sm:min-h-[450px] md:min-h-[540px] lg:min-h-[600px] lg:px-8">
          <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-[#014871] sm:text-5xl md:text-6xl">
            Partner Konveksi
            <br />
            Profesional Anda.
          </h1>

          <p className="mx-auto mt-3 max-w-md text-xs font-semibold leading-relaxed text-slate-700 sm:mt-4 sm:max-w-xl sm:text-sm md:text-base">
            RR Konveksi berdiri sejak 2019 dan telah dipercaya berbagai organisasi, instansi, dan
            komunitas di seluruh Indonesia. Kami berkomitmen memberikan hasil dengan kualitas unggul,
            pelayanan ramah, dan solusi terbaik.
          </p>

          <div className="mt-6 flex flex-row items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <a
              href={CONTACTS.waAdmin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-white/80 bg-[#014871]/90 px-6 py-3 text-xs font-bold text-white shadow-[0_8px_24px_rgba(1,72,113,0.16)] backdrop-blur-xl transition hover:bg-[#014871] sm:px-7 sm:py-3.5 sm:text-sm"
            >
              Hubungi Kami
            </a>
            <Link
              href="/katalog"
              className="inline-flex items-center justify-center rounded-full border border-white/80 bg-white/60 px-6 py-3 text-xs font-bold text-[#014871] shadow-[0_8px_24px_rgba(1,72,113,0.12)] backdrop-blur-xl transition hover:bg-white/85 sm:px-7 sm:py-3.5 sm:text-sm"
            >
              Lihat Katalog
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pb-16 sm:space-y-20 sm:px-5 sm:pb-20 lg:px-8">
        {/* 2. STATS SECTION */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-white/60 bg-white/60 p-3.5 text-center shadow-md backdrop-blur-xl sm:rounded-2xl sm:p-6 sm:shadow-lg"
            >
              <p className="text-xl font-extrabold text-[#2c6a8a] sm:text-3xl md:text-4xl">
                {s.value}
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:mt-1 sm:text-xs">
                {s.label}
              </p>
            </div>
          ))}
        </section>

        {/* 3. KEUNGGULAN SECTION */}
        <section>
          <div className="mb-6 text-center sm:mb-10">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Kenapa Memilih RR Konveksi?
            </h2>
            <p className="mt-1.5 text-xs text-slate-500 sm:mt-2 sm:text-sm">
              6 alasan mengapa kami menjadi partner yang tepat untuk seragam Anda.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {values.map((v, i) => (
              <div
                key={i}
                className="rounded-xl border border-white/60 bg-white/40 p-3.5 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/70 sm:rounded-2xl sm:p-6"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ADD8E6]/60 text-[#2c6a8a] sm:h-12 sm:w-12 sm:rounded-xl">
                  <v.icon className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>
                <h3 className="mt-2.5 text-xs font-bold text-slate-900 sm:mt-4 sm:text-base">
                  {v.title}
                </h3>
                <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-600 sm:mt-2 sm:line-clamp-none sm:text-sm">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. LEGALITAS, DOKUMEN, & PETA */}
        <section className="space-y-6 sm:space-y-8">
          {/* Baris 1: Teks Legalitas & Peta */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Kiri: Teks Legalitas */}
            <div className="flex flex-col justify-center rounded-2xl border border-white/60 bg-white/40 p-5 shadow-xl backdrop-blur-xl sm:rounded-3xl sm:p-8">
              <div className="mb-4 flex items-center gap-3 sm:mb-6">
                <ShieldCheck className="h-7 w-7 shrink-0 text-[#3d8fb5] sm:h-8 sm:w-8" />
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Legalitas Resmi
                  </h2>
                  <p className="text-xs text-slate-500 sm:text-sm">
                    Terdaftar &amp; Berbadan Hukum
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {legalitas.map((l, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-white/50 bg-white/60 p-3.5 sm:p-4"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {l.title}
                    </p>
                    <p className="mt-1 text-xs font-bold text-slate-900 sm:text-sm">{l.value}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">{l.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50 p-3.5 sm:mt-6 sm:gap-3 sm:p-4">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 sm:h-5 sm:w-5" />
                <p className="text-[11px] leading-relaxed text-emerald-800 sm:text-xs">
                  RR Konveksi terdaftar resmi di <strong>Kementerian Hukum dan HAM RI</strong>{' '}
                  serta memiliki <strong>NIB</strong> dari BKPM. Pesanan Anda dilindungi hukum.
                </p>
              </div>
            </div>

            {/* Kanan: Peta */}
            <div className="flex flex-col rounded-2xl border border-white/60 bg-white/40 p-3 shadow-xl backdrop-blur-xl sm:rounded-3xl sm:p-4">
              <div className="min-h-[240px] flex-1 overflow-hidden rounded-xl bg-slate-200 sm:min-h-[300px] sm:rounded-2xl">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3959.138360279834!2d112.67810631477497!3d-7.118482994504408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd80390f9a02c83%3A0xe54e3913b8f00e7a!2sRR%20Konveksi!5e0!3m2!1sen!2sid!4v1620000000000!5m2!1sen!2sid"
                  className="h-full w-full"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 px-1 sm:mt-4 sm:gap-4 sm:p-2">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Alamat Kantor</p>
                  <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                    Jl. Raya Telang, Bangkalan, Madura
                  </p>
                </div>
                <a
                  href={CONTACTS.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-lg bg-[#3d8fb5] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2c6a8a] sm:px-4"
                >
                  Buka Maps
                </a>
              </div>
            </div>
          </div>

          {/* Baris 2: Gambar Dokumen Resmi */}
          <div className="rounded-2xl border border-white/60 bg-white/40 p-5 shadow-xl backdrop-blur-xl sm:rounded-3xl sm:p-8">
            <div className="mb-5 text-center sm:mb-8">
              <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">Dokumen Resmi</h3>
              <p className="text-xs text-slate-500 sm:text-sm">
                Legalitas yang jelas untuk ketenangan Anda.
              </p>
            </div>

            <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:gap-8">
              {dokumenResmi.map((doc, i) => (
                <div
                  key={i}
                  className="group overflow-hidden rounded-xl border border-white/60 bg-white shadow-sm transition hover:shadow-lg sm:rounded-2xl"
                >
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-slate-100 p-2.5 sm:aspect-[4/3] sm:p-4">
                    <img
                      src={doc.src}
                      alt={doc.title}
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="border-t border-slate-100 bg-white p-2.5 text-center sm:p-4">
                    <p className="line-clamp-1 text-xs font-bold text-slate-900 sm:text-sm">
                      {doc.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-500 sm:mt-1 sm:text-xs">
                      {doc.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CONTACT INFO (INTERAKTIF) */}
        <section className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
          <a
            href={CONTACTS.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3.5 rounded-2xl border border-white/60 bg-white/40 p-4 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md sm:gap-4 sm:p-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white sm:h-12 sm:w-12">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#2c6a8a] sm:text-base">
                Alamat Kantor &amp; Pabrik
              </h4>
              <p className="mt-0.5 text-xs text-slate-600">Jl. Raya Telang, Bangkalan</p>
            </div>
          </a>

          <a
            href={CONTACTS.waAdmin}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3.5 rounded-2xl border border-white/60 bg-white/40 p-4 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md sm:gap-4 sm:p-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white sm:h-12 sm:w-12">
              <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#2c6a8a] sm:text-base">
                WhatsApp Admin
              </h4>
              <p className="mt-0.5 text-xs text-slate-600">0859-2057-7796</p>
            </div>
          </a>

          <div className="group flex items-center gap-3.5 rounded-2xl border border-white/60 bg-white/40 p-4 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md sm:gap-4 sm:p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white sm:h-12 sm:w-12">
              <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <a
                href={`mailto:${CONTACTS.emailResmi}`}
                className="block text-sm font-bold text-slate-900 hover:text-[#2c6a8a] sm:text-base"
              >
                Email Resmi
              </a>
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACTS.emailResmi)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 block break-all text-xs text-slate-600 underline-offset-2 hover:text-[#2c6a8a] hover:underline"
              >
                {CONTACTS.emailResmi}
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}