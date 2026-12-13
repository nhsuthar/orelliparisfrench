'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { BrandingSettings, StoreFaq } from '@/lib/types';

interface Props {
  faqs: StoreFaq[];
  branding?: BrandingSettings | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  formulas: 'Formulas & ingredients',
  orders: 'Orders & payment',
  delivery: 'Returns & delivery',
};

export default function FaqsClient({ faqs, branding = null }: Props) {
  const [filter, setFilter] = useState('all');
  const [openItems, setOpenItems] = useState<string[]>(() =>
    faqs[0]?.id ? [String(faqs[0].id)] : []
  );

  const toggleItem = (id: string) => {
    setOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const categories = useMemo(() => {
    const keys = Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)));
    return keys.length > 0 ? keys : ['formulas', 'orders', 'delivery'];
  }, [faqs]);

  const filteredFaqs = faqs.filter((f) => filter === 'all' || f.category === filter);

  return (
    <main>
      <section className="faq-hero">
        <div className="hero-inner">
          {(branding?.faqsEyebrow ?? 'Customer care').trim() && (
            <div className="eyebrow">{branding?.faqsEyebrow ?? 'Customer care'}</div>
          )}
          {(branding?.faqsHeading ?? 'Questions about Orelli Paris').trim() && (
            <h1>{branding?.faqsHeading ?? 'Questions about Orelli Paris'}</h1>
          )}
          {(branding?.faqsSubtitle ??
            'Guidance on choosing a formula, placing an order, and caring for your Orelli Paris skincare.').trim() && (
            <p className="hero-sub">
              {branding?.faqsSubtitle ??
                'Guidance on choosing a formula, placing an order, and caring for your Orelli Paris skincare.'}
            </p>
          )}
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
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`faq-tab-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>

        <div className="accordion-list">
          {filteredFaqs.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#5A5D6B' }}>
              No questions found in this category.
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const faqKey = String(faq.id);
              const isOpen = openItems.includes(faqKey);
              return (
                <div
                  key={faqKey}
                  className={`accordion-item ${isOpen ? 'active' : ''}`}
                >
                  <div className="accordion-header" onClick={() => toggleItem(faqKey)}>
                    <h3>{faq.question}</h3>
                    <i className="ph ph-caret-down accordion-icon"></i>
                  </div>
                  {isOpen && (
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
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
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
