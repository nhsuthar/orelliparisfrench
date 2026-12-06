'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  MapPin,
  User,
  Download,
  Truck,
  Search,
  Sparkles,
  Mail,
  KeyRound,
  LogOut,
  CheckCircle,
  Plus,
  Edit3,
  Trash2,
} from 'lucide-react';
import type { StoreCustomer, StoreOrder } from '@/lib/types';

interface AccountAddress {
  id: string;
  addressType: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface Props {
  initialQuery?: string;
}

export default function AccountClient({ initialQuery = '' }: Props) {
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [sessionEmail, setSessionEmail] = useState('');

  // OTP Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [otpCode, setOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [authFeedback, setAuthFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  // Multi-address management state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrMsg, setAddrMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [addrForm, setAddrForm] = useState({
    addressType: 'HOME' as 'HOME' | 'WORK' | 'OTHER',
    recipientName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  // Guest Track Order state
  const [trackOrderNumber, setTrackOrderNumber] = useState(
    initialQuery && !initialQuery.includes('@') ? initialQuery : ''
  );
  const [trackContact, setTrackContact] = useState(
    initialQuery && initialQuery.includes('@') ? initialQuery : ''
  );
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<StoreOrder | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Authenticated account data
  const [customer, setCustomer] = useState<StoreCustomer | null>(null);
  const [addresses, setAddresses] = useState<AccountAddress[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);

  // Editable Profile state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    skinConcern: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const hydrateAccount = useCallback((data: any) => {
    setAuthenticated(Boolean(data.authenticated));
    setSessionEmail(data.email || '');
    setCustomer(data.customer || null);
    setAddresses(Array.isArray(data.addresses) ? data.addresses : []);
    setOrders(Array.isArray(data.orders) ? data.orders : []);
    setProfileForm({
      fullName: data.customer?.fullName || data.orders?.[0]?.customerName || '',
      phone: data.customer?.phone || data.orders?.[0]?.customerPhone || '',
      skinConcern: data.customer?.skinConcern || '',
    });
  }, []);

  useEffect(() => {
    fetch('/api/storefront/auth/me', { cache: 'no-store', credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.authenticated) {
          hydrateAccount(data);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, [hydrateAccount]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail) return;
    setOtpLoading(true);
    setAuthFeedback(null);
    setDevCodeHint(null);
    try {
      const res = await fetch('/api/storefront/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not send verification code.');
      }
      setOtpStep('code');
      if (data.devCode) setDevCodeHint(String(data.devCode));
      setAuthFeedback({
        type: 'success',
        message: `A 6-digit verification code has been sent to ${cleanEmail}.`,
      });
    } catch (err: any) {
      setAuthFeedback({ type: 'error', message: err?.message || 'Unable to send verification code.' });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !otpCode.trim()) return;
    setOtpLoading(true);
    setAuthFeedback(null);
    try {
      const res = await fetch('/api/storefront/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: loginEmail.trim(), code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid verification code.');
      }
      hydrateAccount(data);
      setOtpCode('');
      setDevCodeHint(null);
    } catch (err: any) {
      setAuthFeedback({ type: 'error', message: err?.message || 'Verification failed.' });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/storefront/auth/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setSessionEmail('');
    setCustomer(null);
    setAddresses([]);
    setOrders([]);
    setOtpStep('email');
    setOtpCode('');
    setAuthFeedback(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/storefront/account/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile.');
      }
      setCustomer(data.customer);
      setProfileMsg({ type: 'success', message: 'Your patron profile has been saved.' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', message: err?.message || 'Could not save profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackLoading(true);
    setTrackError(null);
    setTrackedOrder(null);
    try {
      const res = await fetch(
        `/api/storefront/track-order?orderNumber=${encodeURIComponent(
          trackOrderNumber.trim()
        )}&contact=${encodeURIComponent(trackContact.trim())}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data.success || !data.order) {
        throw new Error(data.error || 'Order not found for those details.');
      }
      setTrackedOrder(data.order);
    } catch (err: any) {
      setTrackError(err?.message || 'Unable to track order right now.');
    } finally {
      setTrackLoading(false);
    }
  };

  const patronName = customer?.fullName || orders[0]?.customerName || '';
  const patronPhone = customer?.phone || orders[0]?.customerPhone || '';

  const renderOrderCard = (ord: StoreOrder) => (
    <div
      key={ord.orderNumber}
      className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#000731]/10 pb-4">
        <div>
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block">
            Order Reference
          </span>
          <span className="font-serif text-lg font-bold text-[#000731]">#{ord.orderNumber}</span>
          <span className="text-xs text-[#8E909A] ml-2">
            · {new Date(ord.createdAt).toLocaleDateString('en-IN')}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[0.68rem] font-bold uppercase tracking-wider">
            {ord.orderStatus}
          </span>
          <span className="text-sm font-bold text-[#000731]">
            ₹{Number(ord.grandTotal).toLocaleString('en-IN')}.00
          </span>
          <a
            href={`/api/orders/${ord.orderNumber}/invoice`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#000731] hover:text-[#B8976C] underline underline-offset-4"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Invoice PDF</span>
          </a>
        </div>
      </div>

      <div className="bg-[#FAF8F5] border border-[#000731]/5 p-4 rounded-sm flex items-center justify-between flex-wrap gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-[#5A5D6B]">
          <Truck className="w-4 h-4 text-[#B8976C]" />
          <span>
            {ord.shiprocketAwb ? (
              <>
                Tracking AWB: <strong className="text-[#000731]">{ord.shiprocketAwb}</strong>{' '}
                {ord.shiprocketCourier ? `via ${ord.shiprocketCourier}` : ''}
              </>
            ) : (
              <span>{ord.trackingStatus || 'Preparing consignment for dispatch'}</span>
            )}
          </span>
          {ord.trackingStatus && (
            <span className="text-emerald-700 font-medium">{ord.trackingStatus}</span>
          )}
        </div>
      </div>

      <div className="border-t border-[#000731]/5 pt-4">
        <h4 className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold mb-2">
          Formulations in this Parcel:
        </h4>
        <ul className="space-y-1">
          {ord.items.map((item, idx) => (
            <li key={idx} className="text-xs text-[#000731] font-medium">
              &bull; {item.quantity}× {item.name} — ₹
              {Number(item.total || item.unitPrice * item.quantity).toLocaleString('en-IN')}.00
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-6 sm:py-12 lg:py-16">
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="bg-[#000731] text-white p-5 sm:p-8 lg:p-10 rounded-sm mb-6 sm:mb-10 shadow-md border-b-2 border-[#B8976C] flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-white/10 rounded-full text-[0.65rem] uppercase tracking-widest text-[#B8976C] font-semibold mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Orelli Paris · Customer Account</span>
            </div>
            <h1 className="font-serif text-2xl lg:text-3xl font-medium">
              {authenticated
                ? patronName
                  ? `Bonjour, ${patronName}`
                  : `Bonjour, ${sessionEmail}`
                : 'Sign In & Track Orders'}
            </h1>
            <p className="text-xs text-[#CBD5E1] mt-1 font-light">
              {authenticated
                ? `${sessionEmail}${patronPhone ? ` · ${patronPhone}` : ''}`
                : 'Sign in passwordlessly with a 6-digit email code, or track any order with your Order Number and Email/Phone.'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <Link
              href="/shop"
              className="bg-[#B8976C] hover:bg-[#c9a77b] text-[#000731] px-6 py-2.5 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors whitespace-nowrap"
            >
              Explore Collection
            </Link>
          </div>
        </div>

        {checkingSession ? (
          <div className="bg-white border border-[#000731]/10 rounded-sm p-10 text-center text-xs text-[#8E909A]">
            Checking your Orelli Paris session...
          </div>
        ) : !authenticated ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
              {/* Card 1: Passwordless Email OTP Sign In */}
              <div className="bg-white border border-[#000731]/10 rounded-sm p-5 sm:p-7 lg:p-9 shadow-sm space-y-5">
                <div className="border-b border-[#000731]/10 pb-3">
                  <span className="text-[0.65rem] uppercase tracking-widest text-[#B8976C] font-bold block mb-1">
                    Passwordless Access
                  </span>
                  <h2 className="font-serif text-2xl font-medium text-[#000731]">
                    Sign in with Email Code
                  </h2>
                  <p className="text-xs text-[#5A5D6B] mt-1">
                    View your order history, download PDF invoices, manage saved addresses, and auto-fill checkout.
                  </p>
                </div>

                {authFeedback && (
                  <div
                    className={`p-3 rounded-sm text-xs ${
                      authFeedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {authFeedback.message}
                    {devCodeHint && (
                      <div className="mt-1 font-mono font-bold text-[#000731]">
                        Dev Mode Code (Resend unconfigured): {devCodeHint}
                      </div>
                    )}
                  </div>
                )}

                {otpStep === 'email' ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#000731]/15 rounded-sm outline-none focus:border-[#B8976C]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="w-full bg-[#000731] hover:bg-[#B8976C] text-white py-3 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors cursor-pointer"
                    >
                      {otpLoading ? 'Sending Code...' : 'Send 6-Digit Verification Code'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                        6-Digit Verification Code for {loginEmail}
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter 6-digit code"
                          className="w-full pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest border border-[#000731]/15 rounded-sm outline-none focus:border-[#B8976C]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="w-full bg-[#000731] hover:bg-[#B8976C] text-white py-3 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors cursor-pointer"
                    >
                      {otpLoading ? 'Verifying...' : 'Verify & Sign In'}
                    </button>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('email');
                          setOtpCode('');
                          setAuthFeedback(null);
                        }}
                        className="text-[#5A5D6B] hover:text-[#000731] underline"
                      >
                        Change email
                      </button>
                      <button
                        type="button"
                        disabled={otpLoading}
                        onClick={handleRequestOtp}
                        className="text-[#000731] font-semibold hover:text-[#B8976C] underline"
                      >
                        Resend code
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Card 2: Quick Guest Order Tracking */}
              <div className="bg-white border border-[#000731]/10 rounded-sm p-5 sm:p-7 lg:p-9 shadow-sm space-y-5">
                <div className="border-b border-[#000731]/10 pb-3">
                  <span className="text-[0.65rem] uppercase tracking-widest text-[#B8976C] font-bold block mb-1">
                    Guest Consignment Lookup
                  </span>
                  <h2 className="font-serif text-2xl font-medium text-[#000731]">
                    Track an Order
                  </h2>
                  <p className="text-xs text-[#5A5D6B] mt-1">
                    Check live courier status and download your invoice using your Order Number and checkout Email or Phone.
                  </p>
                </div>

                {trackError && (
                  <div className="p-3 rounded-sm text-xs bg-rose-50 text-rose-800 border border-rose-200">
                    {trackError}
                  </div>
                )}

                <form onSubmit={handleTrackOrder} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                      Order Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={trackOrderNumber}
                      onChange={(e) => setTrackOrderNumber(e.target.value)}
                      placeholder="e.g. OR-892104"
                      className="w-full px-3 py-2.5 text-sm border border-[#000731]/15 rounded-sm outline-none focus:border-[#B8976C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1.5">
                      Checkout Email or Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={trackContact}
                      onChange={(e) => setTrackContact(e.target.value)}
                      placeholder="Email address or 10-digit phone"
                      className="w-full px-3 py-2.5 text-sm border border-[#000731]/15 rounded-sm outline-none focus:border-[#B8976C]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={trackLoading}
                    className="w-full bg-[#B8976C] hover:bg-[#a6855b] text-[#000731] py-3 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>{trackLoading ? 'Locating Order...' : 'Track Order'}</span>
                  </button>
                </form>
              </div>
            </div>

            {trackedOrder && (
              <div className="space-y-3">
                <h3 className="font-serif text-xl text-[#000731]">Order Details</h3>
                {renderOrderCard(trackedOrder)}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveTab('orders')}
                className={`shrink-0 lg:w-full flex items-center gap-2 lg:gap-3 px-4 py-2.5 lg:py-3 text-xs uppercase tracking-wider font-semibold rounded-sm transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'bg-[#000731] text-white shadow-sm'
                    : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Orders &amp; Tracking ({orders.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('addresses')}
                className={`shrink-0 lg:w-full flex items-center gap-2 lg:gap-3 px-4 py-2.5 lg:py-3 text-xs uppercase tracking-wider font-semibold rounded-sm transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'addresses'
                    ? 'bg-[#000731] text-white shadow-sm'
                    : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>Saved Addresses ({addresses.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`shrink-0 lg:w-full flex items-center gap-2 lg:gap-3 px-4 py-2.5 lg:py-3 text-xs uppercase tracking-wider font-semibold rounded-sm transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'bg-[#000731] text-white shadow-sm'
                    : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Patron Profile</span>
              </button>
            </aside>

            {/* Main Content */}
            <div className="lg:col-span-9 space-y-6">
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  {orders.length === 0 ? (
                    <div className="bg-white border border-[#000731]/10 rounded-sm p-8 text-center text-sm text-[#5A5D6B]">
                      No orders placed under <strong>{sessionEmail}</strong> yet.
                    </div>
                  ) : (
                    orders.map(renderOrderCard)
                  )}
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
                    <h2 className="font-serif text-xl font-medium text-[#000731]">
                      Saved Delivery Addresses
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddrId(null);
                        setAddrForm({
                          addressType: 'HOME',
                          recipientName: customer?.fullName || '',
                          phone: customer?.phone || '',
                          line1: '',
                          line2: '',
                          city: '',
                          state: '',
                          pincode: '',
                          isDefault: addresses.length === 0,
                        });
                        setAddrMsg(null);
                        setShowAddrForm((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showAddrForm && !editingAddrId ? 'Cancel' : 'Add Address'}</span>
                    </button>
                  </div>

                  {addrMsg && (
                    <div
                      className={`p-3 rounded-sm text-xs ${
                        addrMsg.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {addrMsg.message}
                    </div>
                  )}

                  {showAddrForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setAddrSaving(true);
                        setAddrMsg(null);
                        try {
                          const url = editingAddrId
                            ? `/api/storefront/account/addresses/${editingAddrId}`
                            : '/api/storefront/account/addresses';
                          const res = await fetch(url, {
                            method: editingAddrId ? 'PUT' : 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify(addrForm),
                          });
                          const data = await res.json();
                          if (!res.ok) throw new Error(data.error || 'Failed to save address.');
                          setAddresses(Array.isArray(data.addresses) ? data.addresses : []);
                          setShowAddrForm(false);
                          setEditingAddrId(null);
                          setAddrMsg({
                            type: 'success',
                            message: editingAddrId ? 'Address updated.' : 'New address added.',
                          });
                        } catch (err: any) {
                          setAddrMsg({ type: 'error', message: err.message });
                        } finally {
                          setAddrSaving(false);
                        }
                      }}
                      className="bg-[#FAF8F5] border border-[#000731]/15 p-5 rounded-sm space-y-4 text-xs"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Type</label>
                          <select
                            value={addrForm.addressType}
                            onChange={(e) =>
                              setAddrForm({ ...addrForm, addressType: e.target.value as 'HOME' | 'WORK' | 'OTHER' })
                            }
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          >
                            <option value="HOME">Home</option>
                            <option value="WORK">Work</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Recipient Name *</label>
                          <input
                            required
                            value={addrForm.recipientName}
                            onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Phone *</label>
                          <input
                            required
                            value={addrForm.phone}
                            onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Address Line 1 *</label>
                          <input
                            required
                            value={addrForm.line1}
                            onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                            placeholder="House / Flat / Street"
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Address Line 2</label>
                          <input
                            value={addrForm.line2}
                            onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
                            placeholder="Landmark / Area (Optional)"
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">City *</label>
                          <input
                            required
                            value={addrForm.city}
                            onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">State *</label>
                          <input
                            required
                            value={addrForm.state}
                            onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase tracking-wider mb-1">Pincode *</label>
                          <input
                            required
                            value={addrForm.pincode}
                            onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#000731]/20 rounded-sm"
                          />
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addrForm.isDefault}
                          onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                        />
                        <span>Set as default shipping address</span>
                      </label>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={addrSaving}
                          className="bg-[#000731] text-white px-5 py-2 uppercase font-bold tracking-wider rounded-sm cursor-pointer"
                        >
                          {addrSaving ? 'Saving...' : editingAddrId ? 'Update Address' : 'Save Address'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddrForm(false);
                            setEditingAddrId(null);
                          }}
                          className="border border-[#000731]/20 px-4 py-2 uppercase font-semibold tracking-wider rounded-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 ? (
                    <p className="text-sm text-[#5A5D6B]">
                      No saved delivery addresses yet. Add your delivery addresses above for faster checkout.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`border p-5 rounded-sm relative flex flex-col justify-between ${
                            addr.isDefault ? 'border-[#B8976C] bg-[#FAF8F5]' : 'border-[#000731]/15 bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-[#5A5D6B]">
                                {addr.addressType}
                              </span>
                              {addr.isDefault && (
                                <span className="bg-[#B8976C] text-[#000731] text-[0.65rem] font-bold px-2 py-0.5 uppercase tracking-wider">
                                  Default Shipping
                                </span>
                              )}
                            </div>
                            <h4 className="font-serif font-bold text-[#000731] text-sm mb-1">
                              {addr.recipientName}
                            </h4>
                            <p className="text-xs text-[#5A5D6B] font-light leading-relaxed">
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ''}
                              <br />
                              {addr.city}, {addr.state} - {addr.pincode}
                              <br />
                              Mobile: {addr.phone}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-[#000731]/10 text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAddrId(addr.id);
                                setAddrForm({
                                  addressType: (['HOME', 'WORK', 'OTHER'].includes(addr.addressType)
                                    ? addr.addressType
                                    : 'HOME') as 'HOME' | 'WORK' | 'OTHER',
                                  recipientName: addr.recipientName,
                                  phone: addr.phone,
                                  line1: addr.line1,
                                  line2: addr.line2 || '',
                                  city: addr.city,
                                  state: addr.state,
                                  pincode: addr.pincode,
                                  isDefault: addr.isDefault,
                                });
                                setAddrMsg(null);
                                setShowAddrForm(true);
                              }}
                              className="inline-flex items-center gap-1 text-[#000731] hover:text-[#B8976C] font-semibold cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await fetch(
                                    `/api/storefront/account/addresses/${addr.id}/default`,
                                    { method: 'PUT', credentials: 'include' }
                                  );
                                  const data = await res.json();
                                  if (res.ok && data.addresses) setAddresses(data.addresses);
                                }}
                                className="text-[#000731] hover:text-[#B8976C] font-semibold cursor-pointer"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`/api/storefront/account/addresses/${addr.id}`, {
                                  method: 'DELETE',
                                  credentials: 'include',
                                });
                                const data = await res.json();
                                if (res.ok && data.addresses) setAddresses(data.addresses);
                              }}
                              className="inline-flex items-center gap-1 text-rose-700 hover:underline ml-auto cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
                    <h2 className="font-serif text-xl font-medium text-[#000731]">
                      Patron Identity &amp; Skin Profile
                    </h2>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors cursor-pointer"
                    >
                      {savingProfile ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>

                  {profileMsg && (
                    <div
                      className={`p-3 rounded-sm text-xs flex items-center gap-2 ${
                        profileMsg.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{profileMsg.message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#5A5D6B]">
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        placeholder="Your full name"
                        className="w-full bg-white border border-[#000731]/15 p-2.5 rounded-sm text-[#000731]"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="10-digit mobile number"
                        className="w-full bg-white border border-[#000731]/15 p-2.5 rounded-sm text-[#000731]"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Verified Email
                      </label>
                      <input
                        type="text"
                        disabled
                        value={sessionEmail}
                        className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Primary Skin Concern
                      </label>
                      <input
                        type="text"
                        value={profileForm.skinConcern}
                        onChange={(e) => setProfileForm({ ...profileForm, skinConcern: e.target.value })}
                        placeholder="e.g. Dullness & radiance, Hydration"
                        className="w-full bg-white border border-[#000731]/15 p-2.5 rounded-sm text-[#000731]"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
