'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Save,
  X,
} from 'lucide-react';
import { RitualsPageConfig, StoreProduct, StoreRitual } from '@/lib/types';
import { formatEur } from '@/lib/currency';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminRitualsPage() {
  const [rituals, setRituals] = useState<StoreRitual[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [pageConfig, setPageConfig] = useState<RitualsPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingRitual, setEditingRitual] = useState<
    (Partial<StoreRitual> & { productIds?: string[] }) | null
  >(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Rituals & Combo Bundles | ORELLI PARIS Maison Admin';
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ritRes, prodRes] = await Promise.all([
        fetch('/api/admin/rituals', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
      ]);
      const ritData = await ritRes.json();
      const prodData = await prodRes.json();
      if (ritRes.ok && ritData.success) {
        setRituals(ritData.rituals || []);
        if (ritData.pageConfig) setPageConfig(ritData.pageConfig);
      } else {
        setFeedback({ type: 'error', message: ritData.error || 'Failed to load rituals.' });
      }
      if (prodRes.ok && prodData.success) {
        setProducts(prodData.products || []);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Network error loading rituals.' });
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setIsNew(true);
    setEditingRitual({
      name: '',
      slug: '',
      tagline: '',
      description: '',
      imageUrl: '/assets/combo-advanced-repair.png',
      bundlePrice: 4495,
      originalTotalPrice: 4600,
      savingsAmount: 105,
      filterCategory: pageConfig?.filterTabs?.[0]?.value || 'Texture & Renewal',
      isActive: true,
      productIds: products.slice(0, 2).map((p) => p.id),
    });
  };

  const openEdit = (r: StoreRitual) => {
    setIsNew(false);
    setEditingRitual({
      ...r,
      productIds: r.items.map((it) => it.productId),
    });
  };

  const performSave = async () => {
    if (!editingRitual?.name) return;
    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/rituals', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingRitual),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save ritual.');
      setFeedback({
        type: 'success',
        message: `Ritual "${data.ritual.name}" ${isNew ? 'created' : 'updated'} cleanly.`,
      });
      setEditingRitual(null);
      setConfirmConfig(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error saving ritual.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRitual?.name) return;
    setConfirmConfig({
      title: isNew ? 'Create Ritual Bundle' : 'Save Ritual Changes',
      message: isNew
        ? `Confirm creating ritual "${editingRitual.name}" in the database?`
        : `Confirm saving updates to "${editingRitual.name}"?`,
      confirmLabel: isNew ? 'Create Ritual' : 'Save Changes',
      onConfirm: performSave,
    });
  };

  const handleToggleActive = (r: StoreRitual) => {
    setConfirmConfig({
      title: r.isActive ? 'Deactivate Ritual' : 'Activate Ritual',
      message: `${r.isActive ? 'Hide' : 'Publish'} "${r.name}" on the storefront?`,
      confirmLabel: r.isActive ? 'Hide Ritual' : 'Activate Ritual',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/rituals', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: r.id, isActive: !r.isActive }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Update failed.');
          setFeedback({ type: 'success', message: `Updated status for "${r.name}".` });
          loadData();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error updating ritual.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDelete = (id: string, name: string) => {
    setConfirmConfig({
      title: 'Delete Ritual Bundle',
      message: `Permanently delete "${name}"?`,
      confirmLabel: 'Delete Ritual',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/rituals?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed.');
          setFeedback({ type: 'success', message: `Removed ritual "${name}".` });
          loadData();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting ritual.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const toggleProductId = (pid: string) => {
    if (!editingRitual) return;
    const current = editingRitual.productIds || [];
    const next = current.includes(pid) ? current.filter((id) => id !== pid) : [...current, pid];
    setEditingRitual({ ...editingRitual, productIds: next });
  };

  const handleSavePageConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageConfig) return;
    setConfirmConfig({
      title: 'Save /rituals Page Copy',
      message: 'Confirm saving hero, labels, and bottom guidance banner copy for /rituals?',
      confirmLabel: 'Save Page Copy',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'rituals_page', ...pageConfig }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save copy.');
          setPageConfig(data.settings);
          setFeedback({ type: 'success', message: 'Updated /rituals page copy in MySQL.' });
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving /rituals copy.' });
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
            Rituals &amp; Curated Combos
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-0.5">
            Manage combo ritual sets shown on /rituals and across Product Detail Pages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/rituals"
            target="_blank"
            className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
          >
            <span>View Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={openAdd}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Ritual</span>
          </button>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
            Loading rituals from MySQL...
          </div>
        ) : rituals.length === 0 ? (
          <div className="col-span-full bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
            No rituals configured yet.
          </div>
        ) : (
          rituals.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4">
                <img
                  src={r.imageUrl || '/assets/combo-advanced-repair.png'}
                  alt={r.name}
                  className="w-24 h-24 object-contain bg-[#FAF8F5] border border-[#000731]/10 rounded p-2 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.65rem] uppercase font-bold tracking-wider text-[#B8976C]">
                      {r.filterCategory || 'Ritual'}
                    </span>
                    <button
                      onClick={() => handleToggleActive(r)}
                      className={`px-2 py-0.5 rounded text-[0.62rem] font-bold uppercase ${
                        r.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {r.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#000731] mt-0.5">{r.name}</h3>
                  <p className="text-xs text-[#5A5D6B] mt-1 line-clamp-2">{r.description}</p>
                  <div className="mt-2 text-xs font-bold text-[#000731]">
                    {formatEur(r.bundlePrice)}{' '}
                    <span className="font-normal text-[#8E909A]">
                      ({r.items.length} formulas)
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#000731]/10 pt-3 flex items-center justify-between gap-2">
                <div className="text-[0.7rem] text-[#5A5D6B] truncate">
                  {r.items.map((it) => it.name).join(' · ') || 'No products linked'}
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => openEdit(r)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#000731] border border-[#000731]/15 hover:bg-gray-50 rounded flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(r.id, r.name)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    title="Delete ritual"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* /rituals Page Hero, Card Labels & Bottom Banner Copy Editor */}
      {pageConfig && (
        <form
          onSubmit={handleSavePageConfig}
          className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#000731]/10 pb-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#000731]">
                /rituals Page Hero, Button Labels &amp; Guidance Copy
              </h2>
              <p className="text-xs text-[#5A5D6B]">
                Every headline, button label, and bottom routine guidance banner on /rituals is stored in MySQL (`rituals_page`).
              </p>
            </div>
            <button
              type="submit"
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold rounded-sm flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Page Copy</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Eyebrow
              </label>
              <input
                type="text"
                value={pageConfig.heroEyebrow}
                onChange={(e) => setPageConfig({ ...pageConfig, heroEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Heading
              </label>
              <input
                type="text"
                value={pageConfig.heroHeading}
                onChange={(e) => setPageConfig({ ...pageConfig, heroHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div className="md:col-span-2">
              <MediaUploader
                label="Hero Image (Beside Heading, Square)"
                value={pageConfig.heroImageUrl || ''}
                onChange={(url) => setPageConfig({ ...pageConfig, heroImageUrl: url })}
                mediaType="image"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={pageConfig.heroSubtitle}
                onChange={(e) => setPageConfig({ ...pageConfig, heroSubtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2 border-t border-[#000731]/5">
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                All Tab Label
              </label>
              <input
                type="text"
                value={pageConfig.allTabLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, allTabLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                Includes Title
              </label>
              <input
                type="text"
                value={pageConfig.insideTitleLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, insideTitleLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                Explore Label
              </label>
              <input
                type="text"
                value={pageConfig.exploreLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, exploreLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                Add Button Label
              </label>
              <input
                type="text"
                value={pageConfig.addToBagLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, addToBagLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                Buy Button Label
              </label>
              <input
                type="text"
                value={pageConfig.buyNowLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, buyNowLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#000731]/10">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Rituals Page SEO Meta Title
              </label>
              <input
                type="text"
                value={pageConfig.metaTitle ?? ''}
                onChange={(e) => setPageConfig({ ...pageConfig, metaTitle: e.target.value })}
                placeholder="Skincare Rituals & Curated Routine Sets"
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Rituals Page SEO Meta Description
              </label>
              <input
                type="text"
                value={pageConfig.metaDescription ?? ''}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, metaDescription: e.target.value })
                }
                placeholder="Discover curated skincare rituals from Orelli Paris."
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          {/* Managed Filter Tabs Section */}
          <div className="pt-3 border-t border-[#000731]/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#000731]">
                Managed Filter Tabs (Order, Label &amp; Visibility)
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextTabs = [
                    ...(pageConfig.filterTabs || []),
                    { value: `Ritual Category ${(pageConfig.filterTabs?.length || 0) + 1}`, label: `New Tab ${(pageConfig.filterTabs?.length || 0) + 1}`, isActive: true },
                  ];
                  setPageConfig({ ...pageConfig, filterTabs: nextTabs });
                }}
                className="text-[0.68rem] uppercase font-bold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Tab
              </button>
            </div>
            <div className="space-y-2">
              {(pageConfig.filterTabs || []).map((tab, idx) => (
                <div
                  key={`${tab.value}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF8F5] p-2.5 rounded border border-[#000731]/10"
                >
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={tab.value}
                      onChange={(e) => {
                        const next = [...(pageConfig.filterTabs || [])];
                        next[idx] = { ...tab, value: e.target.value };
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      placeholder="Ritual filterCategory value"
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={tab.label}
                      onChange={(e) => {
                        const next = [...(pageConfig.filterTabs || [])];
                        next[idx] = { ...tab, label: e.target.value };
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      placeholder="Display tab label"
                      className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-1.5 text-xs text-[#000731] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tab.isActive !== false}
                        onChange={(e) => {
                          const next = [...(pageConfig.filterTabs || [])];
                          next[idx] = { ...tab, isActive: e.target.checked };
                          setPageConfig({ ...pageConfig, filterTabs: next });
                        }}
                        className="accent-[#000731]"
                      />
                      <span>Visible</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...(pageConfig.filterTabs || [])];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      className="px-1.5 py-1 text-[0.65rem] border border-[#000731]/15 rounded bg-white disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === (pageConfig.filterTabs || []).length - 1}
                      onClick={() => {
                        const next = [...(pageConfig.filterTabs || [])];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      className="px-1.5 py-1 text-[0.65rem] border border-[#000731]/15 rounded bg-white disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (pageConfig.filterTabs || []).filter((_, i) => i !== idx);
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      title="Remove tab"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#000731]/5">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom Guidance Eyebrow
              </label>
              <input
                type="text"
                value={pageConfig.guidanceEyebrow}
                onChange={(e) => setPageConfig({ ...pageConfig, guidanceEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom Guidance Heading
              </label>
              <input
                type="text"
                value={pageConfig.guidanceHeading}
                onChange={(e) => setPageConfig({ ...pageConfig, guidanceHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom Guidance Text
              </label>
              <textarea
                rows={2}
                value={pageConfig.guidanceBody}
                onChange={(e) => setPageConfig({ ...pageConfig, guidanceBody: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom CTA Label
              </label>
              <input
                type="text"
                value={pageConfig.guidanceCtaLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, guidanceCtaLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom CTA URL
              </label>
              <input
                type="text"
                value={pageConfig.guidanceCtaHref}
                onChange={(e) => setPageConfig({ ...pageConfig, guidanceCtaHref: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>
        </form>
      )}

      {editingRitual && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-3xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#B8976C] font-semibold">
                  Maison Ritual Architect
                </span>
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  {isNew ? 'Create New Ritual Set' : `Edit: ${editingRitual.name}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingRitual(null)}
                className="text-[#8E909A] hover:text-[#000731] p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Ritual Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRitual.name || ''}
                    onChange={(e) => setEditingRitual({ ...editingRitual, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingRitual.slug || ''}
                    onChange={(e) => setEditingRitual({ ...editingRitual, slug: e.target.value })}
                    placeholder="auto-generated if empty"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={editingRitual.tagline || ''}
                    onChange={(e) => setEditingRitual({ ...editingRitual, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Filter Category Tab
                  </label>
                  <select
                    value={editingRitual.filterCategory || ''}
                    onChange={(e) =>
                      setEditingRitual({ ...editingRitual, filterCategory: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                  >
                    {(pageConfig?.filterTabs || []).map((tab) => (
                      <option key={tab.value} value={tab.value}>
                        {tab.label} ({tab.value})
                      </option>
                    ))}
                    {editingRitual.filterCategory &&
                      !(pageConfig?.filterTabs || []).some(
                        (t) => t.value === editingRitual.filterCategory
                      ) && (
                        <option value={editingRitual.filterCategory}>
                          {editingRitual.filterCategory}
                        </option>
                      )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingRitual.description || ''}
                  onChange={(e) =>
                    setEditingRitual({ ...editingRitual, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Bundle Price (EUR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingRitual.bundlePrice ?? 0}
                    onChange={(e) =>
                      setEditingRitual({
                        ...editingRitual,
                        bundlePrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-xs font-bold border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Compare Total (EUR)
                  </label>
                  <input
                    type="number"
                    value={editingRitual.originalTotalPrice ?? 0}
                    onChange={(e) =>
                      setEditingRitual({
                        ...editingRitual,
                        originalTotalPrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Savings Amount (EUR)
                  </label>
                  <input
                    type="number"
                    value={editingRitual.savingsAmount ?? 0}
                    onChange={(e) =>
                      setEditingRitual({
                        ...editingRitual,
                        savingsAmount: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <MediaUploader
                label="Ritual Bundle Image"
                value={editingRitual.imageUrl || ''}
                onChange={(url) => setEditingRitual({ ...editingRitual, imageUrl: url })}
                mediaType="image"
                placeholder="/assets/combo-advanced-repair.png"
              />

              <MediaUploader
                label="Additional Editorial Image (Paired Beside Card)"
                value={editingRitual.editorialImageUrl || ''}
                onChange={(url) => setEditingRitual({ ...editingRitual, editorialImageUrl: url })}
                mediaType="image"
                placeholder="/assets/ritual-editorial-advanced-repair.jpg"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-2">
                  Included Formulations (Inside the Ritual)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {products.map((p) => {
                    const checked = (editingRitual.productIds || []).includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center gap-2 p-2.5 border rounded-sm text-xs cursor-pointer ${
                          checked
                            ? 'border-[#000731] bg-[#FAF8F5] font-semibold'
                            : 'border-[#000731]/10 bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProductId(p.id)}
                          className="accent-[#000731]"
                        />
                        <span className="truncate">{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingRitual.isActive !== false}
                  onChange={(e) =>
                    setEditingRitual({ ...editingRitual, isActive: e.target.checked })
                  }
                  className="accent-[#000731]"
                />
                <span className="text-xs font-semibold text-[#000731]">
                  Publish Ritual on Live Boutique
                </span>
              </label>

              <div className="border-t border-[#000731]/10 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingRitual(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-6 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm"
                >
                  {saving ? 'Saving...' : isNew ? 'Create Ritual' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        config={confirmConfig}
        busy={confirmBusy}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
