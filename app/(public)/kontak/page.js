'use client';

import { useState, useEffect } from 'react'; // Tambahan useEffect
import { MapPin, Phone, Mail, Send, ExternalLink } from 'lucide-react';

const CONTACTS = {
  waAdminNumber: '6285920577796',
  waAdminDisplay: '0859-2057-7796',
  waOwnerNumber: '6285231404820',
  waOwnerDisplay: '0852-3140-4820',
  emailResmi: 'rrcorporation30@gmail.com',
  emailOwner: 'ryan.dhembeg05@gmail.com',
  alamatSingkat: 'Jl. Raya Telang, Bangkalan, Madura',
  mapsUrl: 'https://goo.gl/maps/e9EAnga92UMz8NBKA',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=Jl.+Raya+Telang,+Kamal,+Kabupaten+Bangkalan,+Jawa+Timur&output=embed',
};

export default function KontakPage() {
  const [formData, setFormData] = useState({
    nama: '',
    barang: '',
    keterangan: '',
  });
  
  // State untuk memastikan iframe hanya render di client-side
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      'Halo Admin RR Konveksi,',
      '',
      'Saya ingin konsultasi pesanan:',
      `*Nama:* ${formData.nama}`,
      `*Barang:* ${formData.barang}`,
      `*Pesan:* ${formData.keterangan || '-'}`,
    ];
    const text = encodeURIComponent(lines.join('\n'));
    window.open(
      `https://wa.me/${CONTACTS.waAdminNumber}?text=${text}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-5 sm:py-16 lg:px-8">
      {/* 1. HEADER KONTAK */}
      <div className="mb-7 text-center sm:mb-10">
        <h1 className="mb-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:mb-4 sm:text-4xl">
          Kontak Kami
        </h1>
        <p className="mx-auto max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm md:text-base">
          Punya pertanyaan seputar pesanan, bahan, atau ingin konsultasi desain? Silakan isi
          formulir di bawah ini atau hubungi kami melalui kontak yang tersedia.
        </p>
      </div>

      {/* 2. INFO KONTAK SEJAJAR 3 KOLOM (DISEMBUNYIKAN DI MODE HP) */}
      <div className="mb-12 hidden grid-cols-3 gap-4 sm:grid">
        <a
          href={`https://wa.me/${CONTACTS.waAdminNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 rounded-2xl border border-white/60 bg-white/45 p-5 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white">
            <Phone className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-slate-900 group-hover:text-[#2c6a8a]">
              WhatsApp Admin
            </h4>
            <p className="mt-1 text-sm text-slate-600">{CONTACTS.waAdminDisplay}</p>
          </div>
        </a>

        <a
          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACTS.emailResmi)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 rounded-2xl border border-white/60 bg-white/45 p-5 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white">
            <Mail className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-slate-900 group-hover:text-[#2c6a8a]">
              Email Resmi
            </h4>
            <p className="mt-1 truncate text-sm text-slate-600">{CONTACTS.emailResmi}</p>
          </div>
        </a>

        <a
          href={CONTACTS.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 rounded-2xl border border-white/60 bg-white/45 p-5 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm transition group-hover:bg-[#3d8fb5] group-hover:text-white">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-slate-900 group-hover:text-[#2c6a8a]">
              Alamat Kantor
            </h4>
            <p className="mt-1 text-sm text-slate-600">{CONTACTS.alamatSingkat}</p>
          </div>
        </a>
      </div>

      {/* 3. AREA FORM & MAP COMPACT */}
      <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-2">
        {/* KIRI: FORM KONTAK */}
        <div className="rounded-2xl border border-white/60 bg-white/40 p-5 shadow-xl backdrop-blur-xl sm:rounded-3xl sm:p-8">
          <h2 className="mb-1.5 text-xl font-bold text-slate-900 sm:mb-2 sm:text-2xl">
            Kirim Pesan Cepat
          </h2>
          <p className="mb-5 text-xs text-slate-500 sm:mb-6">
            Pesan otomatis diarahkan ke WhatsApp Admin ({CONTACTS.waAdminDisplay}).
          </p>

          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 sm:text-sm">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="nama"
                required
                value={formData.nama}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/50 bg-white/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30 sm:px-4 sm:py-3 sm:text-sm"
                placeholder="Masukkan nama"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 sm:text-sm">
                Barang yang ingin dipesan
              </label>
              <input
                type="text"
                name="barang"
                required
                value={formData.barang}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/50 bg-white/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30 sm:px-4 sm:py-3 sm:text-sm"
                placeholder="Cth: PDH, Jaket, Polo..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 sm:text-sm">
                Pesan / Keterangan Tambahan
              </label>
              <textarea
                name="keterangan"
                rows="4"
                value={formData.keterangan}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/50 bg-white/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30 sm:px-4 sm:py-3 sm:text-sm"
                placeholder="Detail desain, ukuran, jumlah, dll..."
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3d8fb5] px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#2c6a8a] sm:px-8 sm:py-3.5 sm:text-sm"
            >
              <Send className="h-4 w-4" /> Kirim via WhatsApp
            </button>
          </form>
        </div>

        {/* KANAN: PETA LOKASI COMPACT (SETENGAH TINGGI) */}
        <div className="flex flex-col rounded-2xl border border-white/60 bg-white/40 p-3 shadow-xl backdrop-blur-xl sm:rounded-3xl sm:p-4">
          <div className="relative h-[200px] w-full overflow-hidden rounded-xl bg-slate-200 sm:h-[260px] sm:rounded-2xl">
            
            {/* IFrame hanya akan dirender jika isClient bernilai true */}
            {isClient ? (
              <iframe
                src={CONTACTS.mapsEmbedUrl}
                title="Lokasi Kantor RR Konveksi"
                className="h-full w-full"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                Memuat peta...
              </div>
            )}

            <a
              href={CONTACTS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#1a73e8] shadow-sm backdrop-blur-sm transition hover:bg-white"
            >
              Buka di Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 px-1 sm:px-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Lokasi Kantor
              </p>
              <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                {CONTACTS.alamatSingkat}
              </p>
            </div>
            <a
              href={CONTACTS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-lg bg-[#3d8fb5] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#2c6a8a]"
            >
              Maps
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}