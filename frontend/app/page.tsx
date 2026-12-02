'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/lib/cart-store';
import { COLLECTION_PRODUCTS } from '@/lib/catalog';

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'serum' | 'creme' | 'mask'>('all');
  const [showFinalHeroFrame, setShowFinalHeroFrame] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFinalHeroFrame(true);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleQuickAdd = (p: (typeof COLLECTION_PRODUCTS)[number]) => {
    addItem({
      id: p.id,
      slug: p.id,
      name: p.name,
      price: p.salePrice,
      originalPrice: p.origPrice,
      imageUrl: p.img,
      formula: p.formula,
      volume: p.volume,
      quantity: 1,
    });
    openCart();
  };

  const filteredProducts =
    activeFilter === 'all'
      ? COLLECTION_PRODUCTS
      : COLLECTION_PRODUCTS.filter((p) => p.category === activeFilter);

  return (
    <>
      {/* SECTION: HERO VIDEO */}
      <section className="hero" id="hero">
        <div className="hero-video-wrap">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/assets/hero-cosmetic-elixir.jpg"
          >
            <source src="/assets/hero-video.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="hero-overlay">
          {showFinalHeroFrame && (
            <div className="hero-frame hero-final-signature" style={{ opacity: 1 }}>
              <h1>We Glow The French Way</h1>
              <p>Skincare formulated in France, shaped by Next Gen Korean Skin Science.</p>
              <a className="button button-light" href="#shop">
                Discover the collection <span>↗</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* SECTION: CONCERNS */}
      <section className="section concerns-section" id="concerns">
        <div className="section-heading">
          <div className="eyebrow">Shop by Skin Concern</div>
          <h2>What do you notice first?</h2>
          <p>
            A mark that lingers on one cheek. Fine lines that catch the afternoon light. Skin that feels tight long before the day is over. A good skincare ritual begins with an observation that is entirely your own.
          </p>
        </div>
        <div className="concerns-grid">
          <div className="concern-card">
            <div className="concern-thumb">
              <img src="/assets/prod-spot-corrector.png" alt="377 Tone & Dark Spot Corrector" />
            </div>
            <span className="concern-tag">Melanin Regulation</span>
            <h3>Dark spots &amp; uneven tone</h3>
            <p>For the visible trace a blemish leaves behind and particular areas that appear darker than the skin around them.</p>
            <Link className="concern-link" href="/products/spot-corrector">
              Discover the 377 Corrector <span>↗</span>
            </Link>
          </div>

          <div className="concern-card">
            <div className="concern-thumb">
              <img src="/assets/prod-gold-elixir.png" alt="24K Gold Radiance Elixir 15-IN-1" />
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
              <img src="/assets/prod-retinol-collagen.png" alt="Retinol Collagen Firming Cream" />
            </div>
            <span className="concern-tag">Structural Longevity</span>
            <h3>Fine lines &amp; texture</h3>
            <p>For fine lines that catch the light and a skin surface that has begun to look less smooth.</p>
            <Link className="concern-link" href="/products/retinol-collagen">
              Discover Retinol Collagen <span>↗</span>
            </Link>
          </div>

          <div className="concern-card">
            <div className="concern-thumb">
              <img src="/assets/prod-jelly-cream.png" alt="PDRN Collagen Jelly Cream" />
            </div>
            <span className="concern-tag">Barrier Defense</span>
            <h3>Dryness &amp; hydration</h3>
            <p>The cool touch of a jelly cream for daily moisture. A mask for the evenings you have a little longer.</p>
            <Link className="concern-link" href="/shop?concern=hydration">
              Explore hydration care <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: THE FIRST COLLECTION */}
      <section className="section bestsellers" id="shop">
        <div className="catalog-header">
          <div>
            <div className="eyebrow">The first collection</div>
            <h2>Six formulas, up close.</h2>
            <p>
              Turn the Elixir bottle and fine gold drifts through the serum. Lift the Jelly Cream and its cool surface gives way. Discover six formulas, each with a texture to remember and a reason to reach for it.
            </p>
          </div>
          <ul className="filter-tabs">
            <li>
              <button
                className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveFilter('all')}
              >
                All skincare
              </button>
            </li>
            <li>
              <button
                className={`filter-btn ${activeFilter === 'serum' ? 'active' : ''}`}
                onClick={() => setActiveFilter('serum')}
              >
                Serums
              </button>
            </li>
            <li>
              <button
                className={`filter-btn ${activeFilter === 'creme' ? 'active' : ''}`}
                onClick={() => setActiveFilter('creme')}
              >
                Creams &amp; correctors
              </button>
            </li>
            <li>
              <button
                className={`filter-btn ${activeFilter === 'mask' ? 'active' : ''}`}
                onClick={() => setActiveFilter('mask')}
              >
                Masks
              </button>
            </li>
          </ul>
        </div>

        <div className="products-grid">
          {filteredProducts.map((p) => (
            <article key={p.id} className="product-card" data-category={p.category}>
              <span className="product-badge-flag">
                <span className="french-flag-badge">
                  <span className="stripe-b" />
                  <span className="stripe-w" />
                  <span className="stripe-r" />
                </span>
                {p.badge}
              </span>
              <div className="card-img-wrap">
                <Link
                  href={`/products/${p.id}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}
                >
                  <img src={p.img} alt={`ORELLI PARIS ${p.name}`} />
                </Link>
                <button
                  className="quick-bag-btn"
                  onClick={() => handleQuickAdd(p)}
                >
                  <i className="ph ph-handbag" /> Add to bag
                </button>
              </div>
              <div className="card-content">
                <span className="formula-num">{p.formula}</span>
                <h3 className="card-title">
                  <Link href={`/products/${p.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {p.shortName}
                  </Link>
                </h3>
                <p className="product-subtitle">{p.subtitle}</p>
                <div className="key-actives-row">
                  {p.activePills.map((pill) => (
                    <span key={pill} className="active-pill">
                      {pill}
                    </span>
                  ))}
                </div>
                <p className="product-card-desc">{p.desc}</p>
                <div className="card-bottom">
                  <div className="card-price-group">
                    <span className="card-price">₹{p.salePrice.toLocaleString('en-IN')}.00</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION: BRAND INTRODUCTION */}
      <section className="story-section" id="about-us">
        <div className="story">
          <div className="story-image">
            <img src="/assets/story-science-pipette.jpg" alt="Maison Orelli Paris Skincare Formulation" />
          </div>
          <div className="story-copy">
            <div className="eyebrow">Maison Orelli Paris</div>
            <h2>The jar you reach for.</h2>
            <p>
              There is a particular distinction a skincare house can earn. Its jar is the one you reach for half-awake. You know how the cream will feel before you lift the lid. When it is almost empty, you begin to think about the next.
            </p>
            <p>
              Orelli Paris was formulated in France with that place on the dressing table in mind. Our formulas draw on Korean skin science and a French appreciation for the pleasure of daily care.
            </p>
            <Link className="button button-dark" href="/about">
              Discover the house <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: INGREDIENTS */}
      <section className="section" id="ingredients">
        <div className="ingredients">
          <div className="ingredient-photo">
            <img src="/assets/story-grasse-harvest.jpg" alt="Inside the Orelli Paris Formula" />
          </div>
          <div className="ingredient-copy">
            <div className="eyebrow">The Ingredients Edit</div>
            <h2>Inside the formula.</h2>
            <p>A closer look at four ingredients that give the Orelli collection its character.</p>
            <div className="ingredient-list">
              <div>
                24K Gold
                <span>Fine flakes suspended in the house Elixir. Their movement is visible with a turn of the bottle.</span>
              </div>
              <div>
                377
                <span>The featured active in our focused care for the appearance of dark spots.</span>
              </div>
              <div>
                PDRN
                <span>One ingredient explored through two textures: a cool daily jelly and an occasional mask.</span>
              </div>
              <div>
                Encapsulated Retinol
                <span>At the heart of the house cream for the appearance of fine lines and uneven texture.</span>
              </div>
            </div>
            <Link className="button button-dark" href="/ingredients">
              Explore the ingredients <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: THE ORELLI RITUAL */}
      <section className="ritual" id="rituals">
        <div className="ritual-inner">
          <div className="ritual-media">
            <div className="ritual-video-wrap" id="ritualVideoContainer">
              <video
                className="ritual-video"
                id="ritualVideo"
                autoPlay
                loop
                muted
                playsInline
                poster="/assets/hero-cosmetic-elixir.jpg"
              >
                <source src="/assets/hero-video.mp4" type="video/mp4" />
              </video>
              <div className="ritual-video-badge">
                <span className="ritual-pulse-dot" />
                <span>The Orelli ritual</span>
              </div>
            </div>
          </div>
          <div className="ritual-content">
            <div className="eyebrow">The Orelli ritual</div>
            <h2>A few drops before you dress.</h2>
            <p>
              Bare skin. Morning light. A few drops of Elixir smoothed over the face before cream. A small gesture with a place of its own in the day.
            </p>
            <Link className="button button-light" href="/rituals">
              Discover the rituals <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: THE ORELLI JOURNAL */}
      <section className="section" id="blogs">
        <div className="section-heading">
          <div className="eyebrow">Notes on beauty</div>
          <h2>The Orelli Journal</h2>
          <p>Notes on ingredients, textures, and the small decisions that make skincare personal.</p>
        </div>
        <div className="journal-grid">
          <article className="journal-card">
            <Link href="/blogs/science-of-24k-gold" className="journal-card-img-wrap" aria-label="Gold in suspension">
              <img src="/assets/prod-gold-elixir.png" alt="24K Gold Radiance Elixir 15-IN-1" />
            </Link>
            <div className="eyebrow">The Orelli Journal · 5 min read</div>
            <h3>
              <Link href="/blogs/science-of-24k-gold" style={{ color: 'inherit', textDecoration: 'none' }}>
                Gold in suspension
              </Link>
            </h3>
            <p>Inside the house Elixir, from the movement in the bottle to the gesture before cream.</p>
            <div style={{ marginTop: 'auto', paddingTop: '14px' }}>
              <Link
                href="/blogs/science-of-24k-gold"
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
                Read Article <span>↗</span>
              </Link>
            </div>
          </article>

          <article className="journal-card">
            <Link href="/blogs/salmon-pdrn-revolution" className="journal-card-img-wrap" aria-label="One ingredient, two rituals">
              <img src="/assets/prod-collagen-mask.png" alt="PDRN BIO Collagen X Pink Vita Mask" />
            </Link>
            <div className="eyebrow">The Orelli Journal · 4 min read</div>
            <h3>
              <Link href="/blogs/salmon-pdrn-revolution" style={{ color: 'inherit', textDecoration: 'none' }}>
                One ingredient, two rituals
              </Link>
            </h3>
            <p>The daily jelly and the evening mask. Two ways to discover PDRN.</p>
            <div style={{ marginTop: 'auto', paddingTop: '14px' }}>
              <Link
                href="/blogs/salmon-pdrn-revolution"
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
                Read Article <span>↗</span>
              </Link>
            </div>
          </article>

          <article className="journal-card">
            <Link href="/blogs/deconstructing-symwhite-377" className="journal-card-img-wrap" aria-label="The mark that remains">
              <img src="/assets/prod-spot-corrector.png" alt="377 Tone & Dark Spot Corrector" />
            </Link>
            <div className="eyebrow">The Orelli Journal · 3 min read</div>
            <h3>
              <Link href="/blogs/deconstructing-symwhite-377" style={{ color: 'inherit', textDecoration: 'none' }}>
                The mark that remains
              </Link>
            </h3>
            <p>Why a particular dark spot calls for a different choice from all-over dullness.</p>
            <div style={{ marginTop: 'auto', paddingTop: '14px' }}>
              <Link
                href="/blogs/deconstructing-symwhite-377"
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
                Read Article <span>↗</span>
              </Link>
            </div>
          </article>
        </div>

        <div style={{ textAlign: 'center', marginTop: '48px' }}>
          <Link
            className="button button-dark"
            href="/blogs"
            id="viewAllBlogsBottomBtn"
            style={{ padding: '16px 36px', fontSize: '0.82rem', letterSpacing: '0.16em' }}
          >
            View All Journal Notes <span>↗</span>
          </Link>
        </div>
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
            <div className="eyebrow" style={{ color: 'var(--accent-gold)', marginBottom: '6px' }}>
              Client care · Return &amp; refund policy
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.5rem, 2.2vw, 1.95rem)',
                fontWeight: 400,
                color: 'var(--color-navy)',
                margin: '0 0 8px',
              }}
            >
              Opened products are not eligible for returns or refunds.
            </h2>
            <p
              style={{
                color: 'var(--text-subtle)',
                fontSize: '0.9rem',
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              For hygiene reasons, opened, used, or partially used skincare products cannot be returned, exchanged, or refunded. If a parcel arrives damaged, leaking, incorrect, or missing an item, write to contact@orelliparis.com within 24 hours of delivery.
            </p>
          </div>
          <Link className="button button-dark" href="/shipping-returns">
            Shipping &amp; returns policy <span>↗</span>
          </Link>
        </div>
      </section>

      {/* SECTION: NEWSLETTER */}
      <section className="newsletter">
        <div className="eyebrow">A note from the house</div>
        <h2>Letters from Orelli Paris</h2>
        <p>New creations, notes from the house, and invitations to discover the collection.</p>
        <form
          className="newsletter-form"
          id="newsletterForm"
          onSubmit={(e) => {
            e.preventDefault();
            alert('Bienvenue. Thank you for subscribing to Letters from Orelli Paris.');
          }}
        >
          <input type="email" placeholder="Your email address" aria-label="Your email address" required />
          <button type="submit">Subscribe ↗</button>
        </form>
      </section>
    </>
  );
}
