'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { trackViewItem } from '@/lib/analytics';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import { isVideoMediaUrl } from '@/lib/media';
import StorefrontVideoPlayer from '@/components/StorefrontVideoPlayer';
import type {
  PdpCopySettings,
  StoreFaq,
  StoreProduct,
  StoreProductReview,
  StoreRitual,
} from '@/lib/types';

interface Props {
  product: StoreProduct;
  ritual: StoreRitual | null;
  faqs: StoreFaq[];
  initialReviews?: StoreProductReview[];
  pdpCopy?: PdpCopySettings | null;
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '/assets/prod-gold-elixir.png';
  return url.startsWith('http') || url.startsWith('/') ? url : `/${url}`;
}

export default function ProductDetailClient({
  product,
  ritual,
  faqs,
  initialReviews = [],
  pdpCopy = null,
}: Props) {
  const router = useRouter();
  const [activeThumb, setActiveThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordions, setOpenAccordions] = useState<number[]>([0]);
  const [pincode, setPincode] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<{
    checked: boolean;
    serviceable: boolean;
    courier?: string;
    days?: string | number;
    message?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reviews, setReviews] = useState<StoreProductReview[]>(initialReviews);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    reviewerName: '',
    reviewerEmail: '',
    rating: 5,
    title: '',
    comment: '',
  });

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(() => {
    trackViewItem({
      id: product.slug || product.id,
      name: product.name,
      price: product.basePrice,
      category: product.categoryName || 'Skincare',
    });
  }, [product.id, product.slug, product.name, product.basePrice, product.categoryName]);

  const mainHeroImg = normalizeAssetUrl(product.imageUrl);
  const rawGallery = [
    mainHeroImg,
    ...(product.gallery || []).map((g) => (g ? normalizeAssetUrl(g) : '')).filter(Boolean),
  ];
  const galleryList = Array.from(new Set(rawGallery));
  const videoIndex = galleryList.length;

  const badgeIcons = ['ph-sparkle', 'ph-drop', 'ph-flask', 'ph-leaf'];
  const originBadge = (pdpCopy?.originBadgeText ?? 'Formulated in France').trim();
  const highlightBadges =
    Array.isArray(product.highlightBadges) && product.highlightBadges.filter(Boolean).length > 0
      ? product.highlightBadges.filter(Boolean)
      : [
          ...(originBadge ? [originBadge] : []),
          product.volume,
          product.categoryName,
          ...(product.concern ? [product.concern] : []),
        ];

  const defaultStandards = [
    { icon: 'ph-flask', label: 'Dermatologically tested', isActive: true },
    { icon: 'ph-plant', label: 'Vegan & cruelty-free', isActive: true },
    { icon: 'ph-prohibit', label: 'Paraben-free', isActive: true },
    { icon: 'ph-drop-slash', label: 'Mineral oil-free', isActive: true },
    { icon: 'ph-waves', label: 'Sulphate-free', isActive: true },
    { icon: 'ph-percent', label: 'Designed with transparent active percentages', isActive: true },
  ];
  const formulationStandards = (
    pdpCopy?.formulationStandards && pdpCopy.formulationStandards.length > 0
      ? pdpCopy.formulationStandards
      : defaultStandards
  ).filter((s) => s.isActive !== false && s.label);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : '5.0';

  const videoUrl = product.videoUrl || '';
  const keyActives = Array.isArray(product.keyActives) ? product.keyActives : [];
  const activesSummary =
    product.insideFormula ||
    (keyActives.length
      ? keyActives.map((a) => `${a.name}: ${a.benefit}`).join(' · ')
      : product.fullIngredients || product.subtitle);

  const ritualSteps = ritual?.items || [];
  const ritualTotalPrice = ritual
    ? ritual.bundlePrice
    : ritualSteps.reduce((acc, s) => acc + s.basePrice, 0);

  const formulaQuestions = faqs
    .filter((f) => f.category === 'formulas')
    .slice(0, 2);

  const toggleAccordion = (idx: number) => {
    setOpenAccordions((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleAddToCart = () => {
    addItem({
      id: product.slug,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      image: mainHeroImg,
      volume: product.volume,
      formulaNumber: product.formulaNumber,
      quantity: qty,
    });

    setToastMessage(`Added ${qty} × "${product.name}" to your bag.`);
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const handleBuyNow = () => {
    addItem({
      id: product.slug,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      image: mainHeroImg,
      volume: product.volume,
      formulaNumber: product.formulaNumber,
      quantity: qty,
    });
    router.push('/checkout');
  };

  const handleAddRitualStep = (step: StoreRitual['items'][number]) => {
    addItem({
      id: step.slug,
      slug: step.slug,
      name: step.name,
      price: step.basePrice,
      originalPrice: step.comparePrice,
      image: normalizeAssetUrl(step.imageUrl),
      volume: step.volume,
      formulaNumber: step.formulaNumber,
      quantity: 1,
    });
    setToastMessage(`Added "${step.name}" to your bag.`);
    setTimeout(() => setToastMessage(null), 3000);
    openCart();
  };

  const handleAddCompleteRitual = () => {
    if (!ritualSteps.length) return;
    ritualSteps.forEach((step) => {
      addItem({
        id: step.slug,
        slug: step.slug,
        name: step.name,
        price: step.basePrice,
        originalPrice: step.comparePrice,
        image: normalizeAssetUrl(step.imageUrl),
        volume: step.volume,
        formulaNumber: step.formulaNumber,
        quantity: step.quantity || 1,
      });
    });
    setToastMessage(`Added all ${ritualSteps.length} ritual formulas to your bag.`);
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
        const courierName = data.couriers?.[0]?.name || data.courier || 'Express Air Courier';
        const eta = data.estimatedDays || '2–3 business days';
        setPincodeResult({
          checked: true,
          serviceable: true,
          courier: courierName,
          days: eta,
          message: 'Delivery available.',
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
        serviceable: false,
        message: 'Unable to verify delivery availability right now.',
      });
    } finally {
      setPincodeLoading(false);
    }
  };

  return (
    <>
      {/* MAIN PRODUCT SHOWCASE (2-COLUMN ARCHITECTURE) */}
      <section className="product-hero-section">
        <div className="container">
          <div className="product-layout">
            {/* LEFT COLUMN: VISUAL GALLERY */}
            <div className="product-gallery-sticky">
              <div className="main-image-viewport">
                {(pdpCopy?.originBadgeText ?? 'Formulated in France').trim() && (
                  <span className="pdp-badge-flag" id="pdpBadge">
                    <span className="french-flag-badge">
                      <span className="stripe-b"></span>
                      <span className="stripe-w"></span>
                      <span className="stripe-r"></span>
                    </span>
                    {pdpCopy?.originBadgeText ?? 'Formulated in France'}
                  </span>
                )}

                {activeThumb === videoIndex && videoUrl ? (
                  <StorefrontVideoPlayer
                    src={videoUrl}
                    options={pdpCopy?.productVideoOptions}
                    className="w-full h-full object-contain bg-black"
                    style={{ width: '100%', height: '100%' }}
                    ariaLabel={`${product.name} Demonstration Video`}
                  />
                ) : (
                  <img
                    id="mainPdpImg"
                    src={galleryList[activeThumb] || mainHeroImg}
                    alt={product.name}
                    style={{
                      transition: 'all 0.3s ease',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                    }}
                  />
                )}
              </div>

              {/* Interactive Perspective Thumbnails */}
              <div
                className="thumbnail-gallery-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
                  gap: '8px',
                  marginBottom: '24px',
                }}
              >
                {galleryList.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    className={`thumb-btn ${activeThumb === idx ? 'active' : ''}`}
                    onClick={() => setActiveThumb(idx)}
                    aria-label={`Perspective ${idx + 1}`}
                    style={{
                      aspectRatio: '1 / 1',
                      height: 'auto',
                      padding: 0,
                      width: '100%',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`Perspective ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center',
                      }}
                    />
                  </button>
                ))}

                {videoUrl && (
                  <button
                    type="button"
                    className={`thumb-btn ${activeThumb === videoIndex ? 'active' : ''}`}
                    onClick={() => setActiveThumb(videoIndex)}
                    aria-label="Formula Demonstration Video"
                    title="Watch Formula Demonstration Video"
                    style={{
                      aspectRatio: '1 / 1',
                      height: 'auto',
                      padding: 0,
                      width: '100%',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={mainHeroImg}
                      alt="Video Preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center',
                        opacity: 0.6,
                      }}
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

              {/* Four Ordered Product Icon Labels Beneath Gallery */}
              <div className="guarantee-pills-row">
                {highlightBadges.map((label, idx) => (
                  <div key={`${label}-${idx}`} className="guarantee-pill-item">
                    <i className={`ph ${badgeIcons[idx % badgeIcons.length]} body-icon`}></i>
                    <span>{label}</span>
                  </div>
                ))}
              </div>

              {/* Two Stacked Feature Media Rows Below Guarantee Pills */}
              {(product.featureImage1Url?.trim() || product.featureImage2Url?.trim()) && (
                <div className="pdp-below-gallery-rows">
                  {[product.featureImage1Url?.trim(), product.featureImage2Url?.trim()]
                    .filter((mediaUrl): mediaUrl is string => Boolean(mediaUrl))
                    .map((mediaUrl, idx) => {
                      const resolvedUrl = normalizeAssetUrl(mediaUrl);
                      return (
                        <div key={`${mediaUrl}-${idx}`} className="pdp-below-gallery-card">
                          {isVideoMediaUrl(resolvedUrl) ? (
                            <StorefrontVideoPlayer
                              src={resolvedUrl}
                              options={pdpCopy?.productVideoOptions}
                              preload="metadata"
                              ariaLabel={`${product.name} — Detail ${idx + 1}`}
                            />
                          ) : (
                            <img
                              src={resolvedUrl}
                              alt={`${product.name} — Detail ${idx + 1}`}
                            />
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: PRODUCT DETAILS & PURCHASE */}
            <div className="product-details-col">
              <div className="pdp-eyebrow">
                <span className="french-flag-badge">
                  <span className="stripe-b"></span>
                  <span className="stripe-w"></span>
                  <span className="stripe-r"></span>
                </span>
                <span id="pdpFormulaHeader">{product.formulaNumber}</span>
              </div>

              <h1 className="pdp-title" id="pdpTitle">{product.name}</h1>
              <p className="pdp-french-subtitle" id="pdpFrenchSubtitle">
                {product.subtitle}
              </p>

              {/* Pricing Block */}
              <div className="pdp-price-box">
                <div>
                  <div className="price-digits-row">
                    <span className="pdp-current-price" id="pdpPrice">
                      {formatEur(product.basePrice)}
                    </span>
                  </div>
                  <p className="tax-note">
                    Inclusive of all taxes · Net contents: {product.volume}
                  </p>
                </div>
              </div>

              {/* Rating & Reviews Summary Link */}
              <a
                href="#reviewsSection"
                className="pdp-reviews-row"
                style={{ textDecoration: 'none' }}
              >
                <span style={{ color: 'var(--accent-gold)', letterSpacing: '2px' }}>
                  {'★'.repeat(Math.round(Number(avgRating)))}
                </span>
                <span className="pdp-review-text">
                  <strong>{avgRating}</strong> / 5.0 ·{' '}
                  <span>{reviews.length} Customer {reviews.length === 1 ? 'Review' : 'Reviews'}</span>
                </span>
              </a>

              {/* Customer-Service Lines */}
              <div className="perks-box">
                {isCommerceEnabled && (
                  <div>
                    <i className="ph ph-map-pin body-icon"></i>
                    <span>
                      {(pdpCopy?.deliveryPerkTitle ?? 'Delivery to your address').trim() && (
                        <strong>{pdpCopy?.deliveryPerkTitle ?? 'Delivery to your address'}</strong>
                      )}
                      {(pdpCopy?.deliveryPerkTitle ?? 'Delivery to your address').trim() &&
                        (pdpCopy?.deliveryPerkText ?? 'Enter your PIN code to view delivery options.').trim() &&
                        ' — '}
                      {pdpCopy?.deliveryPerkText ?? 'Enter your PIN code to view delivery options.'}
                    </span>
                  </div>
                )}
                <div>
                  <i className="ph ph-chat-circle-text body-icon"></i>
                  <span>
                    {(pdpCopy?.assistancePerkTitle ?? 'Personal assistance').trim() && (
                      <strong>{pdpCopy?.assistancePerkTitle ?? 'Personal assistance'}</strong>
                    )}
                    {(pdpCopy?.assistancePerkTitle ?? 'Personal assistance').trim() &&
                      ((pdpCopy?.assistanceLinkLabel ?? 'Contact Orelli Paris').trim() ||
                        (pdpCopy?.assistanceSuffixText ?? 'for help choosing your formula.').trim()) &&
                      ' — '}
                    {(pdpCopy?.assistanceLinkLabel ?? 'Contact Orelli Paris').trim() && (
                      <Link href="/contact" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>
                        {pdpCopy?.assistanceLinkLabel ?? 'Contact Orelli Paris'}
                      </Link>
                    )}{' '}
                    {pdpCopy?.assistanceSuffixText ?? 'for help choosing your formula.'}
                  </span>
                </div>
              </div>

              {/* Short Summary */}
              <p className="pdp-description" id="pdpDescription">
                {product.description}
              </p>

              {/* Key Actives Highlights */}
              {keyActives.length > 0 && (
                <div className="efficacy-metrics-card">
                  <div className="efficacy-metrics-top">
                    <h3 className="efficacy-metrics-title">
                      <i className="ph ph-sparkle body-icon"></i>
                      Key active profile
                    </h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {keyActives.map((act, idx) => (
                      <div key={idx} style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-subtle)' }}>
                        <strong style={{ color: 'var(--color-navy)' }}>{act.name}</strong> — {act.benefit}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pincode Serviceability */}
              {isCommerceEnabled && (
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
              )}

              {/* Quantity & Purchase Buttons */}
              {isCommerceEnabled ? (
                <>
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

                  <button
                    type="button"
                    className="btn btn-outline buy-now-btn"
                    onClick={handleBuyNow}
                    style={{ width: '100%', marginTop: '0.75rem' }}
                  >
                    <i className="ph ph-lightning"></i> Buy now
                  </button>
                </>
              ) : (
                <div className="purchase-controls-row" id="mainPdpControls">
                  <Link
                    href={buildConciergeHref(product.name)}
                    className="btn btn-primary add-to-bag-btn"
                    id="pdpAddToCartBtn"
                    style={{ width: '100%', textDecoration: 'none' }}
                  >
                    <i className="ph ph-envelope-simple"></i> Contact Concierge
                  </Link>
                </div>
              )}

              <div className="trust-seals-row">
                {(pdpCopy?.trustSeal1 ?? '256-Bit SSL Encrypted').trim() && (
                  <span><i className="ph ph-lock-key body-icon"></i> {pdpCopy?.trustSeal1 ?? '256-Bit SSL Encrypted'}</span>
                )}
                {(pdpCopy?.trustSeal2 ?? 'Tracked Delivery').trim() && (
                  <span><i className="ph ph-truck body-icon"></i> {pdpCopy?.trustSeal2 ?? 'Tracked Delivery'}</span>
                )}
                {(pdpCopy?.trustSeal3 ?? 'Authentic Orelli Paris').trim() && (
                  <span><i className="ph ph-shield-check body-icon"></i> {pdpCopy?.trustSeal3 ?? 'Authentic Orelli Paris'}</span>
                )}
              </div>

              {/* ACCORDION DETAILS */}
              <div className="pdp-accordions">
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
                      {activesSummary}
                    </div>
                  )}
                </div>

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
                      {product.howToUse}
                    </div>
                  )}
                </div>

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
                      {product.fullIngredients}
                    </div>
                  )}
                </div>

                <div className={`accordion-item ${openAccordions.includes(3) ? 'active' : ''}`}>
                  <button type="button" className="accordion-header" onClick={() => toggleAccordion(3)}>
                    <span>Packaging &amp; delivery</span>
                    <i className="ph ph-caret-down"></i>
                  </button>
                  {openAccordions.includes(3) && (
                    <div
                      className="accordion-body"
                      id="accordionPackagingBody"
                      style={{
                        display: 'block',
                        padding: '1.25rem 1.5rem',
                        color: '#5A5D6B',
                        fontSize: '0.88rem',
                        lineHeight: '1.7',
                        borderTop: '1px solid rgba(0, 7, 49, 0.06)',
                      }}
                    >
                      {(
                        product.packagingDelivery ||
                        (pdpCopy?.defaultPackagingDelivery ??
                          `This product’s net contents (${product.volume}), ingredient list, and packaging details appear on its pack.`)
                      ).replaceAll('{volume}', product.volume)}{' '}
                      <Link href="/shipping-refund-policy" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>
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
      </section>

      {/* OPTION A: HOUSE FORMULATION STANDARDS BAR (6 SYMBOLS) */}
      {formulationStandards.length > 0 && (
        <section
          id="formulationStandardsBar"
          aria-label="Formulation & Safety Standards"
          style={{
            background: '#FFFFFF',
            borderTop: '1px solid var(--border-light)',
            borderBottom: '1px solid var(--border-light)',
            padding: '28px 6%',
          }}
        >
          <div
            style={{
              maxWidth: '1240px',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
              gap: '18px 16px',
              textAlign: 'center',
            }}
          >
            {formulationStandards.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '6px 8px',
                }}
              >
                <i
                  className={`ph ${item.icon || 'ph-check-circle'}`}
                  style={{ fontSize: '1.55rem', color: 'var(--accent-gold)' }}
                  aria-hidden="true"
                />
                <span
                  style={{
                    fontSize: '0.75rem',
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

      {/* ITS PLACE IN YOUR RITUAL (FROM MYSQL COMBO_RITUALS) */}
      {ritual && ritualSteps.length > 0 && (
        <section className="ritual-pairings-section" id="frenchRitualSection">
          <div className="container">
            <div className="ritual-header">
              <div className="ritual-eyebrow">
                <span className="french-flag-badge">
                  <span className="stripe-b"></span>
                  <span className="stripe-w"></span>
                  <span className="stripe-r"></span>
                </span>
                <span>
                  {(pdpCopy?.ritualEyebrowPrefix ?? 'The Orelli Ritual').trim()
                    ? `${pdpCopy?.ritualEyebrowPrefix ?? 'The Orelli Ritual'} · ${ritual.name}`
                    : ritual.name}
                </span>
              </div>
              {(pdpCopy?.ritualSectionTitle ?? 'Its place in your ritual').trim() && (
                <h2 className="ritual-title">
                  {pdpCopy?.ritualSectionTitle &&
                  pdpCopy.ritualSectionTitle !== 'Its place in your ritual' ? (
                    pdpCopy.ritualSectionTitle
                  ) : (
                    <>
                      Its place in your <em>ritual</em>
                    </>
                  )}
                </h2>
              )}
              <p className="ritual-desc">
                {ritual.description}{' '}
                <Link
                  href="/rituals"
                  style={{ color: 'var(--color-navy)', textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 500 }}
                >
                  Explore full ritual sets
                </Link>
              </p>
            </div>

            <div className="pairings-grid" id="ritualCardsContainer">
              {ritualSteps.map((step, idx) => {
                const isCurrent = step.slug === product.slug;
                return (
                  <article key={step.productId} className={`ritual-step-card ${isCurrent ? 'is-current' : ''}`}>
                    <div className="step-top-badge">
                      <span className="step-num-pill">Step {idx + 1}</span>
                      {isCurrent && (
                        <span className="current-product-tag">
                          <i className="ph ph-check"></i> Current Formula
                        </span>
                      )}
                    </div>
                    <div className="pairing-img-wrap">
                      <Link href={`/product/${step.slug}`}>
                        <img src={normalizeAssetUrl(step.imageUrl)} alt={step.name} />
                      </Link>
                    </div>
                    <div className="step-role-eyebrow">{step.formulaNumber}</div>
                    <h3 className="step-card-title">
                      <Link href={`/product/${step.slug}`}>{step.name}</Link>
                    </h3>
                    <div className="step-card-price-row">
                      <span className="step-price">{formatEur(step.basePrice)}</span>
                    </div>
                    <div className="step-selection-bar">
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {step.volume}
                      </span>
                      {isCommerceEnabled ? (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.72rem', minHeight: 'unset' }}
                          onClick={() => handleAddRitualStep(step)}
                        >
                          <i className="ph ph-plus"></i> Add to bag
                        </button>
                      ) : (
                        <Link
                          href={buildConciergeHref(step.name)}
                          className="btn btn-outline"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.72rem', minHeight: 'unset', textDecoration: 'none' }}
                        >
                          <i className="ph ph-envelope-simple"></i> Contact Concierge
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="ritual-bundle-box" id="ritualBundleBox">
              <span className="bundle-badge">
                <i className="ph ph-sparkle"></i> {ritual.name}
              </span>

              <div className="bundle-info-panel">
                <div
                  className="bundle-visual-row"
                  id="bundleVisualRow"
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', width: '100%' }}
                >
                  {ritualSteps.map((s, idx) => (
                    <div key={s.productId} style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <img
                        src={normalizeAssetUrl(s.imageUrl)}
                        alt={s.name}
                        style={{
                          width: '56px',
                          height: '56px',
                          objectFit: 'contain',
                          background: '#FFFFFF',
                          borderRadius: '4px',
                          padding: '0',
                          border: '1px solid #E2E8F0',
                        }}
                      />
                      {idx < ritualSteps.length - 1 && (
                        <span style={{ margin: '0 8px', color: 'var(--accent-gold)', fontWeight: 600 }}>+</span>
                      )}
                    </div>
                  ))}
                </div>
                <h3 className="bundle-info-title">Add complete ritual ({ritualSteps.length} formulas)</h3>
                <p className="bundle-info-subtitle">{ritual.tagline}</p>
              </div>

              <div className="bundle-action-panel">
                <div className="bundle-pricing-breakdown">
                  <span className="bundle-master-price" id="bundleSaleTotal">
                    {formatEur(ritualTotalPrice)}
                  </span>
                </div>
                {isCommerceEnabled ? (
                  <button
                    type="button"
                    className="btn btn-primary bundle-cta-btn"
                    id="bundleAddBtn"
                    onClick={handleAddCompleteRitual}
                  >
                    <i className="ph ph-handbag"></i> Add all {ritualSteps.length} to bag
                  </button>
                ) : (
                  <Link
                    href={buildConciergeHref(ritual.name)}
                    className="btn btn-primary bundle-cta-btn"
                    id="bundleAddBtn"
                    style={{ textDecoration: 'none' }}
                  >
                    <i className="ph ph-envelope-simple"></i> Contact Concierge
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FORMULA QUESTIONS (FROM MYSQL FAQS) */}
      {formulaQuestions.length > 0 && (
        <section
          id="twoQuestionsSection"
          className="pdp-questions-section"
          style={{
            padding: '72px 0',
            background: 'var(--bg-stone)',
            borderTop: '1px solid var(--border-light)',
            borderBottom: '1px solid var(--border-light)',
          }}
        >
          <div className="container" style={{ maxWidth: '1040px', margin: '0 auto', padding: '0 2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              {(pdpCopy?.faqEyebrow ?? 'Before You Choose').trim() && (
                <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                  {pdpCopy?.faqEyebrow ?? 'Before You Choose'}
                </div>
              )}
              {(pdpCopy?.faqSectionTitle ?? 'Two questions').trim() && (
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.9rem, 3vw, 2.5rem)',
                    fontWeight: 400,
                    color: 'var(--color-navy)',
                    margin: 0,
                  }}
                >
                  {pdpCopy?.faqSectionTitle && pdpCopy.faqSectionTitle !== 'Two questions' ? (
                    pdpCopy.faqSectionTitle
                  ) : (
                    <>
                      Two <em>questions</em>
                    </>
                  )}
                </h2>
              )}
            </div>

            <div
              className="pdp-questions-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.75rem',
              }}
            >
              {formulaQuestions.map((item, idx) => (
                <div
                  key={item.id}
                  className="pdp-question-card"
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
                    {item.question}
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
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CLIENT REVIEWS (FROM MYSQL PRODUCT_REVIEWS) */}
      <section className="reviews-section" id="reviewsSection">
        <div className="container">
          <div className="reviews-header">
            {(pdpCopy?.reviewsEyebrow ?? 'Orelli Paris · Verified Feedback').trim() && (
              <div className="reviews-eyebrow">
                <span className="french-flag-badge">
                  <span className="stripe-b"></span>
                  <span className="stripe-w"></span>
                  <span className="stripe-r"></span>
                </span>
                <span>{pdpCopy?.reviewsEyebrow ?? 'Orelli Paris · Verified Feedback'}</span>
              </div>
            )}
            {(pdpCopy?.reviewsSectionTitle ?? 'Customer reviews').trim() && (
              <h2 className="reviews-title">
                {pdpCopy?.reviewsSectionTitle &&
                pdpCopy.reviewsSectionTitle !== 'Customer reviews' ? (
                  pdpCopy.reviewsSectionTitle
                ) : (
                  <>
                    Customer <em>reviews</em>
                  </>
                )}
              </h2>
            )}
          </div>

          <div style={{ maxWidth: '880px', margin: '0 auto' }}>
            {/* Review Summary & Trigger Bar */}
            <div
              className="pdp-reviews-summary-card"
              style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: '2px',
                padding: '2rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1.25rem',
                marginBottom: '1.75rem',
              }}
            >
              <div>
                <p
                  id="pdpReviewsCountHeading"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.5rem',
                    color: 'var(--color-navy)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Customer reviews ({reviews.length})
                </p>
                {reviews.length > 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: 'var(--text-subtle)' }}>
                    <span style={{ color: 'var(--accent-gold)', letterSpacing: '2px' }}>
                      {'★'.repeat(
                        Math.round(
                          reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length
                        )
                      )}
                    </span>
                    <span>
                      {(
                        reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length
                      ).toFixed(1)}{' '}
                      average rating for {product.name}
                    </span>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-subtle)', margin: 0, fontWeight: 300 }}>
                    Be the first to share your experience with {product.name}.
                  </p>
                )}
              </div>

              <div className="pdp-reviews-actions" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  id="toggleWriteReviewBtn"
                  onClick={() => setShowReviewForm((prev) => !prev)}
                  className="btn btn-primary"
                  style={{ fontSize: '0.78rem', padding: '0.7rem 1.4rem', minHeight: 'unset' }}
                >
                  {showReviewForm ? 'Close Review Form' : 'Write a Review'}
                </button>
                {(pdpCopy?.assistanceLinkLabel ?? 'Contact Orelli Paris').trim() && (
                  <Link href="/contact" className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '0.7rem 1.2rem', minHeight: 'unset' }}>
                    {pdpCopy?.assistanceLinkLabel ?? 'Contact Orelli Paris'}
                  </Link>
                )}
              </div>
            </div>

            {/* Customer Review Submission Form */}
            {showReviewForm && (
              <form
                id="pdpReviewForm"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reviewForm.reviewerName.trim() || !reviewForm.comment.trim()) return;
                  setSubmittingReview(true);
                  setReviewError(null);
                  try {
                    const res = await fetch(`/api/storefront/products/${encodeURIComponent(product.slug)}/reviews`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(reviewForm),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.success || !data.review) {
                      throw new Error(data.error || 'Could not submit your review.');
                    }
                    setReviews((prev) => [data.review, ...prev]);
                    setReviewForm({
                      reviewerName: '',
                      reviewerEmail: '',
                      rating: 5,
                      title: '',
                      comment: '',
                    });
                    setShowReviewForm(false);
                    setToastMessage('Merci! Your review has been saved.');
                    setTimeout(() => setToastMessage(null), 3500);
                  } catch (err: any) {
                    setReviewError(err?.message || 'Unable to submit review.');
                  } finally {
                    setSubmittingReview(false);
                  }
                }}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--accent-gold)',
                  borderRadius: '2px',
                  padding: '2rem',
                  marginBottom: '2rem',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: 'var(--color-navy)', marginBottom: '1rem' }}>
                  Share your review of {product.name}
                </h3>
                {reviewError && (
                  <p style={{ color: '#991B1B', background: '#FEF2F2', border: '1px solid #FECACA', padding: '0.6rem 0.9rem', fontSize: '0.82rem', marginBottom: '1rem' }}>
                    {reviewError}
                  </p>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-navy)', marginBottom: '0.35rem' }}>
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      id="reviewNameInput"
                      value={reviewForm.reviewerName}
                      onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                      placeholder="Full name"
                      style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', fontSize: '0.85rem', borderRadius: '2px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-navy)', marginBottom: '0.35rem' }}>
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      id="reviewEmailInput"
                      value={reviewForm.reviewerEmail}
                      onChange={(e) => setReviewForm({ ...reviewForm, reviewerEmail: e.target.value })}
                      placeholder="name@example.com"
                      style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', fontSize: '0.85rem', borderRadius: '2px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-navy)', marginBottom: '0.35rem' }}>
                      Rating *
                    </label>
                    <div style={{ display: 'flex', gap: '6px', paddingTop: '4px' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          aria-label={`Rate ${star} stars`}
                          style={{
                            fontSize: '1.35rem',
                            color: star <= reviewForm.rating ? '#B8976C' : '#CBD5E1',
                            cursor: 'pointer',
                            background: 'none',
                            border: 'none',
                            padding: '0 2px',
                          }}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-navy)', marginBottom: '0.35rem' }}>
                    Headline (Optional)
                  </label>
                  <input
                    type="text"
                    id="reviewTitleInput"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Summary of your experience"
                    style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', fontSize: '0.85rem', borderRadius: '2px' }}
                  />
                </div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-navy)', marginBottom: '0.35rem' }}>
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    id="reviewCommentInput"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="Describe texture, finish, and how it fits into your routine..."
                    style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', fontSize: '0.85rem', borderRadius: '2px' }}
                  />
                </div>
                <button
                  type="submit"
                  id="submitReviewBtn"
                  disabled={submittingReview}
                  className="btn btn-primary"
                  style={{ fontSize: '0.78rem', padding: '0.75rem 1.75rem', minHeight: 'unset' }}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {/* Published Reviews Grid */}
            {reviews.length > 0 && (
              <div
                className="pdp-reviews-grid"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}
              >
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="pdp-review-card"
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid var(--border-light)',
                      borderRadius: '2px',
                      padding: '1.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ color: '#B8976C', fontSize: '0.95rem', letterSpacing: '1.5px' }}>
                        {'★'.repeat(rev.rating)}
                        <span style={{ color: '#E2E8F0' }}>{'★'.repeat(Math.max(0, 5 - rev.rating))}</span>
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#8E909A' }}>
                        {new Date(rev.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    {rev.title && (
                      <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--color-navy)', marginBottom: '0.4rem' }}>
                        {rev.title}
                      </h4>
                    )}
                    <p style={{ fontSize: '0.86rem', lineHeight: 1.65, color: 'var(--text-subtle)', marginBottom: '0.85rem' }}>
                      {rev.comment}
                    </p>
                    <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--color-navy)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {rev.reviewerName}
                    </div>
                  </article>
                ))}
              </div>
            )}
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
