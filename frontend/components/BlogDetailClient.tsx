'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BrandingSettings, StoreBlogPost, StoreProduct } from '@/lib/types';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';

interface Props {
  article: StoreBlogPost;
  relatedArticles: StoreBlogPost[];
  recommendedProducts?: StoreProduct[];
  branding?: BrandingSettings | null;
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '/assets/blog-retinol-vs-antiageing.png';
  return url.startsWith('http') || url.startsWith('/') ? url : `/${url}`;
}

export default function BlogDetailClient({
  article,
  relatedArticles,
  recommendedProducts = [],
  branding = null,
}: Props) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const copyDossierLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => triggerToast('Dossier link copied to clipboard.'))
        .catch(() => triggerToast('Link ready to copy: ' + window.location.href));
    }
  };

  const shareWhatsApp = () => {
    if (typeof window !== 'undefined') {
      window.open(
        `https://api.whatsapp.com/send?text=${encodeURIComponent(
          article.title + ' - ' + window.location.href
        )}`,
        '_blank'
      );
    }
  };

  const shareTwitter = () => {
    if (typeof window !== 'undefined') {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          article.title
        )}&url=${encodeURIComponent(window.location.href)}`,
        '_blank'
      );
    }
  };

  const handleAddRecommendedToBag = (prod: StoreProduct) => {
    addItem({
      id: prod.id,
      slug: prod.slug,
      name: prod.name,
      price: prod.basePrice,
      originalPrice: prod.comparePrice || Math.round(prod.basePrice * 1.4),
      image: normalizeAssetUrl(prod.imageUrl),
      volume: prod.volume || '50 ml',
      formulaNumber: prod.formulaNumber || 'Atelier Formulation',
      quantity: 1,
    });

    triggerToast(`Added "${prod.name}" to your shopping bag.`);
    openCart();
  };

  return (
    <main>
      {/* Article Header */}
      <header className="article-header">
        <div className="article-meta">
          <span className="article-cat-badge" id="articleCategory">
            {article.category}
          </span>
          <span className="article-read-time" id="articleReadTime">
            {article.readTime}
          </span>
        </div>

        <h1 id="articleTitle">{article.title}</h1>
        <p className="article-lead" id="articleLead">
          {article.excerpt}
        </p>

        <div className="article-author-date">
          <span>
            By <strong className="author-name">ORELLI Paris Formulation Lab</strong>
          </span>
          <span>&bull;</span>
          <span id="articleDate">{article.date}</span>
          <span>&bull;</span>
          <span>Orelli Paris</span>
        </div>
      </header>

      {/* Featured Image */}
      <div className="article-featured-media">
        <div className="media-frame">
          <img
            src={normalizeAssetUrl(article.coverImageUrl)}
            alt={article.title}
            id="articleFeaturedImg"
          />
        </div>
      </div>

      {/* Article Content */}
      <article
        className="article-body-wrap"
        id="articleBody"
        dangerouslySetInnerHTML={{ __html: article.contentHtml }}
      />

      {/* Recommended Products Section */}
      {recommendedProducts.length > 0 && (
        <section className="recommended-section" id="recommendedBox">
          <div className="recommended-header">
            {(branding?.blogDetailSolutionsEyebrow ?? 'Targeted Solutions').trim() && (
              <div className="eyebrow">
                {branding?.blogDetailSolutionsEyebrow ?? 'Targeted Solutions'}
              </div>
            )}
            {(branding?.blogDetailSolutionsHeading ??
              'Recommended Formulations in this Ritual').trim() && (
              <h2>
                {branding?.blogDetailSolutionsHeading ??
                  'Recommended Formulations in this Ritual'}
              </h2>
            )}
          </div>
          <div className="recommended-grid" id="recommendedGrid">
            {recommendedProducts.map((prod) => (
              <div key={prod.id} className="rec-card">
                <div className="rec-img-wrap">
                  <img src={normalizeAssetUrl(prod.imageUrl)} alt={prod.name} />
                </div>
                <div className="rec-details">
                  <div className="rec-formula">
                    {prod.formulaNumber || 'Atelier Formulation'}
                  </div>
                  <h4 className="rec-title">{prod.name}</h4>
                  <div className="rec-price">
                    {formatEur(prod.basePrice)}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: '14px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Link href={`/product/${prod.slug}`} className="rec-btn">
                      View Formula ↗
                    </Link>
                    {isCommerceEnabled ? (
                      <button
                        type="button"
                        className="rec-btn"
                        onClick={() => handleAddRecommendedToBag(prod)}
                      >
                        <i className="ph ph-handbag"></i> Add to Bag
                      </button>
                    ) : (
                      <Link href={buildConciergeHref(prod.name)} className="rec-btn">
                        <i className="ph ph-envelope-simple"></i> Contact Concierge
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Social Share & Return Link */}
      <div className="article-footer-meta">
        <div className="share-group">
          <span className="share-label">Share Dossier:</span>
          <button
            type="button"
            className="share-icon-btn"
            onClick={copyDossierLink}
            title="Copy Link"
            aria-label="Copy Dossier Link"
          >
            <i className="ph ph-link"></i>
          </button>
          <button
            type="button"
            className="share-icon-btn"
            onClick={shareWhatsApp}
            title="Share on WhatsApp"
            aria-label="Share on WhatsApp"
          >
            <i className="ph ph-whatsapp-logo"></i>
          </button>
          <button
            type="button"
            className="share-icon-btn"
            onClick={shareTwitter}
            title="Share on X"
            aria-label="Share on X"
          >
            <i className="ph ph-x-logo"></i>
          </button>
        </div>
        <Link href="/blog" className="back-to-blogs-btn">
          <i className="ph ph-arrow-left"></i> Back to All Blogs
        </Link>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="related-wrap">
          <div className="related-inner">
            <div className="related-header">
              {(branding?.blogDetailRelatedEyebrow ?? 'Further Reading').trim() && (
                <div className="eyebrow">
                  {branding?.blogDetailRelatedEyebrow ?? 'Further Reading'}
                </div>
              )}
              {(branding?.blogDetailRelatedHeading ?? 'Related Formulation Dossiers').trim() && (
                <h2>{branding?.blogDetailRelatedHeading ?? 'Related Formulation Dossiers'}</h2>
              )}
            </div>
            <div className="related-grid" id="relatedGrid">
              {relatedArticles.map((rel) => (
                <article key={rel.id} className="blog-card">
                  <Link
                    href={`/blog/${rel.slug}`}
                    className="blog-img-wrap"
                    aria-label={rel.title}
                  >
                    <img
                      src={normalizeAssetUrl(rel.coverImageUrl)}
                      alt={rel.title}
                      loading="lazy"
                    />
                  </Link>
                  <div className="blog-card-body">
                    <div className="blog-category-tag">
                      <span>{rel.category}</span>
                      <span className="time">{rel.readTime}</span>
                    </div>
                    <h3 className="blog-card-title">
                      <Link href={`/blog/${rel.slug}`}>{rel.title}</Link>
                    </h3>
                    <p className="blog-card-excerpt">{rel.excerpt}</p>
                    <div className="blog-card-footer">
                      <span className="blog-date">{rel.date}</span>
                      <Link
                        href={`/blog/${rel.slug}`}
                        className="read-more-link"
                        style={{ fontSize: '0.75rem' }}
                      >
                        Read Article <span>→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="toast-box active" id="toastBox" style={{ display: 'flex' }}>
          <i
            className="ph ph-check-circle"
            style={{ color: 'var(--accent-gold)', fontSize: '1.3rem' }}
          ></i>
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
}
