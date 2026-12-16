'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { trackPurchase } from '@/lib/analytics';
import { isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import type { OrderRecord } from '@/lib/types';

function OrderConfirmationContent() {
  if (!isCommerceEnabled) {
    return (
      <main
        style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 20px',
          background: 'var(--bg-alabaster)',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            textAlign: 'center',
            background: '#FFFFFF',
            border: '1px solid var(--border-light)',
            padding: '40px 32px',
          }}
        >
          <p className="eyebrow" style={{ marginBottom: '10px' }}>
            Orelli Paris
          </p>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2rem',
              fontWeight: 400,
              color: 'var(--color-navy)',
              marginBottom: '12px',
            }}
          >
            Online ordering is unavailable
          </h1>
          <p
            style={{
              fontSize: '0.92rem',
              lineHeight: 1.65,
              color: 'var(--text-subtle)',
              marginBottom: '24px',
            }}
          >
            Please contact our concierge for formulation assistance or boutique enquiries.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/contact" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Contact Concierge
            </Link>
            <Link href="/shop" className="btn btn-outline" style={{ textDecoration: 'none' }}>
              Explore Collection
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <OrderConfirmationInner />;
}

function OrderConfirmationInner() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || '';
  const queryEmail = searchParams.get('email') || '';
  const queryPayStatus = (searchParams.get('paymentStatus') || '').toUpperCase();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(orderNumber));
  const [supportEmail, setSupportEmail] = useState('');
  const [heroEyebrow, setHeroEyebrow] = useState('Orelli Paris');

  useEffect(() => {
    fetch('/api/storefront/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data.branding) {
          if (data.branding.supportEmail) {
            setSupportEmail(data.branding.supportEmail);
          }
          if (data.branding.orderConfirmationEyebrow !== undefined) {
            setHeroEyebrow(data.branding.orderConfirmationEyebrow);
          }
        }
      })
      .catch(() => {});

    if (!orderNumber) {
      setLoading(false);
      return;
    }

    fetch(`/api/orders/${orderNumber}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.order) {
          setOrder(data.order);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const rawPayStatus = (order?.paymentStatus || queryPayStatus || '').toUpperCase();
  const isCOD =
    order?.paymentMethod === 'COD' ||
    queryPayStatus === 'COD';
  const isFailed = rawPayStatus === 'FAILED';
  const isConfirmedPaid = rawPayStatus === 'PAID';
  const isAccepted =
    !loading &&
    !isFailed &&
    Boolean(orderNumber) &&
    (isConfirmedPaid || isCOD || (order ? order.paymentStatus !== 'PENDING' && order.paymentStatus !== 'AWAITING_PAYMENT' : false));
  const isPending = !loading && !isFailed && !isAccepted;

  const displayEmail = order?.customerEmail || queryEmail;
  const items =
    order?.items && order.items.length > 0
      ? order.items.map((i: any) => ({
          title: i.name || i.title || 'Orelli Paris Formula',
          volume: i.volume || '',
          price: i.unitPrice || i.price || 0,
          quantity: i.quantity || 1,
          image: i.imageUrl || i.image || '/assets/prod-gold-elixir.png',
        }))
      : [];

  const subtotalAmount =
    order?.subtotal ?? items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shippingFee = order?.shippingFee ?? 0;
  const totalAmount = order?.grandTotal ?? subtotalAmount + shippingFee;

  useEffect(() => {
    if (!isAccepted || !order?.orderNumber) return;
    trackPurchase({
      orderNumber: order.orderNumber,
      value: Number(order.grandTotal ?? totalAmount),
      shipping: Number(order.shippingFee ?? shippingFee),
      items: (order.items || []).map((i: any) => ({
        id: String(i.slug || i.id || i.name || 'item'),
        name: i.name || i.title || 'Orelli Paris Formula',
        price: Number(i.unitPrice || i.price || 0),
        quantity: Number(i.quantity || 1),
      })),
    });
  }, [isAccepted, order, shippingFee, totalAmount]);

  const fulfillment = order?.fulfillmentStatus || 'UNFULFILLED';
  const stepIndex =
    fulfillment === 'DELIVERED'
      ? 3
      : fulfillment === 'SHIPPED'
        ? 2
        : fulfillment === 'PROCESSING'
          ? 1
          : 0;

  const stages = [
    { name: 'Order received', icon: 'ph-check' },
    { name: 'Preparing your order', icon: 'ph-package' },
    { name: 'Dispatched', icon: 'ph-truck' },
    { name: 'Delivered', icon: 'ph-house-line' },
  ];

  return (
    <main className="confirmation-container">
      {/* Hero Status */}
      <div className="order-hero">
        <div className="seal-icon">
          <i
            className={`ph ${
              loading
                ? 'ph-hourglass'
                : isFailed
                  ? 'ph-warning-circle'
                  : isPending
                    ? 'ph-clock'
                    : 'ph-check'
            }`}
          ></i>
        </div>

        {heroEyebrow.trim() && <div className="hero-eyebrow">{heroEyebrow}</div>}

        {loading ? (
          <>
            <h1>Checking your order</h1>
            <p className="hero-desc">Please wait while we verify your order details.</p>
          </>
        ) : isFailed ? (
          <>
            <h1>Payment unsuccessful</h1>
            {orderNumber && (
              <div className="order-ref-pill">
                Order reference: <span id="displayOrderRef">#{orderNumber}</span>
              </div>
            )}
            <p className="hero-desc">
              Your payment was unsuccessful. Please try again or choose another method.
            </p>
            <div style={{ marginTop: '20px' }}>
              <Link href="/checkout" className="btn-primary-paris" style={{ textDecoration: 'none' }}>
                Return to checkout
              </Link>
            </div>
          </>
        ) : isPending ? (
          <>
            <h1>Checking your payment</h1>
            {orderNumber && (
              <div className="order-ref-pill">
                Order reference: <span id="displayOrderRef">#{orderNumber}</span>
              </div>
            )}
            <p className="hero-desc">
              We’re checking your payment. Please check your order status before trying again.
            </p>
          </>
        ) : (
          <>
            <h1>Thank you. Your order is confirmed.</h1>
            <div className="order-ref-pill">
              Order reference: <span id="displayOrderRef">#{orderNumber}</span>
            </div>
            <p className="hero-desc">
              {isCOD
                ? 'Your order is confirmed. The amount shown below is due on delivery.'
                : displayEmail
                  ? `Confirmation details have been sent to ${displayEmail}.`
                  : 'Your order has been received and will be prepared for dispatch.'}
            </p>
          </>
        )}
      </div>

      {/* Order Stages & Tracking */}
      {isAccepted && (
        <div className="tracking-card">
          <div className="tracking-title">
            <span>Order status</span>
            <span className="est-delivery-badge">
              <i className="ph ph-truck"></i>{' '}
              {order?.shiprocketAwb
                ? `Tracking: ${order.shiprocketAwb}`
                : 'Estimated delivery: 3–7 business days after dispatch'}
            </span>
          </div>

          <div className="milestones-rail">
            {stages.map((stage, idx) => {
              const cls =
                idx < stepIndex
                  ? 'done'
                  : idx === stepIndex
                    ? 'active'
                    : '';
              return (
                <div key={stage.name} className={`milestone-step ${cls}`}>
                  <div className="step-circle">
                    <i className={`ph ${stage.icon}`}></i>
                  </div>
                  <div className="step-name">{stage.name}</div>
                </div>
              );
            })}
          </div>

          <p
            style={{
              marginTop: '16px',
              fontSize: '0.84rem',
              color: 'var(--text-subtle)',
              textAlign: 'center',
            }}
          >
            {order?.shiprocketAwb
              ? `Dispatched via ${order.shiprocketCourier || 'courier partner'} · Tracking ID: ${order.shiprocketAwb}`
              : 'Tracking details will be available once your parcel has been dispatched.'}
          </p>
        </div>
      )}

      {/* 2-Column Order Summary */}
      <div className="order-details-grid">
        {/* Left Column: Items & Breakdown */}
        <div className="order-items-card">
          <h2 className="card-heading">Order summary</h2>
          <div id="receiptItemsContainer">
            {items.length === 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-subtle)', padding: '12px 0' }}>
                {orderNumber
                  ? 'Your order items will appear here once order details load.'
                  : 'No active order reference found.'}
              </p>
            ) : (
              items.map((item, idx) => (
                <div key={idx} className="receipt-item">
                  <img
                    src={item.image || '/assets/prod-gold-elixir.png'}
                    alt={item.title}
                    className="receipt-img"
                  />
                  <div className="receipt-info">
                    <h3 className="receipt-title">{item.title}</h3>
                    <p className="receipt-meta">
                      Qty: {item.quantity}
                      {item.volume ? ` · ${item.volume}` : ''}
                    </p>
                  </div>
                  <div className="receipt-price">
                    {formatEur(item.price * item.quantity)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="receipt-breakdown">
            <div className="breakdown-row">
              <span>Subtotal</span>
              <span id="receiptSubtotal">{formatEur(subtotalAmount)}</span>
            </div>
            <div className="breakdown-row">
              <span>Delivery</span>
              <span>{shippingFee > 0 ? formatEur(shippingFee) : 'Complimentary'}</span>
            </div>
            <div className="breakdown-row">
              <span>Taxes</span>
              <span>Included</span>
            </div>
            <div className="breakdown-total">
              <span className="label">
                {isConfirmedPaid
                  ? 'Amount paid'
                  : isCOD
                    ? 'Amount due on delivery'
                    : 'Order total'}
              </span>
              <span className="amount" id="receiptTotal">
                {formatEur(totalAmount)}
              </span>
            </div>
          </div>

          <div
            className="order-actions"
            style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '1.5rem' }}
          >
            <Link
              href={orderNumber ? `/my-account/orders?query=${encodeURIComponent(orderNumber)}` : '/my-account/orders'}
              className="btn-secondary-paris"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <i className="ph ph-receipt"></i> View order
            </Link>
            <Link
              href={orderNumber ? `/my-account/orders?query=${encodeURIComponent(orderNumber)}` : '/my-account/orders'}
              className="btn-secondary-paris"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <i className="ph ph-truck"></i> Track delivery
            </Link>
            {orderNumber && isAccepted && (
              <a
                href={`/api/invoice/${orderNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary-paris"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <i className="ph ph-file-pdf"></i> Download invoice
              </a>
            )}
            <Link href="/shop" className="btn-primary-paris" style={{ textDecoration: 'none' }}>
              <i className="ph ph-arrow-left"></i> Continue shopping
            </Link>
          </div>
        </div>

        {/* Right Column: Shipping Details & Customer Care */}
        <div className="order-sidebar-col">
          <div className="info-card">
            <div className="info-card-header">
              <i className="ph ph-map-pin"></i>
              <h3>Delivery address</h3>
            </div>
            <div className="client-data-text" id="displayAddress">
              {order?.customerName ? (
                <>
                  <strong>Recipient:</strong> <span id="clientName">{order.customerName}</span>
                  <br />
                  <strong>Address:</strong>{' '}
                  <span id="clientFullAddress">
                    {order.shippingAddress?.line1 || (order.shippingAddress as any)?.addressLine1 || ''}
                  </span>
                  <br />
                  <strong>City &amp; PIN:</strong>{' '}
                  <span id="clientCityPin">
                    {order.shippingAddress
                      ? `${order.shippingAddress.city}${order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''} — ${order.shippingAddress.pincode}`
                      : ''}
                  </span>
                </>
              ) : (
                <span>Delivery details will appear once your order is loaded.</span>
              )}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <i className="ph ph-shield-check"></i>
              <h3>Payment method</h3>
            </div>
            <div className="client-data-text">
              <strong>Method:</strong>{' '}
              <span id="displayPaymentMethod">
                {order?.paymentMethod || (isCOD ? 'Cash on delivery' : 'Online payment')}
              </span>
              <br />
              <strong>Status:</strong>{' '}
              <span
                style={{
                  color: isFailed ? '#991B1B' : isConfirmedPaid || isCOD ? '#15803D' : '#92400E',
                  fontWeight: 600,
                }}
              >
                {isConfirmedPaid
                  ? 'Paid'
                  : isCOD
                    ? 'Due on delivery'
                    : isFailed
                      ? 'Unsuccessful'
                      : 'Pending verification'}
              </span>
            </div>
          </div>

          <div className="concierge-card">
            <h4>Customer care</h4>
            <p>
              For questions about an order or delivery, include your order number so our team can assist you.
            </p>
            {supportEmail && (
              <a href={`mailto:${supportEmail}`} className="concierge-link">
                <i className="ph ph-envelope-simple"></i> {supportEmail}
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '80vh' }}></div>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
