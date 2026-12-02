import Link from 'next/link';

export const metadata = {
  title: 'Heritage & Responsibility | ORELLI PARIS',
  description:
    'A young house begins its heritage with the choices it makes today. Discover Orelli Paris and Glow With Dignity alongside Pradeep Global Foundation.',
};

export default function HeritagePage() {
  return (
    <main>
      {/* Opening Panel */}
      <section className="about-hero" id="heritage-top">
        <div className="hero-content">
          <div className="eyebrow">The house and its commitments</div>
          <h1>Heritage &amp; <em>Responsibility</em></h1>
          <p className="hero-lead">
            A young house begins its heritage with the choices it makes today.
          </p>
        </div>
      </section>

      {/* Story Split Sections */}
      <div className="section-wrap">
        {/* First Image-and-Story Section */}
        <div className="story-split">
          <div className="story-img-col">
            <div className="story-img-box">
              <img
                src="/assets/hero-cosmetic-elixir.jpg"
                alt="The lifecycle of an Orelli Paris skincare creation"
              />
              <div className="story-img-badge">
                <i className="ph ph-leaf"></i> Beyond the dressing table
              </div>
            </div>
          </div>
          <div className="story-text-col">
            <div className="eyebrow">Responsible Consumption</div>
            <h2>Beyond the <em>dressing table</em></h2>
            <p>
              A skincare product has a life before it reaches the hand and a life after its last application. The carton is opened. The jar becomes familiar. Eventually, the container is empty. For Orelli Paris, responsibility begins with paying attention to that whole journey.
            </p>
            <p>
              Through our connection with Pradeep Global Foundation, the house takes an interest in two practical questions. How can people make more informed choices about the things they use? And how can knowledge of personal care become a useful skill in someone’s life?
            </p>
            <p>
              These questions connect the Foundation’s interests in responsible consumption, education, and women’s opportunity with the everyday world of beauty.
            </p>
          </div>
        </div>

        {/* Second Image-and-Story Section */}
        <div className="story-split reverse">
          <div className="story-img-col">
            <div className="story-img-box">
              <img
                src="/assets/story-grasse-harvest.jpg"
                alt="Glow With Dignity — Orelli Paris & Pradeep Global Foundation"
              />
              <div className="story-img-badge">
                <i className="ph ph-sparkle"></i> Glow With Dignity
              </div>
            </div>
          </div>
          <div className="story-text-col">
            <div className="eyebrow">Community &amp; Education</div>
            <h2>Glow With <em>Dignity</em></h2>
            <p>
              Glow With Dignity gives a name to the shared intention of Orelli Paris and Pradeep Global Foundation. Its focus is practical personal care education: understanding hygiene, reading a product label, becoming confident with everyday care, and discovering the skills that may open a path into beauty and wellness work.
            </p>
            <p>
              There is dignity in being able to make an informed choice for yourself. There is lasting value in learning something well enough to show another person. That is the kind of knowledge this initiative seeks to encourage.
            </p>
          </div>
        </div>
      </div>

      {/* Closing Panel: After the last application */}
      <section
        className="about-cta"
        style={{
          background: 'var(--bg-stone)',
          borderTop: '1px solid var(--border-light)',
          color: 'var(--color-navy)',
          padding: '5.5rem 7%',
        }}
      >
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <div
            className="eyebrow"
            style={{
              marginBottom: '0.85rem',
              color: '#8C6D46',
              fontWeight: 600,
              letterSpacing: '0.18em',
            }}
          >
            Packaging &amp; Stewardship
          </div>
          <h2
            style={{
              color: '#000731',
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.1rem, 3.4vw, 2.8rem)',
              fontWeight: 500,
              marginBottom: '1.15rem',
              lineHeight: 1.18,
            }}
          >
            After the last application
          </h2>
          <p
            style={{
              maxWidth: '640px',
              margin: '0 auto 2.2rem',
              color: '#252A3D',
              fontFamily: 'var(--font-sans)',
              fontSize: '1.02rem',
              lineHeight: 1.8,
              fontWeight: 400,
            }}
          >
            The carton, container, closure, and pump may each require different handling. Our ambition is to make material information easier to find as the collection develops. Follow the guidance on your pack and the collection options available where you live.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://orelliparis.com/glow-with-dignity/"
              target="_blank"
              rel="noopener noreferrer"
              className="button button-dark"
            >
              Discover Pradeep Global Foundation <span>↗</span>
            </a>
            <Link
              href="/about"
              className="btn btn-outline"
              style={{
                color: '#000731',
                borderColor: '#000731',
                fontWeight: 600,
              }}
            >
              Explore beauty and women’s empowerment <span>↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
