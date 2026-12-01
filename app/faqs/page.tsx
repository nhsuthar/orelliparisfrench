'use client';

import { useState } from 'react';
import Link from 'next/link';

interface FaqItem {
  q: string;
  a: string;
  cat: string;
}

const FAQS: FaqItem[] = [
  {
    cat: 'formulas',
    q: 'Which formula should I choose first?',
    a: 'Begin with the concern you notice most. Choose the Vitamin C Cream for all-over dullness, the 377 Corrector for particular dark marks, or the Jelly Cream for light daily moisture.',
  },
  {
    cat: 'formulas',
    q: 'Where are Orelli Paris formulas developed?',
    a: 'Our skincare is formulated in France and informed by Korean skin science. Product-specific manufacturing and responsible-business details appear on the pack.',
  },
  {
    cat: 'formulas',
    q: 'What is the difference between the Gold Elixir and the Radiance Cream?',
    a: 'The Elixir is a serum applied before cream. The Radiance Cream brings all-over radiance care into your moisturising step.',
  },
  {
    cat: 'formulas',
    q: 'What is the difference between the two PDRN products?',
    a: 'Jelly Cream is a daily moisturiser with a cool, light texture. Pink-Vita is an occasional hydration mask.',
  },
  {
    cat: 'formulas',
    q: 'Are all products vegan?',
    a: 'Ingredient sources vary by formula. Consult the product-specific ingredient information or contact client care with the name of the product you are considering.',
  },
  {
    cat: 'formulas',
    q: 'Where can I check ingredients and pack size?',
    a: 'The full ingredients and net contents appear on the pack. For an ingredient-source enquiry, send us the exact product name.',
  },
  {
    cat: 'orders',
    q: 'Do all orders include samples or complimentary express delivery?',
    a: 'Available gifts and delivery benefits are shown with the order when they apply. Check your bag and final order summary before purchase.',
  },
  {
    cat: 'orders',
    q: 'Which payment methods are available?',
    a: 'Enter your delivery details at checkout to see the methods available for your order.',
  },
  {
    cat: 'orders',
    q: 'Can I cancel my order?',
    a: 'Contact us before dispatch and include your order number. We will check its status.',
  },
  {
    cat: 'delivery',
    q: 'Can I return a product after opening it?',
    a: 'Opened, used, or partially used skincare is ineligible for change-of-mind returns and refunds. For a damaged, defective, incorrect, or misdescribed item, contact client care.',
  },
  {
    cat: 'delivery',
    q: 'How do I report an issue with delivery?',
    a: 'Email contact@orelliparis.com with your order number and a description of the issue. See Shipping & returns for the reporting window and supporting information.',
  },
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
      <section className="faq-hero">
        <div className="hero-inner">
          <div className="eyebrow">Client care</div>
          <h1>Questions about Orelli Paris</h1>
          <p className="hero-sub">
            Guidance on choosing a formula, placing an order, and caring for your Orelli Paris skincare.
          </p>
        </div>
      </section>

      <div className="faq-container">
        <div className="faq-nav-tabs">
          <button
            type="button"
            className={`faq-tab-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All questions
          </button>
          <button
            type="button"
            className={`faq-tab-btn ${filter === 'formulas' ? 'active' : ''}`}
            onClick={() => setFilter('formulas')}
          >
            Formulas &amp; ingredients
          </button>
          <button
            type="button"
            className={`faq-tab-btn ${filter === 'orders' ? 'active' : ''}`}
            onClick={() => setFilter('orders')}
          >
            Orders &amp; payment
          </button>
          <button
            type="button"
            className={`faq-tab-btn ${filter === 'delivery' ? 'active' : ''}`}
            onClick={() => setFilter('delivery')}
          >
            Returns &amp; delivery
          </button>
        </div>

        <div className="accordion-list">
          {filteredFaqs.map((faq, idx) => (
            <div
              key={faq.q}
              className={`accordion-item ${openItems.includes(idx) ? 'active' : ''}`}
            >
              <div className="accordion-header" onClick={() => toggleItem(idx)}>
                <h3>{faq.q}</h3>
                <i className="ph ph-caret-down accordion-icon"></i>
              </div>
              {openItems.includes(idx) && (
                <div
                  className="accordion-body"
                  style={{
                    display: 'block',
                    padding: '1.25rem',
                    color: '#5A5D6B',
                    fontSize: '0.92rem',
                    lineHeight: '1.7',
                  }}
                >
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div
          className="assistance-banner"
          style={{
            background: 'var(--color-navy)',
            color: '#FFFFFF',
            padding: '2.5rem',
            borderRadius: '4px',
            textAlign: 'center',
            marginTop: '3rem',
          }}
        >
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.8rem',
              marginBottom: '0.75rem',
              color: '#FFFFFF',
            }}
          >
            Looking for routine &amp; storage advice?
          </h3>
          <p
            style={{
              color: '#CBD5E1',
              fontSize: '0.9rem',
              maxWidth: '580px',
              margin: '0 auto 1.5rem',
              lineHeight: '1.6',
            }}
          >
            Read our Care guide for guidance on introducing a new formula, layering serum and cream, retinol care, and product storage.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/care-guide"
              className="btn btn-primary"
              style={{
                background: 'var(--accent-gold)',
                color: 'var(--color-navy)',
                border: 'none',
                padding: '0.85rem 1.8rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Read the care guide
            </Link>
            <Link
              href="/contact"
              className="btn btn-outline"
              style={{
                border: '1px solid rgba(255,255,255,0.35)',
                color: '#FFFFFF',
                padding: '0.85rem 1.8rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Contact Orelli Paris
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
