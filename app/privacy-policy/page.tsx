export const metadata = {
  title: 'Privacy policy | ORELLI PARIS',
  description:
    'How Orelli Paris collects, uses, stores, and protects personal information shared with the store.',
};

export default function PrivacyPolicyPage() {
  return (
    <main>
      <section className="policy-hero">
        <div className="hero-inner">
          <div className="eyebrow">Orelli Paris India</div>
          <h1>Privacy policy</h1>
          <p className="hero-sub">
            Orelli Paris respects the information you entrust to the house. This policy explains what we collect when you browse our store, purchase skincare, contact client care, or subscribe to our correspondence, and how that information is used.
          </p>
        </div>
      </section>

      <div className="policy-wrap">
        <div className="policy-card">
          <div
            className="policy-section"
            style={{
              background: 'var(--bg-stone)',
              padding: '1.25rem 1.5rem',
              borderRadius: '4px',
              border: '1px solid var(--border-light)',
            }}
          >
            <p className="policy-text" style={{ marginBottom: 0, fontSize: '0.88rem' }}>
              <strong>Store &amp; privacy contact:</strong> Orelli Paris India Online Store &middot;{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>
              <br />
              <strong>Legal entity &amp; effective date:</strong> To be completed upon final legal sign-off (registered entity name, correspondence address, grievance officer details, and effective date).
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Information you share</h2>
            <p className="policy-text">
              When you place an order or contact us, we may receive your name, email address, telephone number, billing and delivery address, order details, and the information you include in your message. If you create an account, we also use information needed to maintain that account.
            </p>
            <p className="policy-text">
              Please share only details relevant to your enquiry. For a product question, the product name and your question will usually be enough.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Orders and payments</h2>
            <p className="policy-text">
              We use order information to process purchases, coordinate delivery, send order updates, respond to enquiries, and review cancellations, replacements, or refunds. Payments are handled through the payment options shown at checkout. Please never send card details, banking passwords, or one-time payment codes to client care.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Browsing and cookies</h2>
            <p className="policy-text">
              The store may use cookies and similar technologies to maintain your bag, remember preferences, understand how visitors use the site, and support marketing where enabled. Information may include the device, browser, pages viewed, and interactions with the store. You can manage cookies through your browser and through the store’s preference controls where available.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Letters and marketing</h2>
            <p className="policy-text">
              If you subscribe, we may send collection news, product notes, and invitations from Orelli Paris. You can unsubscribe using the link in a marketing email or by contacting us. Messages needed to complete or support an order may still be sent.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Who receives information</h2>
            <p className="policy-text">
              Information is shared with service providers when needed to operate the store, process payments, fulfil deliveries, provide customer support, or deliver communications. Information may also be disclosed where required by law. Orelli Paris does not sell or rent personal information.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Retention and protection</h2>
            <p className="policy-text">
              Information is retained for the period needed to fulfil the purpose for which it was collected, maintain required business records, resolve disputes, and meet applicable obligations. We use organisational and technical measures to protect the information we handle.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Your requests</h2>
            <p className="policy-text">
              You may contact us to ask about information associated with you, request a correction or deletion where applicable, or withdraw a marketing preference. We may need to verify your identity before acting on a request.
            </p>
            <p className="policy-text">
              Write to{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>{' '}
              with the subject <strong>Privacy request</strong>. Please avoid including unnecessary identity or payment information in your first message.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Policy updates</h2>
            <p className="policy-text">
              The effective date shown on this page identifies the current version. We will update the policy when the store’s practices or applicable requirements change.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
