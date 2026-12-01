const fs = require('fs');

// 1. FAQS
const faqsMain = fs.readFileSync('scripts/faqs.html.main.html', 'utf8');

// Let's create app/faqs/page.tsx
const faqsCode = `'use client';

import { useState } from 'react';
import Link from 'next/link';

interface FaqItem {
  q: string;
  a: string;
  cat: string;
}

const FAQS: FaqItem[] = [
  {
    cat: 'shipping',
    q: 'What are the delivery timelines across India?',
    a: 'All orders are packed in custom thermal-insulated boxes to protect delicate bio-actives. Deliveries to Tier-1 metropolitan hubs (Mumbai, Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata) arrive within 48 to 72 business hours. Deliveries across all other Indian PIN codes arrive within 3 to 5 business days via express air transit.'
  },
  {
    cat: 'shipping',
    q: 'Are all formulations manufactured in France?',
    a: 'Yes. Every elixir and cream is formulated, batch-tested, and bottled under strict Good Manufacturing Practices (ISO 22716) in our laboratory in Paris, France. Ingredients like Centifolia rose extracts are harvested in Grasse. Batches are imported directly to our temperature-regulated climate facility in India to ensure rapid fulfillment.'
  },
  {
    cat: 'shipping',
    q: 'Is Cash on Delivery (COD) supported?',
    a: 'Yes, complimentary Cash on Delivery is available on orders up to ₹10,000 across 19,000+ serviceable PIN codes in India. You may inspect the tamper-evident luxury outer packaging prior to payment.'
  },
  {
    cat: 'safety',
    q: 'Are ORELLI PARIS elixirs safe for sensitive skin?',
    a: 'All ORELLI formulations are dermatologically tested on multi-ethnic sensitive skin panels under EU Cosmetic Regulation (EC) No 1223/2009. We strictly ban drying denatured alcohols, parabens, synthetic fragrances, and pore-clogging mineral oils. If you have extreme reactive allergies, we recommend doing a 24-hour patch test on your inner forearm.'
  },
  {
    cat: 'safety',
    q: 'Can Retinol & Collagen Serum be used during pregnancy?',
    a: 'While our Retinol formulation is micro-encapsulated at a safe 0.3% threshold, dermatologists universally advise pausing high-potency vitamin A derivatives during pregnancy and lactation. We strongly recommend substituting with our 24K Gold Radiance Elixir and Salmon PDRN Barrier Cream during this period.'
  },
  {
    cat: 'safety',
    q: 'Will pure 24K Gold flakes clog my pores or cause breakouts?',
    a: 'No. The 24-karat gold used in our elixir is sub-zero colloidal nanospheres—non-comedogenic and bio-inert. Gold particles do not lodge in sebaceous follicles; instead, they diffuse light across the skin and neutralize reactive oxygen species (ROS) before absorbing safely.'
  },
  {
    cat: 'care',
    q: 'How should I store my ORELLI formulations in warm climates?',
    a: 'Our bottles are forged from heavy midnight-navy mineral glass designed to shield light-sensitive actives from UV photo-degradation. However, to preserve biological freshness, keep bottles away from direct sunlight and store them at room temperature (below 25°C). In peak summer, storing your PDRN Jelly Cream in a beauty refrigerator provides an enhanced depuffing sensory experience.'
  },
  {
    cat: 'care',
    q: 'What is the correct sequencing order for layering ORELLI treatments?',
    a: 'In French cellular cosmetology, products must be layered by molecular gradient: from lightest watery texture to heaviest lipid veil. 1. Cleanse & tone thoroughly. 2. Apply targeted treatment (377 Spot Corrector or 24K Gold Elixir). 3. Apply Retinol serum (evenings). 4. Seal with PDRN Collagen Jelly or Vitamin C day cream.'
  },
  {
    cat: 'returns',
    q: 'What is the 14-Day Parisian Satisfaction Guarantee?',
    a: 'Every order arrives with complimentary deluxe trial samples of our formulations. We encourage you to test the sample first before unsealing the full-size bottle. If your skin does not experience extraordinary comfort, you may return the unsealed full bottle within 14 days of receipt for a 100% refund.'
  },
  {
    cat: 'returns',
    q: 'What should I do if my package arrives compromised or warm?',
    a: 'Our couriers utilize insulated foil envelopes and cold-transit packaging. In the rare event of transit damage, notify our concierge at concierge@orelli-paris.com within 48 hours with a photograph, and a priority replacement will be dispatched via air immediately.'
  }
];

export default function FaqsPage() {
  const [filter, setFilter] = useState('all');
  const [openItems, setOpenItems] = useState<number[]>([0]);

  const toggleItem = (idx: number) => {
    setOpenItems((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const filteredFaqs = FAQS.filter((f) => filter === 'all' || f.cat === filter);

  return (
    <main>
      {/* Hero */}
      <section className="faq-hero">
        <div className="hero-inner">
          <div className="eyebrow">Client Support &amp; Formulation Care</div>
          <h1>Frequently Asked <em>Questions</em> &amp; Care Guide</h1>
          <p className="hero-sub">
            Essential insights regarding our cold-press formulation handling, application rituals, shipping transit, and Parisian heritage.
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="faq-container">
        {/* Tabs */}
        <div className="faq-nav-tabs">
          <button
            type="button"
            className={\`faq-tab-btn \${filter === 'all' ? 'active' : ''}\`}
            onClick={() => setFilter('all')}
          >
            All Inquiries
          </button>
          <button
            type="button"
            className={\`faq-tab-btn \${filter === 'shipping' ? 'active' : ''}\`}
            onClick={() => setFilter('shipping')}
          >
            Orders &amp; Shipping
          </button>
          <button
            type="button"
            className={\`faq-tab-btn \${filter === 'safety' ? 'active' : ''}\`}
            onClick={() => setFilter('safety')}
          >
            Formulation &amp; Safety
          </button>
          <button
            type="button"
            className={\`faq-tab-btn \${filter === 'care' ? 'active' : ''}\`}
            onClick={() => setFilter('care')}
          >
            Care Guide &amp; Rituals
          </button>
          <button
            type="button"
            className={\`faq-tab-btn \${filter === 'returns' ? 'active' : ''}\`}
            onClick={() => setFilter('returns')}
          >
            Returns &amp; Guarantee
          </button>
        </div>

        {/* Accordion Items */}
        <div className="accordion-list">
          {filteredFaqs.map((faq, idx) => (
            <div
              key={idx}
              className={\`accordion-item \${openItems.includes(idx) ? 'active' : ''}\`}
            >
              <div className="accordion-header" onClick={() => toggleItem(idx)}>
                <h3>{faq.q}</h3>
                <i className="ph ph-caret-down accordion-icon"></i>
              </div>
              {openItems.includes(idx) && (
                <div className="accordion-body" style={{ display: 'block', padding: '1.25rem', color: '#5A5D6B', fontSize: '0.9rem', lineHeight: '1.7' }}>
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Need Help Banner */}
        <div className="assistance-banner" style={{ background: 'var(--color-navy)', color: '#FFFFFF', padding: '2.5rem', borderRadius: '4px', textAlign: 'center', marginTop: '3rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', marginBottom: '0.75rem', color: '#FFFFFF' }}>
            Require Bespoke Skincare Guidance?
          </h3>
          <p style={{ color: '#CBD5E1', fontSize: '0.9rem', maxWidth: '580px', margin: '0 auto 1.5rem', lineHeight: '1.6' }}>
            Our Parisian dermal specialists are available to review your skin profile and recommend a tailored cellular protocol.
          </p>
          <Link href="/contact" className="btn btn-primary" style={{ background: 'var(--accent-gold)', color: 'var(--color-navy)', border: 'none', padding: '0.85rem 1.8rem', fontWeight: 600 }}>
            Connect with Maison Concierge &rarr;
          </Link>
        </div>
      </div>
    </main>
  );
}
`;
fs.writeFileSync('app/faqs/page.tsx', faqsCode, 'utf8');
console.log('Generated app/faqs/page.tsx');

