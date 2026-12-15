import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchStorefrontConcernsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [{ pageConfig }, { branding }] = await Promise.all([
    fetchStorefrontConcernsPage(),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/concerns',
    title: pageConfig?.metaTitle?.trim() || 'Find Your Formula — Shop by Skin Concern',
    description:
      pageConfig?.metaDescription?.trim() ||
      'Begin with what you see in the mirror or feel on your skin. A single observation can guide you to the right place in the Orelli Paris collection.',
    imageUrl: pageConfig?.heroImageUrl,
    branding,
  });
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '/assets/prod-gold-elixir.png';
  return url.startsWith('http') || url.startsWith('/') ? url : `/${url}`;
}

export default async function ConcernsPage() {
  const { concerns, pageConfig } = await fetchStorefrontConcernsPage();

  return (
    <main>
      {/* Hero Banner (matching /ingredients .codex-hero background & typography) */}
      <header className="codex-hero concerns-codex-hero">
        <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-hero-split' : 'hero-inner'}>
          {pageConfig?.heroImageUrl?.trim() && (
            <div className="story-image concerns-codex-media">
              <img
                src={normalizeAssetUrl(pageConfig.heroImageUrl.trim())}
                alt={pageConfig?.heroHeading || 'Find your formula'}
              />
            </div>
          )}
          <div className={pageConfig?.heroImageUrl?.trim() ? 'concerns-codex-copy' : ''}>
            {(pageConfig?.heroEyebrow ?? 'Shop by concern').trim() && (
              <div className="eyebrow" style={{ marginBottom: '12px' }}>
                {pageConfig?.heroEyebrow ?? 'Shop by concern'}
              </div>
            )}
            {(pageConfig?.heroHeading ?? 'Find your formula').trim() && (
              <h1>{pageConfig?.heroHeading ?? 'Find your formula'}</h1>
            )}
            {(pageConfig?.heroSubtitle ??
              'Look closely. What would you like your skincare to care for first?').trim() && (
              <p className="hero-sub">
                {pageConfig?.heroSubtitle ??
                  'Look closely. What would you like your skincare to care for first?'}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Concerns Grid */}
      <section className="section concerns-section" style={{ paddingTop: '72px', paddingBottom: '96px' }}>
        {concerns.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
            No active skin concerns configured yet.
          </div>
        ) : (
          <div className="concerns-grid">
            {concerns.map((concern) => (
              <article key={concern.id} className="concern-card">
                <div className="concern-thumb">
                  <img
                    src={normalizeAssetUrl(concern.imageUrl)}
                    alt={concern.leadProductName || concern.title}
                  />
                </div>
                <span className="concern-tag">{concern.tag}</span>
                <h3>{concern.title}</h3>
                <p>{concern.description}</p>
                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-light)',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {concern.leadProductName && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      {(pageConfig?.leadFormulaLabel ?? 'Lead formula:').trim()
                        ? `${pageConfig?.leadFormulaLabel ?? 'Lead formula:'} ${concern.leadProductName}`
                        : concern.leadProductName}
                    </span>
                  )}
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <Link
                      className="concern-link"
                      href={concern.ctaHref || `/shop?concern=${encodeURIComponent(concern.slug)}`}
                    >
                      {concern.ctaLabel || `Explore ${concern.title}`} <span>↗</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {(pageConfig?.bottomCtaLabel ?? 'Explore the full collection').trim() && (
          <div style={{ textAlign: 'center', marginTop: '56px' }}>
            <Link href={pageConfig?.bottomCtaHref || '/shop'} className="button button-dark">
              {pageConfig?.bottomCtaLabel ?? 'Explore the full collection'} <span>↗</span>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
