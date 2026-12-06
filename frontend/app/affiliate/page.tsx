'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Copy,
  Check,
  Sparkles,
  TrendingUp,
  MousePointerClick,
  ShoppingBag,
  IndianRupee,
  Clock,
  LogOut,
  ExternalLink,
} from 'lucide-react';

interface AffiliateProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  code: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
  commissionRate: number;
  customerDiscountRate: number;
  channelUrl?: string;
  upiId?: string;
  bankDetails?: string;
}

interface CommissionRow {
  id: number;
  orderNumber: string;
  orderAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'PENDING' | 'APPROVED' | 'CANCELLED' | 'PAID';
  orderStatus: string;
  paymentMethod: string;
  createdAt: string;
}

interface PayoutRow {
  id: number;
  amount: number;
  paymentMethod: string;
  referenceId: string;
  notes?: string;
  paidAt: string;
}

interface DashboardData {
  affiliate: AffiliateProfile;
  stats: {
    totalClicks: number;
    totalOrders: number;
    conversionRate: number;
    totalSales: number;
    pendingCommission: number;
    approvedCommission: number;
    paidCommission: number;
  };
  commissions: CommissionRow[];
  payouts: PayoutRow[];
}

interface StoreProductLite {
  id: string;
  name: string;
  slug: string;
}

