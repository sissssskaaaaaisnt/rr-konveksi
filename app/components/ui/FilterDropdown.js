'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

export default function FilterDropdown({ categories, currentCategory, currentSearch }) {
  const router = useRouter();

  const handleChange = (e) => {
    const newCategory = e.target.value;
    
    // Bikin URL baru pakai URLSearchParams biar aman
    const params = new URLSearchParams();
    
    if (newCategory !== 'Semua') {
      params.set('kategori', newCategory);
    }
    if (currentSearch) {
      params.set('search', currentSearch);
    }
    
    // Pindah halaman
    router.push(`/produk?${params.toString()}`);
  };

  return (
    <div className="relative">
      <select
        value={currentCategory}
        onChange={handleChange}
        className="appearance-none rounded-lg border border-white/60 bg-white/60 py-2 pl-4 pr-10 text-xs font-semibold text-slate-700 outline-none backdrop-blur-md transition hover:bg-white focus:border-[#014871] focus:ring-1 focus:ring-[#014871] cursor-pointer"
      >
        {categories.map((c) => (
          <option key={c} value={c}>
            {c === 'Semua' ? 'Semua Kategori' : c}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}