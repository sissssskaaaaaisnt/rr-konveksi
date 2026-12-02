'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation'; // Tambah useSearchParams
import { Search, CircleUserRound, X } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams(); // Ambil parameter dari URL
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Ambil teks search dari URL (kalau lagi di halaman /produk?search=kaos)
  const currentSearch = searchParams.get('search') || '';

  const navItems = [
    { name: 'Beranda', href: '/' },
    { name: 'Produk', href: '/katalog' },
    { name: 'Material', href: '/material' },
    { name: 'Tentang Kami', href: '/tentang' },
    { name: 'Kontak', href: '/kontak' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/60 bg-[#f0f9ff]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        
        {/* 1. LOGO (KIRI) */}
        <Link href="/" className="flex shrink-0 items-center">
          <img src="/images/Logo.png" alt="RR Konveksi" className="h-10 w-auto object-contain md:h-12" />
        </Link>

        {/* 2. NAVIGASI (TENGAH) */}
        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-bold transition-colors ${
                  isActive ? 'text-[#014871]' : 'text-slate-500 hover:text-[#014871]'
                }`}
              >
                {item.name}
                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#014871]"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* 3. SEARCH & AKUN (KANAN) */}
        <div className="flex shrink-0 items-center gap-4">
          
          {/* Fitur Search */}
          <div className={`flex items-center transition-all duration-300 ease-in-out ${isSearchOpen || currentSearch ? 'w-48 sm:w-64' : 'w-auto'}`}>
            
            {/* Kalau lagi buka search, ATAU lagi ada keyword search dari URL */}
            {(isSearchOpen || currentSearch) ? (
              <form 
                action="/katalog" 
                method="GET" 
                className="relative w-full"
                onSubmit={() => setIsSearchOpen(false)}
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="search"
                  defaultValue={currentSearch} // <--- ISI DEFAULT VALUE DARI URL
                  placeholder="Cari produk..."
                  autoFocus={isSearchOpen && !currentSearch}
                  required
                  className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-8 text-sm outline-none shadow-sm transition focus:border-[#014871] focus:ring-1 focus:ring-[#014871]"
                />
                <button 
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    // Kalau user klik X pas lagi di halaman search, balikin ke /produk
                    if (currentSearch) {
                      window.location.href = '/katalog';
                    }
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                title="Cari Produk"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/50"
              >
                <Search className="h-5 w-5" strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Ikon Akun */}
          <Link
            href="/login"
            title="Login Admin / Owner"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/50"
          >
            <CircleUserRound className="h-5 w-5" strokeWidth={2} />
          </Link>
        </div>

      </div>
    </header>
  );
}