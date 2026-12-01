'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { PDP_PRODUCTS, PDP_TIMELINES_AND_GALENICS, RITUAL_CONFIGS } from '@/lib/pdp-data';

interface Props {
  slug: string;
}

export default function ProductDetailClient({ slug }: Props) {
  const router = useRouter();
  const prod = PDP_PRODUCTS[slug] || PDP_PRODUCTS['gold-elixir'];
  const timelineData = PDP_TIMELINES_AND_GALENICS[slug] || PDP_TIMELINES_AND_GALENICS['gold-elixir'];
  const rawRitualSteps = RITUAL_CONFIGS[slug] || RITUAL_CONFIGS['gold-elixir'] || [];

  const [activeThumb, setActiveThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordions, setOpenAccordions] = useState<number[]>([0]);
  const [pincode, setPincode] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<{
    checked: boolean;
    serviceable: boolean;
    courier?: string;
    days?: number;
    message?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveProduct, setLiveProduct] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          const found = data.products.find((p: any) => p.slug === slug || String(p.id) === slug);
          if (found) setLiveProduct(found);
        }
      })
      .catch((err) => console.error('Error fetching live product details:', err));
  }, [slug]);

  const currentName = liveProduct?.name || prod.name;
  const currentPrice = typeof liveProduct?.basePrice === 'number' ? liveProduct.basePrice : prod.salePrice;
  const currentOrigPrice = typeof liveProduct?.comparePrice === 'number' ? liveProduct.comparePrice : prod.origPrice;
  const currentVolume = liveProduct?.volume || prod.netContents;
  const currentInci = liveProduct?.fullIngredients || prod.inci;
  const currentRitual = liveProduct?.howToUse || prod.ritual;
  const reviewCount = prod.reviews || 0;

  const rawHeroImg = liveProduct?.imageUrl || `/${prod.img}`;
  const mainHeroImg = rawHeroImg.startsWith('http') || rawHeroImg.startsWith('/') ? rawHeroImg : `/${rawHeroImg}`;

  const galleryList: string[] = [
    mainHeroImg,
    ...(liveProduct?.gallery && liveProduct.gallery.length
      ? liveProduct.gallery.slice(0, 3).map((g: string) => {
          if (!g) return mainHeroImg;
          return g.startsWith('http') || g.startsWith('/') ? g : `/${g}`;
        })
      : [
          '/assets/story-science-pipette.jpg',
          '/assets/story-grasse-harvest.jpg',
          '/assets/story-dermatology.jpg',
        ]),
  ];

  while (galleryList.length < 4) {
    galleryList.push(mainHeroImg);
  }

  const pVideoUrl = liveProduct?.videoUrl || '/assets/hero-video.mp4';

  const resolvedRitualSteps = rawRitualSteps.map((step) => {
    const stepProd = PDP_PRODUCTS[step.productId] || prod;
    return {
      ...step,
      id: stepProd.id,
      name: stepProd.name,
      price: stepProd.salePrice,
      origPrice: stepProd.origPrice,
      img: stepProd.img,
      volume: stepProd.netContents,
      stepTitle: step.stepRole,
      role: `${step.action} — ${step.synergy}`,
    };
  });

  const ritualTotalPrice = resolvedRitualSteps.reduce((acc, s) => acc + s.price, 0);
  const ritualOrigTotal = resolvedRitualSteps.reduce((acc, s) => acc + s.origPrice, 0);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const toggleAccordion = (idx: number) => {
    setOpenAccordions((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleAddToCart = () => {
    addItem({
      id: prod.id,
      slug: prod.id,
      name: currentName,
      price: currentPrice,
      originalPrice: currentOrigPrice,
      image: mainHeroImg,
      volume: currentVolume,
      formulaNumber: prod.formula,
      quantity: qty,
    });

    setToastMessage(`Added ${qty} × "${currentName}" to your bag.`);
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const handleBuyNow = () => {
    addItem({
      id: prod.id,
      slug: prod.id,
      name: currentName,
      price: currentPrice,
      originalPrice: currentOrigPrice,
      image: mainHeroImg,
      volume: currentVolume,
      formulaNumber: prod.formula,
      quantity: qty,
    });
    router.push('/checkout');
  };

  const handleAddRitualStep = (step: (typeof resolvedRitualSteps)[number]) => {
    addItem({
      id: step.id,
      slug: step.id,
      name: step.name,
      price: step.price,
      originalPrice: step.origPrice,
      image: `/${step.img}`,
      volume: step.volume,
      formulaNumber: step.stepTitle,
      quantity: 1,
    });
    setToastMessage(`Added "${step.name}" to your bag.`);
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const handleAddCompleteRitual = () => {
    if (!resolvedRitualSteps.length) return;
    resolvedRitualSteps.forEach((step) => {
      addItem({
        id: step.id,
        slug: step.id,
        name: step.name,
        price: step.price,
        originalPrice: step.origPrice,
        image: `/${step.img}`,
        volume: step.volume,
        formulaNumber: step.stepTitle,
        quantity: 1,
      });
    });
    setToastMessage('All three ritual formulas added to your bag.');
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const checkPincode = async () => {
    if (!pincode || pincode.length !== 6) {
      setPincodeResult({
        checked: true,
        serviceable: false,
        message: 'Please enter a valid 6-digit postal PIN code.',
      });
      return;
    }

    setPincodeLoading(true);
    try {
      const res = await fetch(`/api/shiprocket/pincode?pincode=${pincode}`);
      const data = await res.json();
      if (data.serviceable) {
        setPincodeResult({
          checked: true,
          serviceable: true,
          courier: data.courier || 'Express Air Courier',
          days: data.estimatedDeliveryDays || 3,
          message: `Delivery available via ${data.courier || 'Express Air Courier'} (Est. ${data.estimatedDeliveryDays || 3} business days). Cash on Delivery available.`,
        });
      } else {
        setPincodeResult({
          checked: true,
          serviceable: false,
          message: data.message || 'PIN code is not currently serviceable for direct delivery.',
        });
      }
    } catch {
      setPincodeResult({
        checked: true,
        serviceable: true,
        courier: 'Express Courier',
        days: 3,
        message: 'Serviceable for delivery (est. 2–4 business days).',
      });
    } finally {
      setPincodeLoading(false);
    }
  };

  return (
    <>
      {/* BREADCRUMBS */}
      <div className="breadcrumbs-bar">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/shop">The collection</Link>
            <span>/</span>
            <span id="breadcrumbCategory">{prod.categoryName}</span>
            <span>/</span>
            <span id="breadcrumbProduct" style={{ color: 'var(--color-navy)', fontWeight: 600 }}>
              {currentName}
            </span>
          </nav>
        </div>
      </div>

      {/* MAIN PRODUCT SHOWCASE (2-COLUMN ARCHITECTURE) */}
      <main className="product-hero-section">
        <div className="container">
          <div className="product-layout">

            {/* LEFT COLUMN: VISUAL GALLERY */}
            <div className="product-gallery-sticky">
              <div className="main-image-viewport">
                <span className="pdp-badge-flag" id="pdpBadge">
                  <span className="french-flag-badge">
                    <span className="stripe-b"></span>
                    <span className="stripe-w"></span>
                    <span className="stripe-r"></span>
                  </span>
                  Formulated in France
                </span>

                {activeThumb === 4 && pVideoUrl ? (
                  <video
                    src={pVideoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain rounded bg-black"
                    style={{ width: '100%', height: '100%', maxHeight: '480px' }}
                  />
                ) : (
                  <img
                    id="mainPdpImg"
                    src={galleryList[activeThumb] || mainHeroImg}
                    alt={currentName}
                    style={{
                      transition: 'all 0.3s ease',
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                )}
              </div>

              {/* Interactive Perspective Thumbnails (All 5 Media in 1 Row: Main Hero + 3 Gallery + 1 Video) */}
              <div
                className="thumbnail-gallery-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '8px',
                  marginBottom: '24px',
                }}
              >
                {galleryList.slice(0, 4).map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`thumb-btn ${activeThumb === idx ? 'active' : ''}`}
                    onClick={() => setActiveThumb(idx)}
                    aria-label={`Perspective ${idx + 1}`}
                    style={{
                      aspectRatio: '1 / 1',
                      height: 'auto',
                      padding: '4px',
                      width: '100%',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`Perspective ${idx + 1}`}
                      style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
                    />
                  </button>
                ))}

                {pVideoUrl && (
                  <button
                    type="button"
                    className={`thumb-btn ${activeThumb === 4 ? 'active' : ''}`}
                    onClick={() => setActiveThumb(4)}
                    aria-label="Formula Demonstration Video"
                    title="Watch Formula Demonstration Video"
                    style={{
                      aspectRatio: '1 / 1',
                      height: 'auto',
                      padding: '4px',
                      width: '100%',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={mainHeroImg}
                      alt="Video Preview"
                      style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', opacity: 0.6 }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(0, 7, 49, 0.4)',
                      }}
                    >
                      <span
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: '#B8976C',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          fontSize: '9px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        }}
                      >
                        ▶
                      </span>
                    </div>
                  </button>
                )}
              </div>

              {/* Four Distinctive Product Badges Beneath Images */}
              <div className="guarantee-pills-row">
                {prod.distinctiveBadges.map((b, idx) => (
                  <div key={idx} className="guarantee-pill-item">
                    <i className={`ph ${b.icon} body-icon`}></i>
                    <span>{b.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: PRODUCT DETAILS & PURCHASE */}
            <div className="product-details-col">
              <div className="pdp-eyebrow">
                <span className="french-flag-badge">
                  <span className="stripe-b"></span>
                  <span className="stripe-w"></span>
                  <span className="stripe-r"></span>
                </span>
                <span id="pdpFormulaHeader">{prod.formula}</span>
              </div>

              <h1 className="pdp-title" id="pdpTitle">{currentName}</h1>
              <p className="pdp-french-subtitle" id="pdpFrenchSubtitle">
                {prod.frenchSubtitle}
              </p>

              {/* Genuine Review Count Row */}
              <div className="pdp-reviews-row">
                {reviewCount > 0 ? (
                  <>
                    <div className="star-icons-group">
                      <i className="ph-fill ph-star"></i>
                      <i className="ph-fill ph-star"></i>
                      <i className="ph-fill ph-star"></i>
                      <i className="ph-fill ph-star"></i>
                      <i className="ph-fill ph-star"></i>
                    </div>
                    <span className="pdp-review-text">
                      <strong id="pdpRatingNum">{prod.rating}</strong> / 5.0 ·{' '}
                      <span id="pdpReviewCount">{reviewCount}</span> Verified Client Reviews
                    </span>
                  </>
                ) : (
                  <span className="pdp-review-text" id="pdpReviewCount">
                    <a href="#reviewsSection" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                      Client reviews (0)
                    </a>{' '}
                    · Be the first to review this formula
                  </span>
                )}
              </div>

              {/* Pricing Block */}
              <div className="pdp-price-box">
                <div>
                  <div className="price-digits-row">
                    <span className="pdp-current-price" id="pdpPrice">
                      ₹{currentPrice.toLocaleString('en-IN')}.00
                    </span>
                    {currentOrigPrice > currentPrice && (
                      <span className="pdp-orig-price" id="pdpOrigPrice">
                        ₹{currentOrigPrice.toLocaleString('en-IN')}.00
                      </span>
                    )}
                  </div>
                  <p className="tax-note">
                    Inclusive of all taxes · Net contents: {currentVolume}
                  </p>
                </div>
              </div>

              {/* Customer-Service Lines Below Price */}
              <div className="perks-box">
                <div>
                  <i className="ph ph-map-pin body-icon"></i>
                  <span>
                    <strong>Delivery to your address</strong> — Enter your PIN code to view delivery options.
                  </span>
                </div>
                <div>
                  <i className="ph ph-chat-circle-text body-icon"></i>
                  <span>
                    <strong>Personal assistance</strong> —{' '}
                    <Link href="/contact" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>
                      Contact Orelli Paris
                    </Link>{' '}
                    for help choosing your formula.
                  </span>
                </div>
              </div>

              {/* Short Summary */}
              <p className="pdp-description" id="pdpDescription">
                {prod.description}
              </p>

              {/* What It Does */}
              <div className="efficacy-metrics-card">
                <div className="efficacy-metrics-top">
                  <h3 className="efficacy-metrics-title">
                    <i className="ph ph-sparkle body-icon"></i>
                    What it does
                  </h3>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.75, color: 'var(--text-subtle)', margin: 0, fontWeight: 300 }}>
                  {prod.whatItDoes}
                </p>
              </div>

              {/* The Texture */}
              {timelineData?.galenic && (
                <div className="pdp-galenic-card" id="pdpGalenicCard">
                  <div className="pdp-galenic-header">
                    <div>
                      <div className="pdp-galenic-eyebrow">The texture</div>
                      <h3 className="pdp-galenic-title" id="pdpGalenicTitle">{timelineData.galenic.title}</h3>
                    </div>
                  </div>
                  <p className="pdp-galenic-behavior" id="pdpGalenicBehavior">
                    {timelineData.galenic.behavior}
                  </p>
                  <div className="pdp-galenic-tags" id="pdpGalenicTags" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {timelineData.galenic.tags?.map((tag: string, i: number) => (
                      <span key={i} className="active-pill" style={{ background: '#FAF8F5' }}>{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Pincode Serviceability & Delivery Estimator */}
              <div className="pincode-card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '4px', padding: '1.25rem', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <i className="ph ph-map-pin" style={{ color: 'var(--accent-gold)', fontSize: '1.2rem' }}></i>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-navy)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    Check Delivery Availability
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    style={{
                      flex: 1,
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.82rem',
                      outline: 'none',
                      color: 'var(--color-navy)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={checkPincode}
                    disabled={pincodeLoading}
                    className="btn btn-primary"
                    style={{ padding: '0.65rem 1.25rem', fontSize: '0.78rem' }}
                  >
                    {pincodeLoading ? 'Checking...' : 'Check'}
                  </button>
                </div>
                {pincodeResult && (
                  <p
                    style={{
                      fontSize: '0.78rem',
                      marginTop: '0.65rem',
                      color: pincodeResult.serviceable ? '#166534' : '#991B1B',
                      lineHeight: 1.4,
                    }}
                  >
                    {pincodeResult.message}
                  </p>
                )}
              </div>

              {/* Quantity & Product-Detail Buttons */}
              <div className="purchase-controls-row" id="mainPdpControls">
                <div className="quantity-picker">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-display" id="qtyVal">{qty}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary add-to-bag-btn"
                  id="pdpAddToCartBtn"
                  onClick={handleAddToCart}
                >
                  <i className="ph ph-handbag"></i> Add to bag
                </button>
              </div>

              {/* Buy Now Button */}
              <button
                type="button"
                className="btn btn-outline buy-now-btn"
                onClick={handleBuyNow}
                style={{ width: '100%', marginTop: '0.75rem' }}
              >
                <i className="ph ph-lightning"></i> Buy now
              </button>

              {/* Trust Seals */}
              <div className="trust-seals-row">
                <span><i className="ph ph-lock-key body-icon"></i> 256-Bit SSL Encrypted</span>
                <span><i className="ph ph-truck body-icon"></i> Tracked Delivery</span>
                <span><i className="ph ph-shield-check body-icon"></i> Authentic Orelli Paris</span>
              </div>

              {/* ACCORDION DETAILS */}
              <div className="pdp-accordions">

                {/* Accordion 1: Inside the formula */}
                <div className={`accordion-item ${openAccordions.includes(0) ? 'active' : ''}`}>
                  <button type="button" className="accordion-header" onClick={() => toggleAccordion(0)}>
                    <span>Inside the formula</span>
                    <i className="ph ph-caret-down"></i>
                  </button>
                  {openAccordions.includes(0) && (
                    <div
                      className="accordion-body"
                      id="accordionActivesBody"
                      style={{
                        display: 'block',
                        padding: '1.25rem 1.5rem',
                        color: '#5A5D6B',
                        fontSize: '0.88rem',
                        lineHeight: '1.7',
                        borderTop: '1px solid rgba(0, 7, 49, 0.06)',
                      }}
                    >
                      {prod.actives}
                    </div>
                  )}
                </div>

                {/* Accordion 2: The ritual */}
                <div className={`accordion-item ${openAccordions.includes(1) ? 'active' : ''}`}>
                  <button type="button" className="accordion-header" onClick={() => toggleAccordion(1)}>
                    <span>The ritual</span>
                    <i className="ph ph-caret-down"></i>
                  </button>
                  {openAccordions.includes(1) && (
                    <div
                      className="accordion-body"
                      id="accordionRitualBody"
                      style={{
                        display: 'block',
                        padding: '1.25rem 1.5rem',
                        color: '#5A5D6B',
                        fontSize: '0.88rem',
                        lineHeight: '1.7',
                        borderTop: '1px solid rgba(0, 7, 49, 0.06)',
                      }}
                    >
                      {currentRitual}
                    </div>
                  )}
                </div>

                {/* Accordion 3: Full ingredients */}
                <div className={`accordion-item ${openAccordions.includes(2) ? 'active' : ''}`}>
                  <button type="button" className="accordion-header" onClick={() => toggleAccordion(2)}>
                    <span>Full ingredients</span>
                    <i className="ph ph-caret-down"></i>
                  </button>
                  {openAccordions.includes(2) && (
                    <div
                      className="accordion-body"
                      id="accordionInciBody"
                      style={{
                        display: 'block',
                        padding: '1.25rem 1.5rem',
                        color: '#5A5D6B',
                        fontSize: '0.88rem',
                        lineHeight: '1.7',
                        borderTop: '1px solid rgba(0, 7, 49, 0.06)',
                      }}
                    >
                      {currentInci}
                    </div>
                  )}
                </div>

                {/* Accordion 4: Packaging & delivery */}
                <div className={`accordion-item ${openAccordions.includes(3) ? 'active' : ''}`}>
                  <button type="button" className="accordion-header" onClick={() => toggleAccordion(3)}>
                    <span>Packaging &amp; delivery</span>
                    <i className="ph ph-caret-down"></i>
                  </button>
                  {openAccordions.includes(3) && (
                    <div
                      className="accordion-body"
                      style={{
                        display: 'block',
                        padding: '1.25rem 1.5rem',
                        color: '#5A5D6B',
                        fontSize: '0.88rem',
                        lineHeight: '1.7',
                        borderTop: '1px solid rgba(0, 7, 49, 0.06)',
                      }}
                    >
                      This product’s net contents ({currentVolume}), ingredient list, and packaging details appear on its pack. Enter your delivery PIN code above to see the options available for your address. For dispatch times and assistance with an order, visit{' '}
                      <Link href="/shipping-returns" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>
                        Shipping &amp; returns
                      </Link>
                      .
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ITS PLACE IN YOUR RITUAL */}
      {resolvedRitualSteps.length > 0 && (
        <section className="ritual-pairings-section" id="frenchRitualSection">
          <div className="container">
            <div className="ritual-header">
              <div className="ritual-eyebrow">
                <span className="french-flag-badge">
                  <span className="stripe-b"></span>
                  <span className="stripe-w"></span>
                  <span className="stripe-r"></span>
                </span>
                <span>The Orelli Ritual · Paired Care</span>
              </div>
              <h2 className="ritual-title">
                Its place in your <em>ritual</em>
              </h2>
              <p className="ritual-desc">
                {prod.ritualIntro}
                {prod.ritualLinkText && prod.ritualLinkHref && (
                  <>
                    {' '}
                    <Link
                      href={prod.ritualLinkHref}
                      style={{ color: 'var(--color-navy)', textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 500 }}
                    >
                      {prod.ritualLinkText}
                    </Link>
                  </>
                )}
              </p>
            </div>

            <div className="ritual-steps-indicator">
              <div className="step-indicator-item active">
                <span className="step-indicator-num">I</span>
                <span>Step 1: Prepare &amp; Target</span>
              </div>
              <i className="ph ph-arrow-right step-indicator-arrow"></i>
              <div className="step-indicator-item active">
                <span className="step-indicator-num">II</span>
                <span>Step 2: Serum &amp; Treatment</span>
              </div>
              <i className="ph ph-arrow-right step-indicator-arrow"></i>
              <div className="step-indicator-item active">
                <span className="step-indicator-num">III</span>
                <span>Step 3: Moisturise &amp; Care</span>
              </div>
            </div>

            <div className="pairings-grid" id="ritualCardsContainer">
              {resolvedRitualSteps.map((step, idx) => {
                const isCurrent = step.id === prod.id;
                return (
                  <article key={idx} className={`ritual-step-card ${isCurrent ? 'is-current' : ''}`}>
                    <div className="step-top-badge">
                      <span className="step-num-pill">Step {step.stepNum}</span>
                      {isCurrent && (
                        <span className="current-product-tag">
                          <i className="ph ph-check"></i> Current Formula
                        </span>
                      )}
                    </div>
                    <div className="pairing-img-wrap">
                      <Link href={`/products/${step.id}`}>
                        <img src={`/${step.img}`} alt={step.name} />
                      </Link>
                    </div>
                    <div className="step-role-eyebrow">{step.action}</div>
                    <h3 className="step-card-title">
                      <Link href={`/products/${step.id}`}>{step.name}</Link>
                    </h3>
                    <div className="step-card-price-row">
                      <span className="step-price">₹{step.price.toLocaleString('en-IN')}.00</span>
                      {step.origPrice > step.price && (
                        <span className="step-orig-price">₹{step.origPrice.toLocaleString('en-IN')}.00</span>
                      )}
                    </div>
                    <div className="step-synergy-note">
                      <strong>In your routine:</strong> {step.synergy}
                    </div>
                    <div className="step-selection-bar">
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {step.volume}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.72rem', minHeight: 'unset' }}
                        onClick={() => handleAddRitualStep(step)}
                      >
                        <i className="ph ph-plus"></i> Add to bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="ritual-bundle-box" id="ritualBundleBox">
              <span className="bundle-badge">
                <i className="ph ph-sparkle"></i> Paired Trio
              </span>

              <div className="bundle-info-panel">
                <div className="bundle-visual-row" id="bundleVisualRow">
                  {resolvedRitualSteps.map((s, idx) => (
                    <div key={idx} style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <img
                        src={`/${s.img}`}
                        alt={s.name}
                        style={{
                          width: '52px',
                          height: '52px',
                          objectFit: 'contain',
                          background: '#FAF8F5',
                          borderRadius: '4px',
                          padding: '4px',
                          border: '1px solid #E2E8F0',
                        }}
                      />
                      {idx < resolvedRitualSteps.length - 1 && (
                        <span style={{ margin: '0 8px', color: 'var(--accent-gold)', fontWeight: 600 }}>+</span>
                      )}
                    </div>
                  ))}
                </div>
                <h3 className="bundle-info-title">Add all three ritual formulas</h3>
                <p className="bundle-info-subtitle">
                  Bring together all three companion steps from this routine at their combined collection price.
                </p>
              </div>

              <div className="bundle-action-panel">
                <div className="bundle-pricing-breakdown">
                  {ritualOrigTotal > ritualTotalPrice && (
                    <span className="bundle-total-strike" id="bundleOrigTotal">
                      MRP: ₹{ritualOrigTotal.toLocaleString('en-IN')}.00
                    </span>
                  )}
                  <span className="bundle-master-price" id="bundleSaleTotal">
                    ₹{ritualTotalPrice.toLocaleString('en-IN')}.00
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary bundle-cta-btn"
                  id="bundleAddBtn"
                  onClick={handleAddCompleteRitual}
                >
                  <i className="ph ph-handbag"></i> Add all three to bag
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TWO QUESTIONS */}
      {prod.twoQuestions && prod.twoQuestions.length > 0 && (
        <section
          id="twoQuestionsSection"
          style={{
            padding: '72px 0',
            background: 'var(--bg-stone)',
            borderTop: '1px solid var(--border-light)',
            borderBottom: '1px solid var(--border-light)',
          }}
        >
          <div className="container" style={{ maxWidth: '1040px', margin: '0 auto', padding: '0 2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                Before You Choose
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.9rem, 3vw, 2.5rem)',
                  fontWeight: 400,
                  color: 'var(--color-navy)',
                  margin: 0,
                }}
              >
                Two <em>questions</em>
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.75rem',
              }}
            >
              {prod.twoQuestions.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid var(--border-light)',
                    borderRadius: '2px',
                    padding: '2rem',
                    boxShadow: 'var(--shadow-subtle)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.68rem',
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      color: 'var(--accent-gold)',
                      fontWeight: 600,
                      marginBottom: '0.6rem',
                    }}
                  >
                    Question 0{idx + 1}
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.35rem',
                      fontWeight: 500,
                      color: 'var(--color-navy)',
                      lineHeight: 1.3,
                      marginBottom: '0.75rem',
                    }}
                  >
                    {item.q}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.9rem',
                      lineHeight: 1.7,
                      color: 'var(--text-subtle)',
                      margin: 0,
                      fontWeight: 300,
                    }}
                  >
                    {item.a}
                  </p>
                  {item.linkHref && item.linkText && (
                    <div style={{ marginTop: '1rem' }}>
                      <Link
                        href={item.linkHref}
                        style={{
                          fontSize: '0.78rem',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          color: 'var(--color-navy)',
                          borderBottom: '1px solid var(--color-navy)',
                          paddingBottom: '2px',
                        }}
                      >
                        {item.linkText} ↗
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CLIENT REVIEWS */}
      <section className="reviews-section" id="reviewsSection">
        <div className="container">
          <div className="reviews-header">
            <div className="reviews-eyebrow">
              <span className="french-flag-badge">
                <span className="stripe-b"></span>
                <span className="stripe-w"></span>
                <span className="stripe-r"></span>
              </span>
              <span>Orelli Paris · Verified Feedback</span>
            </div>
            <h2 className="reviews-title">Client <em>reviews</em></h2>
          </div>

          <div
            style={{
              maxWidth: '720px',
              margin: '0 auto',
              background: '#FFFFFF',
              border: '1px solid var(--border-light)',
              borderRadius: '2px',
              padding: '2.5rem 2rem',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.5rem',
                color: 'var(--color-navy)',
                marginBottom: '0.6rem',
              }}
            >
              No client reviews yet ({reviewCount})
            </p>
            <p
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-subtle)',
                lineHeight: 1.7,
                maxWidth: '520px',
                margin: '0 auto 1.5rem',
                fontWeight: 300,
              }}
            >
              Verified reviews from customers who have purchased {currentName} will appear here. Have questions before choosing your formula?
            </p>
            <Link href="/contact" className="btn btn-outline" style={{ fontSize: '0.78rem' }}>
              Contact Orelli Paris
            </Link>
          </div>
        </div>
      </section>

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
