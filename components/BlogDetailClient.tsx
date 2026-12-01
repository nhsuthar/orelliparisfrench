'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BlogPost, ORELLI_BLOGS } from '@/lib/blogs-data';
import { useCartStore } from '@/lib/cart-store';

interface Props {
  article: BlogPost;
}

export default function BlogDetailClient({ article }: Props) {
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

  const handleAddRecommendedToBag = (prod: any) => {
    const rawPrice = parseInt(prod.price.replace(/[^\d]/g, ''), 10) || 1699;
    const slug = prod.link.includes('id=') ? prod.link.split('id=')[1] : 'gold-elixir';

    addItem({
      id: slug,
      slug: slug,
      name: prod.name,
      price: rawPrice,
      originalPrice: Math.round(rawPrice * 2.2),
      image: `/${prod.img}`,
      volume: '50 ml / Full Size',
      formulaNumber: prod.formula || 'Atelier Formulation',
      quantity: 1
    });

    triggerToast(`Added "${prod.name}" to your shopping bag.`);
    openCart();
  };

  const relatedArticles = ORELLI_BLOGS.filter((b) => b.id !== article.id).slice(0, 3);

  return (
    <main>
      {/* Article Header */}
      <header className="article-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/blogs">Blogs</Link>
          <span>/</span>
          <span className="current" id="breadcrumbTitle">{article.title}</span>
        </nav>

        <div className="article-meta">
          <span className="article-cat-badge" id="articleCategory">{article.category}</span>
          <span className="article-read-time" id="articleReadTime">{article.readTime}</span>
        </div>

        <h1 id="articleTitle">{article.title}</h1>
        <p className="article-lead" id="articleLead">{article.excerpt}</p>

        <div className="article-author-date">
          <span>By <strong className="author-name">ORELLI Paris Formulation Lab</strong></span>
          <span>&bull;</span>
          <span id="articleDate">{article.date}</span>
          <span>&bull;</span>
          <span>Orelli Paris</span>
        </div>
      </header>

      {/* Featured Image */}
      <div className="article-featured-media">
        <div className="media-frame">
          <img src={`/${article.img}`} alt={article.title} id="articleFeaturedImg" />
        </div>
      </div>

      {/* Article Content */}
      <article
        className="article-body-wrap"
        id="articleBody"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Recommended Products Section */}
      {article.recommendedProducts && article.recommendedProducts.length > 0 && (
        <section className="recommended-section" id="recommendedBox">
          <div className="recommended-header">
            <div className="eyebrow">Targeted Solutions</div>
            <h2>Recommended Formulations in this Ritual</h2>
          </div>
          <div className="recommended-grid" id="recommendedGrid">
            {article.recommendedProducts.map((prod: any, idx: number) => {
              const productSlug = prod.link.includes('id=') ? prod.link.split('id=')[1] : 'gold-elixir';
              return (
                <div key={idx} className="rec-card">
                  <div className="rec-img-wrap">
                    <img src={`/${prod.img}`} alt={prod.name} />
                  </div>
                  <div className="rec-details">
                    <div className="rec-formula">{prod.formula || 'Atelier Formulation'}</div>
                    <h4 className="rec-title">{prod.name}</h4>
                    <div className="rec-price">{prod.price}</div>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <Link href={`/products/${productSlug}`} className="rec-btn">
                        View Formula ↗
                      </Link>
                      <button
                        type="button"
                        className="rec-btn"
                        onClick={() => handleAddRecommendedToBag(prod)}
                      >
                        <i className="ph ph-handbag"></i> Add to Bag
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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
        <Link href="/blogs" className="back-to-blogs-btn">
          <i className="ph ph-arrow-left"></i> Back to All Blogs
        </Link>
      </div>

      {/* Related Articles */}
      <section className="related-wrap">
        <div className="related-inner">
          <div className="related-header">
            <div className="eyebrow">Further Reading</div>
            <h2>Related Formulation Dossiers</h2>
          </div>
          <div className="related-grid" id="relatedGrid">
            {relatedArticles.map((rel) => (
              <article key={rel.id} className="blog-card">
                <Link href={`/blogs/${rel.id}`} className="blog-img-wrap" aria-label={rel.title}>
                  <img src={`/${rel.img}`} alt={rel.title} loading="lazy" />
                </Link>
                <div className="blog-card-body">
                  <div className="blog-category-tag">
                    <span>{rel.category}</span>
                    <span className="time">{rel.readTime}</span>
                  </div>
                  <h3 className="blog-card-title">
                    <Link href={`/blogs/${rel.id}`}>{rel.title}</Link>
                  </h3>
                  <p className="blog-card-excerpt">{rel.excerpt}</p>
                  <div className="blog-card-footer">
                    <span className="blog-date">{rel.date}</span>
                    <Link href={`/blogs/${rel.id}`} className="read-more-link" style={{ fontSize: '0.75rem' }}>
                      Read Article <span>→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="toast-box active" id="toastBox" style={{ display: 'flex' }}>
          <i className="ph ph-check-circle" style={{ color: 'var(--accent-gold)', fontSize: '1.3rem' }}></i>
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
}
