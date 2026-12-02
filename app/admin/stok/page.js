'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StokBahanUI from '@/app/components/ui/StokBahanUI';

export default function AdminStokPage() {
  const router = useRouter();

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) {
      router.push('/login');
      return;
    }
  }, [router]);

  return (
    <div className="w-full">
      <StokBahanUI role="admin" />
    </div>
  );
}