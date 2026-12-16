'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import type {
  ShopPageConfig,
  StoreCategory,
  StoreConcern,
  StoreIngredient,
  StoreProduct,
} from '@/lib/types';

interface ShopClientProps {
  products: StoreProduct[];
  categories?: StoreCategory[];
  concerns?: StoreConcern[];
  ingredients?: StoreIngredient[];
  pageConfig?: ShopPageConfig | null;
}

const CONCERN_ALIAS_GROUPS: Record<string, string[]> = {
  radiance: ['radiance', 'dullness', 'dull', 'glow'],
  dullness: ['dullness', 'radiance', 'dull', 'glow'],
  aging: ['aging', 'anti-ageing', 'ageing', 'line', 'wrinkle', 'elastic'],
  'anti-ageing': ['anti-ageing', 'aging', 'ageing', 'line', 'wrinkle', 'elastic'],
  'dark-spots': ['dark-spots', 'dark', 'spot', 'pigment', 'tone'],
  hydration: ['hydration', 'hydrat', 'dehydrat', 'barrier', 'dry'],
};

const INGREDIENT_ALIAS_GROUPS: Record<string, string[]> = {
  '377': ['377', 'symwhite', 'resorcinol'],
  symwhite: ['symwhite', '377', 'resorcinol'],
  vitc: ['vitc', 'vitc-niacinamide', 'vitamin c', 'ascorbic'],
  'vitc-niacinamide': ['vitc-niacinamide', 'vitc', 'vitamin c', 'ascorbic', 'niacinamide'],
  pdrn: ['pdrn', 'sodium dna'],
  retinol: ['retinol', 'bakuchiol'],
  gold: ['gold', '24k'],
  'hyaluronic-panthenol': ['hyaluronic-panthenol', 'hyaluronic', 'panthenol', 'ceramide'],
};

function normalizeText(p: StoreProduct): string {
  const actives = Array.isArray(p.keyActives)
    ? p.keyActives.map((a) => `${a.name} ${a.benefit}`).join(' ')
    : '';
  return `${p.name} ${p.subtitle} ${p.description} ${p.concern} ${p.fullIngredients} ${actives}`.toLowerCase();
}

function normalizeFilterSlug(raw: string, validSlugs: string[]): string {
  const lower = raw.toLowerCase();
  if (validSlugs.includes(lower)) return lower;
  for (const slug of validSlugs) {
    const aliases = CONCERN_ALIAS_GROUPS[slug] || INGREDIENT_ALIAS_GROUPS[slug];
    if (aliases && aliases.includes(lower)) return slug;
  }
  return lower;
}

function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function matchesCategoryKey(p: StoreProduct, key: string, categoryLabel?: string): boolean {
  const lower = key.toLowerCase().trim();
  const prodSlug = (p.categorySlug || '').toLowerCase().trim();
  const prodNameSlug = slugifyText(p.categoryName || '');
  if (prodSlug === lower || prodNameSlug === lower) {
    return true;
  }
  if (categoryLabel && p.categoryName) {
    if (p.categoryName.toLowerCase().trim() === categoryLabel.toLowerCase().trim()) {
      return true;
    }
  }
  // Handle common singular/plural slug differences (e.g. serum vs serums)
  if (prodSlug && (prodSlug === `${lower}s` || `${prodSlug}s` === lower)) {
    return true;
  }
  return false;
}

function matchesConcernKey(p: StoreProduct, key: string): boolean {
  const lower = key.toLowerCase();
  const aliases = CONCERN_ALIAS_GROUPS[lower] || [lower, lower.replace(/-/g, ' ')];
  const explicit = Array.isArray(p.concernSlugs) ? p.concernSlugs.map((s) => s.toLowerCase()) : [];
  if (explicit.some((s) => aliases.includes(s) || s === lower)) {
    return true;
  }
  const c = (p.concern || '').toLowerCase();
  const hay = normalizeText(p);
  return aliases.some((term) => c.includes(term) || hay.includes(term));
}

