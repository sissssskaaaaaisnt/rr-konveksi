'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProdukCRUD from '@/app/components/ui/ProdukCRUD';

export default function AdminProdukPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const u = localStorage.getItem('user');
    if (!u) { 
      router.push('/login'); 
      return; 
    }
  }, [router]);

  if (!mounted) return null;

  // Wrapper dengan padding seragam seperti halaman Laporan dan Stok
  return (
    <div className="w-full p-4 sm:p-6 bg-slate-50 min-h-screen">
      <ProdukCRUD role="admin" />
    </div>
  );
}