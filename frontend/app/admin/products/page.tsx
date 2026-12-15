'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Check,
  Search,
  Sparkles,
  AlertTriangle,
  X,
  CheckCircle,
  Eye,
  SlidersHorizontal,
  DollarSign,
  TrendingDown,
  Layers,
  Archive,
  GripVertical,
} from 'lucide-react';
import {
  PdpCopySettings,
  ShopPageConfig,
  StoreCategory,
  StoreConcern,
  StoreIngredient,
  StoreProduct,
} from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';
import VideoOptionsFields from '@/components/admin/VideoOptionsFields';
import { Film, Video } from 'lucide-react';

const IMAGE_PRESETS = [
  { label: '24K Gold Radiance Elixir', url: '/assets/prod-gold-elixir.png' },
  { label: '377 Dark Spot Corrector', url: '/assets/prod-spot-corrector.png' },
  { label: 'Retinol Collagen Cream', url: '/assets/prod-retinol-collagen.png' },
  { label: 'Hydrating Jelly Cream', url: '/assets/prod-jelly-cream.png' },
  { label: 'Bio-Cellulose Collagen Mask', url: '/assets/prod-collagen-mask.png' },
  { label: 'Vitamin C Radiant Cream', url: '/assets/prod-vitc-cream.png' },
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [concerns, setConcerns] = useState<StoreConcern[]>([]);
  const [ingredients, setIngredients] = useState<StoreIngredient[]>([]);
  const [shopConfig, setShopConfig] = useState<ShopPageConfig | null>(null);
  const [pdpCopy, setPdpCopy] = useState<PdpCopySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT' | 'LOW_STOCK'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Partial<StoreProduct> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [draggedImgIdx, setDraggedImgIdx] = useState<number | null>(null);
  const [dragOverImgIdx, setDragOverImgIdx] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Formulations & Inventory Management | ORELLI PARIS Maison Admin';
    loadData();
  }, []);

  useEffect(() => {
    if (!editingProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [Boolean(editingProduct)]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resProd, resCat, resConcerns, resIng, resShop, resPdp] = await Promise.all([
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/admin/categories', { cache: 'no-store' }),
        fetch('/api/admin/concerns', { cache: 'no-store' }),
        fetch('/api/admin/ingredients', { cache: 'no-store' }),
        fetch('/api/admin/settings?type=shop_page', { cache: 'no-store' }),
        fetch('/api/admin/settings?type=pdp_copy', { cache: 'no-store' }),
      ]);

      const [dataProd, dataCat, dataConcerns, dataIng, dataShop, dataPdp] = await Promise.all([
        resProd.json(),
        resCat.json(),
        resConcerns.json(),
        resIng.json(),
        resShop.json(),
        resPdp.json(),
      ]);

      if (resProd.ok && dataProd.success) {
        setProducts(dataProd.products);
      } else {
        setFeedback({ type: 'error', message: dataProd.error || 'Failed to load formulations from database.' });
      }
      if (resCat.ok && dataCat.success) {
        setCategories(dataCat.categories);
      }
      if (resConcerns.ok && dataConcerns.success) {
        setConcerns(dataConcerns.concerns || []);
      }
      if (resIng.ok && dataIng.success) {
        setIngredients(dataIng.ingredients || []);
      }
      if (resShop.ok && dataShop.success && dataShop.settings) {
        setShopConfig(dataShop.settings);
      }
      if (resPdp.ok && dataPdp.success && dataPdp.settings) {
        setPdpCopy(dataPdp.settings);
      }
    } catch (err: any) {
      console.error('Error loading product data:', err);
      setFeedback({ type: 'error', message: err?.message || 'Network error while loading formulations.' });
    } finally {
      setLoading(false);
    }
  };

  // KPIs
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === 'ACTIVE').length;
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stockQuantity || 0), 0);
  const lowStockCount = products.filter((p) => (p.stockQuantity || 0) <= (p.lowStockThreshold || 15)).length;

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchFilter =
        filter === 'ALL' ||
        (filter === 'ACTIVE' && p.status === 'ACTIVE') ||
        (filter === 'DRAFT' && p.status === 'DRAFT') ||
        (filter === 'LOW_STOCK' && (p.stockQuantity || 0) <= (p.lowStockThreshold || 15));

      const matchCategory =
        selectedCategory === 'ALL' ||
        p.categorySlug === selectedCategory ||
        p.concern.toLowerCase() === selectedCategory.toLowerCase();

      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.formulaNumber.toLowerCase().includes(search.toLowerCase()) ||
        p.categoryName.toLowerCase().includes(search.toLowerCase());

      return matchFilter && matchCategory && matchSearch;
    });
  }, [products, filter, selectedCategory, search]);

  const handleOpenAdd = () => {
    setIsNew(true);
    setEditingProduct({
      name: '',
      slug: '',
      formulaNumber: `Formula N° 0${products.length + 1} • Advanced Treatment`,
      subtitle: '',
      basePrice: 1699,
      comparePrice: 2199,
      sku: `OR-PROD-0${products.length + 1}`,
      stockQuantity: 40,
      lowStockThreshold: 10,
      status: 'ACTIVE',
      categorySlug: categories[0]?.slug || 'serum',
      categoryName: categories[0]?.name || 'Cellular Serums',
      concern: 'Anti-Ageing & Firming',
      concernSlugs: [],
      ingredientSlugs: [],
      highlightBadges: ['', '', '', ''],
      insideFormula: '',
      volume: '50 ml',
      imageUrl: '/assets/prod-gold-elixir.png',
      gallery: [
        '/assets/story-science-pipette.jpg',
        '/assets/story-grasse-harvest.jpg',
        '/assets/story-dermatology.jpg',
      ],
      videoUrl: '/assets/hero-video.mp4',
      description: '',
      howToUse: '',
      fullIngredients: '',
      packagingDelivery: '',
      keyActives: [],
    });
  };

  const handleOpenEdit = (prod: StoreProduct) => {
    setIsNew(false);
    const existingGallery = Array.isArray(prod.gallery)
      ? prod.gallery.filter((u) => typeof u === 'string' && u.trim() !== '')
      : [];
    setEditingProduct({
      ...prod,
      gallery: existingGallery,
      featureImage1Url: prod.featureImage1Url || '',
      featureImage2Url: prod.featureImage2Url || '',
      videoUrl: prod.videoUrl || '',
      packagingDelivery: prod.packagingDelivery || '',
      keyActives: Array.isArray(prod.keyActives) ? prod.keyActives : [],
    });
  };

  // Unified ordered list [heroImage, ...galleryImages] for drag-and-drop + add/remove
  const getOrderedImages = (prod: Partial<StoreProduct> | null): string[] => {
    if (!prod) return [];
    const hero = prod.imageUrl ?? '';
    const gal = Array.isArray(prod.gallery) ? prod.gallery : [];
    return [hero, ...gal];
  };

  const applyOrderedImages = (list: string[]) => {
    if (!editingProduct) return;
    const [nextHero = '', ...nextGallery] = list;
    setEditingProduct({
      ...editingProduct,
      imageUrl: nextHero,
      gallery: nextGallery,
    });
  };

  const handleReorderProductImages = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const list = getOrderedImages(editingProduct);
    if (fromIdx >= list.length || toIdx >= list.length) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    applyOrderedImages(list);
  };

  const handleRemoveProductImage = (idx: number) => {
    const list = getOrderedImages(editingProduct);
    list.splice(idx, 1);
    applyOrderedImages(list);
  };

  const handleSetAsHeroImage = (idx: number) => {
    if (idx <= 0) return;
    handleReorderProductImages(idx, 0);
  };

  const performSave = async () => {
    if (!editingProduct?.name || editingProduct.basePrice === undefined) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const cleanedImages = [
        editingProduct.imageUrl || '',
        ...(Array.isArray(editingProduct.gallery) ? editingProduct.gallery : []),
      ]
        .map((u) => u.trim())
        .filter(Boolean);
      const payload = {
        ...editingProduct,
        imageUrl: cleanedImages[0] || '',
        gallery: cleanedImages.slice(1),
      };
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch('/api/admin/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save product.');
      }

      if (pdpCopy) {
        const pdpRes = await fetch('/api/admin/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'pdp_copy',
            productVideoOptions: pdpCopy.productVideoOptions,
          }),
        });
        const pdpData = await pdpRes.json();
        if (!pdpRes.ok || !pdpData.success) {
          throw new Error(pdpData.error || 'Product saved, but failed to update video playback options.');
        }
      }

      setFeedback({
        type: 'success',
        message: `Formulation "${data.product.name}" ${isNew ? 'created' : 'updated'} successfully.`,
      });
      setEditingProduct(null);
      setConfirmConfig(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving product.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || editingProduct.basePrice === undefined) return;
    setConfirmConfig({
      title: isNew ? 'Create New Formulation' : 'Save Formulation Changes',
      message: isNew
        ? `Confirm creating "${editingProduct.name}" in the catalog database?`
        : `Confirm saving updates to "${editingProduct.name}"?`,
      confirmLabel: isNew ? 'Create Formulation' : 'Save Changes',
      onConfirm: performSave,
    });
  };

  const handleDelete = (id: string, name: string) => {
    setConfirmConfig({
      title: 'Delete Formulation',
      message: `Are you sure you want to permanently remove "${name}" from the catalog?`,
      confirmLabel: 'Delete Formulation',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setFeedback({ type: 'success', message: `Formulation "${name}" removed successfully.` });
            loadData();
          } else {
            setFeedback({ type: 'error', message: data.error || 'Could not delete product.' });
          }
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting product.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleToggleStatus = (prod: StoreProduct) => {
    const nextStatus = prod.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE';
    setConfirmConfig({
      title: 'Update Formulation Visibility',
      message: `Set "${prod.name}" status to ${nextStatus === 'ACTIVE' ? 'ACTIVE (visible in boutique)' : 'DRAFT (hidden from boutique)'}?`,
      confirmLabel: nextStatus === 'ACTIVE' ? 'Activate' : 'Move to Draft',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/products', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: prod.id, status: nextStatus }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to update product status.');
          }
          setFeedback({ type: 'success', message: `"${prod.name}" status updated to ${nextStatus}.` });
          loadData();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error updating status.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleQuickStockUpdate = async (prod: StoreProduct, delta: number) => {
    const newStock = Math.max(0, (prod.stockQuantity || 0) + delta);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: prod.id, stockQuantity: newStock }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update stock quantity.');
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, stockQuantity: newStock } : p))
      );
      setFeedback({ type: 'success', message: `Stock updated: "${prod.name}" now has ${newStock} units.` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error updating stock quantity.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <Package className="w-4 h-4" />
            <span>Maison Formulation Atelier</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Product Catalog &amp; Inventory Hub
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Manage formulations, pricing, offer pricing, batch stock quantities, and storefront visibility.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-md w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Formulation</span>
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
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Total Formulations
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">{totalProducts}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Haute catalog database</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Active in Boutique
          </span>
          <div className="text-2xl font-serif font-bold text-emerald-700">{activeProducts}</div>
          <span className="text-[0.7rem] text-emerald-600 mt-1 block">Live for purchase</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Total Inventory Units
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">{totalStockUnits}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Units across hubs</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Low Stock Alerts (&le; 15)
          </span>
          <div className={`text-2xl font-serif font-bold ${lowStockCount > 0 ? 'text-amber-600' : 'text-[#000731]'}`}>
            {lowStockCount}
          </div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Re-stocking replenishment</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-[#000731]/10 flex flex-col md:flex-row justify-between md:items-center gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'ACTIVE', 'DRAFT', 'LOW_STOCK'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm uppercase tracking-wider transition-colors ${
                filter === f
                  ? 'bg-[#000731] text-white'
                  : 'bg-gray-100 text-[#5A5D6B] hover:bg-gray-200'
              }`}
            >
              {f === 'ALL'
                ? 'All Products'
                : f === 'ACTIVE'
                ? 'Active'
                : f === 'DRAFT'
                ? 'Deactivated / Draft'
                : 'Low Stock'}
            </button>
          ))}

          {categories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-sm border border-[#000731]/15 bg-white text-[#000731] focus:outline-none focus:border-[#B8976C]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, SKU, or formula..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Formulation Details</th>
                <th className="py-3.5 px-4 font-semibold">Category / Concern</th>
                <th className="py-3.5 px-4 font-semibold">Selling Price</th>
                <th className="py-3.5 px-4 font-semibold">Offer / Strikethrough</th>
                <th className="py-3.5 px-4 font-semibold">Inventory Stock</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#8E909A]">
                    Loading catalog formulations...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#8E909A]">
                    No formulations found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = (p.stockQuantity || 0) <= (p.lowStockThreshold || 15);
                  const isOut = (p.stockQuantity || 0) === 0;

                  return (
                    <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl || '/assets/prod-gold-elixir.png'}
                            alt={p.name}
                            className="w-10 h-10 object-contain rounded bg-[#FAF8F5] border border-[#000731]/10 p-0.5 flex-shrink-0"
                          />
                          <div>
                            <div className="font-bold text-[#000731]">{p.name}</div>
                            <div className="text-[0.68rem] text-[#B8976C] font-serif italic">
                              {p.formulaNumber}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span className="font-mono text-[0.65rem] text-[#8E909A]">SKU: {p.sku}</span>
                              <span className="text-[0.62rem] bg-slate-100 text-[#000731] px-1.5 py-0.5 rounded font-medium">
                                📸 1 Hero + {p.gallery?.filter(Boolean).length || 0} Gallery
                              </span>
                              {p.videoUrl && (
                                <span className="text-[0.62rem] bg-amber-50 text-amber-800 border border-amber-200/70 px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
                                  🎬 Video
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#000731] block">{p.categoryName}</span>
                        <span className="text-[0.68rem] text-[#5A5D6B]">{p.concern}</span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#000731]">
                        ₹{p.basePrice?.toLocaleString('en-IN')}.00
                      </td>
                      <td className="py-3.5 px-4">
                        {p.comparePrice ? (
                          <div>
                            <span className="line-through text-[#8E909A]">
                              ₹{p.comparePrice?.toLocaleString('en-IN')}.00
                            </span>
                            <span className="text-[0.65rem] font-bold text-emerald-700 block">
                              Save ₹{(p.comparePrice - p.basePrice).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border border-[#000731]/15 rounded bg-white overflow-hidden shadow-xs">
                            <button
                              onClick={() => handleQuickStockUpdate(p, -1)}
                              className="px-2 py-0.5 text-xs text-[#000731] hover:bg-gray-100 font-bold"
                              title="Decrease stock by 1"
                            >
                              -
                            </button>
                            <span
                              className={`px-2 py-0.5 font-bold min-w-[2.5rem] text-center ${
                                isOut
                                  ? 'text-rose-600 bg-rose-50'
                                  : isLow
                                  ? 'text-amber-700 bg-amber-50'
                                  : 'text-[#000731]'
                              }`}
                            >
                              {p.stockQuantity}
                            </span>
                            <button
                              onClick={() => handleQuickStockUpdate(p, 1)}
                              className="px-2 py-0.5 text-xs text-[#000731] hover:bg-gray-100 font-bold"
                              title="Increase stock by 1"
                            >
                              +
                            </button>
                          </div>
                          {isLow && (
                            <span
                              className="text-[0.65rem] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded"
                              title="Low stock threshold reached"
                            >
                              Low
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleStatus(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[0.65rem] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.status === 'ACTIVE' ? 'bg-emerald-600' : 'bg-gray-400'
                            }`}
                          />
                          <span>{p.status === 'ACTIVE' ? 'Active' : 'Deactivated'}</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`/product/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Preview on live boutique"
                            className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleOpenEdit(p)}
                            title="Edit full formulation details"
                            className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            title="Delete formulation"
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Storefront /shop Page Copy & Filter Sidebar Settings */}
      {shopConfig && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setConfirmConfig({
              title: 'Save /shop Page & Filter Settings',
              message: 'Confirm updating /shop hero copy and filter sidebar controls in MySQL?',
              confirmLabel: 'Save /shop Settings',
              onConfirm: async () => {
                setSaving(true);
                setConfirmBusy(true);
                try {
                  const res = await fetch('/api/admin/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'shop_page', ...shopConfig }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save /shop settings.');
                  setShopConfig(data.settings);
                  setFeedback({ type: 'success', message: '/shop page & filter sidebar settings saved to MySQL.' });
                } catch (err: any) {
                  setFeedback({ type: 'error', message: err?.message || 'Save failed.' });
                } finally {
                  setSaving(false);
                  setConfirmBusy(false);
                  setConfirmConfig(null);
                }
              },
            });
          }}
          className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#000731]/10 pb-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#000731]">
                /shop Page Hero &amp; Filter Sidebar Controls
              </h2>
              <p className="text-xs text-[#5A5D6B] mt-0.5">
                Concern &amp; Ingredient options populate automatically from active Concerns and Ingredients; toggle groups or edit labels below.
              </p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors"
            >
              Save /shop Settings
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Eyebrow
              </label>
              <input
                type="text"
                value={shopConfig.heroEyebrow}
                onChange={(e) => setShopConfig({ ...shopConfig, heroEyebrow: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Hero Heading
              </label>
              <input
                type="text"
                value={shopConfig.heroHeading}
                onChange={(e) => setShopConfig({ ...shopConfig, heroHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Sidebar Title
              </label>
              <input
                type="text"
                value={shopConfig.sidebarTitle}
                onChange={(e) => setShopConfig({ ...shopConfig, sidebarTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Clear Filters Label
              </label>
              <input
                type="text"
                value={shopConfig.clearFiltersLabel}
                onChange={(e) => setShopConfig({ ...shopConfig, clearFiltersLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={shopConfig.heroSubtitle}
              onChange={(e) => setShopConfig({ ...shopConfig, heroSubtitle: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAF8F5] p-4 rounded border border-[#000731]/10">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#000731] cursor-pointer">
                <input
                  type="checkbox"
                  checked={shopConfig.showCategoryFilter}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, showCategoryFilter: e.target.checked })
                  }
                  className="accent-[#000731]"
                />
                <span>Show Category (Product Type) Filter</span>
              </label>
              <input
                type="text"
                value={shopConfig.categoryFilterTitle}
                onChange={(e) =>
                  setShopConfig({ ...shopConfig, categoryFilterTitle: e.target.value })
                }
                placeholder="Category heading (e.g. Category)"
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#000731] cursor-pointer">
                <input
                  type="checkbox"
                  checked={shopConfig.showConcernFilter}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, showConcernFilter: e.target.checked })
                  }
                  className="accent-[#000731]"
                />
                <span>Show Skin Concern Filter</span>
              </label>
              <input
                type="text"
                value={shopConfig.concernFilterTitle}
                onChange={(e) =>
                  setShopConfig({ ...shopConfig, concernFilterTitle: e.target.value })
                }
                placeholder="Skin Concern heading"
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#000731] cursor-pointer">
                <input
                  type="checkbox"
                  checked={shopConfig.showIngredientFilter}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, showIngredientFilter: e.target.checked })
                  }
                  className="accent-[#000731]"
                />
                <span>Show Featured Ingredients Filter</span>
              </label>
              <input
                type="text"
                value={shopConfig.ingredientFilterTitle}
                onChange={(e) =>
                  setShopConfig({ ...shopConfig, ingredientFilterTitle: e.target.value })
                }
                placeholder="Featured ingredients heading"
                className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded-sm bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Collection Count Prefix
              </label>
              <input
                type="text"
                value={shopConfig.collectionCountLabel}
                onChange={(e) =>
                  setShopConfig({ ...shopConfig, collectionCountLabel: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Empty Results Heading
              </label>
              <input
                type="text"
                value={shopConfig.emptyHeading}
                onChange={(e) => setShopConfig({ ...shopConfig, emptyHeading: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                Empty Results Message
              </label>
              <input
                type="text"
                value={shopConfig.emptyBody}
                onChange={(e) => setShopConfig({ ...shopConfig, emptyBody: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
              />
            </div>
          </div>

          {/* Nightly Glow Ritual — Editorial Pair Images */}
          <div className="pt-4 border-t border-[#000731]/10 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Editorial Pair Eyebrow (Below Collection)
                </label>
                <input
                  type="text"
                  value={shopConfig.editorialPairEyebrow ?? 'Campagne Parisienne'}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, editorialPairEyebrow: e.target.value })
                  }
                  placeholder="Campagne Parisienne"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Editorial Pair Heading (Below Collection)
                </label>
                <input
                  type="text"
                  value={shopConfig.editorialPairHeading ?? 'Nightly Glow Ritual'}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, editorialPairHeading: e.target.value })
                  }
                  placeholder="Nightly Glow Ritual"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <MediaUploader
                label="Nightly Glow Ritual — Left Image"
                value={shopConfig.editorialPairLeftImageUrl ?? '/assets/campaign-shop-1.jpg'}
                onChange={(url) =>
                  setShopConfig({ ...shopConfig, editorialPairLeftImageUrl: url })
                }
                mediaType="image"
                defaultAspect="4:5"
                placeholder="/assets/campaign-shop-1.jpg"
              />
              <MediaUploader
                label="Nightly Glow Ritual — Right Image"
                value={shopConfig.editorialPairRightImageUrl ?? '/assets/campaign-shop-2.jpg'}
                onChange={(url) =>
                  setShopConfig({ ...shopConfig, editorialPairRightImageUrl: url })
                }
                mediaType="image"
                defaultAspect="4:5"
                placeholder="/assets/campaign-shop-2.jpg"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#000731]/10">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Shop Page SEO Meta Title
                </label>
                <input
                  type="text"
                  value={shopConfig.metaTitle ?? ''}
                  onChange={(e) => setShopConfig({ ...shopConfig, metaTitle: e.target.value })}
                  placeholder="Shop The Paris Collection — Skincare & Serums"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Shop Page SEO Meta Description
                </label>
                <input
                  type="text"
                  value={shopConfig.metaDescription ?? ''}
                  onChange={(e) =>
                    setShopConfig({ ...shopConfig, metaDescription: e.target.value })
                  }
                  placeholder="Explore Orelli Paris serums, dark spot correctors, PDRN jelly cream..."
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Add / Edit Formulation Modal (Full-Viewport Workspace) */}
      {editingProduct && (
        <div className="!mt-0 fixed inset-0 bg-white z-[9999] flex flex-col">
          <form
            onSubmit={handleSave}
            className="bg-white w-full h-full flex flex-col overflow-hidden animate-fadeIn"
          >
            {/* Sticky Modal Header */}
            <div className="px-6 py-4 border-b border-[#000731]/10 bg-white flex items-center justify-between flex-shrink-0">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#B8976C] block font-semibold">
                  Atelier Formulation Editor
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#000731]">
                  {isNew ? 'Create New Formulation' : `Edit: ${editingProduct.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 text-[#8E909A] hover:text-[#000731] hover:bg-gray-100 rounded transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Full Content Workspace */}
            <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
              {feedback && (
                <div
                  className={`p-3 rounded text-xs flex items-center justify-between gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{feedback.message}</span>
                  </div>
                  <button type="button" onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left Column: Formulation Details, Pricing & Clinical Copy */}
                <div className="lg:col-span-6 space-y-5">
                  {/* Product Name & Slug */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        Formulation Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name || ''}
                        onChange={(e) => {
                          const name = e.target.value;
                          const slug = isNew
                            ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                            : editingProduct.slug;
                          setEditingProduct({ ...editingProduct, name, slug });
                        }}
                        placeholder="e.g. 24K Gold Radiance Elixir"
                        className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.slug || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                        placeholder="e.g. 24k-gold-radiance-elixir-15-in-1-advanced-serum"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>
                  </div>

                  {/* Formula Number & SKU */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        Formula Designation / Title
                      </label>
                      <input
                        type="text"
                        value={editingProduct.formulaNumber || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, formulaNumber: e.target.value })}
                        placeholder="e.g. Formula N° 01 • Advanced Treatment"
                        className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        SKU Code
                      </label>
                      <input
                        type="text"
                        value={editingProduct.sku || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                        placeholder="e.g. OR-PROD-01"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>
                  </div>

                  {/* Category & Concern */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        Category *
                      </label>
                      <select
                        value={editingProduct.categorySlug || 'serum'}
                        onChange={(e) => {
                          const sel = categories.find((c) => c.slug === e.target.value);
                          setEditingProduct({
                            ...editingProduct,
                            categorySlug: e.target.value,
                            categoryName: sel?.name || 'Cellular Serums',
                          });
                        }}
                        className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C] bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        Primary Skin Concern
                      </label>
                      <input
                        type="text"
                        value={editingProduct.concern || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, concern: e.target.value })}
                        placeholder="e.g. Anti-Ageing &amp; Firming"
                        className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>
                  </div>

                  {/* Storefront /shop Filter Tags (MySQL Concerns & Ingredients) */}
                  <div className="bg-[#FAF8F5] p-4 rounded border border-[#000731]/10 space-y-3">
                    <span className="text-[0.68rem] uppercase font-bold text-[#B8976C] tracking-wider block">
                      /shop Filter Assignments (Skin Concerns &amp; Featured Ingredients)
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1.5">
                          Skin Concerns
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {concerns.map((c) => {
                            const selected = (editingProduct.concernSlugs || []).includes(c.slug);
                            return (
                              <label
                                key={c.id}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border text-xs cursor-pointer ${
                                  selected
                                    ? 'bg-[#000731] text-white border-[#000731]'
                                    : 'bg-white text-[#000731] border-[#000731]/15'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => {
                                    const current = editingProduct.concernSlugs || [];
                                    const next = selected
                                      ? current.filter((s) => s !== c.slug)
                                      : [...current, c.slug];
                                    setEditingProduct({ ...editingProduct, concernSlugs: next });
                                  }}
                                  className="sr-only"
                                />
                                <span>{c.title}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1.5">
                          Featured Ingredients
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {ingredients.map((ing) => {
                            const selected = (editingProduct.ingredientSlugs || []).includes(ing.slug);
                            return (
                              <label
                                key={ing.id}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border text-xs cursor-pointer ${
                                  selected
                                    ? 'bg-[#000731] text-white border-[#000731]'
                                    : 'bg-white text-[#000731] border-[#000731]/15'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => {
                                    const current = editingProduct.ingredientSlugs || [];
                                    const next = selected
                                      ? current.filter((s) => s !== ing.slug)
                                      : [...current, ing.slug];
                                    setEditingProduct({ ...editingProduct, ingredientSlugs: next });
                                  }}
                                  className="sr-only"
                                />
                                <span>{ing.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Stock Management */}
                  <div className="bg-[#FAF8F5] p-4 rounded border border-[#000731]/10 space-y-3">
                    <span className="text-[0.68rem] uppercase font-bold text-[#B8976C] tracking-wider block">
                      Pricing &amp; Inventory Controls
                    </span>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                          Selling Price (INR) *
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.basePrice ?? ''}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, basePrice: parseFloat(e.target.value) || 0 })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-bold border border-[#000731]/15 rounded bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                          Offer / Compare Price
                        </label>
                        <input
                          type="number"
                          value={editingProduct.comparePrice ?? ''}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              comparePrice: parseFloat(e.target.value) || undefined,
                            })
                          }
                          placeholder="e.g. 2199"
                          className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                          Stock Count (Units) *
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.stockQuantity ?? ''}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              stockQuantity: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-bold border border-[#000731]/15 rounded bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                          Volume / Weight
                        </label>
                        <input
                          type="text"
                          value={editingProduct.volume || '50 ml'}
                          onChange={(e) => setEditingProduct({ ...editingProduct, volume: e.target.value })}
                          placeholder="e.g. 50 ml"
                          className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subtitle & Description */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      Atelier Subtitle
                    </label>
                    <input
                      type="text"
                      value={editingProduct.subtitle || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, subtitle: e.target.value })}
                      placeholder="e.g. 24K Radiance Elixir • 15-in-1 French Bio-Complex"
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      Clinical Description
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.description || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                      placeholder="Dermal rejuvenation and bio-active benefits..."
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  {/* Four Icon Labels Beneath Gallery */}
                  <div className="bg-[#FAF8F5] p-4 rounded border border-[#000731]/10 space-y-2.5">
                    <span className="text-[0.68rem] uppercase font-bold text-[#B8976C] tracking-wider block">
                      Four Gallery Icon Labels (Displayed Ordered Beneath PDP Gallery)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[0, 1, 2, 3].map((idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={editingProduct.highlightBadges?.[idx] || ''}
                          onChange={(e) => {
                            const next = [
                              editingProduct.highlightBadges?.[0] || '',
                              editingProduct.highlightBadges?.[1] || '',
                              editingProduct.highlightBadges?.[2] || '',
                              editingProduct.highlightBadges?.[3] || '',
                            ];
                            next[idx] = e.target.value;
                            setEditingProduct({ ...editingProduct, highlightBadges: next });
                          }}
                          placeholder={`Icon label ${idx + 1}`}
                          className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Inside the Formula Editorial Overview (Accordion 1) */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      Inside the Formula (Accordion 1 Narrative)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.insideFormula || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, insideFormula: e.target.value })}
                      placeholder="Editorial explanation shown inside the 'Inside the formula' accordion..."
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  {/* Full Ingredients */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      Full Ingredients (INCI List — Accordion 3)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.fullIngredients || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, fullIngredients: e.target.value })}
                      placeholder="Aqua (Water), 24K Colloidal Gold, Niacinamide, Sodium Hyaluronate..."
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  {/* How To Use / The Ritual (Accordion 2) */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      The Ritual / Application Directions (Accordion 2)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.howToUse || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, howToUse: e.target.value })}
                      placeholder="Smooth over clean skin before moisturiser, using the amount indicated on your pack."
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  {/* Packaging & Delivery (Accordion 4) */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                      Packaging &amp; Delivery Details (Accordion 4)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.packagingDelivery || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, packagingDelivery: e.target.value })}
                      placeholder="Net contents, packaging materials, dispatch timing, and return eligibility details..."
                      className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                    />
                  </div>

                  {/* Product SEO Metadata */}
                  <div className="bg-[#FAF8F5] p-3.5 rounded-sm border border-[#000731]/10 space-y-2.5">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                      Search Engine Optimization (SEO)
                    </span>
                    <div>
                      <label className="block text-[0.7rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        SEO Meta Title
                      </label>
                      <input
                        type="text"
                        value={editingProduct.metaTitle || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, metaTitle: e.target.value })
                        }
                        placeholder={`${editingProduct.name || 'Product'} | ORELLI PARIS`}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>
                    <div>
                      <label className="block text-[0.7rem] font-semibold uppercase tracking-wider text-[#000731] mb-1">
                        SEO Meta Description
                      </label>
                      <textarea
                        rows={2}
                        value={editingProduct.metaDescription || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            metaDescription: e.target.value,
                          })
                        }
                        placeholder="Concise 140–160 character description for Google search snippets..."
                        className="w-full px-3 py-2 text-xs bg-white border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                      />
                    </div>
                  </div>

                  {/* Key Actives Editor (Profile Box + Accordion 1 + Ingredients Page) */}
                  <div className="bg-[#FAF8F5] p-3.5 rounded-sm border border-[#000731]/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                        Key Active Profile (Accordion 1 &amp; Ingredients Page)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const list = Array.isArray(editingProduct.keyActives) ? [...editingProduct.keyActives] : [];
                          list.push({ name: '', benefit: '' });
                          setEditingProduct({ ...editingProduct, keyActives: list });
                        }}
                        className="text-[0.68rem] uppercase font-bold text-[#000731] hover:text-[#B8976C] border border-[#000731]/20 px-2.5 py-1 rounded bg-white"
                      >
                        + Add Active
                      </button>
                    </div>
                    {(editingProduct.keyActives || []).length === 0 ? (
                      <p className="text-[0.7rem] text-[#8E909A]">No actives added yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {(editingProduct.keyActives || []).map((act, idx) => (
                          <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={act.name}
                              onChange={(e) => {
                                const list = [...(editingProduct.keyActives || [])];
                                list[idx] = { ...list[idx], name: e.target.value };
                                setEditingProduct({ ...editingProduct, keyActives: list });
                              }}
                              placeholder="Active name (e.g. 24K Gold)"
                              className="col-span-4 px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                            />
                            <input
                              type="text"
                              value={act.benefit}
                              onChange={(e) => {
                                const list = [...(editingProduct.keyActives || [])];
                                list[idx] = { ...list[idx], benefit: e.target.value };
                                setEditingProduct({ ...editingProduct, keyActives: list });
                              }}
                              placeholder="Clinical benefit..."
                              className="col-span-7 px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const list = (editingProduct.keyActives || []).filter((_, i) => i !== idx);
                                setEditingProduct({ ...editingProduct, keyActives: list });
                              }}
                              className="col-span-1 text-rose-600 hover:text-rose-800 flex justify-center"
                              title="Remove active"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Formulation Media Suite (Drag-and-Drop Hero, Unlimited Gallery Images & Video) */}
                <div className="lg:col-span-6 bg-[#FAF8F5]/80 p-5 rounded-sm border border-[#000731]/10 space-y-5">
                  <div className="border-b border-[#000731]/10 pb-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="font-serif text-base font-bold text-[#000731] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#B8976C]" />
                        <span>Formulation Media Suite (Hero, Gallery &amp; Video)</span>
                      </h4>
                      <span className="text-[0.62rem] uppercase tracking-wider font-semibold text-[#B8976C] bg-white px-2 py-0.5 rounded border border-[#000731]/10">
                        Drag &amp; Drop to Reorder
                      </span>
                    </div>
                    <p className="text-[0.68rem] text-[#5A5D6B] mt-0.5">
                      Position #1 is the <strong>Hero Image</strong>. Drag any card to reorder, add unlimited gallery images, or remove images.
                    </p>
                  </div>

                  {/* Unified Drag-and-Drop Hero + Gallery Image List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                        Hero &amp; Gallery Images ({getOrderedImages(editingProduct).length})
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const list = getOrderedImages(editingProduct);
                          applyOrderedImages([...list, '']);
                        }}
                        className="inline-flex items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-[#000731] text-white hover:bg-[#B8976C] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Image
                      </button>
                    </div>

                    <div className="space-y-3">
                      {getOrderedImages(editingProduct).map((imgUrl, idx) => {
                        const isHero = idx === 0;
                        const isDragTarget = dragOverImgIdx === idx && draggedImgIdx !== idx;
                        return (
                          <div
                            key={`prod-img-${idx}`}
                            draggable
                            onDragStart={(e) => {
                              setDraggedImgIdx(idx);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragOverImgIdx !== idx) setDragOverImgIdx(idx);
                            }}
                            onDragLeave={() => {
                              if (dragOverImgIdx === idx) setDragOverImgIdx(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedImgIdx !== null) {
                                handleReorderProductImages(draggedImgIdx, idx);
                              }
                              setDraggedImgIdx(null);
                              setDragOverImgIdx(null);
                            }}
                            onDragEnd={() => {
                              setDraggedImgIdx(null);
                              setDragOverImgIdx(null);
                            }}
                            className={`bg-white p-3.5 rounded border shadow-xs transition-all ${
                              isDragTarget
                                ? 'border-[#B8976C] ring-2 ring-[#B8976C]/30'
                                : isHero
                                ? 'border-[#B8976C]/70'
                                : 'border-[#000731]/10'
                            } ${draggedImgIdx === idx ? 'opacity-60' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[#000731]/5">
                              <div className="flex items-center gap-2">
                                <span
                                  className="cursor-grab active:cursor-grabbing text-[#8E909A] hover:text-[#000731]"
                                  title="Drag to reorder"
                                >
                                  <GripVertical className="w-4 h-4" />
                                </span>
                                {isHero ? (
                                  <span className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#B8976C]/15 text-[#8C6D46] border border-[#B8976C]/40">
                                    1. Hero Image (Primary)
                                  </span>
                                ) : (
                                  <span className="text-[0.65rem] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FAF8F5] text-[#5A5D6B] border border-[#000731]/10">
                                    Gallery #{idx}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                {!isHero && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetAsHeroImage(idx)}
                                    className="text-[0.65rem] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-[#B8976C]/40 text-[#8C6D46] hover:bg-[#B8976C]/10 transition-colors"
                                  >
                                    Set as Hero
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveProductImage(idx)}
                                  className="inline-flex items-center gap-1 text-[0.65rem] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                                  title="Remove image"
                                >
                                  <Trash2 className="w-3 h-3" /> Remove
                                </button>
                              </div>
                            </div>

                            <MediaUploader
                              label=""
                              value={imgUrl}
                              onChange={(url) => {
                                setEditingProduct((prev) => {
                                  if (!prev) return prev;
                                  const list = getOrderedImages(prev);
                                  list[idx] = url;
                                  const [nextHero = '', ...nextGallery] = list;
                                  return {
                                    ...prev,
                                    imageUrl: nextHero,
                                    gallery: nextGallery,
                                  };
                                });
                              }}
                              mediaType="image"
                              helpText={
                                isHero
                                  ? 'Primary hero image displayed across shop cards, search, and PDP main viewport.'
                                  : 'Displayed in the Product Detail gallery carousel in this exact order.'
                              }
                              placeholder="/assets/prod-gold-elixir.png or /uploads/image.jpg"
                            />

                            {isHero && (
                              <div className="flex items-center gap-2 flex-wrap mt-2.5 pt-2.5 border-t border-[#000731]/5">
                                <span className="text-[0.65rem] text-[#8E909A] font-semibold uppercase">Presets:</span>
                                {IMAGE_PRESETS.map((img) => (
                                  <button
                                    key={img.url}
                                    type="button"
                                    onClick={() => {
                                      setEditingProduct({ ...editingProduct, imageUrl: img.url });
                                      setFeedback({
                                        type: 'success',
                                        message: `Applied hero image preset "${img.label}" — save formulation to persist.`,
                                      });
                                    }}
                                    className="text-[0.65rem] bg-gray-100 hover:bg-[#B8976C]/20 hover:text-[#000731] px-2 py-0.5 rounded text-[#5A5D6B] transition-colors"
                                  >
                                    {img.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Two Stacked Media Items Below Guarantee Pills */}
                  <div className="bg-white p-4 rounded border border-[#000731]/10 shadow-xs space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#000731]">
                      3. Below-Gallery Stacked Media (2 Rows — Image or Video)
                    </div>
                    <MediaUploader
                      label="Row 1 Image or Video (Below Guarantee Pills)"
                      value={editingProduct.featureImage1Url || ''}
                      onChange={(url) =>
                        setEditingProduct({ ...editingProduct, featureImage1Url: url })
                      }
                      mediaType="media"
                      defaultAspect="400:450"
                      helpText="Supports images (PNG, JPG, WebP) or videos (MP4, WebM, MOV)."
                      placeholder="/assets/... or /uploads/video.mp4"
                    />
                    <MediaUploader
                      label="Row 2 Image or Video (Below Guarantee Pills)"
                      value={editingProduct.featureImage2Url || ''}
                      onChange={(url) =>
                        setEditingProduct({ ...editingProduct, featureImage2Url: url })
                      }
                      mediaType="media"
                      defaultAspect="400:450"
                      helpText="Supports images (PNG, JPG, WebP) or videos (MP4, WebM, MOV)."
                      placeholder="/assets/... or /uploads/video.mp4"
                    />
                  </div>

                  {/* 4. Product Demonstration Video */}
                  <div className="bg-white p-4 rounded border border-[#000731]/10 shadow-xs">
                    <MediaUploader
                      label="3. Product Demonstration Video (MP4 / WebM)"
                      value={editingProduct.videoUrl || ''}
                      onChange={(url) => setEditingProduct({ ...editingProduct, videoUrl: url })}
                      mediaType="video"
                      helpText="Product ritual film or texture demonstration video. Upload an MP4/WebM file or provide a video URL."
                      placeholder="/assets/hero-video.mp4 or /uploads/video.mp4"
                    />
                    <div className="flex items-center gap-2 flex-wrap mt-2.5 pt-2.5 border-t border-[#000731]/5">
                      <span className="text-[0.65rem] text-[#8E909A] font-semibold uppercase">Video Preset:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct({ ...editingProduct, videoUrl: '/assets/hero-video.mp4' });
                          setFeedback({
                            type: 'success',
                            message: 'Applied atelier film video preset — save formulation to persist.',
                          });
                        }}
                        className="text-[0.65rem] bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 px-2 py-0.5 rounded transition-colors"
                      >
                        ▶ ORELLI Paris Atelier Film (/assets/hero-video.mp4)
                      </button>
                    </div>
                  </div>

                  {pdpCopy && (
                    <VideoOptionsFields
                      title="Product Video Playback & Audio Options (Frontend)"
                      description="Applies to Product Demonstration & Below-Gallery videos across product pages."
                      value={pdpCopy.productVideoOptions}
                      onChange={(next) => setPdpCopy({ ...pdpCopy, productVideoOptions: next })}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="px-6 py-4 border-t border-[#000731]/10 bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.status === 'ACTIVE'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      status: e.target.checked ? 'ACTIVE' : 'DRAFT',
                    })
                  }
                  className="accent-[#000731] w-4 h-4 cursor-pointer flex-shrink-0"
                />
                <span className="text-xs font-semibold text-[#000731]">
                  Visible &amp; Active in Live Boutique Catalog
                </span>
              </label>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 bg-white rounded-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-7 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50 shadow-md"
                >
                  {saving ? 'Saving...' : isNew ? 'Create Formulation' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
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