function matchesIngredientKey(p: StoreProduct, key: string): boolean {
  const lower = key.toLowerCase();
  const aliases = INGREDIENT_ALIAS_GROUPS[lower] || [lower, lower.replace(/-/g, ' ')];
  const explicit = Array.isArray(p.ingredientSlugs)
    ? p.ingredientSlugs.map((s) => s.toLowerCase())
    : [];
  if (explicit.some((s) => aliases.includes(s) || s === lower)) {
    return true;
  }
  const hay = normalizeText(p);
  return aliases.some((term) => hay.includes(term));
}

export default function ShopClient({
  products,
  categories = [],
  concerns = [],
  ingredients = [],
  pageConfig = null,
}: ShopClientProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openFilterGroups, setOpenFilterGroups] = useState<{
    category: boolean;
    concern: boolean;
    ingredient: boolean;
  }>({
    category: false,
    concern: false,
    ingredient: false,
  });

  const toggleFilterGroup = (key: 'category' | 'concern' | 'ingredient') => {
    setOpenFilterGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const categoryOptions = useMemo(
    () =>
      categories
        .filter((c) => c.type === 'PRODUCT_TYPE' && c.isActive !== false)
        .map((c) => ({ value: c.slug, label: c.name })),
    [categories]
  );

  const concernOptions = useMemo(() => {
    const activeConcerns = concerns.filter((c) => c.isActive !== false && c.showInShopFilter !== false);
    if (activeConcerns.length > 0) {
      return activeConcerns.map((c) => ({ value: c.slug, label: c.title }));
    }
    return categories
      .filter((c) => c.type === 'CONCERN' && c.isActive !== false)
      .map((c) => ({ value: c.slug, label: c.name }));
  }, [concerns, categories]);

  const ingredientOptions = useMemo(
    () =>
      ingredients
        .filter((i) => i.isActive !== false && i.showInShopFilter !== false)
        .map((i) => ({ value: i.slug, label: i.name })),
    [ingredients]
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const nextOpen: Partial<typeof openFilterGroups> = {};
      const catParam = params.get('category');
      if (catParam && catParam !== 'all') {
        const normalizedCat = catParam.toLowerCase().trim();
        const matchedOpt = categoryOptions.find(
          (o) =>
            o.value.toLowerCase() === normalizedCat ||
            o.value.toLowerCase() === `${normalizedCat}s` ||
            `${o.value.toLowerCase()}s` === normalizedCat ||
            slugifyText(o.label) === slugifyText(catParam)
        );
        setSelectedCategories([matchedOpt ? matchedOpt.value : normalizedCat]);
        nextOpen.category = true;
      }
      const concernParam = params.get('concern');
      if (concernParam && concernParam !== 'all') {
        setSelectedConcerns([
          normalizeFilterSlug(
            concernParam,
            concernOptions.map((o) => o.value)
          ),
        ]);
        nextOpen.concern = true;
      }
      const ingredientParam = params.get('ingredient');
      if (ingredientParam && ingredientParam !== 'all') {
        setSelectedIngredients([
          normalizeFilterSlug(
            ingredientParam,
            ingredientOptions.map((o) => o.value)
          ),
        ]);
        nextOpen.ingredient = true;
      }
      if (Object.keys(nextOpen).length > 0) {
        setOpenFilterGroups((prev) => ({ ...prev, ...nextOpen }));
      }
    }
  }, [categoryOptions, concernOptions, ingredientOptions]);

  const toggleCategory = (val: string) => {
    setSelectedCategories((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const toggleConcern = (val: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const toggleIngredient = (val: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(val) ? prev.filter((i) => i !== val) : [...prev, val]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedConcerns([]);
    setSelectedIngredients([]);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    const result = products.filter((prod) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some((cat) => {
          const opt = categoryOptions.find((o) => o.value === cat);
          return matchesCategoryKey(prod, cat, opt?.label);
        })
      ) {
        return false;
      }
      if (
        selectedConcerns.length > 0 &&
        !selectedConcerns.some((c) => matchesConcernKey(prod, c))
      ) {
        return false;
      }
      if (
        selectedIngredients.length > 0 &&
        !selectedIngredients.some((ing) => matchesIngredientKey(prod, ing))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.basePrice - a.basePrice);
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, selectedCategories, selectedConcerns, selectedIngredients, categoryOptions, sortBy]);

  const handleAddToCart = (product: StoreProduct) => {
    addItem({
      id: product.slug,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      image: product.imageUrl,
      volume: product.volume,
      formulaNumber: product.formulaNumber,
      quantity: 1,
    });

    setToastMessage('Added to your bag.');
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);

    openCart();
  };

  return (
    <>
      {/* SHOP HEADER */}
      <header className="shop-header">
        <div className="container">
          {(pageConfig?.heroEyebrow ?? 'ORELLI PARIS SKINCARE').trim() && (
            <div className="eyebrow" style={{ marginBottom: '10px' }}>
              {pageConfig?.heroEyebrow ?? 'ORELLI PARIS SKINCARE'}
            </div>
          )}
          {(pageConfig?.heroHeading ?? 'The Paris Collection').trim() && (
            <h1 className="shop-title">{pageConfig?.heroHeading ?? 'The Paris Collection'}</h1>
          )}
          {(pageConfig?.heroSubtitle ??
            'A gold-flecked elixir. A cool PDRN jelly. A cream for the dark mark that lingers. Formulated in France and shaped by Korean skin science, the first Orelli collection brings six distinct expressions of care to the dressing table.').trim() && (
            <p className="shop-subtitle">
              {pageConfig?.heroSubtitle ??
                'A gold-flecked elixir. A cool PDRN jelly. A cream for the dark mark that lingers. Formulated in France and shaped by Korean skin science, the first Orelli collection brings six distinct expressions of care to the dressing table.'}
            </p>
          )}
        </div>
      </header>

      {/* MAIN SHOPPING SECTION */}
      <main className="shop-main-section">
        <div className="container">
          <div className="shop-layout">
            {mobileFilterOpen && (
              <div
                className="mobile-filter-backdrop"
                aria-hidden="true"
                onClick={() => setMobileFilterOpen(false)}
              />
            )}
            {/* SIDEBAR FILTERS (DESKTOP & MOBILE DRAWER) */}
            <aside className={`filter-sidebar ${mobileFilterOpen ? 'active' : ''}`} id="filterSidebar">
              <div className="filter-sidebar-header">
                {(pageConfig?.sidebarTitle ?? 'Find your formula').trim() && (
                  <h2 className="filter-sidebar-title">
                    <i className="ph ph-sliders body-icon"></i>{' '}
                    {pageConfig?.sidebarTitle ?? 'Find your formula'}
                  </h2>
                )}
                <div className="filter-sidebar-actions">
                  {(pageConfig?.clearFiltersLabel ?? 'Clear filters').trim() && (
                    <button className="clear-filters-btn" id="clearAllFiltersBtn" onClick={clearAllFilters}>
                      {pageConfig?.clearFiltersLabel ?? 'Clear filters'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="mobile-filter-close-btn"
                    aria-label="Close filters"
                    onClick={() => setMobileFilterOpen(false)}
                  >
                    <X className="w-4 h-4" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              {[
                ...((pageConfig?.showCategoryFilter ?? true) && categoryOptions.length > 0
                  ? [
                      {
                        key: 'category' as const,
                        inputName: 'category',
                        title: pageConfig?.categoryFilterTitle ?? 'Category',
                        options: categoryOptions,
                        selectedValues: selectedCategories,
                        onToggle: toggleCategory,
                        getCount: (val: string) => {
                          const opt = categoryOptions.find((o) => o.value === val);
                          return products.filter((p) => matchesCategoryKey(p, val, opt?.label)).length;
                        },
                      },
                    ]
                  : []),
                ...((pageConfig?.showConcernFilter ?? true) && concernOptions.length > 0
                  ? [
                      {
                        key: 'concern' as const,
                        inputName: 'concern',
                        title: pageConfig?.concernFilterTitle ?? 'Skin Concern',
                        options: concernOptions,
                        selectedValues: selectedConcerns,
                        onToggle: toggleConcern,
                        getCount: (val: string) =>
                          products.filter((p) => matchesConcernKey(p, val)).length,
                      },
                    ]
                  : []),
                ...((pageConfig?.showIngredientFilter ?? true) && ingredientOptions.length > 0
                  ? [
                      {
                        key: 'ingredient' as const,
                        inputName: 'ingredient',
                        title: pageConfig?.ingredientFilterTitle ?? 'Featured ingredients',
                        options: ingredientOptions,
                        selectedValues: selectedIngredients,
                        onToggle: toggleIngredient,
                        getCount: (val: string) =>
                          products.filter((p) => matchesIngredientKey(p, val)).length,
                      },
                    ]
                  : []),
              ].map((group) => {
                const isOpen = openFilterGroups[group.key];
                const selectedCount = group.selectedValues.length;
                return (
                  <div className="filter-group" key={group.key}>
                    <button
                      type="button"
                      className="filter-accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => toggleFilterGroup(group.key)}
                    >
                      <h3 className="filter-group-title">{group.title}</h3>
                      <span className="filter-accordion-meta">
                        {selectedCount > 0 && (
                          <span className="filter-active-badge">{selectedCount}</span>
                        )}
                        <i
                          className={`ph ph-caret-down filter-accordion-chevron ${
                            isOpen ? 'open' : ''
                          }`}
                        ></i>
                      </span>
                    </button>

                    {isOpen && (
                      <div className="filter-accordion-body">
                        <ul className="filter-options-list">
                          {group.options.map((opt) => {
                            const count = group.getCount(opt.value);
                            return (
                              <li key={opt.value}>
                                <label className="filter-option-label">
                                  <div className="filter-checkbox-wrap">
                                    <input
                                      type="checkbox"
                                      name={group.inputName}
                                      value={opt.value}
                                      checked={group.selectedValues.includes(opt.value)}
                                      onChange={() => group.onToggle(opt.value)}
                                    />
                                    <span className="custom-checkbox"></span>
                                    <span>{opt.label}</span>
                                  </div>
                                  <span className="filter-count">{count}</span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Close Mobile Filter Drawer button */}
              {mobileFilterOpen && (
                <button
                  type="button"
                  className="btn btn-primary mobile-filter-apply-btn"
                  id="applyMobileFilterBtn"
                  onClick={() => setMobileFilterOpen(false)}
                >
                  Apply Filters
                </button>
              )}
            </aside>

            {/* PRODUCTS CONTENT AREA */}
            <section className="shop-content-area">
              <div className="shop-toolbar">
                <div className="toolbar-info">
                  {pageConfig?.collectionCountLabel || 'The collection'} &middot;{' '}
                  <strong id="displayedCount">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'formula' : 'formulas'}
                </div>

                <div className="toolbar-actions">
                  <button
                    className="mobile-filter-trigger"
                    id="openMobileFilterBtn"
                    aria-label="Open Filter Options"
                    onClick={() => setMobileFilterOpen(true)}
                  >
                    <i className="ph ph-sliders"></i> Filters
                  </button>

                  <div className="sort-select-wrap">
                    <label htmlFor="sortDropdown">Sort:</label>
                    <select
                      id="sortDropdown"
                      className="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="featured">Featured</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="name-asc">Name: A to Z</option>
                    </select>
                  </div>
                </div>
              </div>

              {(selectedCategories.length > 0 ||
                selectedConcerns.length > 0 ||
                selectedIngredients.length > 0) && (
                <div className="active-tags-row" id="activeTagsContainer">
                  {selectedCategories.map((cat) => {
                    const label = categoryOptions.find((o) => o.value === cat)?.label || cat;
                    const pillPrefix = pageConfig?.categoryFilterTitle?.trim() || 'Category';
                    return (
                      <span key={cat} className="active-tag-pill">
                        {pillPrefix}: {label} <i className="ph ph-x" onClick={() => toggleCategory(cat)}></i>
                      </span>
                    );
                  })}
                  {selectedConcerns.map((c) => {
                    const label = concernOptions.find((o) => o.value === c)?.label || c;
                    return (
                      <span key={c} className="active-tag-pill">
                        Concern: {label} <i className="ph ph-x" onClick={() => toggleConcern(c)}></i>
                      </span>
                    );
                  })}
                  {selectedIngredients.map((i) => {
                    const label = ingredientOptions.find((o) => o.value === i)?.label || i;
                    return (
                      <span key={i} className="active-tag-pill">
                        Active: {label} <i className="ph ph-x" onClick={() => toggleIngredient(i)}></i>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="shop-grid" id="productsGridContainer">
                {filteredProducts.length === 0 ? (
                  <div className="empty-results" style={{ gridColumn: '1 / -1', padding: '4rem 1rem', textAlign: 'center' }}>
                    <i className="ph ph-magnifying-glass body-icon" style={{ fontSize: '2.5rem', color: 'var(--text-subtle)' }}></i>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '1rem 0 0.5rem' }}>
                      {pageConfig?.emptyHeading ?? 'No Formulations Found'}
                    </h3>
                    <p style={{ color: 'var(--text-subtle)', marginBottom: '1.5rem' }}>
                      {pageConfig?.emptyBody ?? 'There are no treatments matching your exact filter selection.'}
                    </p>
                    {(pageConfig?.clearFiltersLabel ?? 'Clear filters').trim() && (
                      <button className="btn btn-outline" onClick={clearAllFilters}>
                        {pageConfig?.clearFiltersLabel ?? 'Clear filters'}
                      </button>
                    )}
                  </div>
                ) : (
                  filteredProducts.map((prod) => {
                    const activePills = Array.isArray(prod.keyActives)
                      ? prod.keyActives.map((a) => a.name).slice(0, 4)
                      : [];

                    return (
                      <article key={prod.id} className="product-card" data-id={prod.slug}>
                        <span className="product-badge-flag">
                          <span className="french-flag-badge">
                            <span className="stripe-b"></span>
                            <span className="stripe-w"></span>
                            <span className="stripe-r"></span>
                          </span>
                          {prod.concern || prod.categoryName}
                        </span>

                        <div className="card-img-wrap">
                          <Link
                            href={`/product/${prod.slug}`}
                            aria-label={`View ${prod.name}`}
                          >
                            <img src={prod.imageUrl} alt={prod.name} />
                          </Link>
                          <div className="card-overlay-actions">
                            <button
                              type="button"
                              className="card-action-btn"
                              onClick={() => setQuickViewProduct(prod)}
                            >
                              <i className="ph ph-eye"></i> At a glance
                            </button>
                            {isCommerceEnabled ? (
                              <button
                                type="button"
                                className="card-action-btn"
                                onClick={() => handleAddToCart(prod)}
                              >
                                <i className="ph ph-handbag"></i> Add to bag
                              </button>
                            ) : (
                              <Link
                                href={buildConciergeHref(prod.name)}
                                className="card-action-btn"
                              >
                                <i className="ph ph-envelope-simple"></i> Contact Concierge
                              </Link>
                            )}
                          </div>
                        </div>

                        <div className="card-content">
                          <span className="formula-num">{prod.formulaNumber}</span>
                          <h3 className="card-title">
                            <Link href={`/product/${prod.slug}`}>{prod.name}</Link>
                          </h3>
                          <p className="product-subtitle">{prod.subtitle}</p>
                          <div className="card-bottom">
                            <div className="card-price-group">
                              <span className="card-price">{formatEur(prod.basePrice)}</span>
                            </div>
                          </div>

                          <div className="key-actives-row">
                            {activePills.map((pill) => (
                              <span key={pill} className="active-pill">{pill}</span>
                            ))}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </div>

        {/* EDITORIAL PAIR BELOW COLLECTION */}
        <section
          className="section editorial-pair-section"
          aria-label={pageConfig?.editorialPairHeading || 'Nightly Glow Ritual'}
          style={{ paddingBottom: '12px' }}
        >
          <div className="section-heading">
            {(pageConfig?.editorialPairEyebrow ?? 'Campagne Parisienne').trim() && (
              <div className="eyebrow">{pageConfig?.editorialPairEyebrow ?? 'Campagne Parisienne'}</div>
            )}
            {(pageConfig?.editorialPairHeading ?? 'Nightly Glow Ritual').trim() && (
              <h2>{pageConfig?.editorialPairHeading ?? 'Nightly Glow Ritual'}</h2>
            )}
          </div>
          <div className="editorial-pair-grid">
            <Link href="/product/pdrn-collagen-jelly-cream" className="editorial-pair-card">
              <img
                src={pageConfig?.editorialPairLeftImageUrl?.trim() || '/assets/campaign-shop-1.jpg'}
                alt="Orelli Paris — PDRN Collagen Jelly Cream"
                style={{ objectPosition: 'top center' }}
              />
            </Link>
            <Link href="/product/retinol-collagen" className="editorial-pair-card">
              <img
                src={pageConfig?.editorialPairRightImageUrl?.trim() || '/assets/campaign-shop-2.jpg'}
                alt="Orelli Paris — Retinol Collagen Crème"
                style={{ objectPosition: 'top center' }}
              />
            </Link>
          </div>
        </section>
      </main>

      {/* QUICK VIEW MODAL DIALOG */}
      {quickViewProduct && (
        <div
          className="modal-overlay active"
          id="quickViewOverlay"
          style={{ display: 'flex' }}
          onClick={() => setQuickViewProduct(null)}
        >
          <div className="quickview-modal" id="quickViewModal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close Preview"
            >
              <i className="ph ph-x"></i>
            </button>
            <div className="modal-img-col">
              <img id="modalImg" src={quickViewProduct.imageUrl} alt={quickViewProduct.name} />
            </div>
            <div className="modal-info-col">
              <span className="modal-formula" id="modalFormula">{quickViewProduct.formulaNumber}</span>
              <h3 className="modal-title" id="modalTitle">{quickViewProduct.name}</h3>
              <div className="modal-price-row">
                <span className="modal-price" id="modalPrice">{formatEur(quickViewProduct.basePrice)}</span>
              </div>
              <p className="modal-desc" id="modalDesc">
                {quickViewProduct.description}
              </p>
              <div className="modal-actions-row">
                {isCommerceEnabled ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    id="modalAddBtn"
                    style={{ flex: 1 }}
                    onClick={() => {
                      handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                  >
                    <i className="ph ph-handbag"></i> Add to bag
                  </button>
                ) : (
                  <Link
                    href={buildConciergeHref(quickViewProduct.name)}
                    className="btn btn-primary"
                    id="modalAddBtn"
                    style={{ flex: 1 }}
                    onClick={() => setQuickViewProduct(null)}
                  >
                    <i className="ph ph-envelope-simple"></i> Contact Concierge
                  </Link>
                )}
                <Link
                  href={`/product/${quickViewProduct.slug}`}
                  className="btn btn-outline"
                  id="modalDetailLink"
                  style={{ padding: '0.95rem 1.4rem' }}
                >
                  Discover the formula
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="toast-box active" id="toastBox" style={{ display: 'flex' }}>
          <i className="ph ph-check-circle" style={{ color: 'var(--accent-gold)', fontSize: '1.3rem' }}></i>
          <span id="toastText">{toastMessage}</span>
        </div>
      )}
    </>
  );
}
