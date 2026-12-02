'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Tags,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  Sparkles,
  X,
  AlertCircle,
  FolderTree,
} from 'lucide-react';
import { StoreCategory } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'ALL' | 'PRODUCT_TYPE' | 'CONCERN'>('ALL');
  const [search, setSearch] = useState('');
  const [editingCategory, setEditingCategory] = useState<Partial<StoreCategory> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Categories & Taxonomies | ORELLI PARIS Maison Admin';
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      if (res.ok && data.success) {
        setCategories(data.categories);
      } else {
        setFeedback({ type: 'error', message: data.error || 'Failed to load categories from database.' });
      }
    } catch (err: any) {
      console.error('Error fetching categories:', err);
      setFeedback({ type: 'error', message: err?.message || 'Network error while loading categories.' });
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = useMemo(() => {
    return categories.filter((c) => {
      const matchType = filterType === 'ALL' || c.type === filterType;
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.slug.toLowerCase().includes(search.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    });
  }, [categories, filterType, search]);

  const handleOpenAdd = () => {
    setIsNew(true);
    setEditingCategory({
      name: '',
      slug: '',
      type: 'PRODUCT_TYPE',
      description: '',
      bannerImage: '',
      sortOrder: categories.length + 1,
      isActive: true,
    });
  };

  const handleOpenEdit = (cat: StoreCategory) => {
    setIsNew(false);
    setEditingCategory({ ...cat });
  };

  const performSave = async () => {
    if (!editingCategory?.name) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch('/api/admin/categories', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCategory),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save category.');
      }

      setFeedback({ type: 'success', message: `Category "${data.category.name}" saved successfully.` });
      setEditingCategory(null);
      setConfirmConfig(null);
      fetchCategories();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving category.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;
    setConfirmConfig({
      title: isNew ? 'Create Category' : 'Save Category Changes',
      message: isNew
        ? `Confirm creating category "${editingCategory.name}"?`
        : `Confirm saving changes to category "${editingCategory.name}"?`,
      confirmLabel: isNew ? 'Create Category' : 'Save Changes',
      onConfirm: performSave,
    });
  };

  const handleDelete = (id: string, name: string) => {
    setConfirmConfig({
      title: 'Delete Category',
      message: `Are you sure you want to delete category "${name}"?`,
      confirmLabel: 'Delete Category',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setFeedback({ type: 'success', message: `Category "${name}" deleted successfully.` });
            fetchCategories();
          } else {
            setFeedback({ type: 'error', message: data.error || 'Failed to delete category.' });
          }
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting category.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleToggleActive = (cat: StoreCategory) => {
    const nextActive = !cat.isActive;
    setConfirmConfig({
      title: 'Update Category Visibility',
      message: `Confirm setting category "${cat.name}" to ${nextActive ? 'Active' : 'Deactivated'}?`,
      confirmLabel: nextActive ? 'Activate' : 'Deactivate',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const updated = { ...cat, isActive: nextActive };
          const res = await fetch('/api/admin/categories', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updated),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to update category visibility.');
          }
          setFeedback({
            type: 'success',
            message: `Category "${cat.name}" is now ${nextActive ? 'Active' : 'Deactivated'}.`,
          });
          fetchCategories();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error toggling active status.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <FolderTree className="w-4 h-4" />
            <span>Catalog Taxonomies</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Categories &amp; Skin Concerns
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Organize formulations by Galenic product types, skin concerns, and apothecary collections.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-md w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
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
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-[#000731]/10 flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          {(['ALL', 'PRODUCT_TYPE', 'CONCERN'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm uppercase tracking-wider transition-colors ${
                filterType === t
                  ? 'bg-[#000731] text-white'
                  : 'bg-gray-100 text-[#5A5D6B] hover:bg-gray-200'
              }`}
            >
              {t === 'ALL' ? 'All Taxonomies' : t === 'PRODUCT_TYPE' ? 'Product Types' : 'Skin Concerns'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search categories or slugs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
          />
        </div>
      </div>

      {/* Categories Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Name &amp; Slug</th>
                <th className="py-3.5 px-4 font-semibold">Taxonomy Type</th>
                <th className="py-3.5 px-4 font-semibold">Description</th>
                <th className="py-3.5 px-4 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#8E909A]">
                    Loading categories...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#8E909A]">
                    No categories found matching your query.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        {cat.bannerImage ? (
                          <img
                            src={cat.bannerImage}
                            alt={cat.name}
                            className="w-8 h-8 rounded object-cover border border-[#000731]/10 flex-shrink-0"
                          />
                        ) : null}
                        <div>
                          <div className="font-bold text-[#000731]">{cat.name}</div>
                          <div className="font-mono text-[0.7rem] text-[#8E909A]">/{cat.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase tracking-wider ${
                          cat.type === 'PRODUCT_TYPE'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {cat.type === 'PRODUCT_TYPE' ? 'Product Type' : 'Skin Concern'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#5A5D6B] max-w-xs truncate">
                      {cat.description || '—'}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#000731]">
                      {cat.sortOrder}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(cat)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase tracking-wider cursor-pointer ${
                          cat.isActive
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {cat.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>{cat.isActive ? 'Active' : 'Deactivated'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(cat)}
                          title="Edit Category"
                          className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id, cat.name)}
                          title="Delete Category"
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {editingCategory && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 sm:p-8 space-y-5 my-auto max-h-[88vh] overflow-y-auto animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block font-semibold">
                  Taxonomy Management
                </span>
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  {isNew ? 'Create New Category' : `Edit: ${editingCategory.name}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingCategory(null)}
                className="text-[#8E909A] hover:text-[#000731]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = isNew
                      ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      : editingCategory.slug;
                    setEditingCategory({ ...editingCategory, name, slug });
                  }}
                  placeholder="e.g. Neck &amp; Décolleté Firming"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.slug || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                    placeholder="e.g. neck-decollete"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Taxonomy Type *
                  </label>
                  <select
                    value={editingCategory.type || 'PRODUCT_TYPE'}
                    onChange={(e: any) => setEditingCategory({ ...editingCategory, type: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C] bg-white"
                  >
                    <option value="PRODUCT_TYPE">Product Type (Serum, Crème, Mask)</option>
                    <option value="CONCERN">Skin Concern (Anti-Ageing, Pigmentation)</option>
                    <option value="INGREDIENT">Ingredient Collection</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  placeholder="Brief description for catalog filters and SEO..."
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                />
              </div>

              {/* Category Banner Image Upload */}
              <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10">
                <MediaUploader
                  label="Category Banner Image"
                  value={editingCategory.bannerImage || ''}
                  onChange={(url) => setEditingCategory({ ...editingCategory, bannerImage: url })}
                  mediaType="image"
                  helpText="Hero banner image for category collection pages and shop headers. (PNG, JPG, WEBP)"
                  placeholder="/assets/hero-cosmetic-elixir.jpg or /uploads/banner.png"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingCategory.sortOrder || 1}
                    onChange={(e) => setEditingCategory({ ...editingCategory, sortOrder: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                <div className="pt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCategory.isActive !== false}
                      onChange={(e) => setEditingCategory({ ...editingCategory, isActive: e.target.checked })}
                      className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C]"
                    />
                    <span className="text-xs font-semibold text-[#000731]">
                      Active &amp; Visible in Storefront
                    </span>
                  </label>
                </div>
              </div>

              <div className="border-t border-[#000731]/10 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : isNew ? 'Create Category' : 'Save Changes'}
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