export default function AffiliatePortalPage() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'apply'>('login');

  // Login OTP state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtp, setLoginOtp] = useState('');

  // Apply form state
  const [applyName, setApplyName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [applyCode, setApplyCode] = useState('');
  const [applyChannel, setApplyChannel] = useState('');
  const [applyUpi, setApplyUpi] = useState('');
  const [applyOtpSent, setApplyOtpSent] = useState(false);
  const [applyOtp, setApplyOtp] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  // Dashboard interactive tools
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [products, setProducts] = useState<StoreProductLite[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [upiInput, setUpiInput] = useState('');
  const [bankInput, setBankInput] = useState('');
  const [savingPayout, setSavingPayout] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/affiliate/dashboard', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setDashboard(data);
          setUpiInput(data.affiliate.upiId || '');
          setBankInput(data.affiliate.bankDetails || '');
        }
      } else {
        setDashboard(null);
      }
    } catch {
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    fetch('/api/storefront/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.products)) {
          setProducts(d.products);
        }
      })
      .catch(() => {});
  }, [loadDashboard]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleRequestLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/affiliate/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, mode: 'login' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send code.');
      setLoginOtpSent(true);
      setMessage({ text: data.message });
    } catch (err: any) {
      setMessage({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/affiliate/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, code: loginOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid verification code.');
      await loadDashboard();
    } catch (err: any) {
      setMessage({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleRequestApplyOtp = async () => {
    if (!applyEmail.includes('@')) {
      setMessage({ text: 'Please enter a valid email address first.', error: true });
      return;
    }
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/affiliate/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: applyEmail, mode: 'apply' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send verification code.');
      setApplyOtpSent(true);
      setMessage({ text: data.message });
    } catch (err: any) {
      setMessage({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/affiliate/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: applyName,
          email: applyEmail,
          phone: applyPhone,
          code: applyCode || undefined,
          channelUrl: applyChannel || undefined,
          upiId: applyUpi || undefined,
          otpCode: applyOtp,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Application failed.');
      await loadDashboard();
    } catch (err: any) {
      setMessage({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleSavePayoutSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPayout(true);
    setMessage(null);
    try {
      const res = await fetch('/api/affiliate/payout-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upiId: upiInput, bankDetails: bankInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save payout details.');
      setMessage({ text: 'Payout details updated.' });
      await loadDashboard();
    } catch (err: any) {
      setMessage({ text: err.message, error: true });
    } finally {
      setSavingPayout(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/affiliate/auth/logout', { method: 'POST' });
    setDashboard(null);
    setLoginOtpSent(false);
    setLoginOtp('');
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#000731]">
        <p className="text-xs uppercase tracking-[0.2em]">Loading Affiliate Atelier...</p>
      </div>
    );
  }

  // Unauthenticated view: Sign In or Apply
  if (!dashboard) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] py-14 px-4 sm:px-6 text-[#000731]">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#B8976C] font-semibold">
              ORELLI PARIS Partner Circle
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl mt-2 text-[#000731]">
              Affiliate &amp; Creator Program
            </h1>
            <p className="text-sm text-[#5A5D6B] mt-3 leading-relaxed">
              Share French clinical skincare formulations with your community and earn transparent commissions on every delivered order.
            </p>
          </div>

          <div className="bg-white border border-[#000731]/10 shadow-sm p-6 sm:p-8">
            <div className="flex border-b border-[#000731]/10 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setMessage(null);
                }}
                className={`flex-1 pb-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-all ${
                  authTab === 'login'
                    ? 'border-[#000731] text-[#000731]'
                    : 'border-transparent text-[#8E909A]'
                }`}
              >
                Partner Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('apply');
                  setMessage(null);
                }}
                className={`flex-1 pb-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-all ${
                  authTab === 'apply'
                    ? 'border-[#000731] text-[#000731]'
                    : 'border-transparent text-[#8E909A]'
                }`}
              >
                Apply to Join
              </button>
            </div>

            {message && (
              <div
                className={`mb-5 p-3 text-xs border ${
                  message.error
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {message.text}
              </div>
            )}

            {authTab === 'login' ? (
              <form
                onSubmit={loginOtpSent ? handleVerifyLoginOtp : handleRequestLoginOtp}
                className="space-y-4"
              >
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
                    Partner Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled={loginOtpSent}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 border border-[#000731]/20 text-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                {loginOtpSent && (
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
                      6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      required
                      value={loginOtp}
                      onChange={(e) => setLoginOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 border border-[#000731]/20 text-sm tracking-widest focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 bg-[#000731] text-[#FAF8F5] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#000731]/90 disabled:opacity-60"
                >
                  {busy
                    ? 'Please wait...'
                    : loginOtpSent
                      ? 'Verify & Enter Dashboard'
                      : 'Send Sign-In Code'}
                </button>

                {loginOtpSent && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginOtpSent(false);
                      setLoginOtp('');
                    }}
                    className="w-full text-xs text-[#5A5D6B] underline pt-1"
                  >
                    Use a different email
                  </button>
                )}
              </form>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={applyName}
                      onChange={(e) => setApplyName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="w-full px-3 py-2 border border-[#000731]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={applyPhone}
                      onChange={(e) => setApplyPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 border border-[#000731]/20 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                    Email Address *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={applyEmail}
                      onChange={(e) => setApplyEmail(e.target.value)}
                      placeholder="creator@domain.com"
                      className="flex-1 px-3 py-2 border border-[#000731]/20 text-sm"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRequestApplyOtp}
                      className="px-4 py-2 bg-[#FAF8F5] border border-[#000731]/25 text-[11px] uppercase tracking-wider font-semibold hover:bg-[#000731] hover:text-white transition-colors"
                    >
                      {applyOtpSent ? 'Resend OTP' : 'Verify Email'}
                    </button>
                  </div>
                </div>

                {applyOtpSent && (
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                      Email Verification Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={applyOtp}
                      onChange={(e) => setApplyOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      className="w-full px-3 py-2 border border-[#B8976C] text-sm tracking-widest"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                      Preferred Referral Code
                    </label>
                    <input
                      type="text"
                      value={applyCode}
                      onChange={(e) => setApplyCode(e.target.value.toUpperCase())}
                      placeholder="PRIYA10"
                      className="w-full px-3 py-2 border border-[#000731]/20 text-sm uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                      UPI ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={applyUpi}
                      onChange={(e) => setApplyUpi(e.target.value)}
                      placeholder="priya@okicici"
                      className="w-full px-3 py-2 border border-[#000731]/20 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                    Instagram / YouTube / Website
                  </label>
                  <input
                    type="text"
                    value={applyChannel}
                    onChange={(e) => setApplyChannel(e.target.value)}
                    placeholder="https://instagram.com/yourhandle"
                    className="w-full px-3 py-2 border border-[#000731]/20 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy || !applyOtpSent}
                  className="w-full py-3 bg-[#000731] text-[#FAF8F5] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#000731]/90 disabled:opacity-50"
                >
                  {busy ? 'Submitting...' : 'Submit Affiliate Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { affiliate, stats, commissions, payouts } = dashboard;
  const siteOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || '';
  const baseReferralLink = `${siteOrigin}/?ref=${affiliate.code}`;
  const productReferralLink = selectedSlug
    ? `${siteOrigin}/products/${selectedSlug}?ref=${affiliate.code}`
    : baseReferralLink;

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-10 px-4 sm:px-6 text-[#000731]">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#000731]/10 pb-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8976C] font-semibold">
              Affiliate Partner Portal
            </span>
            <h1 className="font-serif text-3xl text-[#000731] mt-1">
              Bonjour, {affiliate.name}
            </h1>
            <p className="text-xs text-[#5A5D6B] mt-1">
              Code: <strong className="text-[#000731]">{affiliate.code}</strong> &middot; Commission Rate:{' '}
              <strong className="text-[#000731]">{affiliate.commissionRate}%</strong>
              {affiliate.customerDiscountRate > 0 && (
                <> &middot; Audience Discount: <strong>{affiliate.customerDiscountRate}%</strong></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 text-[11px] uppercase tracking-wider font-semibold ${
                affiliate.status === 'ACTIVE'
                  ? 'bg-emerald-100 text-emerald-800'
                  : affiliate.status === 'PENDING'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              {affiliate.status}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#000731]/20 text-xs hover:bg-white"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {affiliate.status === 'PENDING' && (
          <div className="bg-amber-50 border border-amber-200 p-6 text-sm text-amber-900">
            <h2 className="font-serif text-xl mb-1">Application Under Review</h2>
            <p>
              Thank you for applying to the ORELLI PARIS Affiliate Program. Our team is reviewing your profile and will activate your referral code <strong>{affiliate.code}</strong> shortly. You will receive an email once approved.
            </p>
          </div>
        )}

        {affiliate.status === 'SUSPENDED' && (
          <div className="bg-rose-50 border border-rose-200 p-6 text-sm text-rose-900">
            <h2 className="font-serif text-xl mb-1">Account Suspended</h2>
            <p>
              Your affiliate account is currently paused. Please contact{' '}
              <a href="mailto:contact@orelliparis.com" className="underline font-semibold">
                contact@orelliparis.com
              </a>{' '}
              for assistance.
            </p>
          </div>
        )}

        {affiliate.status === 'ACTIVE' && (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white p-5 border border-[#000731]/10">
                <div className="flex items-center justify-between text-[#8E909A] text-xs uppercase tracking-wider">
                  <span>Clicks</span>
                  <MousePointerClick className="w-4 h-4 text-[#B8976C]" />
                </div>
                <p className="text-2xl font-serif font-bold mt-2">{stats.totalClicks}</p>
                <p className="text-[11px] text-[#5A5D6B] mt-1">Conv: {stats.conversionRate}%</p>
              </div>
              <div className="bg-white p-5 border border-[#000731]/10">
                <div className="flex items-center justify-between text-[#8E909A] text-xs uppercase tracking-wider">
                  <span>Orders</span>
                  <ShoppingBag className="w-4 h-4 text-[#B8976C]" />
                </div>
                <p className="text-2xl font-serif font-bold mt-2">{stats.totalOrders}</p>
                <p className="text-[11px] text-[#5A5D6B] mt-1">
                  Sales: ₹{stats.totalSales.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white p-5 border border-[#000731]/10">
                <div className="flex items-center justify-between text-[#8E909A] text-xs uppercase tracking-wider">
                  <span>Pending</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl font-serif font-bold mt-2">
                  ₹{stats.pendingCommission.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#5A5D6B] mt-1">Awaiting delivery</p>
              </div>
              <div className="bg-white p-5 border border-[#000731]/10">
                <div className="flex items-center justify-between text-[#8E909A] text-xs uppercase tracking-wider">
                  <span>Approved</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-serif font-bold mt-2 text-emerald-700">
                  ₹{stats.approvedCommission.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#5A5D6B] mt-1">Ready for payout</p>
              </div>
              <div className="bg-white p-5 border border-[#000731]/10 col-span-2 lg:col-span-1">
                <div className="flex items-center justify-between text-[#8E909A] text-xs uppercase tracking-wider">
                  <span>Paid Out</span>
                  <IndianRupee className="w-4 h-4 text-[#000731]" />
                </div>
                <p className="text-2xl font-serif font-bold mt-2">
                  ₹{stats.paidCommission.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#5A5D6B] mt-1">Settled to date</p>
              </div>
            </div>

            {/* Referral Link Builder */}
            <div className="bg-white p-6 border border-[#000731]/10 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B8976C]" />
                <h2 className="font-serif text-xl">Your Referral Links &amp; Code</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#5A5D6B] mb-1">
                    Homepage Referral Link
                  </label>
                  <div className="flex">
                    <input
                      readOnly
                      value={baseReferralLink}
                      className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#000731]/15 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(baseReferralLink, 'base')}
                      className="px-3 py-2 bg-[#000731] text-white text-xs flex items-center gap-1"
                    >
                      {copiedKey === 'base' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 'base' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#5A5D6B] mb-1">
                    Product-Specific Link Generator
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedSlug}
                      onChange={(e) => setSelectedSlug(e.target.value)}
                      className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#000731]/15 text-xs"
                    >
                      <option value="">All Products (Homepage)</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.slug}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => copyText(productReferralLink, 'prod')}
                      className="px-3 py-2 bg-[#B8976C] text-white text-xs flex items-center gap-1 whitespace-nowrap"
                    >
                      {copiedKey === 'prod' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 'prod' ? 'Copied' : 'Copy Link'}
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#5A5D6B]">
                Shareable Code: <strong className="text-[#000731]">{affiliate.code}</strong> &middot; 30-day click attribution window. Commissions move from <em>Pending</em> to <em>Approved</em> once orders are delivered.
              </p>
            </div>

            {/* Commissions Ledger & Payout Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-[#000731]/10 p-6">
                <h2 className="font-serif text-xl mb-4">Referral Sales &amp; Commissions</h2>
                {commissions.length === 0 ? (
                  <p className="text-sm text-[#5A5D6B] py-6">
                    No referral orders yet. Share your link to start earning commissions!
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#000731]/15 text-[#8E909A] uppercase">
                          <th className="py-2.5 pr-3">Order</th>
                          <th className="py-2.5 pr-3">Date</th>
                          <th className="py-2.5 pr-3">Order Amt</th>
                          <th className="py-2.5 pr-3">Commission</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {commissions.map((c) => (
                          <tr key={c.id} className="border-b border-[#000731]/5">
                            <td className="py-2.5 pr-3 font-semibold">#{c.orderNumber}</td>
                            <td className="py-2.5 pr-3 text-[#5A5D6B]">
                              {new Date(c.createdAt).toLocaleDateString('en-IN')}
                            </td>
                            <td className="py-2.5 pr-3">₹{c.orderAmount.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 pr-3 font-semibold text-[#000731]">
                              ₹{c.commissionAmount.toLocaleString('en-IN')} ({c.commissionRate}%)
                            </td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 text-[10px] uppercase font-semibold ${
                                  c.status === 'PAID'
                                    ? 'bg-[#000731] text-white'
                                    : c.status === 'APPROVED'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : c.status === 'CANCELLED'
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {c.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {/* Payout Settings */}
                <div className="bg-white border border-[#000731]/10 p-6">
                  <h2 className="font-serif text-xl mb-3">Payout Details</h2>
                  {message && (
                    <div
                      className={`mb-3 p-2.5 text-xs border ${
                        message.error
                          ? 'bg-rose-50 border-rose-200 text-rose-800'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {message.text}
                    </div>
                  )}
                  <form onSubmit={handleSavePayoutSettings} className="space-y-3">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#5A5D6B] mb-1">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiInput}
                        onChange={(e) => setUpiInput(e.target.value)}
                        placeholder="name@okicici"
                        className="w-full px-3 py-2 border border-[#000731]/20 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#5A5D6B] mb-1">
                        Bank Account / IFSC (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={bankInput}
                        onChange={(e) => setBankInput(e.target.value)}
                        placeholder="Account Name, Number, IFSC"
                        className="w-full px-3 py-2 border border-[#000731]/20 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingPayout}
                      className="w-full py-2.5 bg-[#000731] text-white text-xs uppercase tracking-wider font-semibold"
                    >
                      {savingPayout ? 'Saving...' : 'Save Payout Details'}
                    </button>
                  </form>
                </div>

                {/* Payout History */}
                <div className="bg-white border border-[#000731]/10 p-6">
                  <h2 className="font-serif text-xl mb-3">Payout History</h2>
                  {payouts.length === 0 ? (
                    <p className="text-xs text-[#5A5D6B]">No payouts processed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {payouts.map((p) => (
                        <div
                          key={p.id}
                          className="p-3 bg-[#FAF8F5] border border-[#000731]/10 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-semibold">
                            <span>₹{p.amount.toLocaleString('en-IN')}</span>
                            <span className="text-[#5A5D6B]">{p.paymentMethod}</span>
                          </div>
                          <div className="text-[#5A5D6B]">Ref: {p.referenceId}</div>
                          <div className="text-[11px] text-[#8E909A]">
                            {new Date(p.paidAt).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        <div className="pt-4 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#000731] underline"
          >
            Browse Formulations <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
