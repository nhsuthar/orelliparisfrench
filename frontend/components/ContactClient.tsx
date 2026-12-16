'use client';

import { useEffect, useState } from 'react';
import type { BrandingSettings } from '@/lib/types';

interface Props {
  branding: BrandingSettings | null;
}

export default function ContactClient({ branding }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    orderNumber: '',
    subject: 'Choosing a formula',
    message: '',
  });

  useEffect(() => {
    try {
      const product = new URLSearchParams(window.location.search).get('product');
      if (product && product.trim()) {
        setFormData((prev) => ({
          ...prev,
          subject: 'Choosing a formula',
          message:
            prev.message ||
            `Hello, I would like to enquire about ${product.trim()}.`,
        }));
      }
    } catch {
      // ignore
    }
  }, []);

  const supportEmail = branding?.supportEmail || 'contact@orelliparis.com';
  const supportPhone = branding?.supportPhone || '';
  const addressLine = branding?.addressLine || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/storefront/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not send enquiry.');
      }
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Contact Hero */}
      <section className="contact-hero">
        <div className="hero-inner">
          {(branding?.contactEyebrow ?? 'Customer care').trim() && (
            <div className="eyebrow">{branding?.contactEyebrow ?? 'Customer care'}</div>
          )}
          {(branding?.contactHeading ?? `Contact ${branding?.storeName || 'Orelli Paris'}`).trim() && (
            <h1>{branding?.contactHeading ?? `Contact ${branding?.storeName || 'Orelli Paris'}`}</h1>
          )}
          {(branding?.contactSubtitle ??
            'For help choosing a formula, finding an order, or speaking with the house about press and partnerships, write to our team.').trim() && (
            <p className="hero-sub">
              {branding?.contactSubtitle ??
                'For help choosing a formula, finding an order, or speaking with the house about press and partnerships, write to our team.'}
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="contact-wrap">
        {/* Left Column: Form */}
        <div className="contact-form-card">
          {(branding?.contactFormHeading ?? 'How can we help?').trim() && (
            <h2 className="form-heading">{branding?.contactFormHeading ?? 'How can we help?'}</h2>
          )}

          {submitted ? (
            <div
              role="status"
              style={{
                background: '#FAF8F5',
                border: '1px solid #B8976C',
                padding: '2.2rem',
                borderRadius: '4px',
                textAlign: 'center',
                marginTop: '1.5rem',
              }}
            >
              <i
                className="ph ph-check-circle"
                style={{
                  fontSize: '2.5rem',
                  color: '#B8976C',
                  marginBottom: '0.75rem',
                  display: 'block',
                }}
              ></i>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.5rem',
                  color: 'var(--color-navy)',
                  marginBottom: '0.5rem',
                }}
              >
                Thank you. We’ve received your message.
              </h3>
              <p style={{ color: '#5A5D6B', fontSize: '0.9rem', lineHeight: '1.65' }}>
                Our team will reply to <strong>{formData.email}</strong> regarding{' '}
                <strong>{formData.subject}</strong>.
              </p>
            </div>
          ) : (
            <form id="contactForm" onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
              {errorMsg && (
                <div
                  role="alert"
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#991B1B',
                    padding: '10px 14px',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    marginBottom: '1rem',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">
                    Full name *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    id="fullName"
                    placeholder="Your full name"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="emailAddress">
                    Email address *
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    id="emailAddress"
                    placeholder="name@example.com"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="orderNumber">
                    Order number, if applicable
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    id="orderNumber"
                    placeholder="Order number"
                    value={formData.orderNumber}
                    onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="subject">
                    Subject
                  </label>
                  <select
                    className="form-select"
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  >
                    <option value="Choosing a formula">Choosing a formula</option>
                    <option value="Orders & delivery">Orders &amp; delivery</option>
                    <option value="An issue with my order">An issue with my order</option>
                    <option value="Press & partnerships">Press &amp; partnerships</option>
                    <option value="Other enquiry">Other enquiry</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label" htmlFor="yourMessage">
                    Your message *
                  </label>
                  <textarea
                    className="form-textarea"
                    id="yourMessage"
                    placeholder="How can our team help?"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  ></textarea>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-submit-inquiry"
                id="submitBtn"
              >
                <i className="ph ph-paper-plane-tilt"></i>{' '}
                {submitting ? 'Sending...' : 'Send enquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Direct Contact */}
        <div className="concierge-channels">
          <div className="channel-box">
            <div className="channel-header">
              <div className="channel-icon">
                <i className="ph ph-envelope-simple"></i>
              </div>
              <h3 className="channel-title">Write to the house</h3>
            </div>
            <div className="channel-details">
              <p>
                Email {supportEmail}. For an order enquiry, include your order number so our team can locate your purchase.
              </p>
              <a
                href={`mailto:${supportEmail}`}
                className="channel-link"
                style={{ marginTop: '12px', display: 'inline-block' }}
              >
                {supportEmail} &rarr;
              </a>
              {supportPhone && (
                <p style={{ marginTop: '10px', fontSize: '0.85rem' }}>
                  Phone: <strong>{supportPhone}</strong>
                </p>
              )}
              {addressLine && (
                <p style={{ marginTop: '6px', fontSize: '0.85rem' }}>{addressLine}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
