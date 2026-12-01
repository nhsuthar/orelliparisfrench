'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Ingredient {
  id: string;
  name: string;
  category: string;
  badge: string;
  inci: string;
  desc: string;
  placeInFormula: string;
  formulation: string;
  ctaLabel: string;
  ctaHref: string;
}

const INGREDIENTS: Ingredient[] = [
  {
    id: 'gold',
    name: '24K gold',
    category: 'radiance',
    badge: 'Suspended Gold Flakes · Serum Step',
    inci: 'Gold (24K Flakes in Suspension)',
    desc: 'Fine gold flakes give the Elixir a presence you can recognise across a dressing table. Watch them move through the serum as the bottle turns.',
    placeInFormula:
      'Suspended inside the multi-active hydration base to give the 24K Gold Elixir its unmistakable visual character alongside vitamin C, niacinamide, peptides, and hyaluronic acid.',
    formulation: '15-in-1 24K Gold Elixir Serum',
    ctaLabel: 'Discover the Gold Elixir',
    ctaHref: '/products/gold-elixir',
  },
  {
    id: '377',
    name: '377',
    category: 'brightening',
    badge: 'Focused Tone Care · Spot Corrector',
    inci: 'Phenylethyl Resorcinol (377)',
    desc: 'The signature active in our Tone & Dark Spot Corrector. Find it in a formula for the appearance of individual marks and areas of uneven tone.',
    placeInFormula:
      'Featured alongside tranexamic acid, arbutin, and niacinamide in targeted care for lingering post-blemish marks and localised dark spots.',
    formulation: '377 Tone & Dark Spot Corrector',
    ctaLabel: 'Discover the 377 Corrector',
    ctaHref: '/products/spot-corrector',
  },
  {
    id: 'pdrn',
    name: 'PDRN',
    category: 'hydration',
    badge: 'Daily Jelly & Evening Mask',
    inci: 'Sodium DNA (Polydeoxyribonucleotide)',
    desc: 'PDRN is short for polydeoxyribonucleotide. Orelli explores it through two finished formulas: the cool texture of a daily jelly cream and the more deliberate ritual of a mask.',
    placeInFormula:
      'Allows you to choose how PDRN fits your day—either as a cool, light daily moisturiser in Jelly Cream or as an occasional hydration mask in Pink-Vita.',
    formulation: 'PDRN Collagen Jelly Cream & Pink-Vita Mask',
    ctaLabel: 'Explore the PDRN collection',
    ctaHref: '/shop?ingredient=pdrn',
  },
  {
    id: 'retinol',
    name: 'Encapsulated retinol & collagen',
    category: 'texture',
    badge: 'Gradual Surface Care · Silky Cream',
    inci: 'Encapsulated Retinol & Hydrolyzed Collagen',
    desc: 'Encapsulated retinol and hydrolysed collagen feature in the house cream for fine lines and uneven-looking texture. Read the directions for the finished cream before introducing it.',
    placeInFormula:
      'Paired with hyaluronic acid inside a silky cream base to address the look of fine lines and less smooth skin texture over continued use.',
    formulation: 'Retinol Collagen Advanced Repair Day & Night Cream',
    ctaLabel: 'Discover Retinol Collagen',
    ctaHref: '/products/retinol-collagen',
  },
  {
    id: 'hyaluronic-panthenol',
    name: 'Hyaluronic acid & panthenol',
    category: 'hydration',
    badge: 'Fresh Hydration · Daily Moisturiser',
    inci: 'Sodium Hyaluronate & Panthenol',
    desc: 'Both appear in the Jelly Cream’s moisturising formula. Its light texture makes it a natural starting point for someone who wants hydration with a fresh finish.',
    placeInFormula:
      'Works alongside PDRN and peptides to quench skin that feels tight without the weight of a richer cream.',
    formulation: 'PDRN Collagen Jelly Cream',
    ctaLabel: 'Discover Jelly Cream',
    ctaHref: '/products/jelly-cream',
  },
  {
    id: 'vitc-niacinamide',
    name: 'Vitamin C & niacinamide',
    category: 'radiance',
    badge: 'Two Rituals · Cream or Serum',
    inci: '3-O-Ethyl Ascorbic Acid & Niacinamide',
    desc: 'This pairing appears in two different rituals. The Radiance Cream brings it into a daily moisturising step. The Elixir offers a serum for those who enjoy a few drops before cream.',
    placeInFormula:
      'Offers two textures for all-over radiance care—either a lightweight morning cream with arbutin or a silky serum beneath moisturiser.',
    formulation: 'Vitamin C + Niacinamide Radiance Cream & 24K Gold Elixir',
    ctaLabel: 'Explore radiance care',
    ctaHref: '/shop?concern=radiance',
  },
];

export default function IngredientsPage() {
  const [filter, setFilter] = useState('all');

  const filteredIngredients = INGREDIENTS.filter(
    (item) => filter === 'all' || item.category === filter
  );

  return (
    <main>
      {/* Hero */}
      <section className="codex-hero">
        <div className="hero-inner">
          <div className="eyebrow">Orelli Paris · Featured Ingredients</div>
          <h1>Inside the <em>formula</em></h1>
          <p className="hero-sub">
            An ingredient can explain how a product feels, what gives it its appearance, or why you might choose it. Discover six ingredient stories and the Orelli formulas to which they belong.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="codex-container">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ingredients
          </button>
          <button
            type="button"
            className={`filter-tab ${filter === 'radiance' ? 'active' : ''}`}
            onClick={() => setFilter('radiance')}
          >
            Radiance &amp; Glow
          </button>
          <button
            type="button"
            className={`filter-tab ${filter === 'hydration' ? 'active' : ''}`}
            onClick={() => setFilter('hydration')}
          >
            Hydration &amp; PDRN
          </button>
          <button
            type="button"
            className={`filter-tab ${filter === 'brightening' ? 'active' : ''}`}
            onClick={() => setFilter('brightening')}
          >
            Focused Tone
          </button>
          <button
            type="button"
            className={`filter-tab ${filter === 'texture' ? 'active' : ''}`}
            onClick={() => setFilter('texture')}
          >
            Texture Care
          </button>
        </div>

        {/* Ingredients Grid */}
        <div className="ingredients-grid">
          {filteredIngredients.map((ing) => (
            <article key={ing.id} className="ingredient-card" data-category={ing.category}>
              <div className="ing-category-badge">{ing.badge}</div>
              <h2 className="ing-name">{ing.name}</h2>
              <div className="ing-chemical-inci">{ing.inci}</div>
              <p className="ing-desc">{ing.desc}</p>
              <div className="mechanism-box">
                <h5>Its place in the formula</h5>
                <p>{ing.placeInFormula}</p>
              </div>
              <div className="ing-footer">
                <span className="found-in-tag">
                  Discover it in: <strong>{ing.formulation}</strong>
                </span>
                <Link href={ing.ctaHref} className="view-formula-btn">
                  {ing.ctaLabel} &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Closing Block: Reading a formula */}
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
          <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>Label &amp; Pack Guidance</div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.75rem, 2.8vw, 2.25rem)',
              fontWeight: 400,
              color: 'var(--color-navy)',
              marginBottom: '0.75rem',
            }}
          >
            Reading a formula
          </h2>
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
            Featured ingredients introduce the product. The full ingredient list describes the formula you will use. Consult the ingredients, directions, and precautions on the pack for your chosen creation.
          </p>
          <Link href="/shop" className="button button-dark">
            Explore the collection <span>↗</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
