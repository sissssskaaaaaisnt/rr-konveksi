'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function TombolTambahPesanan() {
  return (
    <Link
      href="/pesanan/tambah" 
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3d8fb5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2c6a8a]"
    >
      <Plus className="h-4 w-4" /> Tambah Pesanan
    </Link>
  );
}