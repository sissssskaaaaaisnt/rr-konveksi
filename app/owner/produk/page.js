'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';
import SidebarDashboard from '@/app/components/layout/SidebarDashboard';
import ProdukCRUD from '@/app/components/ui/ProdukCRUD';

export default function OwnerProdukPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) { router.push('/login'); return; }
  }, [router]);

  return (
    <div className="relative min-h-screen bg-[#f8fafc]">
      <SidebarDashboard role="owner" isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <main className={`relative min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-72'}`}>
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 md:px-8">
          <div className="flex items-center gap-4">
            <div className="h-6 w-px bg-slate-200"></div>
            <h1 className="text-lg font-bold text-slate-900">Manajemen Produk</h1>
          </div>
        </header>
        <div className="p-6 md:p-8">
           <ProdukCRUD role="owner" />
        </div>
      </main>
    </div>
  );
}