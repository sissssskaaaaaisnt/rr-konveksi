'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function AuthContent() {
  const searchParams = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErr, setLoginErr] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [regForm, setRegForm] = useState({ nama: '', email: '', password: '' });
  const [regErr, setRegErr] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  async function submitLogin(e) {
    e.preventDefault();
    setLoginErr('');
    setLoginLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login gagal');
      }

      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'admin') {
        window.location.href = '/admin';
      } else if (data.user.role === 'owner') {
        window.location.href = '/owner';
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      setLoginErr(err.message || 'Login gagal, coba lagi.');
      setLoginLoading(false);
    }
  }

  async function submitRegister(e) {
    e.preventDefault();
    setRegErr('');
    setRegLoading(true);

    setTimeout(() => {
      setRegErr('Fitur daftar sedang dalam perbaikan. Hubungi Admin.');
      setRegLoading(false);
    }, 1000);
  }

  const inputClass =
    'w-full rounded-xl border border-white/70 bg-white/50 px-4 py-3 text-sm text-slate-900 outline-none backdrop-blur-md transition placeholder:text-slate-400 focus:border-[#5aa8c9] focus:bg-white/80 focus:ring-4 focus:ring-[#ADD8E6]/30';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#ADD8E6] via-[#d6ecf3] to-white p-4">
      {/* BACKGROUND GLASS ORBS */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-white/80 via-[#ADD8E6]/60 to-transparent blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-gradient-to-tl from-white/80 via-[#ADD8E6]/50 to-transparent blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[60px] border-white/30 backdrop-blur-sm" />
      </div>

      {/* CARD UTAMA */}
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-white/60 bg-white/30 shadow-[0_20px_60px_rgba(173,216,230,0.35)] backdrop-blur-2xl">
        <div className="relative min-h-[620px] w-full overflow-hidden md:min-h-[560px]">
          {/* REGISTER FORM */}
          <div
            className={`absolute inset-y-0 left-0 z-20 flex w-full flex-col bg-white/20 backdrop-blur-xl transition-all duration-700 ease-in-out md:w-1/2 ${
              isRegister
                ? 'opacity-100 md:translate-x-0'
                : 'pointer-events-none opacity-0 md:-translate-x-full md:opacity-100'
            }`}
          >
            <form
              onSubmit={submitRegister}
              className="flex h-full flex-col justify-center overflow-y-auto px-8 py-10 md:px-12"
            >
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Buat Akun</h2>
              <p className="mt-1 text-sm text-slate-500">Daftar untuk mulai pesan seragam custom.</p>

              {regErr && (
                <div className="mt-4 rounded-xl border border-red-100 bg-red-50/80 px-3 py-2 text-sm text-red-600 backdrop-blur">
                  {regErr}
                </div>
              )}

              <div className="mt-6 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.nama}
                    onChange={(e) => setRegForm({ ...regForm, nama: e.target.value })}
                    placeholder="Nama lengkap"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#5aa8c9] to-[#3d8fb5] py-3 text-sm font-bold text-white shadow-lg shadow-[#ADD8E6]/60 transition hover:shadow-[#ADD8E6]/80 disabled:opacity-60"
              >
                {regLoading ? 'Memproses...' : 'Sign Up'}
              </button>

              <p className="mt-5 text-center text-sm text-slate-500 md:hidden">
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className="font-bold text-[#3d8fb5] hover:underline"
                >
                  Masuk
                </button>
              </p>
            </form>
          </div>

          {/* LOGIN FORM */}
          <div
            className={`absolute inset-y-0 left-0 z-20 flex w-full flex-col bg-white/20 backdrop-blur-xl transition-all duration-700 ease-in-out md:left-1/2 md:w-1/2 ${
              isRegister
                ? 'pointer-events-none opacity-0 md:translate-x-full'
                : 'opacity-100 md:translate-x-0'
            }`}
          >
            <form
              onSubmit={submitLogin}
              className="flex h-full flex-col justify-center px-8 py-10 md:px-12"
            >
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Masuk</h2>
              <p className="mt-1 text-sm text-slate-500">Selamat datang kembali di RR Konveksi.</p>

              {loginErr && (
                <div className="mt-4 rounded-xl border border-red-100 bg-red-50/80 px-3 py-2 text-sm text-red-600 backdrop-blur">
                  {loginErr}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" className="rounded border-slate-300" /> Ingat saya
                </label>
                <a href="#" className="font-semibold text-[#3d8fb5] hover:underline">
                  Lupa password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#5aa8c9] to-[#3d8fb5] py-3 text-sm font-bold text-white shadow-lg shadow-[#ADD8E6]/60 transition hover:shadow-[#ADD8E6]/80 disabled:opacity-60"
              >
                {loginLoading ? 'Memproses...' : 'Login'}
              </button>

              <p className="mt-5 text-center text-sm text-slate-500 md:hidden">
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="font-bold text-[#3d8fb5] hover:underline"
                >
                  Daftar
                </button>
              </p>
            </form>
          </div>

          {/* OVERLAY DESKTOP */}
          <div
            className={`absolute inset-y-0 left-0 z-30 hidden w-1/2 overflow-hidden transition-transform duration-700 ease-in-out md:block ${
              isRegister ? 'translate-x-full' : 'translate-x-0'
            }`}
          >
            <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#ADD8E6]/90 via-[#8bc4d8]/85 to-[#5aa8c9]/90 backdrop-blur-2xl">
              <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/40 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-white/30 blur-3xl" />

              <div className="absolute left-8 top-8 z-10 flex items-center">
                <img
                  src="/images/LOGO RR CORP.png"
                  alt="RR Konveksi"
                  className="h-8 w-auto object-contain"
                />
              </div>

              <div
                className={`absolute inset-0 flex flex-col justify-center px-12 text-center transition-opacity duration-500 ${
                  isRegister ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
              >
                <h2 className="text-4xl font-extrabold leading-tight text-white drop-shadow-md">
                  Welcome
                  <br />
                  back!
                </h2>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-white/95 drop-shadow-sm">
                  Senang melihatmu lagi di RR Konveksi. Masuk untuk melanjutkan pesanan seragam
                  custom-mu.
                </p>
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="mx-auto mt-8 rounded-xl border-2 border-white/80 bg-white/20 px-8 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white hover:text-[#3d8fb5]"
                >
                  Daftar Akun
                </button>
              </div>

              <div
                className={`absolute inset-0 flex flex-col justify-center px-12 text-center transition-opacity duration-500 ${
                  isRegister ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                <h2 className="text-4xl font-extrabold leading-tight text-white drop-shadow-md">
                  Hello,
                  <br />
                  welcome!
                </h2>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-white/95 drop-shadow-sm">
                  Belum punya akun RR Konveksi? Daftar sekarang untuk mulai memesan seragam custom
                  sesuai kebutuhanmu.
                </p>
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className="mx-auto mt-8 rounded-xl border-2 border-white/80 bg-white/20 px-8 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white hover:text-[#3d8fb5]"
                >
                  Masuk
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TOMBOL KEMBALI (DI BAWAH CARD, TENGAH) */}
      <div className="relative z-10 mt-8 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-slate-400 transition hover:text-slate-600"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#ADD8E6] via-[#d6ecf3] to-white text-sm text-slate-600">
          Memuat...
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}