'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Target,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Save,
  X,
} from 'lucide-react';
import type { ConcernsPageConfig, StoreConcern, StoreProduct } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminConcernsPage() {
  const [concerns, setConcerns] = useState<StoreConcern[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [pageConfig, setPageConfig] = useState<ConcernsPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<StoreConcern> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Skin Concerns | ORELLI PARIS Maison Admin';
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/concerns', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load concerns from database.');
      }
      setConcerns(data.concerns || []);
      setPageConfig(data.pageConfig || null);
      setProducts(data.products || []);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error loading concerns.' });
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    const firstProd = products[0];
    setIsNew(true);
    setEditing({
      title: '',
      slug: '',
      tag: 'Skin Concern',
      description: '',
      imageUrl: firstProd?.imageUrl || '/assets/prod-gold-elixir.png',
      leadProductSlug: firstProd?.slug || '',
      leadProductName: firstProd?.name || '',
      ctaLabel: 'Explore concern',
      ctaHref: '/shop',
      showInShopFilter: true,
      sortOrder: concerns.length + 1,
      isActive: true,
    });
  };

  const handleSaveConcern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    setConfirmConfig({
      title: isNew ? 'Create Skin Concern' : 'Save Concern Changes',
      message: isNew
        ? `Confirm adding "${editing.title}" to MySQL concerns?`
        : `Confirm saving updates to "${editing.title}"?`,
      confirmLabel: isNew ? 'Create Concern' : 'Save Changes',
      onConfirm: async () => {
        setSaving(true);
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/concerns', {
            method: isNew ? 'POST' : 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editing),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save concern.');
          setFeedback({
            type: 'success',
            message: `Concern "${data.concern.title}" ${isNew ? 'created' : 'updated'} cleanly.`,
          });
          setEditing(null);
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving concern.' });
        } finally {
          setSaving(false);
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleToggleActive = (concern: StoreConcern) => {
    const next = !concern.isActive;
    setConfirmConfig({
      title: next ? 'Activate Concern' : 'Hide Concern',
      message: `Are you sure you want to mark "${concern.title}" as ${next ? 'Active' : 'Hidden'}?`,
      confirmLabel: next ? 'Activate' : 'Hide Concern',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/concerns', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: concern.id, isActive: next }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update status.');
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Status update failed.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDelete = (concern: StoreConcern) => {
    setConfirmConfig({
      title: 'Delete Concern',
      message: `Confirm permanently deleting "${concern.title}"?`,
      confirmLabel: 'Delete Concern',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/concerns?id=${encodeURIComponent(concern.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete concern.');
          setFeedback({ type: 'success', message: `Removed "${concern.title}".` });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting concern.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleSavePageConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageConfig) return;
    setConfirmConfig({
      title: 'Save Concerns Page Copy',
      message: 'Confirm updating hero and CTA copy for /concerns in MySQL?',
      confirmLabel: 'Save Page Copy',
      onConfirm: async () => {
        setSaving(true);
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'concerns_page', ...pageConfig }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save page copy.');
          setFeedback({ type: 'success', message: '/concerns page settings saved to MySQL.' });
          setPageConfig(data.settings);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#000731]/10 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#000731]">
            Skin Concerns &amp; Filter Cards
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-0.5">
            Manage the concern cards on /concerns, homepage highlights, and Skin Concern filter options on /shop.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/concerns"
            target="_blank"
            className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
          >
            <span>View /concerns</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={openAdd}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Concern</span>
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

      {/* Concern Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {loading ? (
          <div className="col-span-full bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
            Loading concerns from MySQL...
          </div>
        ) : concerns.length === 0 ? (
          <div className="col-span-full bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
            No concerns configured yet.
          </div>
        ) : (
          concerns.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-[#FAF8F5] flex items-center justify-center p-3 border-b border-[#000731]/10">
                  <img
                    src={c.imageUrl || '/assets/prod-gold-elixir.png'}
                    alt={c.title}
                    className="max-h-full object-contain"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.65rem] uppercase font-bold tracking-wider text-[#B8976C]">
                      {c.tag}
                    </span>
                    <button
                      onClick={() => handleToggleActive(c)}
                      className={`px-2 py-0.5 rounded text-[0.6rem] font-bold uppercase ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#000731]">{c.title}</h3>
                  <p className="text-[0.7rem] font-mono text-[#8E909A]">slug: {c.slug}</p>
                  <p className="text-xs text-[#5A5D6B] line-clamp-2">{c.description}</p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#000731]/10 flex items-center justify-between text-xs bg-[#FAF8F5]/50">
                <span className="text-[0.68rem] text-[#5A5D6B]">
                  {c.showInShopFilter ? 'In /shop filter' : 'Page card only'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEditing({ ...c });
                    }}
                    className="p-1.5 text-[#000731] hover:text-[#B8976C]"
                    title="Edit concern"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    title="Delete concern"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* /concerns Page Copy Form */}
      {pageConfig && (
        <form
          onSubmit={handleSavePageConfig}
          className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#000731]">
              /concerns Page Hero, Breadcrumb &amp; CTA Copy
            </h2>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Page Copy</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Lead Formula Label
              </label>
              <input
                type="text"
                value={pageConfig.leadFormulaLabel}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, leadFormulaLabel: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Breadcrumb Home Label
              </label>
              <input
                type="text"
                value={pageConfig.breadcrumbHomeLabel}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, breadcrumbHomeLabel: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Breadcrumb Current Page Label
              </label>
              <input
                type="text"
                value={pageConfig.breadcrumbCurrentLabel}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, breadcrumbCurrentLabel: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>
          <div className="mb-4">
            <MediaUploader
              label='Hero Image (Beside "Find your formula", Square)'
              value={pageConfig.heroImageUrl || ''}
              onChange={(url) => setPageConfig({ ...pageConfig, heroImageUrl: url })}
              mediaType="image"
            />
          </div>
          <div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom CTA Label
              </label>
              <input
                type="text"
                value={pageConfig.bottomCtaLabel}
                onChange={(e) => setPageConfig({ ...pageConfig, bottomCtaLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Bottom CTA Link
              </label>
              <input
                type="text"
                value={pageConfig.bottomCtaHref}
                onChange={(e) => setPageConfig({ ...pageConfig, bottomCtaHref: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#000731]/10">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Concerns Page SEO Meta Title
              </label>
              <input
                type="text"
                value={pageConfig.metaTitle ?? ''}
                onChange={(e) => setPageConfig({ ...pageConfig, metaTitle: e.target.value })}
                placeholder="Find Your Formula — Shop by Skin Concern"
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Concerns Page SEO Meta Description
              </label>
              <input
                type="text"
                value={pageConfig.metaDescription ?? ''}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, metaDescription: e.target.value })
                }
                placeholder="Find the right Orelli Paris formula for dark spots, dullness, fine lines, or hydration."
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>
        </form>
      )}

      {/* Add / Edit Concern Modal */}
      {editing && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-2xl p-6 space-y-4 my-auto max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#B8976C]" />
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  {isNew ? 'Create Skin Concern' : `Edit: ${editing.title}`}
                </h3>
              </div>
              <button onClick={() => setEditing(null)} className="text-[#8E909A] hover:text-[#000731]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConcern} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Concern Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title || ''}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = isNew
                        ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                        : editing.slug;
                      setEditing({ ...editing, title, slug });
                    }}
                    placeholder="e.g. Dark spots & uneven tone"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Filter Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="e.g. dark-spots"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Tag / Category Eyebrow
                  </label>
                  <input
                    type="text"
                    value={editing.tag || ''}
                    onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                    placeholder="e.g. Melanin Regulation"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editing.sortOrder ?? 1}
                    onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Lead Product (Optional)
                  </label>
                  <select
                    value={editing.leadProductSlug || ''}
                    onChange={(e) => {
                      const prod = products.find((p) => p.slug === e.target.value);
                      setEditing({
                        ...editing,
                        leadProductSlug: e.target.value,
                        leadProductName: prod?.name || '',
                        imageUrl: editing.imageUrl || prod?.imageUrl || '',
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                  >
                    <option value="">— None —</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Lead Formula Display Name
                  </label>
                  <input
                    type="text"
                    value={editing.leadProductName || ''}
                    onChange={(e) => setEditing({ ...editing, leadProductName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    CTA Label
                  </label>
                  <input
                    type="text"
                    value={editing.ctaLabel || ''}
                    onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                    placeholder="e.g. Explore radiance care"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    CTA Link
                  </label>
                  <input
                    type="text"
                    value={editing.ctaHref || ''}
                    onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
                    placeholder="/shop?concern=radiance"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>

              <MediaUploader
                label="Concern Card Image"
                value={editing.imageUrl || ''}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                mediaType="image"
                placeholder="/assets/prod-gold-elixir.png"
              />

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.showInShopFilter !== false}
                    onChange={(e) =>
                      setEditing({ ...editing, showInShopFilter: e.target.checked })
                    }
                    className="accent-[#000731]"
                  />
                  <span className="text-xs font-semibold text-[#000731]">
                    Show in /shop &ldquo;Skin Concern&rdquo; filter
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isActive !== false}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                    className="accent-[#000731]"
                  />
                  <span className="text-xs font-semibold text-[#000731]">
                    Active on /concerns
                  </span>
                </label>
              </div>

              <div className="border-t border-[#000731]/10 pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold rounded-sm"
                >
                  {saving ? 'Saving...' : 'Save Concern'}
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
