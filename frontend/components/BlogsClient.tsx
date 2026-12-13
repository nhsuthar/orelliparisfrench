'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { BrandingSettings, StoreBlogPost } from '@/lib/types';

interface Props {
  posts: StoreBlogPost[];
  branding?: BrandingSettings | null;
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '/assets/blog-retinol-vs-antiageing.png';
  return url.startsWith('http') || url.startsWith('/') ? url : `/${url}`;
}

export default function BlogsClient({ posts, branding = null }: Props) {
  const [currentCategory, setCurrentCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const featuredPost = posts[0] || null;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return unique.length > 0
      ? unique
      : [
          'Skincare Science',
          'Formulation Dossier',
          'Daily Rituals',
          'Cellular Bio-Tech',
          'Beginner Guide',
        ];
  }, [posts]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return posts.filter((art) => {
      const matchesCategory =
        currentCategory === 'all' ||
        art.category.toLowerCase().includes(currentCategory.toLowerCase()) ||
        currentCategory.toLowerCase().includes(art.category.toLowerCase());

      const matchesSearch =
        !query ||
        art.title.toLowerCase().includes(query) ||
        art.excerpt.toLowerCase().includes(query) ||
        art.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [posts, currentCategory, searchQuery]);

  const handleNewsletter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setToastMsg('Merci! You have been subscribed to our clinical dossiers.');
    setTimeout(() => setToastMsg(null), 3000);
    (e.target as HTMLFormElement).reset();
  };

  const resetFilters = () => {
    setCurrentCategory('all');
    setSearchQuery('');
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="blogs-hero">
        {(branding?.blogsHeroEyebrow ?? "L'Atelier Journal · Skincare Science").trim() && (
          <div className="eyebrow">
            {branding?.blogsHeroEyebrow ?? "L'Atelier Journal · Skincare Science"}
          </div>
        )}
        {(branding?.blogsHeroHeading ?? 'Reflections on beauty & formulation.').trim() && (
          <h1>{branding?.blogsHeroHeading ?? 'Reflections on beauty & formulation.'}</h1>
        )}
        {(branding?.blogsHeroSubtitle ??
          'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.').trim() && (
          <p>
            {branding?.blogsHeroSubtitle ??
              'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.'}
          </p>
        )}
      </section>

      {/* Filters & Live Search */}
      <div className="filter-bar-wrap">
        <div className="filter-bar">
          <ul className="filter-tabs" id="filterTabs">
            <li>
              <button
                type="button"
                className={`filter-btn ${currentCategory === 'all' ? 'active' : ''}`}
                onClick={() => setCurrentCategory('all')}
              >
                All Articles ({posts.length})
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  className={`filter-btn ${currentCategory === cat ? 'active' : ''}`}
                  onClick={() => setCurrentCategory(cat)}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
          <div className="blog-search-box">
            <i className="ph ph-magnifying-glass"></i>
            <input
              type="text"
              id="blogSearchInput"
              placeholder="Filter by keyword (e.g. Retinol, Gold, PDRN)..."
              aria-label="Filter blog articles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Featured Editorial Hero Card */}
      {currentCategory === 'all' && !searchQuery && featuredPost && (
        <div className="featured-wrap" id="featuredSection">
          <article className="featured-card">
            <div className="featured-img-wrap">
              <img
                src={normalizeAssetUrl(featuredPost.coverImageUrl)}
                alt={featuredPost.title}
                id="featuredImg"
              />
              <span className="featured-badge">Featured Dossier</span>
            </div>
            <div className="featured-content">
              <div className="meta-line">
                <span id="featuredCat">{featuredPost.category}</span>
                <span className="dot"></span>
                <span id="featuredRead">{featuredPost.readTime}</span>
              </div>
              <h2 className="featured-title" id="featuredTitle">
                {featuredPost.title}
              </h2>
              <p className="featured-excerpt" id="featuredExcerpt">
                {featuredPost.excerpt}
              </p>
              <Link
                href={`/blogs/${featuredPost.slug}`}
                className="read-more-link"
                id="featuredLink"
              >
                Read Full Dossier <span>→</span>
              </Link>
            </div>
          </article>
        </div>
      )}

      {/* Main Blogs Grid */}
      <section className="blogs-container">
        {filteredArticles.length === 0 ? (
          <div className="empty-state" id="emptyState" style={{ display: 'block' }}>
            <h3>No matching articles found</h3>
            <p>Try refining your search keyword or selecting a different category filter.</p>
            <button type="button" className="filter-btn active" onClick={resetFilters}>
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="blogs-grid" id="blogsGrid">
            {filteredArticles.map((art) => (
              <article key={art.id} className="blog-card">
                <Link
                  href={`/blogs/${art.slug}`}
                  className="blog-img-wrap"
                  aria-label={art.title}
                >
                  <img
                    src={normalizeAssetUrl(art.coverImageUrl)}
                    alt={art.title}
                    loading="lazy"
                  />
                </Link>
                <div className="blog-card-body">
                  <div className="blog-category-tag">
                    <span>{art.category}</span>
                    <span className="time">{art.readTime || '4 min read'}</span>
                  </div>
                  <h3 className="blog-card-title">
                    <Link href={`/blogs/${art.slug}`}>{art.title}</Link>
                  </h3>
                  <p className="blog-card-excerpt">{art.excerpt}</p>
                  <div className="blog-card-footer">
                    <span className="blog-date">{art.date}</span>
                    <Link
                      href={`/blogs/${art.slug}`}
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
        )}
      </section>

      {/* Consultation & Newsletter CTA */}
      <section className="blogs-newsletter">
        {(branding?.blogsNewsletterEyebrow ?? 'Atelier Correspondence').trim() && (
          <div className="eyebrow">{branding?.blogsNewsletterEyebrow ?? 'Atelier Correspondence'}</div>
        )}
        {(branding?.blogsNewsletterHeading ?? 'Receive our clinical dossiers.').trim() && (
          <h2>{branding?.blogsNewsletterHeading ?? 'Receive our clinical dossiers.'}</h2>
        )}
        {(branding?.blogsNewsletterSubtitle ??
          'Subscribe for considered notes on French cellular beauty, ingredient breakthroughs, and private release invitations.').trim() && (
          <p>
            {branding?.blogsNewsletterSubtitle ??
              'Subscribe for considered notes on French cellular beauty, ingredient breakthroughs, and private release invitations.'}
          </p>
        )}
        <form className="newsletter-form" onSubmit={handleNewsletter}>
          <input
            type="email"
            placeholder="Your email address"
            required
            aria-label="Your email address"
          />
          <button type="submit">Subscribe ↗</button>
        </form>
      </section>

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
