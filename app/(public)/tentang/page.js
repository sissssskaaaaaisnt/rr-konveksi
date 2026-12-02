import Link from 'next/link';
import {
  ShieldCheck, Users, Handshake, Factory, Award, Scale,
  MapPin, Phone, Mail, CheckCircle2, FileText
} from 'lucide-react';

const SOCIAL = { wa: 'https://wa.me/6285231404820' };

const values = [
  { icon: Scale, title: 'Legalitas Jelas', desc: 'Berbadan hukum PT Tretan Keta Group. Bekerja sama dengan banyak instansi & organisasi.' },
  { icon: Award, title: 'Kualitas Terjamin', desc: 'Bahan tekstil pilihan, bordir rapi, dan jahitan presisi untuk hasil maksimal.' },
  { icon: Factory, title: 'Pabrik Sendiri', desc: 'Produksi mandiri dengan peralatan lengkap, menjamin ketepatan waktu.' },
  { icon: ShieldCheck, title: 'Garansi Produk', desc: 'Kami memberikan garansi untuk setiap pesanan jika ada cacat produksi.' },
  { icon: Users, title: 'Ahli & Berpengalaman', desc: 'Berdiri sejak 2019 dengan rata-rata produksi 800 pcs per bulan.' },
  { icon: Handshake, title: 'Harga & Waktu Nego', desc: 'Pengerjaan efisien di pabrik sendiri sehingga lebih hemat biaya.' },
];

const stats = [
  { value: '2019', label: 'Berdiri Sejak' },
  { value: '800+', label: 'Pcs / Bulan' },
  { value: '500+', label: 'Pelanggan' }
];

const legalitas = [
  { title: 'Badan Hukum', value: 'PT TRETAN KETA GROUP', desc: 'AHU-009261 AH.01.31.Tahun 2023' },
  { title: 'NIB (Nomor Induk Berusaha)', value: '0603240080189', desc: 'Diterbitkan BKPM RI, 6 Maret 2024' },
  { title: 'Skala Usaha', value: 'Usaha Mikro', desc: 'Berlaku di seluruh wilayah Indonesia' },
  { title: 'Alamat Terdaftar', value: 'Dusun Pesisir, Prenduan', desc: 'Kec. Pragaan, Kab. Sumenep, Jawa Timur' },
];

// Gambar Dokumen (Pastikan filenya ada di public/images/)
const dokumenResmi = [
  { src: '/images/legalitas-nib.png', title: 'Nomor Induk Berusaha (NIB)', desc: 'Diterbitkan BKPM RI, 6 Maret 2024' },
  { src: '/images/legalitas-pt.png', title: 'Sertifikat Pendaftaran PT', desc: 'Kemenkumham RI, 27 Desember 2023' },
];

