'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Send } from 'lucide-react';

export default function KontakPage() {
  const [formData, setFormData] = useState({
    nama: '',
    telepon: '',
    email: '',
    barang: '',
    keterangan: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const adminWA = '6285231404820';
    const text = `Halo Admin RR Konveksi,%0A%0ASaya ingin konsultasi pesanan:%0A*Nama:* ${formData.nama}%0A*No. HP:* ${formData.telepon}%0A*Email:* ${formData.email}%0A*Barang:* ${formData.barang}%0A*Pesan:* ${formData.keterangan}`;
    window.open(`https://wa.me/${adminWA}?text=${text}`, '_blank');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      
      {/* 1. HEADER KONTAK */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Kontak Kami</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Punya pertanyaan seputar pesanan, bahan, atau ingin konsultasi desain? Silakan isi formulir di bawah ini atau hubungi kami melalui kontak yang tersedia.
        </p>
      </div>

      {/* 2. INFO KONTAK (Ditaruh di atas) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-6 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <Phone className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">WhatsApp Admin</h4>
            <p className="text-sm text-slate-600 mt-1">0852-3140-4820</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-6 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <Mail className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Email Resmi</h4>
            <p className="text-sm text-slate-600 mt-1">hello@rrkonveksi.com</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/40 p-6 shadow-sm backdrop-blur-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3d8fb5] shadow-sm">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Alamat Pabrik</h4>
            <p className="text-sm text-slate-600 mt-1">Jl. Raya Telang, Bangkalan</p>
          </div>
        </div>
      </div>

      {/* 3. AREA FORM & MAP (Split 2 Kolom) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* KIRI: FORM KONTAK */}
        <div className="rounded-3xl border border-white/60 bg-white/40 p-8 shadow-xl backdrop-blur-xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Kirim Pesan Cepat</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" name="nama" required onChange={handleChange} className="w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30" placeholder="Masukkan nama" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">No. Telepon / WA</label>
                <input type="tel" name="telepon" required onChange={handleChange} className="w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30" placeholder="0812xxxx" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input type="email" name="email" required onChange={handleChange} className="w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30" placeholder="email@anda.com" />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Barang yang ingin dipesan</label>
              <input type="text" name="barang" required onChange={handleChange} className="w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30" placeholder="Cth: PDH, Jaket, Polo..." />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Pesan / Keterangan Tambahan</label>
              <textarea name="keterangan" rows="4" onChange={handleChange} className="w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#5aa8c9]/30" placeholder="Detail desain, ukuran, jumlah, dll..."></textarea>
            </div>
            
            <button type="submit" className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3d8fb5] px-8 py-3.5 font-bold text-white shadow-lg transition hover:bg-[#2c6a8a]">
              <Send className="h-4 w-4" /> Kirim via WhatsApp
            </button>
          </form>
        </div>

        {/* KANAN: PETA LOKASI */}
        <div className="rounded-3xl border border-white/60 bg-white/40 p-2 shadow-xl backdrop-blur-xl h-full flex flex-col">
          <div className="flex-1 min-h-[400px] w-full rounded-2xl overflow-hidden">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3959.138360279834!2d112.67810631477497!3d-7.118482994504408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd80390f9a02c83%3A0xe54e3913b8f00e7a!2sRR%20Konveksi!5e0!3m2!1sen!2sid!4v1620000000000!5m2!1sen!2sid" 
              className="h-full w-full"
              style={{ border: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>

      </div>

    </div>
  );
}