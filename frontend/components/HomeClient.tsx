'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import StorefrontVideoPlayer from '@/components/StorefrontVideoPlayer';
import type {
  BrandingSettings,
  HomePageConfig,
  PdpCopySettings,
  StoreBlogPost,
  StoreCategory,
  StoreConcern,
  StoreIngredient,
  StoreProduct,
} from '@/lib/types';

interface HomeClientProps {
  products: StoreProduct[];
  categories: StoreCategory[];
  concerns?: StoreConcern[];
  ingredients?: StoreIngredient[];
  journalPosts: StoreBlogPost[];
  branding?: BrandingSettings | null;
  pageConfig?: HomePageConfig | null;
  pdpCopy?: PdpCopySettings | null;
}

const DEFAULT_STANDARDS = [
  { icon: 'ph-flask', label: 'Dermatologically tested', isActive: true },
  { icon: 'ph-plant', label: 'Vegan & cruelty-free', isActive: true },
  { icon: 'ph-prohibit', label: 'Paraben-free', isActive: true },
  { icon: 'ph-drop-slash', label: 'Mineral oil-free', isActive: true },
  { icon: 'ph-waves', label: 'Sulphate-free', isActive: true },
  { icon: 'ph-percent', label: 'Designed with transparent active percentages', isActive: true },
];