// 2. CONTACT
const contactCode = `'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    honorific: 'Madame',
    clientName: '',
    clientEmail: '',
    orderRef: '',
    inquiryType: 'Skincare Consultation',
    clientMessage: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main>
      {/* Contact Hero */}
      <section className="contact-hero">
        <div className="hero-inner">
          <div className="eyebrow">Service à la Clientèle · Paris</div>
          <h1>Contact the <em>Maison Concierge</em></h1>
          <p className="hero-sub">
            Whether you seek a bespoke skincare diagnosis, assistance with your formulation shipment, or boutique inquiries, our Paris team is at your dedicated service.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="contact-wrap">
        {/* Left Column: Form */}
        <div className="contact-form-card">
          <h2 className="form-heading">Transmettre Votre Demande</h2>
          <p className="form-sub">
            Please complete the dossier below. A dedicated concierge will reply within 12 business hours.
          </p>

          {submitted ? (
            <div style={{ background: '#FAF8F5', border: '1px solid #B8976C', padding: '2rem', borderRadius: '4px', textAlign: 'center' }}>
              <i className="ph ph-check-circle" style={{ fontSize: '2.5rem', color: '#B8976C', marginBottom: '0.75rem', display: 'block' }}></i>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--color-navy)', marginBottom: '0.5rem' }}>
                Merci, {formData.clientName || 'Cher Client'}
              </h3>
              <p style={{ color: '#5A5D6B', fontSize: '0.88rem', lineHeight: '1.6' }}>
                Your inquiry regarding <strong>{formData.inquiryType}</strong> has been transmitted directly to our Paris atelier concierge team. We will respond to <strong>{formData.clientEmail}</strong> within 12 hours.
              </p>
            </div>
          ) : (
            <form id="conciergeForm" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Honorific</label>
                  <select
                    className="form-select"
                    id="honorific"
                    value={formData.honorific}
                    onChange={(e) => setFormData({ ...formData, honorific: e.target.value })}
                  >
                    <option value="Madame">Madame</option>
                    <option value="Monsieur">Monsieur</option>
                    <option value="Mx.">Mx.</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    id="clientName"
                    placeholder="e.g. Camille Laurent"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    className="form-input"
                    id="clientEmail"
                    placeholder="e.g. camille@domain.com"
                    required
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Order Reference (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    id="orderRef"
                    placeholder="e.g. OP-89241"
                    value={formData.orderRef}
                    onChange={(e) => setFormData({ ...formData, orderRef: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Nature of Inquiry</label>
                  <select
                    className="form-select"
                    id="inquiryType"
                    value={formData.inquiryType}
                    onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                  >
                    <option value="Skincare Consultation">Personalized Skincare Diagnostic &amp; Ritual Guidance</option>
                    <option value="Order Tracking">Order Dispatch &amp; Courier Tracking</option>
                    <option value="Packaging & Replacement">Packaging, Returns &amp; Replacements</option>
                    <option value="Wholesale & Press">Press, Partnerships &amp; Haute Spas</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label">Your Message *</label>
                  <textarea
                    className="form-textarea"
                    id="clientMessage"
                    placeholder="Describe your skin concern or assistance requested..."
                    required
                    value={formData.clientMessage}
                    onChange={(e) => setFormData({ ...formData, clientMessage: e.target.value })}
                  ></textarea>
                </div>
              </div>

              <button type="submit" className="btn-submit-inquiry" id="submitBtn">
                <i className="ph ph-paper-plane-tilt"></i> Send Inquiry to Paris Concierge
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Channels & Details */}
        <div className="concierge-channels">
          {/* Atelier Location */}
          <div className="channel-box">
            <div className="channel-header">
              <div className="channel-icon"><i className="ph ph-map-pin"></i></div>
              <h3 className="channel-title">Parisian Flagship &amp; Atelier</h3>
            </div>
            <div className="channel-details">
              <p>
                <strong>Maison ORELLI PARIS</strong><br />
                Rue de la Paix<br />
                75002 Paris, France
              </p>
              <p style={{ marginTop: '0.8rem' }}>
                <strong>Atelier Hours:</strong><br />
                Monday – Saturday: 09:00 – 19:00 CET<br />
                Sunday: Private Appointments Only
              </p>
            </div>
          </div>

          {/* Electronic Inquiries */}
          <div className="channel-box">
            <div className="channel-header">
              <div className="channel-icon"><i className="ph ph-envelope-simple"></i></div>
              <h3 className="channel-title">Electronic Correspondence</h3>
            </div>
            <div className="channel-details">
              <p>Direct your inquiries to our client relations division:</p>
              <a href="mailto:concierge@orelli-paris.com" className="channel-link">
                concierge@orelli-paris.com &rarr;
              </a>
            </div>
          </div>

          {/* Instant Client Messaging */}
          <div className="channel-box">
            <div className="channel-header">
              <div className="channel-icon"><i className="ph ph-chat-circle-dots"></i></div>
              <h3 className="channel-title">Direct Client Messaging</h3>
            </div>
            <div className="channel-details">
              <p>Immediate concierge assistance via verified messaging channel:</p>
              <a href="https://wa.me/33140205050" target="_blank" rel="noopener noreferrer" className="channel-link">
                +33 1 40 20 50 50 (WhatsApp) &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
`;
fs.writeFileSync('app/contact/page.tsx', contactCode, 'utf8');
console.log('Generated app/contact/page.tsx');

