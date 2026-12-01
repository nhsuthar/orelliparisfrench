'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';

interface RitualFormulaRef {
  qty: number;
  name: string;
  volume: string;
  slug: string;
}

interface ComboItem {
  id: string;
  name: string;
  category: string;
  tag: string;
  desc: string;
  salePrice: number;
  origPrice: number;
  img: string;
  badgeSteps: string;
  badgeStepsIcon: string;
  formulas: RitualFormulaRef[];
}

const COMBOS: ComboItem[] = [
  {
    id: 'advanced-repair',
    name: 'Advanced Repair Ritual',
    category: 'repair',
    tag: 'Texture & Fine Lines',
    desc: 'A ritual centred on Retinol Collagen and the appearance of fine lines and uneven texture. Explore each accompanying formula and introduce the retinol step according to its directions.',
    salePrice: 4495,
    origPrice: 4589,
    img: '/assets/combo-advanced-repair.png',
    badgeSteps: '3 Formulas Included',
    badgeStepsIcon: 'ph-check-circle',
    formulas: [
      { qty: 1, name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', slug: 'gold-elixir' },
      { qty: 1, name: 'Retinol Collagen Advanced Repair Day & Night Cream', volume: '50 ml', slug: 'retinol-collagen' },
      { qty: 1, name: 'PDRN Pink-Vita Collagen Deep Mask', volume: '4 Masks', slug: 'collagen-mask' },
    ],
  },
  {
    id: 'day-night',
    name: 'Complete Day & Night Ritual',
    category: 'day-night',
    tag: 'Morning & Evening Routine',
    desc: 'Care for opposite ends of the day. Begin with morning radiance and make room for texture-focused care in the evening.',
    salePrice: 5495,
    origPrice: 5864,
    img: '/assets/combo-day-night.png',
    badgeSteps: '4 Formulas Included',
    badgeStepsIcon: 'ph-clock-afternoon',
    formulas: [
      { qty: 1, name: '377 Tone & Dark Spot Corrector', volume: '30 ml', slug: 'spot-corrector' },
      { qty: 1, name: 'Vitamin C + Niacinamide Radiance Cream', volume: '50 ml', slug: 'vitc-cream' },
      { qty: 1, name: 'Retinol Collagen Advanced Repair Day & Night Cream', volume: '50 ml', slug: 'retinol-collagen' },
      { qty: 1, name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', slug: 'gold-elixir' },
    ],
  },
  {
    id: 'glass-skin',
    name: 'Glass-Skin Hydration Ritual',
    category: 'hydration',
    tag: 'Three Expressions of Hydration',
    desc: 'The glide of the Elixir, the coolness of Jelly Cream, the stillness of a Pink-Vita mask. Three expressions of hydration, with the mask reserved for an occasional ritual.',
    salePrice: 4495,
    origPrice: 4719,
    img: '/assets/combo-glass-skin.png',
    badgeSteps: '3 Formulas Included',
    badgeStepsIcon: 'ph-drop',
    formulas: [
      { qty: 1, name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', slug: 'gold-elixir' },
      { qty: 1, name: 'PDRN Collagen Jelly Cream', volume: '50 ml', slug: 'jelly-cream' },
      { qty: 1, name: 'PDRN Pink-Vita Collagen Deep Mask', volume: '4 Masks', slug: 'collagen-mask' },
    ],
  },
  {
    id: 'tone-refinement',
    name: 'Tone Refinement Ritual',
    category: 'tone',
    tag: 'All-Over Radiance & Focused Care',
    desc: 'A daily formula for all-over radiance and focused attention for individual marks. Discover the distinction between brightness across the face and evenness in one particular area.',
    salePrice: 4195,
    origPrice: 4419,
    img: '/assets/combo-tone-refinement.png',
    badgeSteps: '3 Formulas Included',
    badgeStepsIcon: 'ph-sparkle',
    formulas: [
      { qty: 1, name: '377 Tone & Dark Spot Corrector', volume: '30 ml', slug: 'spot-corrector' },
      { qty: 1, name: 'Vitamin C + Niacinamide Radiance Cream', volume: '50 ml', slug: 'vitc-cream' },
      { qty: 1, name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', slug: 'gold-elixir' },
    ],
  },
];

export default function RitualsPage() {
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

  const filteredCombos = COMBOS.filter((c) => {
    if (filter === 'all') return true;
    return c.category === filter;
  });

  const handleAddComboToBag = (combo: ComboItem) => {
    addItem({
      id: `combo-${combo.id}`,
      slug: combo.id,
      name: combo.name,
      price: combo.salePrice,
      originalPrice: combo.origPrice,
      image: combo.img,
      volume: combo.badgeSteps,
      formulaNumber: combo.tag,
      quantity: 1,
      isCombo: true,
    });

    setToastMessage('Added to your bag.');
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const handleBuyComboNow = (combo: ComboItem) => {
    addItem({
      id: `combo-${combo.id}`,
      slug: combo.id,
      name: combo.name,
      price: combo.salePrice,
      originalPrice: combo.origPrice,
      image: combo.img,
      volume: combo.badgeSteps,
      formulaNumber: combo.tag,
      quantity: 1,
      isCombo: true,
    });
    router.push('/checkout');
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="rituals-hero">
        <div className="hero-inner">
          <div className="eyebrow">Orelli Paris · Curated Sets</div>
          <h1>The Orelli <em>rituals</em></h1>
          <p className="hero-sub">
            Some gestures belong to the morning. Others deserve an evening of their own. Discover four ways to bring the collection into your routine.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="rituals-container">
        {/* Filter Tabs */}
        <div className="ritual-filter-tabs">
          <button
            className={`ritual-tab-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Rituals (4)
          </button>
          <button
            className={`ritual-tab-btn ${filter === 'repair' ? 'active' : ''}`}
            onClick={() => setFilter('repair')}
          >
            Advanced Repair
          </button>
          <button
            className={`ritual-tab-btn ${filter === 'day-night' ? 'active' : ''}`}
            onClick={() => setFilter('day-night')}
          >
            Complete Day &amp; Night
          </button>
          <button
            className={`ritual-tab-btn ${filter === 'hydration' ? 'active' : ''}`}
            onClick={() => setFilter('hydration')}
          >
            Glass-Skin Hydration
          </button>
          <button
            className={`ritual-tab-btn ${filter === 'tone' ? 'active' : ''}`}
            onClick={() => setFilter('tone')}
          >
            Tone Refinement
          </button>
        </div>

        {/* Combos Showcase Grid */}
        <div className="combos-grid">
          {filteredCombos.map((combo) => {
            const isExpanded = expandedRituals.includes(combo.id);
            return (
              <article key={combo.id} className="combo-card" data-category={combo.category}>
                <div className="combo-img-wrap">
                  <span className="combo-badge-steps">
                    <i className={`ph ${combo.badgeStepsIcon}`}></i> {combo.badgeSteps}
                  </span>
                  <img src={combo.img} alt={`Orelli Paris ${combo.name}`} className="combo-img" />
                </div>
                <div className="combo-content">
                  <div className="combo-tag">{combo.tag}</div>
                  <h2 className="combo-title">{combo.name}</h2>
                  <p className="combo-desc">{combo.desc}</p>

                  {/* Confirmed Products & Quantities directly above the set price */}
                  <div className="bundle-includes">
                    <div className="bundle-includes-title">
                      <i className="ph ph-package"></i> Inside the ritual
                    </div>
                    <ul className="bundle-items-list">
                      {combo.formulas.map((item) => (
                        <li key={item.slug} className="bundle-item">
                          <i className="ph ph-check"></i>
                          <span>
                            <strong>{item.qty}×</strong>{' '}
                            <Link href={`/products/${item.slug}`} style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                              {item.name}
                            </Link>{' '}
                            ({item.volume})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Set Price */}
                  <div className="combo-pricing-row">
                    <span className="combo-sale-price">₹{combo.salePrice.toLocaleString('en-IN')}.00</span>
                    {combo.origPrice > combo.salePrice && (
                      <span className="combo-orig-price">₹{combo.origPrice.toLocaleString('en-IN')}.00</span>
                    )}
                  </div>

                  {/* Explore each formula links */}
                  <div style={{ marginBottom: '1rem' }}>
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
                      <span>Explore each formula</span>
                      <i className={`ph ph-caret-${isExpanded ? 'up' : 'down'}`} />
                    </button>
                    {isExpanded && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                        {combo.formulas.map((f) => (
                          <Link
                            key={f.slug}
                            href={`/products/${f.slug}`}
                            className="active-pill"
                            style={{ textDecoration: 'none', border: '1px solid var(--border-light)' }}
                          >
                            {f.name} ↗
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="combo-actions">
                    <button
                      type="button"
                      className="btn-add-combo"
                      onClick={() => handleAddComboToBag(combo)}
                    >
                      <i className="ph ph-handbag"></i> Add ritual to bag
                    </button>
                    <button
                      type="button"
                      className="btn-buynow-combo"
                      onClick={() => handleBuyComboNow(combo)}
                    >
                      <i className="ph ph-lightning"></i> Buy now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Closing Block: Choosing your ritual */}
        <section className="rituals-why-section">
          <div className="why-header">
            <div className="eyebrow" style={{ color: 'var(--accent-gold)' }}>Routine Guidance</div>
            <h2>Choosing your ritual</h2>
            <p>
              Start with the concern you notice most. Each product can be explored individually, so you can see what it brings to the set and decide which steps belong in your routine.
            </p>
            <div style={{ marginTop: '1.75rem' }}>
              <Link href="/concerns" className="button button-dark">
                Shop by concern <span>↗</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Toast message */}
      {toastMessage && (
        <div className="toast-msg active" id="toastMsg" style={{ display: 'flex' }}>
          <i className="ph ph-check-circle" style={{ color: 'var(--accent-gold)', fontSize: '1.4rem' }}></i>
          <span id="toastText">{toastMessage}</span>
        </div>
      )}
    </main>
  );
}
