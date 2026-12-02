import Link from 'next/link';

export const metadata = {
  title: 'The House of Orelli Paris — About Us | ORELLI PARIS',
  description:
    'Formulated in France, developed by next-generation Korean skin science, and created for the intimate ritual of caring for your skin.',
};

export default function AboutPage() {
  return (
    <main>
      {/* Opening Panel */}
      <section className="about-hero" id="house">
        <div className="hero-content">
          <div className="eyebrow">La Maison</div>
          <h1>The House of <em>Orelli Paris</em></h1>
          <p className="hero-lead">
            Formulated in France, developed by next-generation Korean skin science, and created for the intimate ritual of caring for your skin.
          </p>
        </div>
      </section>

      {/* Main Story Split Sections */}
      <div className="section-wrap">
        {/* First Image-and-Story Section */}
        <div className="story-split">
          <div className="story-img-col">
            <div className="story-img-box">
              <img
                src="/assets/hero-cosmetic-elixir.jpg"
                alt="Orelli Paris skincare bottle in natural light"
              />
              <div className="story-img-badge">
                <i className="ph ph-drop"></i> Formulated in France
              </div>
            </div>
          </div>
          <div className="story-text-col">
            <div className="eyebrow">Everyday Intimacy</div>
            <h2>The things we <em>return to</em></h2>
            <p>
              The most revealing object on a dressing table is often the jar that is almost empty. Its owner knows the texture by heart. The lid opens without a second thought. It has become part of getting ready, as familiar as fastening a watch or putting on earrings.
            </p>
            <p>
              During his years in France, founder Mohit Shrotriya conceived Orelli Paris around that everyday intimacy. French beauty shaped the house’s appreciation for restraint and the pleasure of a considered gesture. Korean skincare gave it a fascination with hydration, active ingredients, and the way a formula feels at first touch.
            </p>
            <p>
              The first Orelli collection, formulated in France, brings those influences together in six creations.
            </p>
          </div>
        </div>

        {/* Second Image-and-Story Section */}
        <div className="story-split reverse">
          <div className="story-img-col">
            <div className="story-img-box">
              <img
                src="/assets/blog-retinol-beginners.png"
                alt="Close-up observation of healthy skin texture in daylight"
              />
              <div className="story-img-badge">
                <i className="ph ph-sun"></i> Personal Radiance
              </div>
            </div>
          </div>
          <div className="story-text-col">
            <div className="eyebrow">Observation &amp; Distinction</div>
            <h2>Radiance, <em>seen up close</em></h2>
            <p>
              Look at a complexion in daylight. One cheek catches the light. A small mark remains where a blemish once was. The skin at the temple feels softer than it did yesterday. We use one word, radiance, for an experience made of many details.
            </p>
            <p>
              The Orelli collection begins with those distinctions. The Radiance Cream is chosen for the whole complexion. The 377 Corrector has a quieter, more particular role. And the Jelly Cream may be chosen for something only its wearer can feel: the wish for moisture with a lighter touch.
            </p>
            <p>
              Our idea of radiance is personal. Its reference is your skin, in its own colour, looking particularly well.
            </p>
          </div>
        </div>
      </div>

      {/* Four Pillars: The Orelli signature */}
      <section className="pillars-section" id="heritage">
        <div className="pillars-container">
          <div className="section-header-center">
            <div className="eyebrow">The House Signature</div>
            <h2>The Orelli signature</h2>
          </div>

          <div className="pillars-grid">
            <div className="pillar-card">
              <div className="pillar-num">01</div>
              <h3>French formulation</h3>
              <p>
                The house’s skincare is formulated in France, with attention to purpose, texture, and the pleasure of application.
              </p>
            </div>
            <div className="pillar-card">
              <div className="pillar-num">02</div>
              <h3>Korean skin science</h3>
              <p>
                An influence felt in the collection’s approach to hydration, active ingredients, and light, layerable textures.
              </p>
            </div>
            <div className="pillar-card">
              <div className="pillar-num">03</div>
              <h3>A purpose for every formula</h3>
              <p>
                Each creation begins with a concern its wearer can recognise and a role that is easy to understand.
              </p>
            </div>
            <div className="pillar-card">
              <div className="pillar-num">04</div>
              <h3>Radiance in every tone</h3>
              <p>
                Care for a fresh, even-looking complexion with respect for the natural colour of the skin.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing Section */}
      <section className="about-cta">
        <h2>Glow, the French Way.</h2>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <Link href="/shop" className="btn-gold">
            Explore the collection &nbsp;&rarr;
          </Link>
          <Link
            href="/heritage"
            className="btn-gold"
            style={{
              background: 'transparent',
              color: '#FAF8F5',
              border: '1px solid rgba(184, 151, 108, 0.75)',
            }}
          >
            Heritage &amp; Responsibility &nbsp;&rarr;
          </Link>
        </div>
      </section>
    </main>
  );
}
