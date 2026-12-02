'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, CircleUserRound, X, Menu } from 'lucide-react';

function HeaderContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  const currentSearch = searchParams.get('search') || '';

  const navItems = [
    { name: 'Beranda', href: '/' },
    { name: 'Produk', href: '/katalog' },
    { name: 'Material', href: '/material' },
    { name: 'Tentang Kami', href: '/tentang' },
    { name: 'Kontak', href: '/kontak' },
  ];

  useEffect(() => {
    setSearchQuery(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  }, [pathname, currentSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    if (!trimmed) {
      router.push('/katalog');
      return;
    }
    router.push(`/katalog?search=${encodeURIComponent(trimmed)}`);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchOpen(false);
    if (currentSearch) {
      router.push('/katalog');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/60 bg-[#f0f9ff]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3.5 sm:px-5 sm:py-4 lg:px-8">
        {/* 1. LOGO (KIRI) */}
        <Link
          href="/"
          className={`flex shrink-0 items-center ${isSearchOpen ? 'hidden xs:flex sm:flex' : 'flex'}`}
        >
          <img
            src="/images/Logo.png"
            alt="RR Konveksi"
            className="h-9 w-auto object-contain sm:h-10 md:h-12"
          />
        </Link>

        {/* 2. NAVIGASI DESKTOP (TENGAH) */}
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
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#014871]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* 3. SEARCH, AKUN & TOMBOL MENU HP (KANAN) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Fitur Search */}
          <div
            className={`flex items-center transition-all duration-300 ease-in-out ${
              isSearchOpen || currentSearch ? 'w-40 sm:w-64' : 'w-auto'
            }`}
          >
            {isSearchOpen || currentSearch ? (
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk..."
                  autoFocus={isSearchOpen && !currentSearch}
                  required
                  className="w-full rounded-full border border-slate-300 bg-white py-1.5 pl-9 pr-7 text-xs shadow-sm outline-none transition focus:border-[#014871] focus:ring-1 focus:ring-[#014871] sm:py-2 sm:pl-10 sm:pr-8 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Tutup pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(true);
                  setIsMenuOpen(false);
                }}
                title="Cari Produk"
                aria-label="Cari Produk"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/50 sm:h-10 sm:w-10"
              >
                <Search className="h-5 w-5" strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Ikon Akun */}
          <Link
            href="/login"
            title="Login Admin / Owner"
            aria-label="Login Admin / Owner"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/50 sm:h-10 sm:w-10"
          >
            <CircleUserRound className="h-5 w-5" strokeWidth={2} />
          </Link>

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen((prev) => !prev);
              setIsSearchOpen(false);
            }}
            title="Menu Navigasi"
            aria-label="Buka Menu Navigasi"
            aria-expanded={isMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/50 sm:h-10 sm:w-10 md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={2} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* MENU DROPDOWN MOBILE */}
      {isMenuOpen && (
        <div className="border-t border-white/70 bg-[#f0f9ff]/95 px-4 py-3 backdrop-blur-2xl md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? 'bg-[#014871] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70 hover:text-[#014871]'
                  }`}
                >
                  <span>{item.name}</span>
                  {isActive && <span className="text-xs opacity-80">Aktif</span>}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export default function Header() {
  return (
    <Suspense fallback={<header className="h-16 w-full border-b border-white/60 bg-[#f0f9ff]/80" />}>
      <HeaderContent />
    </Suspense>
  );
}