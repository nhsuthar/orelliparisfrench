'use client';

import { useState, useEffect } from 'react';
import {
  Palette,
  CheckCircle,
  AlertCircle,
  Save,
  Image as ImageIcon,
  Sparkles,
  ExternalLink,
  Share2,
  Mail,
  Phone,
  MapPin,
  Megaphone,
  BarChart3,
} from 'lucide-react';
import { BrandingSettings, PdpCopySettings } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';
import VideoOptionsFields from '@/components/admin/VideoOptionsFields';

const LOGO_PRESETS = [
  { label: 'Original Dark Navy Emblem', url: '/assets/orelli-paris-logo.png' },
  { label: 'White Pure Crest', url: '/assets/logo-white.png' },
  { label: 'Dark Gold Atelier Logo', url: '/assets/logo-dark.png' },
  { label: 'Atelier Seal Crest', url: '/assets/logo-crop.png' },
];

const FAVICON_PRESETS = [
  { label: 'Standard Favicon', url: '/favicon.ico' },
  { label: 'Atelier Crest Emblem', url: '/assets/logo-crop.png' },
];

export default function AdminBrandingSettingsPage() {
  const [settings, setSettings] = useState<BrandingSettings | null>(null);
  const [pdpCopy, setPdpCopy] = useState<PdpCopySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Site Branding & Identity | ORELLI PARIS Maison Admin';
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const [res, pdpRes] = await Promise.all([
        fetch('/api/admin/settings?type=branding'),
        fetch('/api/admin/settings?type=pdp_copy'),
      ]);
      const data = await res.json();
      const pdpData = await pdpRes.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load brand identity controls.');
      }
      setSettings(data.settings);
      if (pdpRes.ok && pdpData.success && pdpData.settings) {
        setPdpCopy(pdpData.settings);
      }
      setDbWarning(data.dbConnected === false ? (data.warning || 'MySQL database is not connected. Showing default settings; saving requires DATABASE_URL.') : null);
    } catch (err: any) {
      console.error('Error fetching branding settings:', err);
      setLoadError(err?.message || 'Unable to load brand identity controls.');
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
        body: JSON.stringify({ type: 'branding', ...settings }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update branding settings.');
      }

      if (pdpCopy) {
        const pdpRes = await fetch('/api/admin/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'pdp_copy', ...pdpCopy }),
        });
        const pdpData = await pdpRes.json();
        if (!pdpRes.ok || !pdpData.success) {
          throw new Error(pdpData.error || 'Failed to update PDP shared copy settings.');
        }
        setPdpCopy(pdpData.settings);
      }

      setFeedback({ type: 'success', message: 'Maison brand identity, logo, favicon, and PDP shared copy updated successfully.' });
      setSettings(data.settings);
      setConfirmConfig(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error updating branding.' });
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
      title: 'Save Brand Identity Settings',
      message: `Confirm updating brand name "${settings.storeName}", logo, favicon, and announcement settings across the storefront?`,
      confirmLabel: 'Save Brand Identity',
      onConfirm: performSave,
    });
  };

  if (loading) {
    return (
      <div className="bg-white p-12 text-center rounded border border-[#000731]/10 text-xs text-[#8E909A]">
        Loading brand identity controls...
      </div>
    );
  }

  if (loadError || !settings) {
    return (
      <div className="max-w-4xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-sm space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError || 'Unable to load brand identity controls.'}</span>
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
            <Palette className="w-4 h-4" />
            <span>Visual Identity &amp; Assets</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Brand Identity, Logo &amp; Favicon Controls
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Change the storefront logo, browser favicon, announcement ribbon, concierge contacts, and official social media handles.
          </p>
        </div>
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
        {/* Logo & Favicon Card */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-5">
          <div className="border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Primary Brand Assets (Logo &amp; Favicon)
            </h3>
            <p className="text-xs text-[#5A5D6B]">
              Changes are reflected immediately across the Header, Footer, and Browser Tabs.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
              Storefront Site URL (Staging / Live Domain)
            </label>
            <input
              type="url"
              value={settings.siteUrl || ''}
              onChange={(e) => setSettings({ ...settings, siteUrl: e.target.value })}
              placeholder="https://orelliparis.com (leave blank to use NEXT_PUBLIC_SITE_URL or current host)"
              className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
            />
            <p className="text-[11px] text-[#8E909A] mt-1">
              Used for share link previews, canonicals, sitemaps, and emails. Leave empty to auto-detect from environment or request domain.
            </p>
          </div>

          {/* Logo Field & Upload Controls */}
          <div className="bg-[#FAF8F5]/80 p-4 rounded border border-[#000731]/10 space-y-3">
            <MediaUploader
              label="Storefront Logo (Image File Upload) *"
              value={settings.logoUrl}
              onChange={(url) => setSettings({ ...settings, logoUrl: url })}
              mediaType="logo"
              helpText="Primary brand identity emblem for header, footer, invoices, and packing slips. (PNG, SVG, WEBP)"
              placeholder="/assets/orelli-paris-logo.png"
            />
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#000731]/5">
              <span className="text-[0.65rem] text-[#8E909A] font-semibold uppercase">Presets:</span>
              {LOGO_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setSettings({ ...settings, logoUrl: p.url });
                    setFeedback({
                      type: 'success',
                      message: `Logo preset "${p.label}" selected — click Save Brand Identity to publish.`,
                    });
                  }}
                  className="text-[0.68rem] bg-white hover:bg-[#B8976C]/20 hover:text-[#000731] border border-[#000731]/10 px-2.5 py-0.5 rounded text-[#5A5D6B] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Favicon Field & Upload Controls */}
          <div className="bg-[#FAF8F5]/80 p-4 rounded border border-[#000731]/10 space-y-3">
            <MediaUploader
              label="Browser Favicon (Icon File Upload) *"
              value={settings.faviconUrl}
              onChange={(url) => setSettings({ ...settings, faviconUrl: url })}
              mediaType="favicon"
              helpText="Browser tab icon. Uploading automatically mirrors to /public/favicon.ico. (.ico, .png, .svg)"
              placeholder="/favicon.ico"
            />
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#000731]/5">
              <span className="text-[0.65rem] text-[#8E909A] font-semibold uppercase">Presets:</span>
              {FAVICON_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setSettings({ ...settings, faviconUrl: p.url });
                    setFeedback({
                      type: 'success',
                      message: `Favicon preset "${p.label}" selected — click Save Brand Identity to publish.`,
                    });
                  }}
                  className="text-[0.68rem] bg-white hover:bg-[#B8976C]/20 hover:text-[#000731] border border-[#000731]/10 px-2.5 py-0.5 rounded text-[#5A5D6B] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Brand Name & Announcement Bar */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Brand Metadata &amp; Announcement Ribbon
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Storefront Brand Name *
              </label>
              <input
                type="text"
                required
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Maison Tagline
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                Top Announcement Ribbon Text
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.announcementActive}
                  onChange={(e) => setSettings({ ...settings, announcementActive: e.target.checked })}
                  className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C] w-3.5 h-3.5"
                />
                <span className="text-[0.7rem] font-bold text-[#000731] uppercase">Ribbon Active</span>
              </label>
            </div>
            <input
              type="text"
              value={settings.announcementText}
              onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
              placeholder="Complimentary shipping on orders above ₹2,500 · Handcrafted in Paris"
              className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
            />
          </div>
        </div>

        {/* Concierge Contact Details & Social Channels */}
        <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
          <div className="border-b border-[#000731]/10 pb-3">
            <h3 className="font-serif text-lg font-bold text-[#000731]">
              Concierge Contact &amp; Social Channels
            </h3>
            <p className="text-xs text-[#5A5D6B]">
              Displayed in the boutique footer and order confirmation receipts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Concierge Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Concierge Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={settings.supportPhone}
                  onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
              Atelier Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={settings.addressLine}
                onChange={(e) => setSettings({ ...settings, addressLine: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Instagram URL
              </label>
              <input
                type="text"
                value={settings.socialInstagram}
                onChange={(e) => setSettings({ ...settings, socialInstagram: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Facebook URL
              </label>
              <input
                type="text"
                value={settings.socialFacebook}
                onChange={(e) => setSettings({ ...settings, socialFacebook: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                LinkedIn URL
              </label>
              <input
                type="text"
                value={settings.socialLinkedin}
                onChange={(e) => setSettings({ ...settings, socialLinkedin: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Product Detail Page Shared Copy */}
        {pdpCopy && (
          <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-[#000731] border-b border-[#000731]/10 pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B8976C]" />
              <span>Product Detail Page (PDP) Shared Copy</span>
            </h2>
            <p className="text-xs text-[#5A5D6B]">
              Controls the shared badges, trust seals, assistance links, and fallback Packaging &amp; Delivery copy across every product page.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Origin Badge Label
                </label>
                <input
                  type="text"
                  value={pdpCopy.originBadgeText}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, originBadgeText: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Delivery Perk Title
                </label>
                <input
                  type="text"
                  value={pdpCopy.deliveryPerkTitle}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, deliveryPerkTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Delivery Perk Description
                </label>
                <input
                  type="text"
                  value={pdpCopy.deliveryPerkText}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, deliveryPerkText: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Assistance Perk Title
                </label>
                <input
                  type="text"
                  value={pdpCopy.assistancePerkTitle}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, assistancePerkTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Assistance Link Label
                </label>
                <input
                  type="text"
                  value={pdpCopy.assistanceLinkLabel}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, assistanceLinkLabel: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Assistance Suffix Text
                </label>
                <input
                  type="text"
                  value={pdpCopy.assistanceSuffixText}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, assistanceSuffixText: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
                <div>
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Trust Seal 1
                  </label>
                  <input
                    type="text"
                    value={pdpCopy.trustSeal1}
                    onChange={(e) => setPdpCopy({ ...pdpCopy, trustSeal1: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Trust Seal 2
                  </label>
                  <input
                    type="text"
                    value={pdpCopy.trustSeal2}
                    onChange={(e) => setPdpCopy({ ...pdpCopy, trustSeal2: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Trust Seal 3
                  </label>
                  <input
                    type="text"
                    value={pdpCopy.trustSeal3}
                    onChange={(e) => setPdpCopy({ ...pdpCopy, trustSeal3: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Default Packaging &amp; Delivery Fallback Copy (supports {'{volume}'})
                </label>
                <textarea
                  rows={3}
                  value={pdpCopy.defaultPackagingDelivery}
                  onChange={(e) =>
                    setPdpCopy({ ...pdpCopy, defaultPackagingDelivery: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Ritual Eyebrow Prefix
                </label>
                <input
                  type="text"
                  value={pdpCopy.ritualEyebrowPrefix ?? 'The Orelli Ritual'}
                  onChange={(e) =>
                    setPdpCopy({ ...pdpCopy, ritualEyebrowPrefix: e.target.value })
                  }
                  placeholder="The Orelli Ritual"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Ritual Section Heading
                </label>
                <input
                  type="text"
                  value={pdpCopy.ritualSectionTitle ?? 'Its place in your ritual'}
                  onChange={(e) =>
                    setPdpCopy({ ...pdpCopy, ritualSectionTitle: e.target.value })
                  }
                  placeholder="Its place in your ritual"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Two Questions Eyebrow
                </label>
                <input
                  type="text"
                  value={pdpCopy.faqEyebrow ?? 'Before You Choose'}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, faqEyebrow: e.target.value })}
                  placeholder="Before You Choose"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Two Questions Heading
                </label>
                <input
                  type="text"
                  value={pdpCopy.faqSectionTitle ?? 'Two questions'}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, faqSectionTitle: e.target.value })}
                  placeholder="Two questions"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Customer Reviews Eyebrow
                </label>
                <input
                  type="text"
                  value={pdpCopy.reviewsEyebrow ?? 'Orelli Paris · Verified Feedback'}
                  onChange={(e) => setPdpCopy({ ...pdpCopy, reviewsEyebrow: e.target.value })}
                  placeholder="Orelli Paris · Verified Feedback"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  PDP Customer Reviews Heading
                </label>
                <input
                  type="text"
                  value={pdpCopy.reviewsSectionTitle ?? 'Customer reviews'}
                  onChange={(e) =>
                    setPdpCopy({ ...pdpCopy, reviewsSectionTitle: e.target.value })
                  }
                  placeholder="Customer reviews"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>

              <div className="md:col-span-2 pt-3 border-t border-[#000731]/10">
                <VideoOptionsFields
                  title="Product Page Video Playback & Audio Options (Frontend)"
                  description="Controls how Product Demonstration and Below-Gallery videos behave on product pages."
                  value={pdpCopy.productVideoOptions}
                  onChange={(next) => setPdpCopy({ ...pdpCopy, productVideoOptions: next })}
                />
              </div>

              <div className="md:col-span-2 pt-3 border-t border-[#000731]/10 space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#000731] block">
                  House Formulation &amp; Safety Standards Bar (Shown on PDP &amp; Homepage)
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {(pdpCopy.formulationStandards || []).map((std, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-[#FAF8F5] p-2.5 rounded border border-[#000731]/10"
                    >
                      <input
                        type="text"
                        value={std.icon}
                        onChange={(e) => {
                          const next = [...(pdpCopy.formulationStandards || [])];
                          next[idx] = { ...std, icon: e.target.value };
                          setPdpCopy({ ...pdpCopy, formulationStandards: next });
                        }}
                        placeholder="ph-flask"
                        className="w-28 px-2 py-1.5 text-[0.7rem] font-mono border border-[#000731]/15 rounded bg-white"
                      />
                      <input
                        type="text"
                        value={std.label}
                        onChange={(e) => {
                          const next = [...(pdpCopy.formulationStandards || [])];
                          next[idx] = { ...std, label: e.target.value };
                          setPdpCopy({ ...pdpCopy, formulationStandards: next });
                        }}
                        placeholder="Badge label"
                        className="flex-1 px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                      />
                      <label className="flex items-center gap-1 text-[0.7rem] text-[#000731] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={std.isActive !== false}
                          onChange={(e) => {
                            const next = [...(pdpCopy.formulationStandards || [])];
                            next[idx] = { ...std, isActive: e.target.checked };
                            setPdpCopy({ ...pdpCopy, formulationStandards: next });
                          }}
                          className="accent-[#000731]"
                        />
                        <span>Show</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 6: Storefront Page & Editorial Eyebrows */}
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#000731] border-b border-[#000731]/10 pb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B8976C]" />
            <span>Page &amp; Editorial Eyebrows</span>
          </h2>
          <p className="text-xs text-[#5A5D6B]">
            Customize the eyebrow labels shown across Journal, Contact, FAQ, CMS Policy Pages, and Order Confirmation.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs / Journal Hero Eyebrow
              </label>
              <input
                type="text"
                value={settings.blogsHeroEyebrow ?? "L'Atelier Journal · Skincare Science"}
                onChange={(e) => setSettings({ ...settings, blogsHeroEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs / Journal Hero Title
              </label>
              <input
                type="text"
                value={settings.blogsHeroHeading ?? 'Reflections on beauty & formulation.'}
                onChange={(e) => setSettings({ ...settings, blogsHeroHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs / Journal Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={
                  settings.blogsHeroSubtitle ??
                  'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.'
                }
                onChange={(e) => setSettings({ ...settings, blogsHeroSubtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs Newsletter Eyebrow
              </label>
              <input
                type="text"
                value={settings.blogsNewsletterEyebrow ?? 'Atelier Correspondence'}
                onChange={(e) =>
                  setSettings({ ...settings, blogsNewsletterEyebrow: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs Newsletter Heading
              </label>
              <input
                type="text"
                value={settings.blogsNewsletterHeading ?? 'Receive our clinical dossiers.'}
                onChange={(e) =>
                  setSettings({ ...settings, blogsNewsletterHeading: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blogs Newsletter Subtitle
              </label>
              <textarea
                rows={2}
                value={
                  settings.blogsNewsletterSubtitle ??
                  'Subscribe for considered notes on French cellular beauty, ingredient breakthroughs, and private release invitations.'
                }
                onChange={(e) =>
                  setSettings({ ...settings, blogsNewsletterSubtitle: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Article Recommended Solutions Eyebrow
              </label>
              <input
                type="text"
                value={settings.blogDetailSolutionsEyebrow ?? 'Targeted Solutions'}
                onChange={(e) =>
                  setSettings({ ...settings, blogDetailSolutionsEyebrow: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Article Recommended Solutions Heading
              </label>
              <input
                type="text"
                value={
                  settings.blogDetailSolutionsHeading ?? 'Recommended Formulations in this Ritual'
                }
                onChange={(e) =>
                  setSettings({ ...settings, blogDetailSolutionsHeading: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Article Related Reading Eyebrow
              </label>
              <input
                type="text"
                value={settings.blogDetailRelatedEyebrow ?? 'Further Reading'}
                onChange={(e) =>
                  setSettings({ ...settings, blogDetailRelatedEyebrow: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Article Related Reading Heading
              </label>
              <input
                type="text"
                value={settings.blogDetailRelatedHeading ?? 'Related Formulation Dossiers'}
                onChange={(e) =>
                  setSettings({ ...settings, blogDetailRelatedHeading: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Page Eyebrow
              </label>
              <input
                type="text"
                value={settings.contactEyebrow ?? 'Customer care'}
                onChange={(e) => setSettings({ ...settings, contactEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Page Title
              </label>
              <input
                type="text"
                value={settings.contactHeading ?? 'Contact Orelli Paris'}
                onChange={(e) => setSettings({ ...settings, contactHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Form Heading
              </label>
              <input
                type="text"
                value={settings.contactFormHeading ?? 'How can we help?'}
                onChange={(e) => setSettings({ ...settings, contactFormHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Page Subtitle
              </label>
              <input
                type="text"
                value={
                  settings.contactSubtitle ??
                  'For help choosing a formula, finding an order, or speaking with the house about press and partnerships, write to our team.'
                }
                onChange={(e) => setSettings({ ...settings, contactSubtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                FAQs Page Eyebrow
              </label>
              <input
                type="text"
                value={settings.faqsEyebrow ?? 'Customer care'}
                onChange={(e) => setSettings({ ...settings, faqsEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                FAQs Page Title
              </label>
              <input
                type="text"
                value={settings.faqsHeading ?? 'Questions about Orelli Paris'}
                onChange={(e) => setSettings({ ...settings, faqsHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                FAQs Page Subtitle
              </label>
              <input
                type="text"
                value={
                  settings.faqsSubtitle ??
                  'Guidance on choosing a formula, placing an order, and caring for your Orelli Paris skincare.'
                }
                onChange={(e) => setSettings({ ...settings, faqsSubtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                CMS Pages Eyebrow (Shipping, Privacy, Terms, etc.)
              </label>
              <input
                type="text"
                value={settings.cmsPageEyebrow ?? 'Orelli Paris · Atelier'}
                onChange={(e) => setSettings({ ...settings, cmsPageEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Order Confirmation Eyebrow
              </label>
              <input
                type="text"
                value={settings.orderConfirmationEyebrow ?? 'Orelli Paris'}
                onChange={(e) =>
                  setSettings({ ...settings, orderConfirmationEyebrow: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
          </div>
        </div>

        {/* Section 7: Site-Wide & Page SEO Settings */}
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#000731] border-b border-[#000731]/10 pb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B8976C]" />
            <span>Page &amp; Site-Wide SEO Metadata</span>
          </h2>
          <p className="text-xs text-[#5A5D6B]">
            Customize default social share imagery and SEO meta titles &amp; descriptions for Blog, FAQ, Contact, and Affiliate pages.
          </p>

          <MediaUploader
            label="Default Social Share Image (OpenGraph / Twitter 1200x630)"
            value={settings.defaultOgImageUrl ?? '/assets/og-share.png'}
            onChange={(url) => setSettings({ ...settings, defaultOgImageUrl: url })}
            mediaType="image"
            placeholder="/assets/og-share.png"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Page (/blog) SEO Title
              </label>
              <input
                type="text"
                value={settings.blogSeoTitle ?? 'Blog & Formulation Dossiers'}
                onChange={(e) => setSettings({ ...settings, blogSeoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Blog Page SEO Description
              </label>
              <input
                type="text"
                value={
                  settings.blogSeoDescription ??
                  'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.'
                }
                onChange={(e) => setSettings({ ...settings, blogSeoDescription: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                FAQ Page (/faq) SEO Title
              </label>
              <input
                type="text"
                value={settings.faqSeoTitle ?? 'Questions About Orelli Paris — FAQs'}
                onChange={(e) => setSettings({ ...settings, faqSeoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                FAQ Page SEO Description
              </label>
              <input
                type="text"
                value={
                  settings.faqSeoDescription ??
                  'Guidance on choosing an Orelli Paris formula, placing an order, delivery timelines, and caring for your skincare.'
                }
                onChange={(e) => setSettings({ ...settings, faqSeoDescription: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Page (/contact) SEO Title
              </label>
              <input
                type="text"
                value={settings.contactSeoTitle ?? 'Contact Orelli Paris — Customer Care'}
                onChange={(e) => setSettings({ ...settings, contactSeoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Contact Page SEO Description
              </label>
              <input
                type="text"
                value={
                  settings.contactSeoDescription ??
                  'Write to Orelli Paris for help choosing a formula, tracking an order, or speaking with the house about press and partnerships.'
                }
                onChange={(e) =>
                  setSettings({ ...settings, contactSeoDescription: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Affiliate Page (/affiliate-program) SEO Title
              </label>
              <input
                type="text"
                value={settings.affiliateSeoTitle ?? 'Affiliate Partner Program'}
                onChange={(e) => setSettings({ ...settings, affiliateSeoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Affiliate Page SEO Description
              </label>
              <input
                type="text"
                value={
                  settings.affiliateSeoDescription ??
                  'Join the Orelli Paris Affiliate Partner Program and share French-Korean active skincare with your community.'
                }
                onChange={(e) =>
                  setSettings({ ...settings, affiliateSeoDescription: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
              />
            </div>
          </div>
        </div>

        {/* Section 8: Analytics, Pixels & Search Console */}
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#000731] border-b border-[#000731]/10 pb-2 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#B8976C]" />
            <span>Analytics, Pixels &amp; Search Console</span>
          </h2>
          <p className="text-xs text-[#5A5D6B]">
            Enter tracking IDs only (never paste raw &lt;script&gt; tags). Scripts automatically skip Admin pages and emit storefront e-commerce events (product views, add to bag, checkout start, and confirmed INR purchases).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Google Analytics 4 (GA4) Measurement ID
              </label>
              <input
                type="text"
                value={settings.gaMeasurementId ?? ''}
                onChange={(e) => setSettings({ ...settings, gaMeasurementId: e.target.value })}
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
                value={settings.gtmContainerId ?? ''}
                onChange={(e) => setSettings({ ...settings, gtmContainerId: e.target.value })}
                placeholder="GTM-XXXXXXX"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Optional: use if managing Google Ads, Clarity, or extra tags via GTM.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Meta (Facebook / Instagram) Pixel ID
              </label>
              <input
                type="text"
                value={settings.metaPixelId ?? ''}
                onChange={(e) => setSettings({ ...settings, metaPixelId: e.target.value })}
                placeholder="123456789012345"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Optional numeric Pixel ID from Meta Events Manager.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Google Search Console Verification Code
              </label>
              <input
                type="text"
                value={settings.googleSiteVerification ?? ''}
                onChange={(e) =>
                  setSettings({ ...settings, googleSiteVerification: e.target.value })
                }
                placeholder="Paste verification token or full <meta> tag"
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
              <p className="text-[11px] text-[#8E909A] mt-1">
                Outputs &lt;meta name=&quot;google-site-verification&quot;&gt; in the storefront head.
              </p>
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
            <span>{saving ? 'Saving...' : 'Save Brand Identity'}</span>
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
