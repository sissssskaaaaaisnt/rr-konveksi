'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, UploadCloud, X } from 'lucide-react';

export default function TambahPesanan() {
  const router = useRouter();
  const [previewGambar, setPreviewGambar] = useState(null);

  // Fungsi buat nampilin preview gambar pas dipilih
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Bikin URL preview dari file yang dipilih
      const imageUrl = URL.createObjectURL(file);
      setPreviewGambar(imageUrl);
    }
  };

  // Fungsi buat hapus preview
  const handleHapusGambar = () => {
    setPreviewGambar(null);
    // Reset input file (opsional, biar bisa milih file yang sama)
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Pesanan berhasil ditambahkan! (Simulasi)');
    router.push('/pesanan'); // Balik ke tabel pesanan
  };

  return (
    <div className="max-w-4xl mx-auto">
      
      {/* KOTAK FORM (Dibikin Putih Bersih) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* BARIS 1: NAMA & WA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Customer</label>
              <input required type="text" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]" placeholder="Contoh: BEM UTM" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">No. WhatsApp</label>
              <input required type="tel" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]" placeholder="0812xxxx" />
            </div>
          </div>

          {/* BARIS 2: PRODUK & JUMLAH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Produk</label>
              <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]">
                <option value="">Pilih Produk</option>
                <option value="PDH">PDH</option>
                <option value="Jaket">Jaket Custom</option>
                <option value="Polo">Polo Shirt</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Jumlah (pcs)</label>
              <input required type="number" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]" placeholder="Contoh: 50" />
            </div>
          </div>

          {/* BARIS 3: TOTAL & STATUS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Total Harga (Rp)</label>
              <input required type="number" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]" placeholder="6500000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Status Awal</label>
              <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]">
                <option>Menunggu Konfirmasi</option>
                <option>Menunggu DP</option>
                <option>Produksi</option>
              </select>
            </div>
          </div>

          {/* KETERANGAN */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Keterangan Tambahan</label>
            <textarea rows="3" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#5aa8c9] focus:ring-2 focus:ring-[#ADD8E6]" placeholder="Detail desain, ukuran, dll..."></textarea>
          </div>

          {/* UPLOAD GAMBAR (OPSIONAL) */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Referensi Desain <span className="text-slate-400 font-normal">(Opsional)</span></label>
            
            {!previewGambar ? (
              // Tampilan kalau belum ada gambar
              <div className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-10 transition hover:border-[#5aa8c9] hover:bg-slate-100">
                <UploadCloud className="h-10 w-10 text-slate-400 mb-3" />
                <p className="text-sm font-semibold text-slate-700">Klik untuk upload gambar</p>
                <p className="text-xs text-slate-500 mt-1">Format: JPG, PNG, JPEG (Max 5MB)</p>
                <input 
                  id="file-upload"
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            ) : (
              // Tampilan kalau gambar udah dipilih
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2 w-full max-w-sm">
                <img src={previewGambar} alt="Preview" className="h-auto w-full rounded-lg object-contain" />
                <button
                  type="button"
                  onClick={handleHapusGambar}
                  className="absolute right-4 top-4 rounded-full bg-red-500 p-1.5 text-white shadow-sm hover:bg-red-600"
                  title="Hapus Gambar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* TOMBOL SIMPAN */}
          <div className="flex justify-end pt-6 border-t border-slate-100">
             <button type="submit" className="flex items-center gap-2 rounded-xl bg-[#3d8fb5] px-8 py-3 font-bold text-white shadow-md hover:bg-[#2c6a8a] transition">
               <Save className="h-5 w-5" /> Simpan Pesanan
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}