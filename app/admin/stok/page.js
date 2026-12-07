'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import StokBahanUI from '@/app/components/ui/StokBahanUI';

export default function AdminStokPage() {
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

  if (!mounted) return null; // Mencegah error hydration di Next.js

  return (
    // Wrapper dengan padding seragam seperti halaman laporan
    <div className="w-full p-4 sm:p-6 bg-slate-50 min-h-screen">
      <StokBahanUI role="admin" />
    </div>
  );
}