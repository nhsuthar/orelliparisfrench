import Link from 'next/link';

export const metadata = {
  title: 'Care Guide — Caring for your skincare | ORELLI PARIS',
  description:
    'The directions on your pack are the starting point for each formula. Guidance on introducing new formulas, layering, retinol care, masks, and storage.',
};

export default function CareGuidePage() {
  return (
    <main>
      {/* Hero */}
      <section className="policy-hero">
        <div className="hero-inner">
          <div className="eyebrow">Care Guide · Routine &amp; Handling</div>
          <h1>Caring for your <em>skincare</em></h1>
          <p className="hero-sub">
            The directions on your pack are the starting point for each formula. A few simple habits help you enjoy the texture, understand its place in your routine, and keep the product information close to hand.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="policy-wrap">
        <div className="policy-card">
          <div className="policy-section">
            <h2 className="section-title">1. Before the first application</h2>
            <p className="policy-text">
              Read the ingredients, directions, and precautions. If you have a known sensitivity or questions about suitability, share the ingredient list with your healthcare professional.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">2. When introducing a new formula</h2>
            <p className="policy-text">
              Keep the rest of your routine familiar. Introducing one new formula at a time makes it easier to recognise how the product feels on your skin.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">3. Serum and cream</h2>
            <p className="policy-text">
              When using the <Link href="/products/gold-elixir" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>24K Gold Elixir</Link> with the <Link href="/products/jelly-cream" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>PDRN Collagen Jelly Cream</Link>, apply serum first and follow with moisturiser. Follow the amount indicated on each pack.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">4. Retinol care</h2>
            <p className="policy-text">
              Use <Link href="/products/retinol-collagen" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>Retinol Collagen</Link> according to the directions and precautions on your pack, including frequency and daytime sun protection. Seek individual professional advice about retinol if you are pregnant, planning pregnancy, or unsure about suitability.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">5. Mask care</h2>
            <p className="policy-text">
              Follow the <Link href="/products/collagen-mask" style={{ color: 'var(--color-navy)', textDecoration: 'underline' }}>Pink-Vita</Link> pack’s application instructions and wear time. Keep the instructions available until you have finished using the mask.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">6. Storage</h2>
            <p className="policy-text">
              Close containers after use and follow the storage conditions and use period shown on the pack. Keep the carton or a clear photograph of its product and batch details if you may need them later.
            </p>
          </div>

          <div
            style={{
              marginTop: '2.2rem',
              padding: '1.6rem 1.8rem',
              background: 'var(--bg-stone)',
              border: '1px solid var(--border-light)',
              borderRadius: '2px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-subtle)', maxWidth: '580px', lineHeight: 1.65 }}>
              A question about a particular formula? Write to{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--color-navy)', fontWeight: 600, textDecoration: 'underline' }}>
                contact@orelliparis.com
              </a>{' '}
              with the product name, and our team will guide you to the relevant product information.
            </p>
            <Link href="/faqs" className="btn btn-outline" style={{ fontSize: '0.78rem' }}>
              Questions about Orelli Paris <span>↗</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
