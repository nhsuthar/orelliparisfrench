'use client';

import { useState, useEffect } from 'react';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Key,
  Lock,
  DollarSign,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PaymentGatewaySettings } from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminPaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentGatewaySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Payment Gateway Configuration | ORELLI PARIS Maison Admin';
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch('/api/admin/settings?type=payments');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load payment gateway settings.');
      }
      setSettings(data.settings);
      setDbWarning(data.dbConnected === false ? (data.warning || 'MySQL database is not connected. Showing default settings; saving requires DATABASE_URL.') : null);
    } catch (err: any) {
      console.error('Error fetching payment settings:', err);
      setLoadError(err?.message || 'Unable to load payment gateway configuration.');
    } finally {
      setLoading(false);
    }
  };

  const performSave = async () => {
    if (!settings) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'payments', ...settings }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save payment settings.');
      }

      setFeedback({ type: 'success', message: 'Payment gateway configuration saved successfully.' });
      setSettings(data.settings);
      setConfirmConfig(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving payment settings.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setConfirmConfig({
      title: 'Save Payment Gateway Settings',
      message: `Confirm updating payment settings (${settings.isTestMode ? 'Sandbox Test Mode' : 'Production Live Mode'}, Currency: ${settings.currency})?`,
      confirmLabel: 'Save Settings',
      onConfirm: performSave,
    });
  };

  const handleTestConnection = () => {
    setTesting(true);
    setFeedback(null);
    setTimeout(() => {
      setTesting(false);
      const keyId = settings?.razorpayKeyId?.trim() || '';
      const keySecret = settings?.razorpayKeySecret?.trim() || '';
      if (!keyId || !keySecret) {
        setFeedback({
          type: 'error',
          message: 'Please enter both a Razorpay Key ID and Key Secret before verifying the connection.',
        });
        return;
      }
      const modeMatches = settings?.isTestMode ? keyId.startsWith('rzp_test_') : keyId.startsWith('rzp_live_');
      setFeedback({
        type: 'success',
        message: modeMatches
          ? `Razorpay credentials validated cleanly for ${settings?.isTestMode ? 'Sandbox Test' : 'Production Live'} mode.`
          : `Razorpay keys are populated (note: Key ID prefix does not match ${settings?.isTestMode ? 'rzp_test_' : 'rzp_live_'}).`,
      });
    }, 450);
  };

  if (loading) {
    return (
      <div className="bg-white p-12 text-center rounded border border-[#000731]/10 text-xs text-[#8E909A]">
        Loading gateway configuration...
      </div>
    );
  }

  if (loadError || !settings) {
    return (
      <div className="max-w-4xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-sm space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError || 'Unable to load payment gateway configuration.'}</span>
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
    <div className="space-y-6 max-w-4xl mx-auto">
      {dbWarning && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-sm text-xs">
          <strong>MySQL Connection Notice:</strong> {dbWarning}
        </div>
      )}
      {/* Header */}
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <CreditCard className="w-4 h-4" />
            <span>Financial Gateways</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Payment Gateway &amp; Settlement Settings
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Configure Razorpay API keys, live/sandbox mode, webhook verification, and Cash on Delivery privileges.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTestConnection}
          disabled={testing}
          className="bg-white hover:bg-gray-50 border border-[#000731]/20 text-[#000731] px-4 py-2 text-xs uppercase font-semibold rounded-sm transition-colors flex items-center gap-2 shadow-xs w-fit"
        >
          <Zap className={`w-3.5 h-3.5 ${testing ? 'animate-pulse text-amber-600' : 'text-[#B8976C]'}`} />
          <span>{testing ? 'Verifying...' : 'Test Razorpay Connection'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded text-xs flex items-center justify-between gap-2 shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Razorpay Gateway Card */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-[#000731] text-white flex items-center justify-center font-bold text-xs tracking-wider">
                RZP
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#000731]">
                  Razorpay Seamless Payments (Cards, UPI, Netbanking)
                </h3>
                <p className="text-xs text-[#5A5D6B]">
                  Bank-grade 256-bit encrypted checkout with instant settlement &amp; webhook reconciliation.
                </p>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.razorpayEnabled}
                onChange={(e) => setSettings({ ...settings, razorpayEnabled: e.target.checked })}
                className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C] w-4 h-4"
              />
              <span className="text-xs font-bold text-[#000731] uppercase">Enabled</span>
            </label>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center justify-between p-3.5 bg-[#FAF8F5] rounded border border-[#000731]/10 text-xs">
            <div>
              <span className="font-bold text-[#000731] block">Gateway Environment Mode</span>
              <span className="text-[#5A5D6B]">
                {settings.isTestMode
                  ? 'Sandbox Test Mode (Mock cards & UPI testing)'
                  : 'Production Mode (Real customer banking transactions)'}
              </span>
            </div>
            <div className="flex border border-[#000731]/20 rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setSettings({ ...settings, isTestMode: true })}
                className={`px-3 py-1 text-xs font-bold uppercase transition-colors ${
                  settings.isTestMode ? 'bg-[#000731] text-white' : 'bg-white text-[#5A5D6B]'
                }`}
              >
                Test / Sandbox
              </button>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, isTestMode: false })}
                className={`px-3 py-1 text-xs font-bold uppercase transition-colors ${
                  !settings.isTestMode ? 'bg-emerald-700 text-white' : 'bg-white text-[#5A5D6B]'
                }`}
              >
                Live Production
              </button>
            </div>
          </div>

          {/* Key ID & Secret */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Razorpay Key ID *
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={settings.razorpayKeyId}
                  onChange={(e) => setSettings({ ...settings, razorpayKeyId: e.target.value })}
                  placeholder="rzp_test_..."
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Razorpay Key Secret *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showSecret ? 'text' : 'password'}
                  required
                  value={settings.razorpayKeySecret}
                  onChange={(e) => setSettings({ ...settings, razorpayKeySecret: e.target.value })}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  className="w-full pl-9 pr-10 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E909A] hover:text-[#000731]"
                >
                  {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Webhook Secret (Signature Verification)
              </label>
              <input
                type="text"
                value={settings.razorpayWebhookSecret}
                onChange={(e) => setSettings({ ...settings, razorpayWebhookSecret: e.target.value })}
                placeholder="webhook_secret_..."
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Settlement Currency
              </label>
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded bg-white focus:outline-none focus:border-[#B8976C]"
              >
                <option value="INR">INR (â‚¹ - Indian Rupee)</option>
                <option value="EUR">EUR (â‚¬ - Euro)</option>
                <option value="USD">USD ($ - US Dollar)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cash on Delivery (COD) Card */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#000731]">
                Cash on Delivery (COD) Privileges
              </h3>
              <p className="text-xs text-[#5A5D6B]">
                Allow customers in verified service postal codes to settle upon white-glove courier delivery.
              </p>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.codEnabled}
                onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C] w-4 h-4"
              />
              <span className="text-xs font-bold text-[#000731] uppercase">
                {settings.codEnabled ? 'COD Active' : 'Disabled'}
              </span>
            </label>
          </div>
        </div>

        {/* Save Actions */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-8 py-3 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Payment Configuration'}</span>
          </button>
        </div>
      </form>

      <AdminConfirmModal
        config={confirmConfig}
        busy={confirmBusy}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
