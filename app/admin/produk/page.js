'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProdukCRUD from '@/app/components/ui/ProdukCRUD';

export default function AdminProdukPage() {
  const router = useRouter();

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) { 
      router.push('/login'); 
      return; 
    }
  }, [router]);

  // Karena Sidebar dan Header sudah ditangani oleh AdminLayout,
  // Halaman ini cukup merender konten utamanya saja (ProdukCRUD).
  return (
    <div className="w-full">
      <ProdukCRUD role="admin" />
    </div>
  );
}