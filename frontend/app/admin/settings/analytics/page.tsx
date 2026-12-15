'use client';

import { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
  Search,
  Activity,
} from 'lucide-react';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

interface AnalyticsFormState {
  gaMeasurementId: string;
  gtmContainerId: string;
  metaPixelId: string;
  googleSiteVerification: string;
}

export default function AdminAnalyticsSettingsPage() {
  const [form, setForm] = useState<AnalyticsFormState>({
    gaMeasurementId: '',
    gtmContainerId: '',
    metaPixelId: '',
    googleSiteVerification: '',
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch('/api/admin/settings?type=branding', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load analytics settings.');
      }
      setForm({
        gaMeasurementId: data.settings?.gaMeasurementId || '',
        gtmContainerId: data.settings?.gtmContainerId || '',
        metaPixelId: data.settings?.metaPixelId || '',
        googleSiteVerification: data.settings?.googleSiteVerification || '',
      });
      setDbWarning(
        data.dbConnected === false
          ? data.warning ||
              'MySQL database is not connected. Showing default settings; saving requires DATABASE_URL.'
          : null
      );
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load analytics settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Analytics & Tracking | ORELLI PARIS Maison Admin';
    fetchSettings();
  }, []);

  const performSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'branding',
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save analytics settings.');
      }

      setForm({
        gaMeasurementId: data.settings?.gaMeasurementId || '',
        gtmContainerId: data.settings?.gtmContainerId || '',
        metaPixelId: data.settings?.metaPixelId || '',
        googleSiteVerification: data.settings?.googleSiteVerification || '',
      });
      setFeedback({
        type: 'success',
        message: 'Analytics, pixel, and Search Console verification settings updated successfully.',
      });
      setConfirmConfig(null);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Error updating analytics settings.',
      });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmConfig({
      title: 'Save Analytics & Tracking Settings',
      message:
        'Confirm updating Google Analytics, Google Tag Manager, Meta Pixel, and Search Console verification settings on the live storefront?',
      confirmLabel: 'Save Analytics Settings',
      onConfirm: performSave,
    });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white p-12 text-center rounded border border-[#000731]/10 text-xs text-[#8E909A]">
        Loading analytics &amp; tracking settings...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-sm space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError}</span>
        </div>
        <button
          type="button"
          onClick={fetchSettings}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B8976C]">
            <BarChart3 className="w-4 h-4" />
            <span>Storefront Telemetry &amp; Verification</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731] mt-1">
            Analytics, Pixels &amp; Search Console
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Configure GA4, Google Tag Manager, Meta Pixel, and Google Search Console verification without editing code.
          </p>
        </div>

        <div className="bg-[#FAF8F5] border border-[#000731]/10 px-4 py-3 rounded-sm text-[11px] text-[#5A5D6B] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#000731]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B8976C]" />
            <span>ID-Only Safe Injection</span>
          </div>
          <div>Admin pages (/admin/*) are automatically excluded.</div>
        </div>
      </div>

      {dbWarning && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-sm text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span>{dbWarning}</span>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-sm border text-xs flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-gray-400 hover:text-gray-700"
          >
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-5">
          <div className="border-b border-[#000731]/10 pb-3">
            <h2 className="font-serif text-lg font-bold text-[#000731] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#B8976C]" />
              <span>Tracking IDs &amp; Marketing Pixels</span>
            </h2>
            <p className="text-xs text-[#5A5D6B] mt-0.5">
              Enter IDs only (never paste raw &lt;script&gt; tags). Leave any field blank to disable that integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Google Analytics 4 (GA4) Measurement ID
              </label>
              <input
                type="text"
                value={form.gaMeasurementId}
                onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Found in GA4 Admin → Data Streams → Web stream details.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Google Tag Manager (GTM) Container ID
              </label>
              <input
                type="text"
                value={form.gtmContainerId}
                onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value })}
                placeholder="GTM-XXXXXXX"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Optional: use if managing Google Ads, Clarity, or extra tags via GTM.
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Meta (Facebook / Instagram) Pixel ID
              </label>
              <input
                type="text"
                value={form.metaPixelId}
                onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
                placeholder="123456789012345"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Optional numeric Pixel ID from Meta Events Manager.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
          <div className="border-b border-[#000731]/10 pb-3">
            <h2 className="font-serif text-lg font-bold text-[#000731] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#B8976C]" />
              <span>Google Search Console Verification</span>
            </h2>
            <p className="text-xs text-[#5A5D6B] mt-0.5">
              Alternative to DNS verification — outputs <code>&lt;meta name=&quot;google-site-verification&quot;&gt;</code> on storefront pages.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
              Verification Token or Meta Tag
            </label>
            <input
              type="text"
              value={form.googleSiteVerification}
              onChange={(e) => setForm({ ...form, googleSiteVerification: e.target.value })}
              placeholder="Paste token or full <meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /> tag"
              className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
            />
          </div>
        </div>

        <div className="bg-[#FAF8F5] border border-[#000731]/10 rounded-sm p-5 space-y-2 text-xs text-[#5A5D6B]">
          <div className="font-semibold uppercase tracking-wider text-[#000731] text-[11px]">
            Automatic E-Commerce Funnel Events Sent to GA4 / GTM / Meta Pixel
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
            <li>
              <code className="text-[#000731] font-semibold">view_item</code> /{' '}
              <code>ViewContent</code> — Product detail page views
            </li>
            <li>
              <code className="text-[#000731] font-semibold">add_to_cart</code> /{' '}
              <code>AddToCart</code> — Adding items or rituals to bag
            </li>
            <li>
              <code className="text-[#000731] font-semibold">begin_checkout</code> /{' '}
              <code>InitiateCheckout</code> — Opening checkout with bag items
            </li>
            <li>
              <code className="text-[#000731] font-semibold">purchase</code> /{' '}
              <code>Purchase</code> — Confirmed INR orders (deduplicated per order)
            </li>
          </ul>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-8 py-3 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Analytics Settings'}</span>
          </button>
        </div>
      </form>

      <AdminConfirmModal
        config={confirmConfig}
        busy={saving}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
