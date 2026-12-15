'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FlaskConical,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Save,
  X,
} from 'lucide-react';
import type { IngredientsPageConfig, StoreIngredient } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminIngredientsPage() {
  const [ingredients, setIngredients] = useState<StoreIngredient[]>([]);
  const [pageConfig, setPageConfig] = useState<IngredientsPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<StoreIngredient> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Ingredients Dossiers | ORELLI PARIS Maison Admin';
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/ingredients', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load ingredients from database.');
      }
      setIngredients(data.ingredients || []);
      setPageConfig(data.pageConfig || null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error loading ingredients.' });
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    const firstTab = pageConfig?.filterTabs?.[0];
    setIsNew(true);
    setEditing({
      name: '',
      slug: '',
      category: firstTab?.slug || 'radiance',
      categoryLabel: firstTab?.label || 'Radiance & Glow',
      badge: '',
      inci: '',
      description: '',
      placeInFormula: '',
      formulation: '',
      ctaLabel: 'Explore formulation',
      ctaHref: '/shop',
      showInShopFilter: true,
      sortOrder: ingredients.length + 1,
      isActive: true,
    });
  };

  const handleSaveIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    setConfirmConfig({
      title: isNew ? 'Create Ingredient Dossier' : 'Save Ingredient Changes',
      message: isNew
        ? `Confirm adding "${editing.name}" to MySQL ingredients?`
        : `Confirm saving updates to "${editing.name}"?`,
      confirmLabel: isNew ? 'Create Ingredient' : 'Save Changes',
      onConfirm: async () => {
        setSaving(true);
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/ingredients', {
            method: isNew ? 'POST' : 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editing),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save ingredient.');
          setFeedback({
            type: 'success',
            message: `Ingredient "${data.ingredient.name}" ${isNew ? 'created' : 'updated'} cleanly.`,
          });
          setEditing(null);
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving ingredient.' });
        } finally {
          setSaving(false);
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleToggleActive = (ing: StoreIngredient) => {
    setConfirmConfig({
      title: ing.isActive ? 'Hide Ingredient' : 'Activate Ingredient',
      message: `${ing.isActive ? 'Hide' : 'Publish'} "${ing.name}" on /ingredients?`,
      confirmLabel: ing.isActive ? 'Hide' : 'Activate',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/ingredients', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: ing.id, isActive: !ing.isActive }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Update failed.');
          setFeedback({ type: 'success', message: `Updated status for "${ing.name}".` });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error updating ingredient.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDelete = (ing: StoreIngredient) => {
    setConfirmConfig({
      title: 'Delete Ingredient Dossier',
      message: `Permanently delete "${ing.name}"?`,
      confirmLabel: 'Delete',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/ingredients?id=${encodeURIComponent(ing.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed.');
          setFeedback({ type: 'success', message: `Deleted "${ing.name}".` });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting ingredient.' });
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
      title: 'Save /ingredients Page Copy',
      message: 'Confirm saving hero and closing guidance copy for /ingredients?',
      confirmLabel: 'Save Copy',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'ingredients_page', ...pageConfig }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Save failed.');
          setPageConfig(data.settings);
          setFeedback({ type: 'success', message: 'Updated /ingredients page copy in MySQL.' });
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving copy.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#000731]/10 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#000731] flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-[#B8976C]" />
            <span>Ingredients Dossiers Management</span>
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-0.5">
            Manage every ingredient story, filter category, and hero/guidance copy on /ingredients.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/ingredients"
            target="_blank"
            className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
          >
            <span>View /ingredients</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={openAdd}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Ingredient</span>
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

      {/* Ingredient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full bg-white p-8 text-center text-xs text-[#8E909A] border border-[#000731]/10 rounded-sm">
            Loading ingredients from MySQL...
          </div>
        ) : (
          ingredients.map((ing) => (
            <div
              key={ing.id}
              className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.65rem] uppercase font-bold tracking-wider text-[#B8976C]">
                    {ing.categoryLabel}
                  </span>
                  <button
                    onClick={() => handleToggleActive(ing)}
                    className={`px-2 py-0.5 rounded text-[0.6rem] font-bold uppercase ${
                      ing.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {ing.isActive ? 'Active' : 'Hidden'}
                  </button>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#000731] mt-1">{ing.name}</h3>
                <p className="text-[0.7rem] text-[#8E909A] font-medium mt-0.5">{ing.inci}</p>
                <p className="text-xs text-[#5A5D6B] mt-2 line-clamp-2">{ing.description}</p>
              </div>

              <div className="border-t border-[#000731]/10 pt-3 flex items-center justify-between text-xs">
                <span className="text-[#8E909A] truncate max-w-[160px]">
                  {ing.formulation}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEditing({ ...ing });
                    }}
                    className="p-1.5 text-[#000731] hover:text-[#B8976C]"
                    title="Edit ingredient"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(ing)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    title="Delete ingredient"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Page Hero & Closing Copy Form */}
      {pageConfig && (
        <form
          onSubmit={handleSavePageConfig}
          className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#000731]">
              /ingredients Page Hero &amp; Closing Guidance Copy
            </h2>
            <button
              type="submit"
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold rounded-sm flex items-center gap-1.5"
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
                value={pageConfig.eyebrow}
                onChange={(e) => setPageConfig({ ...pageConfig, eyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Heading
              </label>
              <input
                type="text"
                value={pageConfig.heading}
                onChange={(e) => setPageConfig({ ...pageConfig, heading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Italic Emphasis
              </label>
              <input
                type="text"
                value={pageConfig.headingEmphasis}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, headingEmphasis: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div className="md:col-span-3">
              <MediaUploader
                label="Hero Image (Beside Heading, Square)"
                value={pageConfig.heroImageUrl || ''}
                onChange={(url) => setPageConfig({ ...pageConfig, heroImageUrl: url })}
                mediaType="image"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={pageConfig.subtitle}
                onChange={(e) => setPageConfig({ ...pageConfig, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Closing Eyebrow
              </label>
              <input
                type="text"
                value={pageConfig.closingEyebrow}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, closingEyebrow: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Closing Heading
              </label>
              <input
                type="text"
                value={pageConfig.closingHeading}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, closingHeading: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Closing CTA Label
              </label>
              <input
                type="text"
                value={pageConfig.closingCtaLabel}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, closingCtaLabel: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Closing Guidance Paragraph
              </label>
              <textarea
                rows={2}
                value={pageConfig.closingBody}
                onChange={(e) => setPageConfig({ ...pageConfig, closingBody: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Closing CTA URL
              </label>
              <input
                type="text"
                value={pageConfig.closingCtaHref}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, closingCtaHref: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                &ldquo;All&rdquo; Filter Tab Label
              </label>
              <input
                type="text"
                value={pageConfig.allTabLabel ?? 'All ingredients'}
                onChange={(e) => setPageConfig({ ...pageConfig, allTabLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#000731]/10">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Ingredients Page SEO Meta Title
              </label>
              <input
                type="text"
                value={pageConfig.metaTitle ?? ''}
                onChange={(e) => setPageConfig({ ...pageConfig, metaTitle: e.target.value })}
                placeholder="Featured Ingredients — Inside the Formula"
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Ingredients Page SEO Meta Description
              </label>
              <input
                type="text"
                value={pageConfig.metaDescription ?? ''}
                onChange={(e) =>
                  setPageConfig({ ...pageConfig, metaDescription: e.target.value })
                }
                placeholder="Explore key actives across the Orelli Paris collection..."
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          {/* Managed Ingredient Filter Tabs */}
          <div className="pt-3 border-t border-[#000731]/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#000731]">
                Managed Filter Tabs (Order, Label &amp; Visibility)
              </span>
              <button
                type="button"
                onClick={() => {
                  const idx = (pageConfig.filterTabs?.length || 0) + 1;
                  const nextTabs = [
                    ...(pageConfig.filterTabs || []),
                    { slug: `category-${idx}`, label: `New Tab ${idx}`, isActive: true },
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
                  key={`${tab.slug}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF8F5] p-2.5 rounded border border-[#000731]/10"
                >
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={tab.slug}
                      onChange={(e) => {
                        const next = [...(pageConfig.filterTabs || [])];
                        next[idx] = { ...tab, slug: e.target.value };
                        setPageConfig({ ...pageConfig, filterTabs: next });
                      }}
                      placeholder="Category key (e.g. radiance)"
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
                      placeholder="Display label"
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
        </form>
      )}

      {/* Add / Edit Ingredient Modal */}
      {editing && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-4 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-[#000731]">
                {isNew ? 'Add New Ingredient Dossier' : `Edit: ${editing.name}`}
              </h3>
              <button onClick={() => setEditing(null)} className="text-[#8E909A]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveIngredient} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Ingredient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="auto-generated if empty"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Filter Tab Category
                  </label>
                  <select
                    value={editing.category || ''}
                    onChange={(e) => {
                      const matched = (pageConfig?.filterTabs || []).find(
                        (t) => t.slug === e.target.value
                      );
                      setEditing({
                        ...editing,
                        category: e.target.value,
                        categoryLabel: matched?.label || e.target.value,
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                  >
                    {(pageConfig?.filterTabs || []).map((tab) => (
                      <option key={tab.slug} value={tab.slug}>
                        {tab.label} ({tab.slug})
                      </option>
                    ))}
                    {editing.category &&
                      !(pageConfig?.filterTabs || []).some((t) => t.slug === editing.category) && (
                        <option value={editing.category}>
                          {editing.categoryLabel || editing.category} ({editing.category})
                        </option>
                      )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editing.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditing({ ...editing, sortOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={editing.badge || ''}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Chemical / INCI Name
                  </label>
                  <input
                    type="text"
                    value={editing.inci || ''}
                    onChange={(e) => setEditing({ ...editing, inci: e.target.value })}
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
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Its Place in the Formula
                </label>
                <textarea
                  rows={2}
                  value={editing.placeInFormula || ''}
                  onChange={(e) => setEditing({ ...editing, placeInFormula: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Discover It In (Formulation)
                  </label>
                  <input
                    type="text"
                    value={editing.formulation || ''}
                    onChange={(e) => setEditing({ ...editing, formulation: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    CTA Label
                  </label>
                  <input
                    type="text"
                    value={editing.ctaLabel || ''}
                    onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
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
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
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
                    Show in /shop &ldquo;Featured ingredients&rdquo; filter
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isActive !== false}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                    className="accent-[#000731]"
                  />
                  <span className="text-xs font-semibold text-[#000731]">Active on /ingredients</span>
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
                  {saving ? 'Saving...' : 'Save Ingredient'}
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
