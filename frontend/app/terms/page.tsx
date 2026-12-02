import Link from 'next/link';

export const metadata = {
  title: 'Terms & conditions | ORELLI PARIS',
  description:
    'Terms applying when using the Orelli Paris India online store or placing an order.',
};

export default function TermsPage() {
  return (
    <main>
      <section className="policy-hero">
        <div className="hero-inner">
          <div className="eyebrow">Orelli Paris India</div>
          <h1>Terms &amp; conditions</h1>
          <p className="hero-sub">
            These terms apply when you use the Orelli Paris India online store or place an order through it. Please read them together with our{' '}
            <Link href="/privacy-policy" style={{ color: 'inherit', textDecoration: 'underline' }}>
              Privacy policy
            </Link>{' '}
            and{' '}
            <Link href="/shipping-returns" style={{ color: 'inherit', textDecoration: 'underline' }}>
              Shipping &amp; returns policy
            </Link>
            .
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
              <strong>Seller details &amp; publication status:</strong> Legal seller identity, approved tax wording, effective date, eligibility requirements, and governing jurisdiction are to be inserted upon final legal sign-off. Contact:{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>
              .
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Product information</h2>
            <p className="policy-text">
              Product pages describe the formula, size, intended cosmetic use, and purchase price. Consult the product pack for the complete ingredient list, directions, precautions, and product-specific information.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Prices and orders</h2>
            <p className="policy-text">
              The order summary shows the items selected, applicable charges, and amount payable before purchase. Please review the product, quantity, delivery address, and payment method before placing your order.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Delivery, cancellation, and assistance</h2>
            <p className="policy-text">
              Delivery estimates, cancellation requests, and the process for reporting damaged, incorrect, or missing products are set out in{' '}
              <Link href="/shipping-returns" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                Shipping &amp; returns
              </Link>
              . For help, write to{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>{' '}
              with your order number.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Use of house materials</h2>
            <p className="policy-text">
              Product photography, films, written material, and brand elements belong to Orelli Paris or their respective rights holders. For permission to reproduce editorial or brand material, contact the house.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
