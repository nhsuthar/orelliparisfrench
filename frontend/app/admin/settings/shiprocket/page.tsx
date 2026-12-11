'use client';

import { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle,
  AlertCircle,
  Lock,
  Mail,
  Save,
} from 'lucide-react';
import { ShiprocketSettings } from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminShiprocketSettingsPage() {
  const [settings, setSettings] = useState<ShiprocketSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Shiprocket Logistics Configuration | ORELLI PARIS Maison Admin';
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch('/api/admin/settings?type=shiprocket');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load shiprocket settings.');
      }
      setSettings(data.settings);
      setDbWarning(
        data.dbConnected === false
          ? data.warning || 'MySQL database is not connected. Showing default settings; saving requires DATABASE_URL.'
          : null
      );
    } catch (err: any) {
      console.error('Error fetching shiprocket settings:', err);
      setLoadError(err?.message || 'Unable to load logistics configuration.');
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
        body: JSON.stringify({ type: 'shiprocket', ...settings }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save shiprocket settings.');
      }

      setFeedback({ type: 'success', message: 'Shiprocket logistics configuration updated successfully.' });
      setSettings(data.settings);
      setConfirmConfig(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving logistics settings.' });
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
      title: 'Save Shiprocket Configuration',
      message: `Confirm updating Shiprocket settings (Free Shipping ≥ ₹${settings.freeShippingThreshold}, Standard Fee: ₹${settings.standardShippingFee})?`,
      confirmLabel: 'Save Configuration',
      onConfirm: performSave,
    });
  };

  if (loading) {
    return (
      <div className="bg-white p-12 text-center rounded border border-[#000731]/10 text-xs text-[#8E909A]">
        Loading logistics configuration...
      </div>
    );
  }

  if (loadError || !settings) {
    return (
      <div className="max-w-4xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-sm space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError || 'Unable to load logistics configuration.'}</span>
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
            <Truck className="w-4 h-4" />
            <span>Air Express Logistics</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Shiprocket API &amp; Shipping Pricing
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Connect your Shiprocket API user and set checkout shipping fee rules. Pickup addresses and courier priorities are pulled from your Shiprocket account.
          </p>
        </div>

        <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded w-fit flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>Air Express Synced</span>
        </span>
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
        {/* Credentials & API Access */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Shiprocket API Authentication
            </h3>
            <span className="text-[0.7rem] text-[#8E909A] font-mono">REST v2 Protocol</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Account Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  placeholder="logistics@orelliparis.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Account Password / Security Token *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={settings.password}
                  onChange={(e) => setSettings({ ...settings, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
              Active Session / Bearer Token (Optional)
            </label>
            <input
              type="text"
              value={settings.token}
              onChange={(e) => setSettings({ ...settings, token: e.target.value })}
              placeholder="Leave blank to auto-authenticate using email & password"
              className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
            />
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoGenerateAwb}
                onChange={(e) => setSettings({ ...settings, autoGenerateAwb: e.target.checked })}
                className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C] w-4 h-4"
              />
              <span className="text-xs font-bold text-[#000731]">
                Automatically assign Shiprocket AWB upon verified checkout
              </span>
            </label>
          </div>
        </div>

        {/* Shipping Rates & Thresholds */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Shipping Pricing Rules
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Complimentary Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, freeShippingThreshold: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-xs font-bold border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <span className="text-[0.68rem] text-[#8E909A] mt-0.5 block">
                Orders &ge; this value receive free shipping.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Standard Shipping Fee Below Threshold (₹)
              </label>
              <input
                type="number"
                value={settings.standardShippingFee}
                onChange={(e) =>
                  setSettings({ ...settings, standardShippingFee: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-xs font-bold border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <span className="text-[0.68rem] text-[#8E909A] mt-0.5 block">
                Applied to orders below threshold.
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-8 py-3 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Logistics Configuration'}</span>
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