export default function HomeClient({
  products,
  categories,
  concerns = [],
  ingredients = [],
  journalPosts,
  branding = null,
  pageConfig = null,
  pdpCopy = null,
}: HomeClientProps) {
  const activeStandards = (
    pdpCopy?.formulationStandards && pdpCopy.formulationStandards.length > 0
      ? pdpCopy.formulationStandards
      : DEFAULT_STANDARDS
  ).filter((s) => s.isActive !== false && s.label);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showFinalHeroFrame, setShowFinalHeroFrame] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFinalHeroFrame(true);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleQuickAdd = (p: StoreProduct) => {
    addItem({
      id: p.slug,
      slug: p.slug,
      name: p.name,
      price: p.basePrice,
      originalPrice: p.comparePrice,
      imageUrl: p.imageUrl,
      formula: p.formulaNumber,
      volume: p.volume,
      quantity: 1,
    });
    openCart();
  };

  const productTypeTabs = categories
    .filter((c) => c.type === 'PRODUCT_TYPE' && products.some((p) => p.categorySlug === c.slug))
    .slice(0, 6);

  const filteredProducts =
    activeFilter === 'all'
      ? products
      : products.filter((p) => p.categorySlug === activeFilter);

  const spotProduct = products.find(
    (p) => p.slug === '377-tone-and-dark-spot-corrector' || p.slug === 'spot-corrector'
  );
  const elixirProduct = products.find(
    (p) =>
      p.slug === '24k-gold-radiance-elixir-15-in-1-advanced-serum' || p.slug === 'gold-elixir'
  );
  const retinolProduct = products.find((p) => p.slug === 'retinol-collagen');
  const jellyProduct = products.find(
    (p) => p.slug === 'pdrn-collagen-jelly-cream' || p.slug === 'jelly-cream'
  );

  const heroPosterRaw = pageConfig?.heroPosterUrl?.trim() || '';
  const heroPoster =
    heroPosterRaw && heroPosterRaw !== '/assets/hero-cosmetic-elixir.jpg'
      ? heroPosterRaw
      : undefined;
  const ritualPosterRaw = pageConfig?.ritualPosterUrl?.trim() || '';
  const ritualPoster =
    ritualPosterRaw && ritualPosterRaw !== '/assets/hero-cosmetic-elixir.jpg'
      ? ritualPosterRaw
      : undefined;

  return (
    <>
      {/* SECTION: HERO VIDEO */}
      <section className="hero" id="hero">
        <div className="hero-video-wrap">
          {pageConfig?.heroVideoUrl?.trim() ? (
            <StorefrontVideoPlayer
              src={pageConfig.heroVideoUrl.trim()}
              poster={heroPoster}
              options={pageConfig.heroVideoOptions}
              muteButtonClassName="video-audio-toggle-btn--hero"
            />
          ) : heroPoster ? (
            <img
              src={heroPoster}
              alt={pageConfig?.heroHeading || 'ORELLI PARIS'}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : null}
        </div>

        <div className="hero-overlay">
          {showFinalHeroFrame && (
            <div className="hero-frame hero-final-signature" style={{ opacity: 1 }}>
              {(pageConfig?.heroHeading ?? 'Glow, the French Way').trim() && (
                <h1>{pageConfig?.heroHeading ?? 'Glow, the French Way'}</h1>
              )}
              {(pageConfig?.heroSubtitle ??
                'Skincare formulated in France, shaped by Next Gen Korean Skin Science.').trim() && (
                <p>
                  {pageConfig?.heroSubtitle ??
                    'Skincare formulated in France, shaped by Next Gen Korean Skin Science.'}
                </p>
              )}
              {(pageConfig?.heroCtaLabel ?? 'Discover the collection').trim() && (
                <a className="button button-light" href={pageConfig?.heroCtaHref || '#shop'}>
                  {pageConfig?.heroCtaLabel ?? 'Discover the collection'} <span>↗</span>
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION: BELOW-HERO OPENING FEATURE (ONE SQUARE IMAGE + TEXT BESIDE) */}
      {pageConfig?.openingBannerLeftImageUrl?.trim() && (
        <section className="story-section" aria-label="Featured House Note">
          <div className="story">
            <div className="story-image">
              <img
                src={pageConfig.openingBannerLeftImageUrl.trim()}
                alt={pageConfig?.openingBannerHeading || 'Orelli Paris — 24K Gold Radiance Elixir'}
                style={{ objectPosition: 'top center' }}
              />
            </div>
            <div className="story-copy">
              {(pageConfig?.openingBannerEyebrow ?? 'Maison Orelli Paris').trim() && (
                <div className="eyebrow">{pageConfig?.openingBannerEyebrow ?? 'Maison Orelli Paris'}</div>
              )}
              {(pageConfig?.openingBannerHeading ??
                'The light catches a cheekbone. A moment later, the day begins.').trim() && (
                <h2>
                  <em>
                    {pageConfig?.openingBannerHeading ??
                      'The light catches a cheekbone. A moment later, the day begins.'}
                  </em>
                </h2>
              )}
              {(pageConfig?.openingBannerBody ?? 'Glow, the French Way.').trim() && (
                <p>{pageConfig?.openingBannerBody ?? 'Glow, the French Way.'}</p>
              )}
              {(pageConfig?.openingBannerCtaLabel ?? 'Discover the House').trim() && (
                <Link className="button button-dark" href={pageConfig?.openingBannerCtaHref || '/the-house-of-orelli-paris'}>
                  {pageConfig?.openingBannerCtaLabel ?? 'Discover the House'} <span>↗</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION: CONCERNS */}
      <section className="section concerns-section" id="concerns">
        <div className="section-heading">
          {(pageConfig?.concernsEyebrow ?? 'Shop by Skin Concern').trim() && (
            <div className="eyebrow">{pageConfig?.concernsEyebrow ?? 'Shop by Skin Concern'}</div>
          )}
          {(pageConfig?.concernsHeading ?? 'What do you notice first?').trim() && (
            <h2>{pageConfig?.concernsHeading ?? 'What do you notice first?'}</h2>
          )}
          {(pageConfig?.concernsSubtitle ??
            'A mark that lingers on one cheek. Fine lines that catch the afternoon light. Skin that feels tight long before the day is over. A good skincare ritual begins with an observation that is entirely your own.').trim() && (
            <p>
              {pageConfig?.concernsSubtitle ??
                'A mark that lingers on one cheek. Fine lines that catch the afternoon light. Skin that feels tight long before the day is over. A good skincare ritual begins with an observation that is entirely your own.'}
            </p>
          )}
        </div>
        <div className="concerns-grid home-concerns-grid">
          {concerns.length > 0 ? (
            concerns.slice(0, 4).map((c) => (
              <div key={c.id} className="concern-card">
                <div className="concern-thumb">
                  {c.imageUrl?.trim() && (
                    <img
                      src={c.imageUrl}
                      alt={c.leadProductName || c.title}
                    />
                  )}
                </div>
                <span className="concern-tag">{c.tag}</span>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
                <Link
                  className="concern-link"
                  href={c.ctaHref || `/shop?concern=${encodeURIComponent(c.slug)}`}
                >
                  {c.ctaLabel} <span>↗</span>
                </Link>
              </div>
            ))
          ) : (
            <>
              <div className="concern-card">
                <div className="concern-thumb">
                  <img
                    src={spotProduct?.imageUrl || '/assets/prod-spot-corrector.png'}
                    alt={spotProduct?.name || '377 Tone & Dark Spot Corrector'}
                  />
                </div>
                <span className="concern-tag">Melanin Regulation</span>
                <h3>Dark spots &amp; uneven tone</h3>
                <p>For the visible trace a blemish leaves behind and particular areas that appear darker than the skin around them.</p>
                <Link className="concern-link" href={`/product/${spotProduct?.slug || '377-tone-and-dark-spot-corrector'}`}>
                  Discover the 377 Corrector <span>↗</span>
                </Link>
              </div>

              <div className="concern-card">
                <div className="concern-thumb">
                  <img
                    src={elixirProduct?.imageUrl || '/assets/prod-gold-elixir.png'}
                    alt={elixirProduct?.name || '15-in-1 24K Gold Elixir Serum'}
                  />
                </div>
                <span className="concern-tag">Optical Luminosity</span>
                <h3>Dullness &amp; radiance</h3>
                <p>When the whole complexion looks a little flat, choose between the silk of a serum and the familiar gesture of a daily cream.</p>
                <Link className="concern-link" href="/shop?concern=radiance">
                  Explore radiance care <span>↗</span>
                </Link>
              </div>

              <div className="concern-card">
                <div className="concern-thumb">
                  <img
                    src={retinolProduct?.imageUrl || '/assets/prod-retinol-collagen.png'}
                    alt={retinolProduct?.name || 'Retinol Collagen Firming Cream'}
                  />
                </div>
                <span className="concern-tag">Structural Longevity</span>
                <h3>Fine lines &amp; texture</h3>
                <p>For fine lines that catch the light and a skin surface that has begun to look less smooth.</p>
                <Link className="concern-link" href={`/product/${retinolProduct?.slug || 'retinol-collagen'}`}>
                  Discover Retinol Collagen <span>↗</span>
                </Link>
              </div>

              <div className="concern-card">
                <div className="concern-thumb">
                  <img
                    src={jellyProduct?.imageUrl || '/assets/prod-jelly-cream.png'}
                    alt={jellyProduct?.name || 'PDRN Collagen Jelly Cream'}
                  />
                </div>
                <span className="concern-tag">Barrier Defense</span>
                <h3>Dryness &amp; hydration</h3>
                <p>The cool touch of a jelly cream for daily moisture. A mask for the evenings you have a little longer.</p>
                <Link className="concern-link" href="/shop?concern=hydration">
                  Explore hydration care <span>↗</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* SECTION: THE FIRST COLLECTION */}
      <section className="section bestsellers" id="shop">
        <div className="catalog-header">
          <div>
            {(pageConfig?.collectionEyebrow ?? 'The first collection').trim() && (
              <div className="eyebrow">{pageConfig?.collectionEyebrow ?? 'The first collection'}</div>
            )}
            {(pageConfig?.collectionHeading ?? 'Six formulas, up close.').trim() && (
              <h2>{pageConfig?.collectionHeading ?? 'Six formulas, up close.'}</h2>
            )}
            {(pageConfig?.collectionSubtitle ??
              'Turn the Elixir bottle and fine gold drifts through the serum. Lift the Jelly Cream and its cool surface gives way. Discover our formulations, each with a texture to remember and a reason to reach for it.').trim() && (
              <p>
                {pageConfig?.collectionSubtitle ??
                  'Turn the Elixir bottle and fine gold drifts through the serum. Lift the Jelly Cream and its cool surface gives way. Discover our formulations, each with a texture to remember and a reason to reach for it.'}
              </p>
            )}
          </div>
          <ul className="filter-tabs">
            {(pageConfig?.collectionAllTabLabel ?? 'All skincare').trim() && (
              <li>
                <button
                  className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('all')}
                >
                  {pageConfig?.collectionAllTabLabel ?? 'All skincare'}
                </button>
              </li>
            )}
            {productTypeTabs.map((cat) => (
              <li key={cat.id}>
                <button
                  className={`filter-btn ${activeFilter === cat.slug ? 'active' : ''}`}
                  onClick={() => setActiveFilter(cat.slug)}
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="products-grid">
          {filteredProducts.map((p) => {
            const activePills = Array.isArray(p.keyActives)
              ? p.keyActives.map((a) => a.name).slice(0, 4)
              : [];

            return (
              <article key={p.id} className="product-card" data-category={p.categorySlug}>
                <span className="product-badge-flag">
                  <span className="french-flag-badge">
                    <span className="stripe-b" />
                    <span className="stripe-w" />
                    <span className="stripe-r" />
                  </span>
                  {p.concern || p.categoryName}
                </span>
                <div className="card-img-wrap">
                  <Link
                    href={`/product/${p.slug}`}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}
                  >
                    <img src={p.imageUrl} alt={`ORELLI PARIS ${p.name}`} />
                  </Link>
                  {isCommerceEnabled ? (
                    <button
                      className="quick-bag-btn"
                      onClick={() => handleQuickAdd(p)}
                    >
                      <i className="ph ph-handbag" /> {pageConfig?.collectionAddToBagLabel ?? 'Add to bag'}
                    </button>
                  ) : (
                    <Link
                      href={buildConciergeHref(p.name)}
                      className="quick-bag-btn"
                    >
                      <i className="ph ph-envelope-simple" /> Contact Concierge
                    </Link>
                  )}
                </div>
                <div className="card-content">
                  <span className="formula-num">{p.formulaNumber}</span>
                  <h3 className="card-title">
                    <Link href={`/product/${p.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {p.name}
                    </Link>
                  </h3>
                  <p className="product-subtitle">{p.subtitle}</p>
                  <div className="card-bottom">
                    <div className="card-price-group">
                      <span className="card-price">{formatEur(p.basePrice)}</span>
                    </div>
                  </div>
                  <div className="key-actives-row">
                    {activePills.map((pill) => (
                      <span key={pill} className="active-pill">
                        {pill}
                      </span>
                    ))}
                  </div>
                  <p className="product-card-desc">{p.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION: EDITORIAL PAIR ZIG-ZAG (AFTER THE COLLECTION) */}
      {(pageConfig?.editorialPairLeftImageUrl?.trim() ||
        pageConfig?.editorialPairRightImageUrl?.trim()) && (
        <section className="section editorial-pair-section" aria-label="Parisian Glamour Unveiled">
          {((pageConfig?.editorialPairEyebrow ?? 'Campagne Parisienne').trim() ||
            (pageConfig?.editorialPairHeading ?? 'Parisian Glamour Unveiled').trim()) && (
            <div className="section-heading">
              {(pageConfig?.editorialPairEyebrow ?? 'Campagne Parisienne').trim() && (
                <div className="eyebrow">{pageConfig?.editorialPairEyebrow ?? 'Campagne Parisienne'}</div>
              )}
              {(pageConfig?.editorialPairHeading ?? 'Parisian Glamour Unveiled').trim() && (
                <h2>{pageConfig?.editorialPairHeading ?? 'Parisian Glamour Unveiled'}</h2>
              )}
            </div>
          )}
          <div className="campaign-zigzag-list">
            {pageConfig?.editorialPairLeftImageUrl?.trim() && (
              <div className="campaign-zigzag-row">
                <div className="campaign-zigzag-media">
                  <Link
                    href={pageConfig?.editorialRow1CtaHref || '/product/retinol-collagen'}
                    className="editorial-pair-card"
                  >
                    <img
                      src={pageConfig.editorialPairLeftImageUrl.trim()}
                      alt={
                        pageConfig?.editorialRow1Heading ??
                        'Orelli Paris — Retinol Collagen Crème application'
                      }
                      style={{ objectPosition: 'top center' }}
                    />
                  </Link>
                </div>
                <div className="campaign-zigzag-copy">
                  {(pageConfig?.editorialRow1Eyebrow ?? 'Luminous Ritual').trim() && (
                    <div className="eyebrow">
                      {pageConfig?.editorialRow1Eyebrow ?? 'Luminous Ritual'}
                    </div>
                  )}
                  {(pageConfig?.editorialRow1Heading ?? 'Velvet Texture, Effortless Radiance').trim() && (
                    <h3>
                      {pageConfig?.editorialRow1Heading ?? 'Velvet Texture, Effortless Radiance'}
                    </h3>
                  )}
                  {(pageConfig?.editorialRow1Body ??
                    'Rich yet weightless botanical actives melt on contact, enveloping skin in sustained hydration with a refined Parisian satin finish.').trim() && (
                    <p>
                      {pageConfig?.editorialRow1Body ??
                        'Rich yet weightless botanical actives melt on contact, enveloping skin in sustained hydration with a refined Parisian satin finish.'}
                    </p>
                  )}
                  {(pageConfig?.editorialRow1CtaLabel ?? 'Discover Retinol Collagen').trim() && (
                    <Link
                      className="button button-dark"
                      href={pageConfig?.editorialRow1CtaHref || '/product/retinol-collagen'}
                    >
                      {pageConfig?.editorialRow1CtaLabel ?? 'Discover Retinol Collagen'}{' '}
                      <span>↗</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
            {pageConfig?.editorialPairRightImageUrl?.trim() && (
              <div className="campaign-zigzag-row reverse">
                <div className="campaign-zigzag-media">
                  <Link
                    href={
                      pageConfig?.editorialRow2CtaHref ||
                      '/product/24k-gold-radiance-elixir-15-in-1-advanced-serum'
                    }
                    className="editorial-pair-card"
                  >
                    <img
                      src={pageConfig.editorialPairRightImageUrl.trim()}
                      alt={
                        pageConfig?.editorialRow2Heading ??
                        'Orelli Paris — Serum pipette ritual on skin'
                      }
                      style={{ objectPosition: 'top center' }}
                    />
                  </Link>
                </div>
                <div className="campaign-zigzag-copy">
                  {(pageConfig?.editorialRow2Eyebrow ?? 'Precision Application').trim() && (
                    <div className="eyebrow">
                      {pageConfig?.editorialRow2Eyebrow ?? 'Precision Application'}
                    </div>
                  )}
                  {(pageConfig?.editorialRow2Heading ?? 'Every Drop Formulated with Purpose').trim() && (
                    <h3>
                      {pageConfig?.editorialRow2Heading ?? 'Every Drop Formulated with Purpose'}
                    </h3>
                  )}
                  {(pageConfig?.editorialRow2Body ??
                    'Delicate serum droplets infused with concentrated French-Korean skin science to awaken clarity and luminosity from the first application.').trim() && (
                    <p>
                      {pageConfig?.editorialRow2Body ??
                        'Delicate serum droplets infused with concentrated French-Korean skin science to awaken clarity and luminosity from the first application.'}
                    </p>
                  )}
                  {(pageConfig?.editorialRow2CtaLabel ?? 'Explore the Elixir').trim() && (
                    <Link
                      className="button button-dark"
                      href={
                        pageConfig?.editorialRow2CtaHref ||
                        '/product/24k-gold-radiance-elixir-15-in-1-advanced-serum'
                      }
                    >
                      {pageConfig?.editorialRow2CtaLabel ?? 'Explore the Elixir'}{' '}
                      <span>↗</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION: BRAND INTRODUCTION */}
      <section className="story-section" id="about-us">
        <div className="story">
          <div className="story-image">
            {pageConfig?.storyImageUrl?.trim() && (
              <img
                src={pageConfig.storyImageUrl.trim()}
                alt={pageConfig?.storyHeading || 'Maison Orelli Paris Skincare Formulation'}
              />
            )}
          </div>
          <div className="story-copy">
            {(pageConfig?.storyEyebrow ?? 'Maison Orelli Paris').trim() && (
              <div className="eyebrow">{pageConfig?.storyEyebrow ?? 'Maison Orelli Paris'}</div>
            )}
            {(pageConfig?.storyHeading ?? 'The jar you reach for.').trim() && (
              <h2>{pageConfig?.storyHeading ?? 'The jar you reach for.'}</h2>
            )}
            {(pageConfig?.storyParagraph1 ??
              'There is a particular distinction a skincare house can earn. Its jar is the one you reach for half-awake. You know how the cream will feel before you lift the lid. When it is almost empty, you begin to think about the next.').trim() && (
              <p>
                {pageConfig?.storyParagraph1 ??
                  'There is a particular distinction a skincare house can earn. Its jar is the one you reach for half-awake. You know how the cream will feel before you lift the lid. When it is almost empty, you begin to think about the next.'}
              </p>
            )}
            {(pageConfig?.storyParagraph2 ??
              'Orelli Paris was formulated in France with that place on the dressing table in mind. Our formulas draw on Korean skin science and a French appreciation for the pleasure of daily care.').trim() && (
              <p>
                {pageConfig?.storyParagraph2 ??
                  'Orelli Paris was formulated in France with that place on the dressing table in mind. Our formulas draw on Korean skin science and a French appreciation for the pleasure of daily care.'}
              </p>
            )}
            {(pageConfig?.storyCtaLabel ?? 'Discover the house').trim() && (
              <Link className="button button-dark" href={pageConfig?.storyCtaHref || '/the-house-of-orelli-paris'}>
                {pageConfig?.storyCtaLabel ?? 'Discover the house'} <span>↗</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* FORMULATION STANDARDS TRUST BAR */}
      {activeStandards.length > 0 && (
        <section
          aria-label="Formulation Standards"
          className="home-standards-bar"
          style={{
            background: '#FFFFFF',
            borderTop: '1px solid var(--border-light)',
            borderBottom: '1px solid var(--border-light)',
            padding: '28px 6%',
          }}
        >
          <div
            className="home-standards-grid"
            style={{
              maxWidth: '1250px',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '18px 16px',
              textAlign: 'center',
            }}
          >
            {activeStandards.map((item, idx) => (
              <div
                key={idx}
                className="home-standard-item"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '8px 6px',
                }}
              >
                <i
                  className={`ph ${item.icon || 'ph-check-circle'}`}
                  style={{ fontSize: '1.5rem', color: 'var(--accent-gold)' }}
                  aria-hidden="true"
                />
                <span
                  style={{
                    fontSize: '0.74rem',
                    letterSpacing: '0.04em',
                    color: 'var(--color-navy)',
                    fontWeight: 500,
                    lineHeight: 1.35,
                  }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION: INGREDIENTS */}
      <section className="section" id="ingredients">
        <div className="ingredients">
          <div className="ingredient-photo">
            {pageConfig?.ingredientsImageUrl?.trim() && (
              <img
                src={pageConfig.ingredientsImageUrl.trim()}
                alt={pageConfig?.ingredientsHeading || 'Inside the Orelli Paris Formula'}
              />
            )}
          </div>
          <div className="ingredient-copy">
            {(pageConfig?.ingredientsEyebrow ?? 'The Ingredients Edit').trim() && (
              <div className="eyebrow">{pageConfig?.ingredientsEyebrow ?? 'The Ingredients Edit'}</div>
            )}
            {(pageConfig?.ingredientsHeading ?? 'Inside the formula.').trim() && (
              <h2>{pageConfig?.ingredientsHeading ?? 'Inside the formula.'}</h2>
            )}
            {(pageConfig?.ingredientsSubtitle ??
              'A closer look at four ingredients that give the Orelli collection its character.').trim() && (
              <p>
                {pageConfig?.ingredientsSubtitle ??
                  'A closer look at four ingredients that give the Orelli collection its character.'}
              </p>
            )}
            <div className="ingredient-list">
              {ingredients.length > 0
                ? ingredients.slice(0, 4).map((ing) => (
                    <div key={ing.id}>
                      {ing.name}
                      <span>
                        {ing.inci || ing.badge} — Featured in {ing.formulation}.
                      </span>
                    </div>
                  ))
                : products.slice(0, 4).map((prod) => {
                    const leadActive = Array.isArray(prod.keyActives) ? prod.keyActives[0] : undefined;
                    return (
                      <div key={prod.id}>
                        {leadActive?.name || prod.name}
                        <span>
                          {leadActive?.benefit || prod.subtitle} — Featured in {prod.name}.
                        </span>
                      </div>
                    );
                  })}
            </div>
            {(pageConfig?.ingredientsCtaLabel ?? 'Explore the ingredients').trim() && (
              <Link className="button button-dark" href={pageConfig?.ingredientsCtaHref || '/ingredients'}>
                {pageConfig?.ingredientsCtaLabel ?? 'Explore the ingredients'} <span>↗</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* SECTION: THE ORELLI RITUAL */}
      <section className="ritual" id="rituals">
        <div className="ritual-inner">
          <div className="ritual-media">
            <div className="ritual-video-wrap" id="ritualVideoContainer">
              {pageConfig?.ritualVideoUrl?.trim() ? (
                <StorefrontVideoPlayer
                  src={pageConfig.ritualVideoUrl.trim()}
                  className="ritual-video"
                  id="ritualVideo"
                  poster={ritualPoster}
                  options={pageConfig.ritualVideoOptions}
                />
              ) : ritualPoster ? (
                <img
                  className="ritual-video"
                  src={ritualPoster}
                  alt={pageConfig?.ritualHeading || 'The Orelli ritual'}
                />
              ) : null}
              {(pageConfig?.ritualBadgeText ?? 'The Orelli ritual').trim() && (
                <div className="ritual-video-badge">
                  <span className="ritual-pulse-dot" />
                  <span>{pageConfig?.ritualBadgeText ?? 'The Orelli ritual'}</span>
                </div>
              )}
            </div>
          </div>
          <div className="ritual-content">
            {(pageConfig?.ritualEyebrow ?? 'The Orelli ritual').trim() && (
              <div className="eyebrow">{pageConfig?.ritualEyebrow ?? 'The Orelli ritual'}</div>
            )}
            {(pageConfig?.ritualHeading ?? 'A few drops before you dress.').trim() && (
              <h2>{pageConfig?.ritualHeading ?? 'A few drops before you dress.'}</h2>
            )}
            {(pageConfig?.ritualBody ??
              'Bare skin. Morning light. A few drops of Elixir smoothed over the face before cream. A small gesture with a place of its own in the day.').trim() && (
              <p>
                {pageConfig?.ritualBody ??
                  'Bare skin. Morning light. A few drops of Elixir smoothed over the face before cream. A small gesture with a place of its own in the day.'}
              </p>
            )}
            {(pageConfig?.ritualCtaLabel ?? 'Discover the rituals').trim() && (
              <Link className="button button-light" href={pageConfig?.ritualCtaHref || '/rituals'}>
                {pageConfig?.ritualCtaLabel ?? 'Discover the rituals'} <span>↗</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* SECTION: CAMPAIGN LOOKBOOK ZIG-ZAG (EVENING IN PARIS) */}
      {(pageConfig?.campaignPairLeftImageUrl?.trim() ||
        pageConfig?.campaignPairRightImageUrl?.trim()) && (
        <section className="section editorial-pair-section" aria-label="The Art of Elegance">
          <div className="section-heading">
            {(pageConfig?.campaignPairEyebrow ?? 'Campagne Parisienne').trim() && (
              <div className="eyebrow">{pageConfig?.campaignPairEyebrow ?? 'Campagne Parisienne'}</div>
            )}
            {(pageConfig?.campaignPairHeading ?? 'The Art of Elegance').trim() && (
              <h2>{pageConfig?.campaignPairHeading ?? 'The Art of Elegance'}</h2>
            )}
          </div>
          <div className="campaign-zigzag-list">
            {pageConfig?.campaignPairLeftImageUrl?.trim() && (
              <div className="campaign-zigzag-row">
                <div className="campaign-zigzag-media">
                  <Link
                    href={pageConfig?.campaignRow1CtaHref || '/product/retinol-collagen'}
                    className="editorial-pair-card"
                  >
                    <img
                      src={pageConfig.campaignPairLeftImageUrl.trim()}
                      alt={
                        pageConfig?.campaignRow1Heading ??
                        'Orelli Paris — Retinol Collagen Crème in Paris'
                      }
                      style={{ objectPosition: 'top center' }}
                    />
                  </Link>
                </div>
                <div className="campaign-zigzag-copy">
                  {(pageConfig?.campaignRow1Eyebrow ?? 'Nocturnal Repair').trim() && (
                    <div className="eyebrow">
                      {pageConfig?.campaignRow1Eyebrow ?? 'Nocturnal Repair'}
                    </div>
                  )}
                  {(pageConfig?.campaignRow1Heading ?? 'Retinol Collagen Crème in Paris').trim() && (
                    <h3>
                      {pageConfig?.campaignRow1Heading ?? 'Retinol Collagen Crème in Paris'}
                    </h3>
                  )}
                  {(pageConfig?.campaignRow1Body ??
                    'Formulated in Paris with encapsulated retinol and plant collagen to visibly smooth texture, firm contours, and restore luminosity overnight.').trim() && (
                    <p>
                      {pageConfig?.campaignRow1Body ??
                        'Formulated in Paris with encapsulated retinol and plant collagen to visibly smooth texture, firm contours, and restore luminosity overnight.'}
                    </p>
                  )}
                  {(pageConfig?.campaignRow1CtaLabel ?? 'Discover Retinol Collagen').trim() && (
                    <Link
                      className="button button-dark"
                      href={pageConfig?.campaignRow1CtaHref || '/product/retinol-collagen'}
                    >
                      {pageConfig?.campaignRow1CtaLabel ?? 'Discover Retinol Collagen'}{' '}
                      <span>↗</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
            {pageConfig?.campaignPairRightImageUrl?.trim() && (
              <div className="campaign-zigzag-row reverse">
                <div className="campaign-zigzag-media">
                  <Link
                    href={pageConfig?.campaignRow2CtaHref || '/product/retinol-collagen'}
                    className="editorial-pair-card"
                  >
                    <img
                      src={pageConfig.campaignPairRightImageUrl.trim()}
                      alt={
                        pageConfig?.campaignRow2Heading ?? 'Orelli Paris — Evening Ritual'
                      }
                      style={{ objectPosition: 'top center' }}
                    />
                  </Link>
                </div>
                <div className="campaign-zigzag-copy">
                  {(pageConfig?.campaignRow2Eyebrow ?? 'Evening Ritual').trim() && (
                    <div className="eyebrow">
                      {pageConfig?.campaignRow2Eyebrow ?? 'Evening Ritual'}
                    </div>
                  )}
                  {(pageConfig?.campaignRow2Heading ?? 'Timeless Radiance by Candlelight').trim() && (
                    <h3>
                      {pageConfig?.campaignRow2Heading ?? 'Timeless Radiance by Candlelight'}
                    </h3>
                  )}
                  {(pageConfig?.campaignRow2Body ??
                    'A sensorial nightly routine that envelops skin in deep cellular nourishment—crafted for effortless Parisian elegance every evening.').trim() && (
                    <p>
                      {pageConfig?.campaignRow2Body ??
                        'A sensorial nightly routine that envelops skin in deep cellular nourishment—crafted for effortless Parisian elegance every evening.'}
                    </p>
                  )}
                  {(pageConfig?.campaignRow2CtaLabel ?? 'Explore the Ritual').trim() && (
                    <Link
                      className="button button-dark"
                      href={pageConfig?.campaignRow2CtaHref || '/product/retinol-collagen'}
                    >
                      {pageConfig?.campaignRow2CtaLabel ?? 'Explore the Ritual'}{' '}
                      <span>↗</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION: INSTAGRAM FEED (BEFORE NOTES ON BEAUTY) */}
      {pageConfig?.instagramEnabled !== false && (() => {
        const igUrl = branding?.socialInstagram?.trim() || 'https://instagram.com/orelliparis';
        const defaultIgPosts = [
          {
            imageUrl: '/assets/home-opening-elixir.jpg',
            caption: '24K Gold Radiance Elixir — morning light.',
            permalink: igUrl,
          },
          {
            imageUrl: '/assets/home-editorial-left.jpg',
            caption: 'Retinol Collagen Crème — velvety evening care.',
            permalink: igUrl,
          },
          {
            imageUrl: '/assets/home-ritual.jpg',
            caption: 'A few drops before you dress.',
            permalink: igUrl,
          },
          {
            imageUrl: '/assets/home-opening-377.jpg',
            caption: '377 Tone & Dark Spot Corrector.',
            permalink: igUrl,
          },
        ];
        const igPosts =
          Array.isArray(pageConfig?.instagramPosts) && pageConfig.instagramPosts.length > 0
            ? pageConfig.instagramPosts.filter((p) => p.imageUrl?.trim())
            : defaultIgPosts;
        if (igPosts.length === 0) return null;

        return (
          <section className="section instagram-section" id="instagram">
            <div className="section-heading">
              {(pageConfig?.instagramEyebrow ?? '@orelliparis').trim() && (
                <div className="eyebrow">{pageConfig?.instagramEyebrow ?? '@orelliparis'}</div>
              )}
              {(pageConfig?.instagramHeading ?? 'On Instagram').trim() && (
                <h2>{pageConfig?.instagramHeading ?? 'On Instagram'}</h2>
              )}
              {(pageConfig?.instagramSubtitle ??
                'Daily Parisian rituals, textures, and behind-the-scenes moments from the house.').trim() && (
                <p>
                  {pageConfig?.instagramSubtitle ??
                    'Daily Parisian rituals, textures, and behind-the-scenes moments from the house.'}
                </p>
              )}
            </div>
            <div className="instagram-grid">
              {igPosts.slice(0, 4).map((post, idx) => (
                <a
                  key={idx}
                  href={post.permalink?.trim() || igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="instagram-tile"
                  aria-label={post.caption || 'View on Instagram'}
                >
                  <img
                    src={post.imageUrl}
                    alt={post.caption || 'Orelli Paris on Instagram'}
                  />
                  <span className="instagram-tile-overlay">
                    <i className="ph ph-instagram-logo" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
            {(pageConfig?.instagramCtaLabel ?? 'Follow @orelliparis').trim() && (
              <div style={{ textAlign: 'center', marginTop: '34px' }}>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-dark"
                >
                  <i className="ph ph-instagram-logo" style={{ marginRight: '8px', fontSize: '1rem' }} aria-hidden="true" />
                  {pageConfig?.instagramCtaLabel ?? 'Follow @orelliparis'} <span>↗</span>
                </a>
              </div>
            )}
          </section>
        );
      })()}

      {/* SECTION: THE ORELLI JOURNAL (LIVE FROM DB) */}
      <section className="section" id="blogs">
        <div className="section-heading">
          {(pageConfig?.journalEyebrow ?? 'Notes on beauty').trim() && (
            <div className="eyebrow">{pageConfig?.journalEyebrow ?? 'Notes on beauty'}</div>
          )}
          {(pageConfig?.journalHeading ?? 'The Orelli Journal').trim() && (
            <h2>{pageConfig?.journalHeading ?? 'The Orelli Journal'}</h2>
          )}
          {(pageConfig?.journalSubtitle ??
            'Notes on ingredients, textures, and the small decisions that make skincare personal.').trim() && (
            <p>
              {pageConfig?.journalSubtitle ??
                'Notes on ingredients, textures, and the small decisions that make skincare personal.'}
            </p>
          )}
        </div>
        <div className="journal-grid">
          {journalPosts.slice(0, 3).map((post) => (
            <article key={post.id} className="journal-card">
              <Link href={`/blog/${post.slug}`} className="journal-card-img-wrap" aria-label={post.title}>
                <img src={post.coverImageUrl} alt={post.title} />
              </Link>
              <div className="eyebrow">
                {(pageConfig?.journalCardEyebrowPrefix ?? 'The Orelli Journal').trim()
                  ? `${pageConfig?.journalCardEyebrowPrefix ?? 'The Orelli Journal'} · ${post.readTime}`
                  : post.readTime}
              </div>
              <h3>
                <Link href={`/blog/${post.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {post.title}
                </Link>
              </h3>
              <p>{post.excerpt}</p>
              <div style={{ marginTop: 'auto', paddingTop: '14px' }}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="read-more-link"
                  style={{
                    fontSize: '0.78rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    color: 'var(--color-navy)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    borderBottom: '1px solid var(--color-navy)',
                    paddingBottom: '2px',
                  }}
                >
                  {pageConfig?.journalReadMoreLabel ?? 'Read Article'} <span>↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {(pageConfig?.journalCtaLabel ?? 'View All Journal Notes').trim() && (
          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <Link
              className="button button-dark"
              href={pageConfig?.journalCtaHref || '/blog'}
              id="viewAllBlogsBottomBtn"
              style={{ padding: '16px 36px', fontSize: '0.82rem', letterSpacing: '0.16em' }}
            >
              {pageConfig?.journalCtaLabel ?? 'View All Journal Notes'} <span>↗</span>
            </Link>
          </div>
        )}
      </section>

      {/* SECTION: RETURN & REFUND POLICY */}
      <section
        id="return-policy"
        style={{
          backgroundColor: 'var(--bg-stone)',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)',
          padding: '44px 7%',
        }}
      >
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div style={{ flex: '1 1 540px' }}>
            {(pageConfig?.policyEyebrow ?? 'Customer care · Return & refund policy').trim() && (
              <div className="eyebrow" style={{ color: 'var(--accent-gold)', marginBottom: '6px' }}>
                {pageConfig?.policyEyebrow ?? 'Customer care · Return & refund policy'}
              </div>
            )}
            {(pageConfig?.policyHeading ?? 'Opened products are not eligible for returns or refunds.').trim() && (
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.5rem, 2.2vw, 1.95rem)',
                  fontWeight: 400,
                  color: 'var(--color-navy)',
                  margin: '0 0 8px',
                }}
              >
                {pageConfig?.policyHeading ?? 'Opened products are not eligible for returns or refunds.'}
              </h2>
            )}
            {(
              pageConfig?.policyBody ??
              'For hygiene reasons, opened, used, or partially used skincare products cannot be returned, exchanged, or refunded. If a parcel arrives damaged, leaking, incorrect, or missing an item, write to {email} within 24 hours of delivery.'
            ).trim() && (
              <p
                style={{
                  color: 'var(--text-subtle)',
                  fontSize: '0.9rem',
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                {(
                  pageConfig?.policyBody ??
                  'For hygiene reasons, opened, used, or partially used skincare products cannot be returned, exchanged, or refunded. If a parcel arrives damaged, leaking, incorrect, or missing an item, write to {email} within 24 hours of delivery.'
                ).replace('{email}', branding?.supportEmail || 'contact@orelliparis.com')}
              </p>
            )}
          </div>
          {(pageConfig?.policyCtaLabel ?? 'Shipping & returns policy').trim() && (
            <Link className="button button-dark" href={pageConfig?.policyCtaHref || '/shipping-refund-policy'}>
              {pageConfig?.policyCtaLabel ?? 'Shipping & returns policy'} <span>↗</span>
            </Link>
          )}
        </div>
      </section>

      {/* SECTION: NEWSLETTER */}
      <section className="newsletter">
        {(pageConfig?.newsletterEyebrow ?? 'A note from the house').trim() && (
          <div className="eyebrow">{pageConfig?.newsletterEyebrow ?? 'A note from the house'}</div>
        )}
        {(pageConfig?.newsletterHeading ?? 'Letters from Orelli Paris').trim() && (
          <h2>{pageConfig?.newsletterHeading ?? 'Letters from Orelli Paris'}</h2>
        )}
        {(pageConfig?.newsletterSubtitle ??
          'New creations, notes from the house, and invitations to discover the collection.').trim() && (
          <p>
            {pageConfig?.newsletterSubtitle ??
              'New creations, notes from the house, and invitations to discover the collection.'}
          </p>
        )}
        <form
          className="newsletter-form"
          id="newsletterForm"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const input = form.querySelector('input[type="email"]') as HTMLInputElement | null;
            const email = input?.value?.trim() || '';
            if (!email) return;
            setNewsletterSubmitting(true);
            try {
              const res = await fetch('/api/storefront/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
              });
              const data = await res.json();
              if (!res.ok || !data.success) {
                setNewsletterMsg(data.error || 'Could not subscribe at the moment.');
              } else {
                setNewsletterMsg(
                  pageConfig?.newsletterSuccessMessage ||
                    'Bienvenue. Thank you for subscribing to Letters from Orelli Paris.'
                );
                form.reset();
              }
            } catch {
              setNewsletterMsg('Network error. Please try again.');
            } finally {
              setNewsletterSubmitting(false);
              setTimeout(() => setNewsletterMsg(null), 4000);
            }
          }}
        >
          <input
            type="email"
            placeholder={pageConfig?.newsletterPlaceholder || 'Your email address'}
            aria-label={pageConfig?.newsletterPlaceholder || 'Your email address'}
            required
          />
          <button type="submit" disabled={newsletterSubmitting}>
            {newsletterSubmitting ? 'Sending...' : `${pageConfig?.newsletterButtonLabel || 'Subscribe'} ↗`}
          </button>
        </form>
        {newsletterMsg && (
          <p style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--accent-gold)', fontWeight: 500 }}>
            {newsletterMsg}
          </p>
        )}
      </section>
    </>
  );
}