// 3. INGREDIENTS
const ingredientsCode = `'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Ingredient {
  id: string;
  name: string;
  category: string;
  badge: string;
  inci: string;
  desc: string;
  mechanism: string;
  formulation: string;
  productSlug: string;
}

const INGREDIENTS: Ingredient[] = [
  {
    id: 'gold',
    name: '24K Bioactive Colloidal Gold',
    category: 'radiance',
    badge: 'Precious Element · Sub-Zero Colloidal Suspension',
    inci: 'Aurum Metallicum · Purity: 99.9% Elemental Gold',
    desc: 'Ultra-micronized pure 24-karat gold nanospheres suspended in a biomimetic elixir. Gold ions accelerate cutaneous micro-circulation, optimize intercellular oxygen delivery, and impart an instantaneous, lit-from-within Parisian radiance.',
    mechanism: 'Shields mitochondrial membranes from radical oxidative breakdown and amplifies bio-peptide delivery across the lipid barrier.',
    formulation: '24K Gold Radiance Elixir 15-IN-1',
    productSlug: 'gold-elixir'
  },
  {
    id: 'symwhite',
    name: 'SymWhite® 377',
    category: 'brightening',
    badge: 'Targeted Depigmenting Bio-Active',
    inci: 'Phenylethyl Resorcinol · Clinical Standard 0.5%',
    desc: 'An advanced, gentle skin-brightening active inspired by polyphenols naturally occurring in Scotch Pine bark. Exhibiting 22-fold greater tyrosinase-inhibiting efficacy than Kojic Acid, it safely reverses stubborn solar hyperpigmentation, melasma, and post-acne erythema.',
    mechanism: 'Selectively binds to the tyrosinase enzyme active site, stopping excess melanin synthesis without cytotoxicity to healthy melanocytes.',
    formulation: '377 Tone & Dark Spot Corrector',
    productSlug: 'spot-corrector'
  },
  {
    id: 'pdrn',
    name: 'Wild Salmon PDRN',
    category: 'peptides',
    badge: 'Biomimetic DNA · Tissue Regenerator',
    inci: 'Polydeoxyribonucleotide · 95% DNA Sequence Homology',
    desc: 'High-purity therapeutic DNA fragments extracted from wild salmon semen, displaying 95% physiological homology to human cellular DNA. Originally employed in European plastic surgery and medical wound healing, PDRN rapidly repairs stressed skin barriers.',
    mechanism: 'Activates A2A adenosine receptors on dermal fibroblasts, accelerating endogenous collagen synthesis and reducing inflammatory cytokines.',
    formulation: 'Salmon PDRN Collagen Mask Pack',
    productSlug: 'collagen-mask'
  },
  {
    id: 'retinol',
    name: 'Micro-Encapsulated Retinol (0.3%)',
    category: 'peptides',
    badge: 'Chrono-Active · Lipid-Coated Time Release',
    inci: 'Pure Retinol in Phospholipid Sphingosome Envelopes',
    desc: 'Medical-grade pure Retinol enveloped in biometric lipid micro-spheres. This Parisian encapsulation shields the active molecule from oxidation and facilitates slow time-release overnight, maximizing dermal renewal while entirely bypassing traditional retinol irritation.',
    mechanism: 'Accelerates epidermal cell turnover from the basal layer upward, clears dead keratinized debris, and compacts the stratum corneum.',
    formulation: 'Retinol Collagen Firming Cream',
    productSlug: 'retinol-collagen'
  },
  {
    id: 'vitc',
    name: 'Ethyl Ascorbic Acid (Vitamin C)',
    category: 'radiance',
    badge: 'Stable Derivative · 86% Pure Vitamin C Yield',
    inci: '3-O-Ethyl-L-Ascorbic Acid · Non-Oxidizing Matrix',
    desc: 'An etherified derivative of ascorbic acid boasting exceptional photostability and direct enzymatic bio-availability. Unlike unstable L-ascorbic acid that oxidizes yellow upon air contact, ethyl ascorbic acid remains completely transparent and active.',
    mechanism: 'Neutralizes UV-induced reactive oxygen species and stimulates pro-collagen mRNA transcription in dermal fibroblasts.',
    formulation: 'Vitamin C Niacinamide Radiance Cream',
    productSlug: 'vitc-cream'
  },
  {
    id: 'hyaluronic',
    name: 'Multi-Molecular Hyaluronic Complex',
    category: 'hydration',
    badge: 'Dual-Phase Gradient · 500Da to 2,000,000Da',
    inci: 'Sodium Hyaluronate & Hydrolyzed Hyaluronic Acid',
    desc: 'A calibrated spectrum of four molecular weights of hyaluronic acid. High-weight molecules establish a breathable moisture-locking film on the surface, while low-dalton micro-molecules travel deeply into interstitial dermal matrices.',
    mechanism: 'Binds up to 1,000 times its molecular weight in water, re-inflating depleted extracellular volume and diminishing dehydration lines.',
    formulation: 'PDRN Collagen Jelly Cream',
    productSlug: 'jelly-cream'
  }
];

export default function IngredientsPage() {
  const [filter, setFilter] = useState('all');

  const filteredIngredients = INGREDIENTS.filter(
    (item) => filter === 'all' || item.category === filter
  );

  return (
    <main>
      {/* Codex Hero */}
      <section className="codex-hero">
        <div className="hero-inner">
          <div className="eyebrow">Pharmacopoeia &amp; Cellular Actives</div>
          <h1>The Bio-Actives <em>Codex</em></h1>
          <p className="hero-sub">
            A transparent index of the active molecules, medical-grade peptides, and botanical concentrates formulated inside our Parisian atelier.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="codex-container">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          <button
            type="button"
            className={\`filter-tab \${filter === 'all' ? 'active' : ''}\`}
            onClick={() => setFilter('all')}
          >
            All Bio-Actives
          </button>
          <button
            type="button"
            className={\`filter-tab \${filter === 'radiance' ? 'active' : ''}\`}
            onClick={() => setFilter('radiance')}
          >
            Precious Metals &amp; Radiance
          </button>
          <button
            type="button"
            className={\`filter-tab \${filter === 'peptides' ? 'active' : ''}\`}
            onClick={() => setFilter('peptides')}
          >
            DNA &amp; Peptides
          </button>
          <button
            type="button"
            className={\`filter-tab \${filter === 'brightening' ? 'active' : ''}\`}
            onClick={() => setFilter('brightening')}
          >
            Melanin Regulators
          </button>
          <button
            type="button"
            className={\`filter-tab \${filter === 'hydration' ? 'active' : ''}\`}
            onClick={() => setFilter('hydration')}
          >
            Cellular Hydrators
          </button>
        </div>

        {/* Ingredients Grid */}
        <div className="ingredients-grid">
          {filteredIngredients.map((ing) => (
            <article key={ing.id} className="ingredient-card" data-category={ing.category}>
              <div className="ing-category-badge">{ing.badge}</div>
              <h2 className="ing-name">{ing.name}</h2>
              <div className="ing-chemical-inci">{ing.inci}</div>
              <p className="ing-desc">{ing.desc}</p>
              <div className="mechanism-box">
                <h5>Cellular Mechanism</h5>
                <p>{ing.mechanism}</p>
              </div>
              <div className="ing-footer">
                <span className="found-in-tag">
                  Primary Formulation: <strong>{ing.formulation}</strong>
                </span>
                <Link href={\`/products/\${ing.productSlug}\`} className="view-formula-btn">
                  View Formula &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
`;
fs.writeFileSync('app/ingredients/page.tsx', ingredientsCode, 'utf8');
console.log('Generated app/ingredients/page.tsx');
