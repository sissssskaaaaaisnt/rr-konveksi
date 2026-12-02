'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import SidebarDashboard from '@/app/components/layout/SidebarDashboard';
import TombolTambahPesanan from '@/app/components/ui/TombolTambahPesanan';

export default function OwnerLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#f8fafc]">
      {/* Perhatikan di sini role-nya diganti jadi "owner" */}
      <SidebarDashboard role="owner" isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      <main className={`relative min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-72'}`}>
        <div className="p-6 md:p-8">
           {children}
        </div>
      </main>
    </div>
  );
}