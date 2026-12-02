import { Suspense } from 'react';
import PublicLayout from '@/app/components/layout/PublicLayout';

export const dynamic = 'force-dynamic';

export default function PublicGroupLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-gradient-to-br from-[#ADD8E6] via-[#d6ecf3] to-white text-slate-900">
          Memuat...
        </div>
      }
    >
      <PublicLayout>{children}</PublicLayout>
    </Suspense>
  );
}