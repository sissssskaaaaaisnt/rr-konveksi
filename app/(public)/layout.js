import { Suspense } from 'react';

export const dynamic = 'force-dynamic'; // INI KUNCI UTAMANYA

export default function PublicLayout({ children }) {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Memuat...</div>}>
      {children}
    </Suspense>
  );
}