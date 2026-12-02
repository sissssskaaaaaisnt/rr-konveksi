'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import SidebarDashboard from '@/app/components/layout/SidebarDashboard';

export default function AdminLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-dvh bg-gradient-to-br from-[#e8f4fa] via-[#f0f9ff] to-[#d9eef7] text-slate-900">
      <SidebarDashboard
        role="admin"
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`flex min-h-dvh flex-col transition-all duration-300 ${
          isCollapsed ? 'md:ml-20' : 'md:ml-72'
        }`}
      >
        {/* TOPBAR KHUSUS MODE HP */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/60 bg-[#f0f9ff]/85 px-4 backdrop-blur-xl md:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200/60"
            >
              <Menu className="h-5 w-5" strokeWidth={2} />
            </button>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-[#014871]">Admin Panel</p>
              <p className="text-[10px] text-slate-500">RR Konveksi</p>
            </div>
          </div>

          <img
            src="/images/LOGO RR CORP.png"
            alt="Logo RR Corp"
            className="h-7 w-auto object-contain"
          />
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}