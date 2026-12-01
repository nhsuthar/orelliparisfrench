'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    orderNumber: '',
    subject: 'Choosing a formula',
    message: '',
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
          <div className="eyebrow">Client care</div>
          <h1>Contact Orelli Paris</h1>
          <p className="hero-sub">
            For help choosing a formula, finding an order, or speaking with the house about press and partnerships, write to our team.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="contact-wrap">
        {/* Left Column: Form */}
        <div className="contact-form-card">
          <h2 className="form-heading">How can we help?</h2>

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
                style={{ fontSize: '2.5rem', color: '#B8976C', marginBottom: '0.75rem', display: 'block' }}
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
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">Full name *</label>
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
                  <label className="form-label" htmlFor="emailAddress">Email address *</label>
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
                  <label className="form-label" htmlFor="orderNumber">Order number, if applicable</label>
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
                  <label className="form-label" htmlFor="subject">Subject</label>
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
                  <label className="form-label" htmlFor="yourMessage">Your message *</label>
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

              <button type="submit" className="btn-submit-inquiry" id="submitBtn">
                <i className="ph ph-paper-plane-tilt"></i> Send enquiry
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Direct Contact */}
        <div className="concierge-channels">
          <div className="channel-box">
            <div className="channel-header">
              <div className="channel-icon"><i className="ph ph-envelope-simple"></i></div>
              <h3 className="channel-title">Write to the house</h3>
            </div>
            <div className="channel-details">
              <p>
                Email contact@orelliparis.com. For an order enquiry, include your order number so our team can locate your purchase.
              </p>
              <a href="mailto:contact@orelliparis.com" className="channel-link" style={{ marginTop: '12px', display: 'inline-block' }}>
                contact@orelliparis.com &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
