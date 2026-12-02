'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('loggedOut') === '1') {
        setNotice('Signed out of Maison Admin successfully.');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid credentials.');
      }

      setNotice('Authentication confirmed. Entering Operations Hub...');
      // Successful login -> go to admin hub
      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const autofillDemo = () => {
    setEmail('admin@orelli-paris.com');
    setPassword('Admin@Orelli2026!');
    setError(null);
    setNotice('Demo admin credentials populated. Click "Enter Operations Hub" to sign in.');
  };

  return (
    <div className="min-h-screen bg-[#000731] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Subtle luxury background radial lights */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#B8976C]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#B8976C]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#FAF8F5] rounded-sm shadow-2xl border border-[#B8976C]/30 p-8 sm:p-10 relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-3">
            <img
              src="/assets/orelli-paris-logo.png"
              alt="ORELLI PARIS"
              className="h-9 mx-auto object-contain"
            />
          </Link>
          <div className="flex items-center justify-center gap-1.5 text-[0.68rem] tracking-widest uppercase font-semibold text-[#B8976C] mt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Maison Central Hub &bull; Operations</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731] mt-3">
            Sign In to Atelier Console
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Access orders, inventory formulations, logistics &amp; site controls.
          </p>
        </div>

        {notice && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded flex items-center gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@orelli-paris.com"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                Security Key / Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#000731] hover:bg-[#B8976C] text-white py-3 px-4 text-xs uppercase font-bold tracking-widest rounded-sm transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Enter Operations Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Quick-Fill Pill */}
        <div className="mt-6 pt-6 border-t border-[#000731]/10 text-center">
          <p className="text-[0.7rem] text-[#8E909A] mb-2 font-medium">Demo Credentials Provided</p>
          <button
            type="button"
            onClick={autofillDemo}
            className="inline-flex items-center gap-1.5 text-xs text-[#000731] bg-white hover:bg-[#F3EFEA] border border-[#000731]/15 px-3 py-1.5 rounded-sm font-semibold transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B8976C]" />
            <span>Autofill Admin Credentials</span>
          </button>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[#5A5D6B] hover:text-[#000731] transition-colors underline"
          >
            &larr; Return to live customer boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
