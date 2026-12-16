'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import type { RitualsPageConfig, StoreRitual } from '@/lib/types';

interface Props {
  rituals: StoreRitual[];
  pageConfig?: RitualsPageConfig | null;
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '/assets/combo-advanced-repair.png';
  return url.startsWith('http') || url.startsWith('/') ? url : `/${url}`;
}

export default function RitualsClient({ rituals, pageConfig = null }: Props) {
  const [filter, setFilter] = useState('all');
  const [expandedRituals, setExpandedRituals] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const toggleExplore = (id: string) => {
    setExpandedRituals((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const managedTabs = Array.isArray(pageConfig?.filterTabs) && pageConfig.filterTabs.length > 0
    ? pageConfig.filterTabs.filter((t) => t.isActive !== false && t.value)
    : [];

  const derivedCategories = Array.from(
    new Set(rituals.map((r) => r.filterCategory).filter(Boolean))
  );

  const filterTabOptions = managedTabs.length > 0
    ? [
        ...managedTabs,
        ...derivedCategories
          .filter((cat) => !managedTabs.some((t) => t.value === cat))
          .map((cat) => ({ value: cat, label: cat, isActive: true })),
      ]
    : derivedCategories.map((cat) => ({ value: cat, label: cat, isActive: true }));

  const filteredCombos = rituals.filter(
    (c) => filter === 'all' || c.filterCategory === filter
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddComboToBag = (combo: StoreRitual) => {
    addItem({
      id: combo.slug,
      slug: combo.slug,
      name: combo.name,
      price: combo.bundlePrice,
      originalPrice: combo.originalTotalPrice,
      image: normalizeAssetUrl(combo.imageUrl),
      volume: `${combo.items.length} Formulas Set`,
      formulaNumber: 'Ritual Set',
      quantity: 1,
    });
    showToast(`Added "${combo.name}" to your bag.`);
    openCart();
  };

  const handleBuyComboNow = (combo: StoreRitual) => {
    addItem({
      id: combo.slug,
      slug: combo.slug,
      name: combo.name,
      price: combo.bundlePrice,
      originalPrice: combo.originalTotalPrice,
      image: normalizeAssetUrl(combo.imageUrl),
      volume: `${combo.items.length} Formulas Set`,
      formulaNumber: 'Ritual Set',
      quantity: 1,
    });
    router.push('/checkout');
  };

  return (
    <div className="rituals-page">
      <header className="rituals-hero concerns-codex-hero">
        <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-hero-split' : 'hero-inner'}>
          {pageConfig?.heroImageUrl?.trim() && (
            <div className="story-image concerns-codex-media">
              <img
                src={normalizeAssetUrl(pageConfig.heroImageUrl.trim())}
                alt={pageConfig?.heroHeading || 'Curated routines from the Paris collection.'}
              />
            </div>
          )}
          <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-codex-copy' : ''}>
            {(pageConfig?.heroEyebrow ?? 'Paired skincare').trim() && (
              <div className="eyebrow" style={{ color: 'var(--accent-gold)', marginBottom: '12px' }}>
                {pageConfig?.heroEyebrow ?? 'Paired skincare'}
              </div>
            )}
            {(pageConfig?.heroHeading ?? 'Curated routines from the Paris collection.').trim() && (
              <h1>{pageConfig?.heroHeading ?? 'Curated routines from the Paris collection.'}</h1>
            )}
            {(pageConfig?.heroSubtitle ??
              'Discover how Orelli Paris formulas sit together across morning hydration, targeted tone care, and evening texture renewal. Explore each individual product or bring the full routine into your bag.').trim() && (
              <p className="hero-sub">
                {pageConfig?.heroSubtitle ??
                  'Discover how Orelli Paris formulas sit together across morning hydration, targeted tone care, and evening texture renewal. Explore each individual product or bring the full routine into your bag.'}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="rituals-container">
        <div className="ritual-filter-tabs">
          {(pageConfig?.allTabLabel ?? 'All Rituals').trim() && (
            <button
              type="button"
              className={`ritual-tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {pageConfig?.allTabLabel ?? 'All Rituals'}
            </button>
          )}
          {filterTabOptions.map((tab) => (
            <button
              type="button"
              key={tab.value}
              className={`ritual-tab-btn ${filter === tab.value ? 'active' : ''}`}
              onClick={() => setFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rituals-editorial-list">
          {filteredCombos.map((combo, idx) => {
            const isExpanded = expandedRituals.includes(combo.id);
            const hasEditorial = Boolean(combo.editorialImageUrl?.trim());
            const isReverse = idx % 2 === 1;
            const cardEl = (
              <article className="combo-card" data-category={combo.filterCategory}>
                <div className="combo-img-wrap">
                  <span className="combo-badge-steps">
                    <i className="ph ph-sparkle"></i> {combo.items.length} Formulas Included
                  </span>
                  <img
                    src={normalizeAssetUrl(combo.imageUrl)}
                    alt={`Orelli Paris ${combo.name}`}
                    className="combo-img"
                  />
                </div>
                <div className="combo-content">
                  <div className="combo-tag">{combo.tagline}</div>
                  <h2 className="combo-title">{combo.name}</h2>
                  <p className="combo-desc">{combo.description}</p>

                  <div className="combo-pricing-row">
                    <span className="combo-sale-price">
                      {formatEur(combo.bundlePrice)}
                    </span>
                  </div>

                  <div className="bundle-includes">
                    {(pageConfig?.insideTitleLabel ?? 'Inside the ritual').trim() && (
                      <div className="bundle-includes-title">
                        <i className="ph ph-package"></i>{' '}
                        {pageConfig?.insideTitleLabel ?? 'Inside the ritual'}
                      </div>
                    )}
                    <ul className="bundle-items-list">
                      {combo.items.map((item) => (
                        <li key={item.productId} className="bundle-item">
                          <i className="ph ph-check"></i>
                          <span>
                            <strong>{item.quantity}×</strong>{' '}
                            <Link
                              href={`/product/${item.slug}`}
                              style={{
                                color: 'inherit',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                              }}
                            >
                              {item.name}
                            </Link>{' '}
                            ({item.volume})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '1.15rem' }}>
                    <button
                      type="button"
                      onClick={() => toggleExplore(combo.id)}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        fontSize: '0.76rem',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        fontWeight: 600,
                        color: 'var(--color-navy)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{pageConfig?.exploreLabel ?? 'Explore each formula'}</span>
                      <i className={`ph ph-caret-${isExpanded ? 'up' : 'down'}`} />
                    </button>
                    {isExpanded && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          marginTop: '0.75rem',
                        }}
                      >
                        {combo.items.map((f) => (
                          <Link
                            key={f.productId}
                            href={`/product/${f.slug}`}
                            className="active-pill"
                            style={{
                              textDecoration: 'none',
                              border: '1px solid var(--border-light)',
                            }}
                          >
                            {f.name} ↗
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="combo-actions">
                    {isCommerceEnabled ? (
                      <>
                        <button
                          type="button"
                          className="btn-add-combo"
                          onClick={() => handleAddComboToBag(combo)}
                        >
                          <i className="ph ph-handbag"></i>{' '}
                          {pageConfig?.addToBagLabel !== undefined
                            ? pageConfig.addToBagLabel.trim()
                              ? pageConfig.addToBagLabel
                              : 'Add to bag'
                            : 'Add to bag'}
                        </button>
                        <button
                          type="button"
                          className="btn-buynow-combo"
                          onClick={() => handleBuyComboNow(combo)}
                        >
                          <i className="ph ph-lightning"></i> {pageConfig?.buyNowLabel ?? 'Buy now'}
                        </button>
                      </>
                    ) : (
                      <Link
                        href={buildConciergeHref(combo.name)}
                        className="btn-add-combo"
                        style={{ flex: 1, textDecoration: 'none' }}
                      >
                        <i className="ph ph-envelope-simple"></i> Contact Concierge
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );

            if (!hasEditorial) {
              return <div key={combo.id}>{cardEl}</div>;
            }

            return (
              <div
                key={combo.id}
                className={`ritual-editorial-row ${isReverse ? 'reverse' : ''}`}
              >
                <div className="ritual-editorial-media">
                  <img
                    src={normalizeAssetUrl(combo.editorialImageUrl)}
                    alt={`${combo.name} — Orelli Paris`}
                  />
                </div>
                <div className="ritual-editorial-card-col">{cardEl}</div>
              </div>
            );
          })}
        </div>

        <section className="rituals-why-section">
          <div className="why-header">
            {(pageConfig?.guidanceEyebrow ?? 'Routine Guidance').trim() && (
              <div className="eyebrow" style={{ color: 'var(--accent-gold)' }}>
                {pageConfig?.guidanceEyebrow ?? 'Routine Guidance'}
              </div>
            )}
            {(pageConfig?.guidanceHeading ?? 'Choosing your ritual').trim() && (
              <h2>{pageConfig?.guidanceHeading ?? 'Choosing your ritual'}</h2>
            )}
            {(pageConfig?.guidanceBody ??
              'Start with the concern you notice most. Each product can be explored individually, so you can see what it brings to the set and decide which steps belong in your routine.').trim() && (
              <p>
                {pageConfig?.guidanceBody ??
                  'Start with the concern you notice most. Each product can be explored individually, so you can see what it brings to the set and decide which steps belong in your routine.'}
              </p>
            )}
            {(pageConfig?.guidanceCtaLabel ?? 'Shop by concern').trim() && (
              <div style={{ marginTop: '2rem' }}>
                <Link href={pageConfig?.guidanceCtaHref || '/concerns'} className="button button-light">
                  {pageConfig?.guidanceCtaLabel ?? 'Shop by concern'} <span>↗</span>
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>

      {toastMessage && (
        <div className="toast-msg active" id="toastMsg" style={{ display: 'flex' }}>
          <i
            className="ph ph-check-circle"
            style={{ color: 'var(--accent-gold)', fontSize: '1.4rem' }}
          ></i>
          <span id="toastText">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