export default function TentangPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 space-y-20 pb-20">
      
      {/* 1. HERO SECTION (Split Layout) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#2c6a8a] backdrop-blur-md">
            Tentang Kami
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-slate-900">
            Partner Konveksi <br />
            <span className="text-[#3d8fb5]">Profesional Anda.</span>
          </h1>
          <p className="text-slate-600 leading-relaxed text-sm md:text-base">
            RR Konveksi berdiri sejak 2019 dan telah dipercaya berbagai organisasi, instansi, dan komunitas di seluruh Indonesia. Kami berkomitmen memberikan hasil dengan kualitas unggul, pelayanan ramah, dan solusi terbaik.
          </p>
          <div className="flex gap-4 pt-2">
            <a href={SOCIAL.wa} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-[#3d8fb5] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#2c6a8a]">
              Hubungi Kami 
            </a>
            <Link href="/produk" className="flex items-center gap-2 rounded-xl border-2 border-[#3d8fb5]/30 bg-white/50 px-6 py-3 text-sm font-bold text-[#2c6a8a] transition hover:bg-white">
              Lihat Katalog
            </Link>
          </div>
        </div>
        <div className="relative aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden border border-white/60 shadow-2xl bg-slate-200">
          <img src="/images/pabrik.jpg" alt="Pabrik RR Konveksi" className="h-full w-full object-cover" />
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/60 bg-white/60 p-6 text-center shadow-lg backdrop-blur-xl">
            <p className="text-3xl md:text-4xl font-extrabold text-[#2c6a8a]">{s.value}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">{s.label}</p>
          </div>
        ))}
      </section>

      {/* 3. KEUNGGULAN SECTION */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900">Kenapa Memilih RR Konveksi?</h2>
          <p className="mt-2 text-slate-500">6 alasan mengapa kami menjadi partner yang tepat untuk seragam Anda.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((v, i) => (
            <div key={i} className="rounded-2xl border border-white/60 bg-white/40 p-6 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/70">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ADD8E6]/60 text-[#2c6a8a]">
                <v.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{v.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. LEGALITAS, DOKUMEN, & PETA */}
      <section className="space-y-8">
        
        {/* Baris 1: Teks Legalitas & Peta */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Kiri: Teks Legalitas */}
          <div className="rounded-3xl border border-white/60 bg-white/40 p-8 shadow-xl backdrop-blur-xl flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="h-8 w-8 text-[#3d8fb5]" />
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Legalitas Resmi</h2>
                <p className="text-sm text-slate-500">Terdaftar & Berbadan Hukum</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {legalitas.map((l, i) => (
                <div key={i} className="rounded-xl border border-white/50 bg-white/60 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{l.title}</p>
                  <p className="mt-1 font-bold text-slate-900">{l.value}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{l.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-100">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <p className="text-xs text-emerald-800 leading-relaxed">
                RR Konveksi terdaftar resmi di <strong>Kementerian Hukum dan HAM RI</strong> serta memiliki <strong>NIB</strong> dari BKPM. Pesanan Anda dilindungi hukum.
              </p>
            </div>
          </div>

          {/* Kanan: Peta */}
          <div className="rounded-3xl border border-white/60 bg-white/40 p-4 shadow-xl backdrop-blur-xl flex flex-col">
            <div className="flex-1 rounded-2xl overflow-hidden min-h-[300px] bg-slate-200">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3959.138360279834!2d112.67810631477497!3d-7.118482994504408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd80390f9a02c83%3A0xe54e3913b8f00e7a!2sRR%20Konveksi!5e0!3m2!1sen!2sid!4v1620000000000!5m2!1sen!2sid" 
                className="h-full w-full" style={{ border: 0 }} allowFullScreen="" loading="lazy"
              ></iframe>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 p-2">
               <div>
                 <p className="text-xs font-bold uppercase text-slate-400">Alamat Pabrik</p>
                 <p className="text-sm font-semibold text-slate-800">Jl. Raya Telang, Bangkalan, Madura</p>
               </div>
               <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="shrink-0 rounded-lg bg-[#3d8fb5] px-4 py-2 text-xs font-bold text-white hover:bg-[#2c6a8a]">
                 Buka Maps
               </a>
            </div>
          </div>
        </div>

        {/* Baris 2: Gambar Dokumen Resmi */}
        <div className="rounded-3xl border border-white/60 bg-white/40 p-8 shadow-xl backdrop-blur-xl">
           <div className="text-center mb-8">
              <h3 className="text-xl font-extrabold text-slate-900">Dokumen Resmi</h3>
              <p className="text-sm text-slate-500">Legalitas yang jelas untuk ketenangan Anda.</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {dokumenResmi.map((doc, i) => (
                <div key={i} className="group overflow-hidden rounded-2xl border border-white/60 bg-white shadow-sm transition hover:shadow-lg">
                  {/* Bagian Gambar */}
                  <div className="relative aspect-[4/3] bg-slate-100 p-4 flex items-center justify-center overflow-hidden">
                    <img 
                      src={doc.src} 
                      alt={doc.title} 
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105" 
                    />
                  </div>
                  {/* Keterangan Gambar */}
                  <div className="border-t border-slate-100 p-4 text-center bg-white">
                    <p className="text-sm font-bold text-slate-900">{doc.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{doc.desc}</p>
                  </div>
                </div>
              ))}
           </div>
        </div>

      </section>

      {/* 5. CONTACT INFO */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-5 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Alamat Pabrik</h4>
            <p className="text-xs text-slate-600 mt-1">Jl. Raya Telang, Bangkalan</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-5 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">WhatsApp Admin</h4>
            <p className="text-xs text-slate-600 mt-1">0852-3140-4820</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-5 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Email Resmi</h4>
            <p className="text-xs text-slate-600 mt-1">hello@rrkonveksi.com</p>
          </div>
        </div>
      </section>

    </div>
  );
}