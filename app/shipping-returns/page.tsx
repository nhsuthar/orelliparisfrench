export const metadata = {
  title: 'Shipping & returns | ORELLI PARIS',
  description:
    'Delivery information, parcel tracking, opened-product hygiene policy, and support for orders placed on the Orelli Paris India store.',
};

export default function ShippingReturnsPage() {
  return (
    <main>
      <section className="policy-hero">
        <div className="hero-inner">
          <div className="eyebrow">Orelli Paris India</div>
          <h1>Shipping &amp; returns</h1>
          <p className="hero-sub">
            For delivery information or assistance with an order placed through the Orelli Paris India store, please read the guidance below. Our client care team can be reached at{' '}
            <a href="mailto:contact@orelliparis.com" style={{ color: 'inherit', textDecoration: 'underline' }}>
              contact@orelliparis.com
            </a>
            .
          </p>
        </div>
      </section>

      <div className="policy-wrap">
        <div className="policy-card">
          <div className="policy-section">
            <h2 className="section-title">Preparing your order</h2>
            <p className="policy-text">
              Orders are normally processed within 24–72 business hours after payment confirmation. Orders received on Sundays or public holidays are processed on the next working day. Processing may take longer during launch periods and public holidays.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Delivery within India</h2>
            <p className="policy-text">
              Estimated delivery is 3–7 business days after dispatch. Remote destinations may require approximately 7–10 business days. Delivery dates are estimates. Any shipping charge applicable to your order will be shown at checkout.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Tracking your parcel</h2>
            <p className="policy-text">
              Once your order has been dispatched, tracking details will be shared using the contact information supplied with your order. Please check your address, PIN code, and mobile number before completing your purchase.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Opened, used, or partially used skincare</h2>
            <p className="policy-text">
              For hygiene reasons, opened, used, or partially used products are ineligible for a change-of-mind return, exchange, or refund. This includes requests based on personal preference, fragrance, texture, or a change in the customer’s skincare routine.
            </p>
            <p className="policy-text">
              If you believe an item is defective, damaged, incorrect, or materially different from its description, contact client care so we can review the issue. Your rights under applicable law remain available.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Damaged, leaking, incorrect, or missing items</h2>
            <p className="policy-text">
              If a parcel arrives damaged, a product has leaked, the wrong item was delivered, or an item is missing from a prepaid order, please write to{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>{' '}
              promptly. Our published reporting window is 24 hours from delivery.
            </p>
            <p className="policy-text">
              Include your order number, a description of the issue, clear photographs, and the unboxing video requested under our store policy. Please retain the outer packaging and shipping label while we review your request. If you cannot provide a particular item of evidence, contact us so the team can advise.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Replacements and refunds</h2>
            <p className="policy-text">
              Once a claim has been reviewed, client care will explain the available resolution. A replacement is normally offered first, subject to stock availability and applicable consumer rights.
            </p>
            <p className="policy-text">
              Approved refunds are issued to the original payment method. Please allow 5–10 business days after approval for processing. Your bank or payment provider may require additional time to reflect the credit.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="section-title">Cancellations</h2>
            <p className="policy-text">
              To request cancellation, email us at{' '}
              <a href="mailto:contact@orelliparis.com" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                contact@orelliparis.com
              </a>{' '}
              with your order number before dispatch. We will confirm whether the order can still be stopped. If Orelli Paris cancels a paid order, the applicable amount will be refunded.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
