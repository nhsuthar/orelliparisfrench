'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';

type LoginMode = 'login' | 'request-reset' | 'confirm-reset';

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<LoginMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('loggedOut') === '1') {
        setNotice('Signed out of Maison Admin successfully.');
      } else if (params.get('reset') === '1') {
        setMode('request-reset');
      }
    }
  }, []);

  const switchMode = (nextMode: LoginMode) => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };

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
      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth/request-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to send reset verification code.');
      }

      setMode('confirm-reset');
      setNotice(
        data.simulated
          ? 'Email delivery is in local/dev simulation mode — check backend server logs for your 6-digit OTP code.'
          : data.message ||
              'If this matches the registered Maison Admin email, a 6-digit reset code has been sent.'
      );
    } catch (err: any) {
      setError(err.message || 'Unable to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          code: resetCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to reset admin password.');
      }

      setPassword('');
      setResetCode('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
      setNotice(
        data.message || 'Admin password reset successfully. Sign in with your new password.'
      );
    } catch (err: any) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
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
            {mode === 'login'
              ? 'Sign In to Atelier Console'
              : mode === 'request-reset'
                ? 'Reset Admin Password'
                : 'Enter Verification Code'}
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            {mode === 'login'
              ? 'Access orders, inventory formulations, logistics & site controls.'
              : mode === 'request-reset'
                ? 'Receive a 6-digit verification code on your registered Maison Admin email.'
                : 'Enter the 6-digit code from your email and choose a new password.'}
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

        {mode === 'login' && (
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
                  placeholder="contact@orelliparis.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                  Security Key / Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('request-reset')}
                  className="text-[11px] font-semibold text-[#B8976C] hover:text-[#000731] transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E909A] hover:text-[#000731]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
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
        )}

        {mode === 'request-reset' && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                Registered Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@orelliparis.com"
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
                <span>Sending Verification Code...</span>
              ) : (
                <>
                  <span>Send 6-Digit Reset Code</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => switchMode('confirm-reset')}
                className="text-[#B8976C] hover:text-[#000731] font-semibold"
              >
                Already have a code?
              </button>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-[#5A5D6B] hover:text-[#000731] underline"
              >
                &larr; Back to sign in
              </button>
            </div>
          </form>
        )}

        {mode === 'confirm-reset' && (
          <form onSubmit={handleConfirmReset} className="space-y-4">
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
                  placeholder="contact@orelliparis.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#000731]/15 text-xs font-mono tracking-[0.25em] text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                New Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#000731]/15 text-xs text-[#000731] rounded-sm focus:outline-none focus:border-[#B8976C] focus:ring-1 focus:ring-[#B8976C] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E909A] hover:text-[#000731]"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                <span>Resetting Password...</span>
              ) : (
                <>
                  <span>Reset Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => switchMode('request-reset')}
                className="text-[#B8976C] hover:text-[#000731] font-semibold"
              >
                Resend verification code
              </button>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-[#5A5D6B] hover:text-[#000731] underline"
              >
                &larr; Back to sign in
              </button>
            </div>
          </form>
        )}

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
