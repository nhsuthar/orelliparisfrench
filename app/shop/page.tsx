'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/lib/cart-store';
import { COLLECTION_PRODUCTS, CollectionCardProduct } from '@/lib/catalog';

type ProductItem = CollectionCardProduct;
const PRODUCTS: ProductItem[] = COLLECTION_PRODUCTS;

export default function ShopPage() {
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  // Read URL search params on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const concernParam = params.get('concern');
      if (concernParam && concernParam !== 'all') {
        setSelectedConcerns([concernParam]);
      }
      const ingredientParam = params.get('ingredient');
      if (ingredientParam && ingredientParam !== 'all') {
        setSelectedIngredients([ingredientParam]);
      }
    }
  }, []);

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
    setSelectedConcerns([]);
    setSelectedIngredients([]);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    let result = PRODUCTS.filter((prod) => {
      if (selectedConcerns.length > 0 && !selectedConcerns.includes(prod.concern)) {
        return false;
      }
      if (selectedIngredients.length > 0 && !selectedIngredients.some((ing) => prod.ingredients.includes(ing))) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.salePrice - b.salePrice);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.salePrice - a.salePrice);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [selectedConcerns, selectedIngredients, sortBy]);

  const handleAddToCart = (product: ProductItem) => {
    addItem({
      id: product.id,
      slug: product.id,
      name: product.name,
      price: product.salePrice,
      originalPrice: product.origPrice,
      image: product.img,
      volume: '50ml',
      formulaNumber: product.formula,
      quantity: 1
    });

    setToastMessage('Added to your bag.');
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);

    openCart();
  };

  return (
    <>
      {/* SHOP HEADER & BREADCRUMBS */}
      <header className="shop-header">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <span style={{ color: 'var(--color-navy)', fontWeight: 600 }}>The collection</span>
          </nav>
          <div className="eyebrow" style={{ marginBottom: '10px' }}>ORELLI PARIS SKINCARE</div>
          <h1 className="shop-title">The Paris Collection</h1>
          <p className="shop-subtitle">
            A gold-flecked elixir. A cool PDRN jelly. A cream for the dark mark that lingers. Formulated in France and shaped by Korean skin science, the first Orelli collection brings six distinct expressions of care to the dressing table.
          </p>
        </div>
      </header>

      {/* MAIN SHOPPING SECTION */}
      <main className="shop-main-section">
        <div className="container">
          <div className="shop-layout">

            {/* SIDEBAR FILTERS (DESKTOP & MOBILE DRAWER) */}
            <aside className={`filter-sidebar ${mobileFilterOpen ? 'active' : ''}`} id="filterSidebar">
              <div className="filter-sidebar-header">
                <h2 className="filter-sidebar-title">
                  <i className="ph ph-sliders body-icon"></i> Find your formula
                </h2>
                <button className="clear-filters-btn" id="clearAllFiltersBtn" onClick={clearAllFilters}>
                  Clear filters
                </button>
              </div>

              {/* Skin Concern Filter */}
              <div className="filter-group">
                <h3 className="filter-group-title">Skin Concern</h3>
                <ul className="filter-options-list">
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="concern"
                          value="radiance"
                          checked={selectedConcerns.includes('radiance')}
                          onChange={() => toggleConcern('radiance')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Dullness &amp; radiance</span>
                      </div>
                      <span className="filter-count">2</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="concern"
                          value="dark-spots"
                          checked={selectedConcerns.includes('dark-spots')}
                          onChange={() => toggleConcern('dark-spots')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Dark spots &amp; uneven tone</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="concern"
                          value="aging"
                          checked={selectedConcerns.includes('aging')}
                          onChange={() => toggleConcern('aging')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Fine lines &amp; texture</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="concern"
                          value="hydration"
                          checked={selectedConcerns.includes('hydration')}
                          onChange={() => toggleConcern('hydration')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Dryness &amp; hydration</span>
                      </div>
                      <span className="filter-count">2</span>
                    </label>
                  </li>
                </ul>
              </div>

              {/* Featured Ingredients Filter */}
              <div className="filter-group">
                <h3 className="filter-group-title">Featured ingredients</h3>
                <ul className="filter-options-list">
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="gold"
                          checked={selectedIngredients.includes('gold')}
                          onChange={() => toggleIngredient('gold')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>24K gold</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="symwhite"
                          checked={selectedIngredients.includes('symwhite')}
                          onChange={() => toggleIngredient('symwhite')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>377</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="pdrn"
                          checked={selectedIngredients.includes('pdrn')}
                          onChange={() => toggleIngredient('pdrn')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>PDRN</span>
                      </div>
                      <span className="filter-count">2</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="retinol"
                          checked={selectedIngredients.includes('retinol')}
                          onChange={() => toggleIngredient('retinol')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Encapsulated retinol</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="vitc"
                          checked={selectedIngredients.includes('vitc')}
                          onChange={() => toggleIngredient('vitc')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Vitamin C</span>
                      </div>
                      <span className="filter-count">1</span>
                    </label>
                  </li>
                  <li>
                    <label className="filter-option-label">
                      <div className="filter-checkbox-wrap">
                        <input
                          type="checkbox"
                          name="ingredient"
                          value="niacinamide"
                          checked={selectedIngredients.includes('niacinamide')}
                          onChange={() => toggleIngredient('niacinamide')}
                        />
                        <span className="custom-checkbox"></span>
                        <span>Niacinamide</span>
                      </div>
                      <span className="filter-count">2</span>
                    </label>
                  </li>
                </ul>
              </div>

              {/* Close Mobile Filter Drawer button */}
              <button
                className="btn btn-primary"
                id="applyMobileFilterBtn"
                style={{ width: '100%', display: mobileFilterOpen ? 'block' : 'none', marginTop: '1.5rem' }}
                onClick={() => setMobileFilterOpen(false)}
              >
                Apply Filters
              </button>
            </aside>

            {/* PRODUCTS CONTENT AREA */}
            <section className="shop-content-area">

              {/* TOOLBAR (RESULTS COUNT, FILTER TRIGGER, SORTING) */}
              <div className="shop-toolbar">
                <div className="toolbar-info">
                  The collection &middot; <strong id="displayedCount">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'formula' : 'formulas'}
                </div>

                <div className="toolbar-actions">
                  {/* Mobile Filter Button */}
                  <button
                    className="mobile-filter-trigger"
                    id="openMobileFilterBtn"
                    aria-label="Open Filter Options"
                    onClick={() => setMobileFilterOpen(true)}
                  >
                    <i className="ph ph-sliders"></i> Filters
                  </button>

                  {/* Sort Dropdown */}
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
                      <option value="rating">Top Rated</option>
                      <option value="name-asc">Name: A to Z</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ACTIVE FILTER TAGS ROW */}
              {(selectedConcerns.length > 0 || selectedIngredients.length > 0) && (
                <div className="active-tags-row" id="activeTagsContainer">
                  {selectedConcerns.map((c) => (
                    <span key={c} className="active-tag-pill">
                      Concern: {c} <i className="ph ph-x" onClick={() => toggleConcern(c)}></i>
                    </span>
                  ))}
                  {selectedIngredients.map((i) => (
                    <span key={i} className="active-tag-pill">
                      Active: {i} <i className="ph ph-x" onClick={() => toggleIngredient(i)}></i>
                    </span>
                  ))}
                </div>
              )}

              {/* PRODUCTS GRID */}
              <div className="shop-grid" id="productsGridContainer">
                {filteredProducts.length === 0 ? (
                  <div className="empty-results" style={{ gridColumn: '1 / -1', padding: '4rem 1rem', textAlign: 'center' }}>
                    <i className="ph ph-magnifying-glass body-icon" style={{ fontSize: '2.5rem', color: 'var(--text-subtle)' }}></i>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '1rem 0 0.5rem' }}>No Formulations Found</h3>
                    <p style={{ color: 'var(--text-subtle)', marginBottom: '1.5rem' }}>There are no treatments matching your exact filter selection.</p>
                    <button className="btn btn-outline" onClick={clearAllFilters}>Clear filters</button>
                  </div>
                ) : (
                  filteredProducts.map((prod) => (
                    <article key={prod.id} className="product-card" data-id={prod.id}>
                      <span className="product-badge-flag">
                        <span className="french-flag-badge">
                          <span className="stripe-b"></span>
                          <span className="stripe-w"></span>
                          <span className="stripe-r"></span>
                        </span>
                        {prod.badge}
                      </span>

                      <div className="card-img-wrap">
                        <Link href={`/products/${prod.id}`} aria-label={`View ${prod.name}`}>
                          <img src={prod.img} alt={prod.name} />
                        </Link>
                        <div className="card-overlay-actions">
                          <button
                            type="button"
                            className="card-action-btn"
                            onClick={() => setQuickViewProduct(prod)}
                          >
                            <i className="ph ph-eye"></i> At a glance
                          </button>
                          <button
                            type="button"
                            className="card-action-btn"
                            onClick={() => handleAddToCart(prod)}
                          >
                            <i className="ph ph-handbag"></i> Add to bag
                          </button>
                        </div>
                      </div>

                      <div className="card-content">
                        <span className="formula-num">{prod.formula}</span>
                        <h3 className="card-title">
                          <Link href={`/products/${prod.id}`}>{prod.shortName}</Link>
                        </h3>
                        <p className="product-subtitle">{prod.subtitle}</p>

                        <div className="key-actives-row">
                          {prod.activePills.map((pill) => (
                            <span key={pill} className="active-pill">{pill}</span>
                          ))}
                        </div>

                        <p className="product-card-desc">{prod.desc}</p>

                        <div className="card-bottom">
                          <div className="card-price-group">
                            <span className="card-price">₹{prod.salePrice.toLocaleString('en-IN')}.00</span>
                            <span className="card-original-price">₹{prod.origPrice.toLocaleString('en-IN')}.00</span>
                          </div>
                          {prod.reviews > 0 && (
                            <div className="rating-stars">
                              <i className="ph-fill ph-star"></i>
                              <span>{prod.rating}</span>
                              <span className="rating-count">({prod.reviews})</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>

            </section>
          </div>
        </div>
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
              <img id="modalImg" src={quickViewProduct.img} alt={quickViewProduct.name} />
            </div>
            <div className="modal-info-col">
              <span className="modal-formula" id="modalFormula">{quickViewProduct.formula}</span>
              <h3 className="modal-title" id="modalTitle">{quickViewProduct.shortName}</h3>
              <div className="modal-price-row">
                <span className="modal-price" id="modalPrice">₹{quickViewProduct.salePrice.toLocaleString('en-IN')}.00</span>
                <span className="modal-orig-price" id="modalOrigPrice">₹{quickViewProduct.origPrice.toLocaleString('en-IN')}.00</span>
              </div>
              <p className="modal-desc" id="modalDesc">
                {quickViewProduct.desc}
              </p>
              <div className="modal-actions-row">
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
                <Link
                  href={`/products/${quickViewProduct.id}`}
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
