'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MaterialCRUD from '@/app/components/ui/MaterialCRUD';

export default function AdminMaterialPage() {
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
      <MaterialCRUD role="admin" />
    </div>
  );
}