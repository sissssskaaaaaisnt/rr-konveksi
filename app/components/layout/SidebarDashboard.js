'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  Boxes,
  LogOut,
  Package,
  ChevronLeft,
  X,
  Shirt,
  Layers,
} from 'lucide-react';

// Menu Admin: Lengkap (termasuk Produk, Material, Stok)
const menuAdmin = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Pesanan', href: '/admin/pesanan', icon: Package },
  { label: 'Data Pelanggan', href: '/admin/pelanggan', icon: ShoppingBag },
  { label: 'Produk', href: '/admin/produk', icon: Shirt },
  { label: 'Material', href: '/admin/material', icon: Layers },
  { label: 'Stok Bahan', href: '/admin/stok', icon: Boxes },
  { label: 'Laporan', href: '/admin/laporan', icon: TrendingUp },
];

// Menu Owner: Ramping (Hanya monitoring & laporan)
// Produk, Material, Stok Bahan DIHAPUS
const menuOwner = [
  { label: 'Dashboard', href: '/owner', icon: LayoutDashboard },
  { label: 'Pesanan', href: '/owner/pesanan', icon: Package },
  { label: 'Data Pelanggan', href: '/owner/pelanggan', icon: ShoppingBag },
  { label: 'Pengeluaran', href: '/owner/pengeluaran', icon: TrendingDown },
  { label: 'Laporan Keuntungan', href: '/owner/laporan-keuntungan', icon: TrendingUp },
];

export default function SidebarDashboard({
  role = 'admin',
  isCollapsed = false,
  setIsCollapsed = () => {},
  mobileOpen = false,
  setMobileOpen = () => {},
}) {
  const pathname = usePathname();
  const menus = role === 'owner' ? menuOwner : menuAdmin;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-xs transition-opacity md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh flex-col border-r border-white/60 bg-white/90 shadow-[0_8px_30px_rgba(173,216,230,0.35)] backdrop-blur-2xl transition-all duration-300 ease-in-out md:bg-white/45 ${
          mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72'
        } md:translate-x-0 ${isCollapsed ? 'md:w-20' : 'md:w-72'}`}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu navigasi"
          className="absolute right-3 top-5 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-600 transition hover:bg-white hover:text-slate-900 md:hidden"
        >
          <X className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Perlebar sidebar' : 'Perkecil sidebar'}
          className="absolute -right-3 top-10 z-10 hidden h-7 w-7 items-center justify-center rounded-full border border-white/60 bg-white/85 text-[#014871] shadow-sm backdrop-blur-md transition hover:bg-white md:flex"
        >
          <ChevronLeft
            className={`h-4 w-4 transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="flex h-20 shrink-0 items-center border-b border-white/60 px-4 overflow-hidden">
          <div className="flex items-center gap-3 w-full">
            <div
              className={`shrink-0 flex items-center justify-center transition-all duration-300 ${
                isCollapsed ? 'md:w-full' : 'w-10'
              }`}
            >
              <img
                src="/images/LOGO RR CORP.png"
                alt="Logo RR Corp"
                className="h-10 w-auto object-contain"
              />
            </div>

            <div
              className={`flex flex-col transition-all duration-300 ${
                isCollapsed ? 'md:hidden' : 'opacity-100'
              }`}
            >
              <p className="whitespace-nowrap text-base font-extrabold text-slate-900 capitalize">
                {role} Panel
              </p>
              <p className="whitespace-nowrap text-[10px] text-slate-500">RR Konveksi</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          {menus.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' &&
                item.href !== '/owner' &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={isCollapsed ? item.label : undefined}
                className={`group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/85 text-[#014871] font-semibold shadow-2xs ring-1 ring-inset ring-[#3d8fb5]/30'
                    : 'text-slate-600 hover:bg-white/65 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 transition ${
                    isActive ? 'text-[#014871]' : 'text-slate-400 group-hover:text-[#014871]'
                  } ${isCollapsed ? 'md:mx-auto' : 'mr-3'}`}
                />

                <span
                  className={`whitespace-nowrap transition-all duration-200 ${
                    isCollapsed ? 'md:hidden' : 'opacity-100'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-white/60 p-4">
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            title={isCollapsed ? 'Keluar' : undefined}
            className={`flex w-full items-center rounded-xl bg-red-50/80 px-3 py-3 text-sm font-semibold text-red-600 ring-1 ring-inset ring-red-100 transition hover:bg-red-100/80 ${
              isCollapsed ? 'md:justify-center' : 'gap-3'
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span
              className={`whitespace-nowrap transition-all duration-200 ${
                isCollapsed ? 'md:hidden' : 'opacity-100'
              }`}
            >
              Keluar
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}