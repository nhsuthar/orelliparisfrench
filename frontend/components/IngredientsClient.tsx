'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { IngredientsPageConfig, StoreIngredient } from '@/lib/types';

interface Props {
  ingredients: StoreIngredient[];
  pageConfig: IngredientsPageConfig | null;
}

export default function IngredientsClient({ ingredients, pageConfig }: Props) {
  const [filter, setFilter] = useState('all');

  const categories = useMemo(() => {
    const managed = Array.isArray(pageConfig?.filterTabs) && pageConfig.filterTabs.length > 0
      ? pageConfig.filterTabs.filter((t) => t.isActive !== false && t.slug)
      : [];
    const map = new Map<string, string>();
    for (const item of ingredients) {
      if (item.category && !map.has(item.category)) {
        map.set(item.category, item.categoryLabel || item.category);
      }
    }
    if (managed.length > 0) {
      const extras = Array.from(map.entries())
        .filter(([slug]) => !managed.some((m) => m.slug === slug))
        .map(([slug, label]) => ({ slug, label }));
      return [
        ...managed.map((m) => ({ slug: m.slug, label: m.label })),
        ...extras,
      ];
    }
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [ingredients, pageConfig]);

  const filteredIngredients = ingredients.filter(
    (item) => filter === 'all' || item.category === filter
  );

  return (
    <div className="ingredients-page">
      {/* Hero */}
      <section className="codex-hero concerns-codex-hero">
        <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-hero-split' : 'hero-inner'}>
          {pageConfig?.heroImageUrl?.trim() && (
            <div className="story-image concerns-codex-media uncropped-media">
              <img
                src={pageConfig.heroImageUrl.trim()}
                alt={`${pageConfig?.heading || 'Inside the'} ${pageConfig?.headingEmphasis || 'formula'}`}
              />
            </div>
          )}
          <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-codex-copy' : ''}>
            {(pageConfig?.eyebrow ?? 'Featured Ingredients').trim() && (
              <div className="eyebrow" style={{ marginBottom: '12px' }}>
                {pageConfig?.eyebrow ?? 'Featured Ingredients'}
              </div>
            )}
            {((pageConfig?.heading ?? 'Inside the').trim() ||
              (pageConfig?.headingEmphasis ?? 'formula').trim()) && (
              <h1>
                {pageConfig?.heading ?? 'Inside the'}{' '}
                {(pageConfig?.headingEmphasis ?? 'formula').trim() && (
                  <em>{pageConfig?.headingEmphasis ?? 'formula'}</em>
                )}
              </h1>
            )}
            {(pageConfig?.subtitle ??
              'Discover ingredient dossiers and the Orelli formulas to which they belong.').trim() && (
              <p className="hero-sub">
                {pageConfig?.subtitle ??
                  'Discover ingredient dossiers and the Orelli formulas to which they belong.'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Content Container */}
      <div className="codex-container">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          {(pageConfig?.allTabLabel ?? 'All ingredients').trim() && (
            <button
              type="button"
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {pageConfig?.allTabLabel ?? 'All ingredients'}
            </button>
          )}
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`filter-tab ${filter === cat.slug ? 'active' : ''}`}
              onClick={() => setFilter(cat.slug)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Ingredients Grid */}
        {filteredIngredients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
            No ingredient dossiers found in this category.
          </div>
        ) : (
          <div className="ingredients-grid">
            {filteredIngredients.map((ing) => (
              <article key={ing.id} className="ingredient-card" data-category={ing.category}>
                <div className="ing-category-badge">{ing.badge}</div>
                <h2 className="ing-name">{ing.name}</h2>
                <div className="ing-chemical-inci">{ing.inci}</div>
                <p className="ing-desc">{ing.description}</p>
                <div className="mechanism-box">
                  <h5>Its place in the formula</h5>
                  <p>{ing.placeInFormula}</p>
                </div>
                <div className="ing-footer">
                  <span className="found-in-tag">
                    Discover it in: <strong>{ing.formulation}</strong>
                  </span>
                  <Link href={ing.ctaHref || '/shop'} className="view-formula-btn">
                    {ing.ctaLabel || 'Discover formula'} &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Closing Block */}
        <section
          style={{
            marginTop: '4rem',
            padding: '2.5rem 2.2rem',
            background: '#FFFFFF',
            border: '1px solid var(--border-light)',
            borderRadius: '2px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          {(pageConfig?.closingEyebrow ?? 'Label & Pack Guidance').trim() && (
            <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
              {pageConfig?.closingEyebrow ?? 'Label & Pack Guidance'}
            </div>
          )}
          {(pageConfig?.closingHeading ?? 'Reading a formula').trim() && (
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.75rem, 2.8vw, 2.25rem)',
                fontWeight: 400,
                color: 'var(--color-navy)',
                marginBottom: '0.75rem',
              }}
            >
              {pageConfig?.closingHeading ?? 'Reading a formula'}
            </h2>
          )}
          {(pageConfig?.closingBody ??
            'Featured ingredients introduce the product. Consult the ingredients, directions, and precautions on the pack for your chosen creation.').trim() && (
            <p
              style={{
                color: 'var(--text-subtle)',
                fontSize: '0.94rem',
                lineHeight: 1.75,
                maxWidth: '640px',
                margin: '0 auto 1.5rem',
                fontWeight: 300,
              }}
            >
              {pageConfig?.closingBody ??
                'Featured ingredients introduce the product. Consult the ingredients, directions, and precautions on the pack for your chosen creation.'}
            </p>
          )}
          {(pageConfig?.closingCtaLabel ?? 'Explore the collection').trim() && (
            <Link href={pageConfig?.closingCtaHref || '/shop'} className="button button-dark">
              {pageConfig?.closingCtaLabel ?? 'Explore the collection'} <span>↗</span>
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
