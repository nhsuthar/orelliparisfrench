import Link from 'next/link';

export const metadata = {
  title: 'Find your formula — Shop by Concern | ORELLI PARIS',
  description:
    'Begin with what you see in the mirror or feel on your skin. A single observation can guide you to the right place in the Orelli Paris collection.',
};

const CONCERN_CARDS = [
  {
    tag: 'Concern 01',
    title: 'Dark spots & uneven tone',
    desc: 'One area draws your attention each morning. Explore focused care for visible dark marks and localised uneven tone.',
    leadProduct: '377 Tone & Dark Spot Corrector',
    img: '/assets/prod-spot-corrector.png',
    href: '/products/spot-corrector',
    cta: 'Discover 377 Corrector',
  },
  {
    tag: 'Concern 02',
    title: 'Post-blemish marks',
    desc: 'After a blemish has passed, a trace can remain. Discover a formula created for the appearance of that lingering mark.',
    leadProduct: '377 Tone & Dark Spot Corrector',
    img: '/assets/prod-spot-corrector.png',
    href: '/products/spot-corrector',
    cta: 'Discover 377 Corrector',
  },
  {
    tag: 'Concern 03',
    title: 'Dullness & radiance',
    desc: 'For a complexion that looks flat all over. Choose a daily Vitamin C cream or a few drops of silky Elixir beneath your moisturiser.',
    leadProduct: 'Vitamin C + Niacinamide Radiance Cream',
    img: '/assets/prod-vitc-cream.png',
    href: '/products/vitc-cream',
    cta: 'Discover Vitamin C Cream',
  },
  {
    tag: 'Concern 04',
    title: 'Fine lines & texture',
    desc: 'When fine lines catch the light or make-up settles differently on the cheek, choose care designed for gradual surface refinement.',
    leadProduct: 'Retinol Collagen Advanced Repair Day & Night Cream',
    img: '/assets/prod-retinol-collagen.png',
    href: '/products/retinol-collagen',
    cta: 'Discover Retinol Collagen',
  },
  {
    tag: 'Concern 05',
    title: 'Dryness & hydration',
    desc: 'A cool jelly for daily moisture. A mask when skin feels in need of extra care. Find the texture you look forward to using.',
    leadProduct: 'PDRN Collagen Jelly Cream',
    img: '/assets/prod-jelly-cream.png',
    href: '/products/jelly-cream',
    cta: 'Discover Jelly Cream',
  },
  {
    tag: 'Concern 06',
    title: 'Everyday moisture care',
    desc: 'Explore a daily moisturiser for skin that feels tight and a wearer who prefers a lighter finish.',
    leadProduct: 'PDRN Collagen Jelly Cream',
    img: '/assets/prod-jelly-cream.png',
    href: '/products/jelly-cream',
    cta: 'Discover Jelly Cream',
  },
  {
    tag: 'Concern 07',
    title: 'Dewy-looking skin',
    desc: 'Discover the glide of the Elixir and the freshness of Jelly Cream, two textures for a supple-looking complexion.',
    leadProduct: 'PDRN Collagen Jelly Cream & 24K Gold Elixir',
    img: '/assets/prod-gold-elixir.png',
    href: '/shop?ingredient=gold',
    cta: 'Explore Jelly Cream & Elixir',
    secondaryHref: '/products/jelly-cream',
  },
  {
    tag: 'Concern 08',
    title: 'Before an occasion',
    desc: 'Give yourself a little time before the dress and the make-up. Return to a familiar hydration mask for an unhurried start to the evening.',
    leadProduct: 'PDRN Pink-Vita Collagen Deep Mask',
    img: '/assets/prod-collagen-mask.png',
    href: '/products/collagen-mask',
    cta: 'Discover Pink-Vita Mask',
  },
];

export default function ConcernsPage() {
  return (
    <main>
      {/* Hero Banner */}
      <header className="shop-header">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <span style={{ color: 'var(--color-navy)', fontWeight: 600 }}>Shop by concern</span>
          </nav>
          <div className="eyebrow" style={{ marginBottom: '10px' }}>Shop by concern</div>
          <h1 className="shop-title">Find your formula</h1>
          <p className="shop-subtitle">
            Begin with what you see in the mirror or feel on your skin. A single observation can guide you to the right place in the collection.
          </p>
        </div>
      </header>

      {/* Concerns Grid */}
      <section className="section concerns-section" style={{ paddingTop: '72px', paddingBottom: '96px' }}>
        <div className="concerns-grid">
          {CONCERN_CARDS.map((card) => (
            <article key={card.title} className="concern-card">
              <div className="concern-thumb">
                <img src={card.img} alt={card.leadProduct} />
              </div>
              <span className="concern-tag">{card.tag}</span>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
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
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Lead formula: {card.leadProduct}
                </span>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <Link className="concern-link" href={card.href}>
                    {card.cta} <span>↗</span>
                  </Link>
                  {card.secondaryHref && (
                    <Link className="concern-link" href="/products/gold-elixir">
                      Elixir <span>↗</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '56px' }}>
          <Link href="/shop" className="button button-dark">
            Explore the full collection <span>↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
