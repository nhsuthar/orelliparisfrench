'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Home,
  ExternalLink,
  Save,
  CheckCircle,
  XCircle,
  Mail,
  Trash2,
} from 'lucide-react';
import type { HomePageConfig, NewsletterSubscriber } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';
import VideoOptionsFields from '@/components/admin/VideoOptionsFields';

export default function AdminHomePage() {
  const [config, setConfig] = useState<HomePageConfig | null>(null);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [testingIg, setTestingIg] = useState(false);
  const [igTestResult, setIgTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'Homepage Sections & Newsletter | ORELLI PARIS Maison Admin';
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [cfgRes, subRes] = await Promise.all([
        fetch('/api/admin/settings?type=home_page', { cache: 'no-store' }),
        fetch('/api/admin/newsletter', { cache: 'no-store' }),
      ]);
      const [cfgData, subData] = await Promise.all([cfgRes.json(), subRes.json()]);
      if (cfgRes.ok && cfgData.success && cfgData.settings) {
        setConfig(cfgData.settings);
      } else {
        setFeedback({ type: 'error', message: cfgData.error || 'Failed to load homepage settings.' });
      }
      if (subRes.ok && subData.success && Array.isArray(subData.subscribers)) {
        setSubscribers(subData.subscribers);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error loading homepage settings.' });
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof HomePageConfig>(key: K, value: HomePageConfig[K]) => {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleTestInstagram = async () => {
    if (!config) return;
    setTestingIg(true);
    setIgTestResult(null);
    try {
      const res = await fetch('/api/admin/instagram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instagramFeedJsonUrl: config.instagramFeedJsonUrl || '',
          instagramAccountId: config.instagramAccountId || '',
          instagramAccessToken: config.instagramAccessToken || '',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIgTestResult({
          success: true,
          message: `Connected (${data.source}): fetched ${data.count} live post(s).`,
        });
      } else {
        setIgTestResult({
          success: false,
          message: data.error || `Instagram feed check failed (HTTP ${res.status}).`,
        });
      }
    } catch (err: any) {
      setIgTestResult({
        success: false,
        message: err?.message || 'Unable to test Instagram feed connection.',
      });
    } finally {
      setTestingIg(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setConfirmConfig({
      title: 'Save Homepage Sections',
      message: 'Confirm updating all homepage sections and media in MySQL?',
      confirmLabel: 'Save Homepage',
      onConfirm: async () => {
        setSaving(true);
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'home_page', ...config }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save homepage settings.');
          setConfig(data.settings);
          setFeedback({ type: 'success', message: 'All homepage sections saved to MySQL.' });
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Save failed.' });
        } finally {
          setSaving(false);
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDeleteSubscriber = (sub: NewsletterSubscriber) => {
    setConfirmConfig({
      title: 'Remove Subscriber',
      message: `Remove "${sub.email}" from the newsletter list?`,
      confirmLabel: 'Remove',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/newsletter?id=${encodeURIComponent(sub.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete subscriber.');
          setFeedback({ type: 'success', message: `Removed "${sub.email}".` });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Delete failed.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#000731]/10 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#000731]">
            Homepage Sections &amp; Media
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-0.5">
            Every hero video, editorial story block, policy banner, and newsletter setting on / is managed from MySQL.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
          >
            <span>View Homepage</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded text-xs flex items-center gap-2 font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {loading || !config ? (
        <div className="bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
          Loading homepage configuration from MySQL...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Hero Section */}
          <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-[#B8976C]" />
                <h2 className="font-serif text-xl font-bold text-[#000731]">1. Hero Video &amp; Overlay</h2>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save All Sections</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MediaUploader
                label="Hero Background Video (MP4)"
                value={config.heroVideoUrl}
                onChange={(url) => updateField('heroVideoUrl', url)}
                mediaType="video"
              />
              <MediaUploader
                label="Hero Poster Image"
                value={config.heroPosterUrl}
                onChange={(url) => updateField('heroPosterUrl', url)}
                mediaType="image"
              />
              <div className="md:col-span-2">
                <VideoOptionsFields
                  title="Hero Video Playback & Audio Options (Frontend)"
                  value={config.heroVideoOptions}
                  onChange={(next) => updateField('heroVideoOptions', next)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={config.heroHeading}
                  onChange={(e) => updateField('heroHeading', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Hero Subtitle
                </label>
                <input
                  type="text"
                  value={config.heroSubtitle}
                  onChange={(e) => updateField('heroSubtitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Hero CTA Label
                </label>
                <input
                  type="text"
                  value={config.heroCtaLabel}
                  onChange={(e) => updateField('heroCtaLabel', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Hero CTA Link
                </label>
                <input
                  type="text"
                  value={config.heroCtaHref}
                  onChange={(e) => updateField('heroCtaHref', e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* 2. Concerns & Collection Headers */}
          <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#000731] border-b border-[#000731]/10 pb-3">
              2. Concerns &amp; Collection Section Headers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Concerns Eyebrow
                </label>
                <input
                  type="text"
                  value={config.concernsEyebrow}
                  onChange={(e) => updateField('concernsEyebrow', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Concerns Heading
                </label>
                <input
                  type="text"
                  value={config.concernsHeading}
                  onChange={(e) => updateField('concernsHeading', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Concerns Intro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={config.concernsSubtitle}
                  onChange={(e) => updateField('concernsSubtitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Collection Eyebrow
                </label>
                <input
                  type="text"
                  value={config.collectionEyebrow}
                  onChange={(e) => updateField('collectionEyebrow', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Collection Heading
                </label>
                <input
                  type="text"
                  value={config.collectionHeading}
                  onChange={(e) => updateField('collectionHeading', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Collection Intro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={config.collectionSubtitle}
                  onChange={(e) => updateField('collectionSubtitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  &ldquo;All&rdquo; Filter Tab Label
                </label>
                <input
                  type="text"
                  value={config.collectionAllTabLabel}
                  onChange={(e) => updateField('collectionAllTabLabel', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Card Quick-Add Button Label
                </label>
                <input
                  type="text"
                  value={config.collectionAddToBagLabel}
                  onChange={(e) => updateField('collectionAddToBagLabel', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. Brand Story & Ingredients Edit */}
          <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#000731] border-b border-[#000731]/10 pb-3">
              3. Maison Story &amp; Ingredients Edit Blocks
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MediaUploader
                label="Below Hero Banner — Image (Square)"
                value={config.openingBannerLeftImageUrl || ''}
                onChange={(url) => updateField('openingBannerLeftImageUrl', url)}
                mediaType="image"
              />
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Below Hero Eyebrow
                </label>
                <input
                  type="text"
                  value={config.openingBannerEyebrow || ''}
                  onChange={(e) => updateField('openingBannerEyebrow', e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Below Hero Heading
                </label>
                <input
                  type="text"
                  value={config.openingBannerHeading || ''}
                  onChange={(e) => updateField('openingBannerHeading', e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Below Hero Description
                </label>
                <textarea
                  rows={3}
                  value={config.openingBannerBody || ''}
                  onChange={(e) => updateField('openingBannerBody', e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Below Hero Button Label
                </label>
                <input
                  type="text"
                  value={config.openingBannerCtaLabel || ''}
                  onChange={(e) => updateField('openingBannerCtaLabel', e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Below Hero Button Link
                </label>
                <input
                  type="text"
                  value={config.openingBannerCtaHref || ''}
                  onChange={(e) => updateField('openingBannerCtaHref', e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                />
              </div>
              <MediaUploader
                label="Brand Story Image"
                value={config.storyImageUrl}
                onChange={(url) => updateField('storyImageUrl', url)}
                mediaType="image"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Pair Eyebrow (After Collection)
                  </label>
                  <input
                    type="text"
                    value={config.editorialPairEyebrow ?? ''}
                    onChange={(e) => updateField('editorialPairEyebrow', e.target.value)}
                    placeholder="Campagne Parisienne"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Pair Heading (After Collection)
                  </label>
                  <input
                    type="text"
                    value={config.editorialPairHeading ?? ''}
                    onChange={(e) => updateField('editorialPairHeading', e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>
              <MediaUploader
                label="Editorial Zig-Zag Row 1 Image (Left)"
                value={config.editorialPairLeftImageUrl || ''}
                onChange={(url) => updateField('editorialPairLeftImageUrl', url)}
                mediaType="image"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3 border-l-2 border-[#E5E0D8]">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 1 Eyebrow (Right Text)
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow1Eyebrow ?? ''}
                    onChange={(e) => updateField('editorialRow1Eyebrow', e.target.value)}
                    placeholder="Luminous Ritual"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 1 Heading (Right Text)
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow1Heading ?? ''}
                    onChange={(e) => updateField('editorialRow1Heading', e.target.value)}
                    placeholder="Velvet Texture, Effortless Radiance"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 1 Body Copy
                  </label>
                  <textarea
                    rows={2}
                    value={config.editorialRow1Body ?? ''}
                    onChange={(e) => updateField('editorialRow1Body', e.target.value)}
                    placeholder="Rich yet weightless botanical actives melt on contact..."
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 1 Button Label
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow1CtaLabel ?? ''}
                    onChange={(e) => updateField('editorialRow1CtaLabel', e.target.value)}
                    placeholder="Discover Retinol Collagen"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 1 Button Link
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow1CtaHref ?? ''}
                    onChange={(e) => updateField('editorialRow1CtaHref', e.target.value)}
                    placeholder="/product/retinol-collagen"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>

              <MediaUploader
                label="Editorial Zig-Zag Row 2 Image (Right)"
                value={config.editorialPairRightImageUrl || ''}
                onChange={(url) => updateField('editorialPairRightImageUrl', url)}
                mediaType="image"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3 border-l-2 border-[#E5E0D8]">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 2 Eyebrow (Left Text)
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow2Eyebrow ?? ''}
                    onChange={(e) => updateField('editorialRow2Eyebrow', e.target.value)}
                    placeholder="Precision Application"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 2 Heading (Left Text)
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow2Heading ?? ''}
                    onChange={(e) => updateField('editorialRow2Heading', e.target.value)}
                    placeholder="Every Drop Formulated with Purpose"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 2 Body Copy
                  </label>
                  <textarea
                    rows={2}
                    value={config.editorialRow2Body ?? ''}
                    onChange={(e) => updateField('editorialRow2Body', e.target.value)}
                    placeholder="Delicate serum droplets infused with concentrated..."
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 2 Button Label
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow2CtaLabel ?? ''}
                    onChange={(e) => updateField('editorialRow2CtaLabel', e.target.value)}
                    placeholder="Explore the Elixir"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Editorial Row 2 Button Link
                  </label>
                  <input
                    type="text"
                    value={config.editorialRow2CtaHref ?? ''}
                    onChange={(e) => updateField('editorialRow2CtaHref', e.target.value)}
                    placeholder="/product/24k-gold-radiance-elixir-15-in-1-advanced-serum"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Campaign Pair Eyebrow (After Ritual)
                  </label>
                  <input
                    type="text"
                    value={config.campaignPairEyebrow || ''}
                    onChange={(e) => updateField('campaignPairEyebrow', e.target.value)}
                    placeholder="Campagne Parisienne"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Campaign Pair Heading (After Ritual)
                  </label>
                  <input
                    type="text"
                    value={config.campaignPairHeading || ''}
                    onChange={(e) => updateField('campaignPairHeading', e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>
              <MediaUploader
                label="Campaign Zig-Zag Row 1 Image (Left)"
                value={config.campaignPairLeftImageUrl || ''}
                onChange={(url) => updateField('campaignPairLeftImageUrl', url)}
                mediaType="image"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3 border-l-2 border-[#E5E0D8]">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 1 Eyebrow (Right Text)
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow1Eyebrow || ''}
                    onChange={(e) => updateField('campaignRow1Eyebrow', e.target.value)}
                    placeholder="Nocturnal Repair"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 1 Heading (Right Text)
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow1Heading || ''}
                    onChange={(e) => updateField('campaignRow1Heading', e.target.value)}
                    placeholder="Retinol Collagen Crème in Paris"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 1 Body Copy
                  </label>
                  <textarea
                    rows={2}
                    value={config.campaignRow1Body || ''}
                    onChange={(e) => updateField('campaignRow1Body', e.target.value)}
                    placeholder="Formulated in Paris with encapsulated retinol and plant collagen..."
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 1 Button Label
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow1CtaLabel || ''}
                    onChange={(e) => updateField('campaignRow1CtaLabel', e.target.value)}
                    placeholder="Discover Retinol Collagen"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 1 Button Link
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow1CtaHref || ''}
                    onChange={(e) => updateField('campaignRow1CtaHref', e.target.value)}
                    placeholder="/product/retinol-collagen"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>

              <MediaUploader
                label="Campaign Zig-Zag Row 2 Image (Right)"
                value={config.campaignPairRightImageUrl || ''}
                onChange={(url) => updateField('campaignPairRightImageUrl', url)}
                mediaType="image"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3 border-l-2 border-[#E5E0D8]">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 2 Eyebrow (Left Text)
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow2Eyebrow || ''}
                    onChange={(e) => updateField('campaignRow2Eyebrow', e.target.value)}
                    placeholder="Evening Ritual"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 2 Heading (Left Text)
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow2Heading || ''}
                    onChange={(e) => updateField('campaignRow2Heading', e.target.value)}
                    placeholder="Timeless Radiance by Candlelight"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 2 Body Copy
                  </label>
                  <textarea
                    rows={2}
                    value={config.campaignRow2Body || ''}
                    onChange={(e) => updateField('campaignRow2Body', e.target.value)}
                    placeholder="A sensorial nightly routine that envelops skin..."
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 2 Button Label
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow2CtaLabel || ''}
                    onChange={(e) => updateField('campaignRow2CtaLabel', e.target.value)}
                    placeholder="Explore the Ritual"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Row 2 Button Link
                  </label>
                  <input
                    type="text"
                    value={config.campaignRow2CtaHref || ''}
                    onChange={(e) => updateField('campaignRow2CtaHref', e.target.value)}
                    placeholder="/product/retinol-collagen"
                    className="w-full px-3 py-2 border border-[#D4CEC3] rounded text-sm"
                  />
                </div>
              </div>
              <MediaUploader
                label="Ingredients Edit Image"
                value={config.ingredientsImageUrl}
                onChange={(url) => updateField('ingredientsImageUrl', url)}
                mediaType="image"
              />
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Story Eyebrow
                </label>
                <input
                  type="text"
                  value={config.storyEyebrow}
                  onChange={(e) => updateField('storyEyebrow', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Story Heading
                </label>
                <input
                  type="text"
                  value={config.storyHeading}
                  onChange={(e) => updateField('storyHeading', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Story Paragraph 1
                </label>
                <textarea
                  rows={2}
                  value={config.storyParagraph1}
                  onChange={(e) => updateField('storyParagraph1', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Story Paragraph 2
                </label>
                <textarea
                  rows={2}
                  value={config.storyParagraph2}
                  onChange={(e) => updateField('storyParagraph2', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Story CTA Label &amp; URL
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.storyCtaLabel}
                    onChange={(e) => updateField('storyCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.storyCtaHref}
                    onChange={(e) => updateField('storyCtaHref', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ingredients Eyebrow &amp; Heading
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.ingredientsEyebrow}
                    onChange={(e) => updateField('ingredientsEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.ingredientsHeading}
                    onChange={(e) => updateField('ingredientsHeading', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ingredients Subtitle
                </label>
                <input
                  type="text"
                  value={config.ingredientsSubtitle}
                  onChange={(e) => updateField('ingredientsSubtitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ingredients CTA Label &amp; URL
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.ingredientsCtaLabel}
                    onChange={(e) => updateField('ingredientsCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.ingredientsCtaHref}
                    onChange={(e) => updateField('ingredientsCtaHref', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Ritual Video Section, Journal, Return Policy & Newsletter */}
          <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#000731] border-b border-[#000731]/10 pb-3">
              4. Ritual Banner, Journal Header, Return Policy &amp; Newsletter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MediaUploader
                label="Ritual Section Video (MP4)"
                value={config.ritualVideoUrl}
                onChange={(url) => updateField('ritualVideoUrl', url)}
                mediaType="video"
              />
              <MediaUploader
                label="Ritual Section Poster Image"
                value={config.ritualPosterUrl}
                onChange={(url) => updateField('ritualPosterUrl', url)}
                mediaType="image"
              />
              <div className="md:col-span-2">
                <VideoOptionsFields
                  title="Ritual Video Playback & Audio Options (Frontend)"
                  value={config.ritualVideoOptions}
                  onChange={(next) => updateField('ritualVideoOptions', next)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Instagram Section (Before Journal)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Eyebrow (@orelliparis)"
                    value={config.instagramEyebrow || ''}
                    onChange={(e) => updateField('instagramEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    placeholder="Heading (On Instagram)"
                    value={config.instagramHeading || ''}
                    onChange={(e) => updateField('instagramHeading', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Instagram Subtitle &amp; Button
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Subtitle"
                    value={config.instagramSubtitle || ''}
                    onChange={(e) => updateField('instagramSubtitle', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    placeholder="Follow @orelliparis"
                    value={config.instagramCtaLabel || ''}
                    onChange={(e) => updateField('instagramCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Live Instagram Feed JSON URL (Optional, e.g. Behold.so)
                </label>
                <input
                  type="text"
                  placeholder="https://feeds.behold.so/..."
                  value={config.instagramFeedJsonUrl || ''}
                  onChange={(e) => updateField('instagramFeedJsonUrl', e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Instagram Account ID (For EAA... Token)
                  </label>
                  <input
                    type="text"
                    placeholder="17841477395667503"
                    value={config.instagramAccountId || ''}
                    onChange={(e) => updateField('instagramAccountId', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Instagram Graph API Access Token (Optional)
                  </label>
                  <input
                    type="password"
                    placeholder="EAA... or IGQ... (or set INSTAGRAM_ACCESS_TOKEN in backend .env)"
                    value={config.instagramAccessToken || ''}
                    onChange={(e) => updateField('instagramAccessToken', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestInstagram}
                  disabled={testingIg}
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border border-[#000731]/25 text-[#000731] rounded-sm hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  {testingIg ? 'Testing Feed...' : 'Test Instagram Connection'}
                </button>
                {igTestResult && (
                  <span
                    className={`text-xs ${
                      igTestResult.success ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {igTestResult.message}
                  </span>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ritual Eyebrow &amp; Badge
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.ritualEyebrow}
                    onChange={(e) => updateField('ritualEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.ritualBadgeText}
                    onChange={(e) => updateField('ritualBadgeText', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ritual Heading
                </label>
                <input
                  type="text"
                  value={config.ritualHeading}
                  onChange={(e) => updateField('ritualHeading', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ritual Copy
                </label>
                <textarea
                  rows={2}
                  value={config.ritualBody}
                  onChange={(e) => updateField('ritualBody', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Ritual CTA Label &amp; URL
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.ritualCtaLabel}
                    onChange={(e) => updateField('ritualCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.ritualCtaHref}
                    onChange={(e) => updateField('ritualCtaHref', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#000731]/10">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Journal Eyebrow &amp; Heading
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.journalEyebrow}
                    onChange={(e) => updateField('journalEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.journalHeading}
                    onChange={(e) => updateField('journalHeading', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Journal Subtitle
                </label>
                <input
                  type="text"
                  value={config.journalSubtitle}
                  onChange={(e) => updateField('journalSubtitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Journal CTA Label &amp; URL
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.journalCtaLabel}
                    onChange={(e) => updateField('journalCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.journalCtaHref}
                    onChange={(e) => updateField('journalCtaHref', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#000731]/10">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Policy Eyebrow &amp; Heading
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={config.policyEyebrow}
                    onChange={(e) => updateField('policyEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.policyHeading}
                    onChange={(e) => updateField('policyHeading', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Policy Body ({'{email}'} uses support email) &amp; CTA
                </label>
                <textarea
                  rows={2}
                  value={config.policyBody}
                  onChange={(e) => updateField('policyBody', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm mb-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.policyCtaLabel}
                    onChange={(e) => updateField('policyCtaLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.policyCtaHref}
                    onChange={(e) => updateField('policyCtaHref', e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#000731]/10">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Newsletter Eyebrow &amp; Heading
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.newsletterEyebrow}
                    onChange={(e) => updateField('newsletterEyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.newsletterHeading}
                    onChange={(e) => updateField('newsletterHeading', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Newsletter Subtitle &amp; Button
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.newsletterSubtitle}
                    onChange={(e) => updateField('newsletterSubtitle', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    value={config.newsletterButtonLabel}
                    onChange={(e) => updateField('newsletterButtonLabel', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Success Message
                </label>
                <input
                  type="text"
                  value={config.newsletterSuccessMessage}
                  onChange={(e) => updateField('newsletterSuccessMessage', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#000731]/10 space-y-3">
              <h3 className="font-serif text-base font-bold text-[#000731]">
                Homepage SEO &amp; Social Share Metadata
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Homepage SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={config.metaTitle ?? ''}
                    onChange={(e) => updateField('metaTitle', e.target.value)}
                    placeholder="ORELLI PARIS — Glow, the French Way."
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    SEO Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={config.metaKeywords ?? ''}
                    onChange={(e) => updateField('metaKeywords', e.target.value)}
                    placeholder="French skincare, Orelli Paris, Korean skin science..."
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Homepage SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={config.metaDescription ?? ''}
                    onChange={(e) => updateField('metaDescription', e.target.value)}
                    placeholder="Skincare formulated in France, shaped by Korean skin science..."
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <MediaUploader
                    label="Homepage Social Share Image (OpenGraph / Twitter 1200x630)"
                    value={config.ogImageUrl ?? '/assets/og-share.png'}
                    onChange={(url) => updateField('ogImageUrl', url)}
                    mediaType="image"
                    placeholder="/assets/og-share.png"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#000731] hover:bg-[#B8976C] text-white px-6 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Homepage Settings'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Newsletter Subscribers */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-3">
        <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#B8976C]" />
            <h2 className="font-serif text-xl font-bold text-[#000731]">
              Newsletter Subscribers ({subscribers.length})
            </h2>
          </div>
        </div>
        {subscribers.length === 0 ? (
          <p className="text-xs text-[#8E909A]">No newsletter subscribers captured yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#000731]/10 text-[0.65rem] uppercase tracking-wider text-[#8E909A]">
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Subscribed At</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#000731]/10">
                {subscribers.map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-2.5 pr-4 font-medium text-[#000731]">{sub.email}</td>
                    <td className="py-2.5 pr-4 text-[#5A5D6B]">
                      {new Date(sub.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => handleDeleteSubscriber(sub)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                        title="Remove subscriber"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminConfirmModal
        config={confirmConfig}
        busy={confirmBusy}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
