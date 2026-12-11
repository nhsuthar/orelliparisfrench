'use client';

import { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle,
  AlertCircle,
  Key,
  Lock,
  Mail,
  MapPin,
  Save,
  Zap,
  Package,
  Layers,
  ArrowRight,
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

  // Live Pincode Checker Sandbox
  const [testPincode, setTestPincode] = useState('110001');
  const [testResult, setTestResult] = useState<any | null>(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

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
      setDbWarning(data.dbConnected === false ? (data.warning || 'MySQL database is not connected. Showing default settings; saving requires DATABASE_URL.') : null);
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
      message: `Confirm updating Shiprocket logistics settings (Origin Pincode: ${settings.pickupPincode})?`,
      confirmLabel: 'Save Configuration',
      onConfirm: performSave,
    });
  };

  const handleTestPincode = async () => {
    if (!testPincode || !/^\d{6}$/.test(testPincode.trim())) {
      setFeedback({ type: 'error', message: 'Please enter a valid 6-digit Indian postal code.' });
      return;
    }

    setCheckingPincode(true);
    setTestResult(null);
    setFeedback(null);

    try {
      const res = await fetch(`/api/shiprocket/pincode?pincode=${encodeURIComponent(testPincode.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Pincode check failed.');
      }
      setTestResult(data);
      setFeedback({
        type: data.serviceable ? 'success' : 'error',
        message: data.serviceable
          ? `Pincode ${testPincode.trim()} verified serviceable (${data.estimatedDays || '2-3 Business Days'})${data.simulated ? ' [Simulated fallback — configure live Shiprocket email/password]' : ' [Live Shiprocket API]'}.`
          : `Pincode ${testPincode.trim()} is currently not serviceable${data.simulated ? ' [Simulated]' : ' [Live Shiprocket API]'}.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Unable to verify pincode serviceability.' });
    } finally {
      setCheckingPincode(false);
    }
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
            Shiprocket API &amp; Consignment Controls
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Automate AWB code generation, origin warehouse dispatch routing, shipping fee rules, and courier priorities.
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
              Active Session / Bearer Token
            </label>
            <input
              type="text"
              value={settings.token}
              onChange={(e) => setSettings({ ...settings, token: e.target.value })}
              placeholder="sr_live_token_..."
              className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
            />
          </div>
        </div>

        {/* Origin Warehouse & Courier Priorities */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Dispatch Hub &amp; Courier Priorities
            </h3>
            <p className="text-xs text-[#5A5D6B]">
              Primary origin point for calculating air courier transit times and serviceability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Pickup Origin Postal Code (Pincode) *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={settings.pickupPincode}
                  onChange={(e) => setSettings({ ...settings, pickupPincode: e.target.value })}
                  placeholder="400001"
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Default Warehouse / Hub Name
              </label>
              <input
                type="text"
                value={settings.defaultWarehouse}
                onChange={(e) => setSettings({ ...settings, defaultWarehouse: e.target.value })}
                placeholder="ORELLI Mumbai Atelier Hub"
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Preferred Air Express Courier Partner
              </label>
              <select
                value={settings.preferredCourier}
                onChange={(e) => setSettings({ ...settings, preferredCourier: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded bg-white focus:outline-none focus:border-[#B8976C]"
              >
                <option value="BlueDart Air Express">BlueDart Air Express (Fastest)</option>
                <option value="Delhivery Priority Air">Delhivery Priority Air</option>
                <option value="Shadowfax Air">Shadowfax Air Express</option>
                <option value="Xpressbees Priority">Xpressbees Priority</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoGenerateAwb}
                  onChange={(e) => setSettings({ ...settings, autoGenerateAwb: e.target.checked })}
                  className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C] w-4 h-4"
                />
                <span className="text-xs font-bold text-[#000731]">
                  Automatically generate Shiprocket AWB upon verified checkout
                </span>
              </label>
            </div>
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
                Orders &ge; this value receive free BlueDart air shipping.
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

        {/* Live Serviceability Sandbox */}
        <div className="bg-[#FAF8F5] p-6 rounded-sm border border-[#B8976C]/30 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#000731] uppercase tracking-wider">
            <Zap className="w-4 h-4 text-[#B8976C]" />
            <span>Test Destination Serviceability Sandbox</span>
          </div>
          <p className="text-xs text-[#5A5D6B]">
            Simulate a customer entering a 6-digit postal code on the PDP to verify delivery timelines.
          </p>

          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              maxLength={6}
              value={testPincode}
              onChange={(e) => setTestPincode(e.target.value)}
              placeholder="e.g. 110001"
              className="flex-1 px-3 py-1.5 text-xs font-mono border border-[#000731]/20 rounded bg-white"
            />
            <button
              type="button"
              onClick={handleTestPincode}
              disabled={checkingPincode}
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-1.5 text-xs uppercase font-bold tracking-wider rounded transition-colors disabled:opacity-50"
            >
              {checkingPincode ? 'Checking...' : 'Check Route'}
            </button>
          </div>

          {testResult && (
            <div className="mt-2 p-3 bg-white rounded border border-[#000731]/10 text-xs text-[#000731]">
              <div
                className={`flex items-center gap-1.5 font-bold ${
                  testResult.serviceable ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {testResult.serviceable ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>
                  {testResult.serviceable
                    ? `Serviceable Destination (${testResult.city || 'Metro Hub'})`
                    : 'Not Serviceable'}
                </span>
              </div>
              {testResult.serviceable && (
                <div className="text-[0.7rem] text-[#5A5D6B] mt-1">
                  Estimated Delivery: {testResult.estimatedDays || '2-3 Business Days'} via{' '}
                  {testResult.couriers?.[0]?.name || testResult.courier || settings.preferredCourier}.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-8 py-3 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Logistics Configuration'}</span>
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
