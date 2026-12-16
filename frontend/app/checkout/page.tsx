'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useCartStore } from '@/lib/cart-store';
import { getStoredAffiliateRef } from '@/components/AffiliateTracker';
import { trackBeginCheckout } from '@/lib/analytics';
import { isCommerceEnabled } from '@/lib/commerce';
import { formatEur, STORE_CURRENCY } from '@/lib/currency';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address1, setAddress1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [couponCode, setCouponCode] = useState('');
  const [affiliateRefCode, setAffiliateRefCode] = useState<string | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(2500);
  const [standardShippingFee, setStandardShippingFee] = useState<number>(150);
  const [codEnabled, setCodEnabled] = useState<boolean>(true);
  const [razorpayEnabled, setRazorpayEnabled] = useState<boolean>(true);
  const [razorpayKeyId, setRazorpayKeyId] = useState<string>('');
  const [storeName, setStoreName] = useState<string>('ORELLI PARIS');
  const [storeLogo, setStoreLogo] = useState<string>('/assets/orelli-paris-logo.png');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');

  useEffect(() => {
    setMounted(true);
    const storedRef = getStoredAffiliateRef();
    if (storedRef) {
      setAffiliateRefCode(storedRef);
      fetch(`/api/affiliate/validate/${encodeURIComponent(storedRef)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.success && Number(d.customerDiscountRate || 0) > 0) {
            setCouponCode(d.code);
            setAppliedDiscount(Number(d.customerDiscountRate));
            setCouponMessage({
              text: `Partner referral ${d.code} applied: ${d.customerDiscountRate}% discount.`,
            });
          }
        })
        .catch(() => {});
    }
    fetch('/api/storefront/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.success) return;
        if (data.checkoutConfig) {
          if (typeof data.checkoutConfig.freeShippingThreshold === 'number') {
            setFreeShippingThreshold(data.checkoutConfig.freeShippingThreshold);
          }
          if (typeof data.checkoutConfig.standardShippingFee === 'number') {
            setStandardShippingFee(data.checkoutConfig.standardShippingFee);
          }
          if (typeof data.checkoutConfig.codEnabled === 'boolean') {
            setCodEnabled(data.checkoutConfig.codEnabled);
          }
          if (typeof data.checkoutConfig.razorpayEnabled === 'boolean') {
            setRazorpayEnabled(data.checkoutConfig.razorpayEnabled);
          }
          if (data.checkoutConfig.razorpayKeyId) {
            setRazorpayKeyId(data.checkoutConfig.razorpayKeyId);
          }
        }
        if (data.branding) {
          if (data.branding.storeName) setStoreName(data.branding.storeName);
          if (data.branding.logoUrl) setStoreLogo(data.branding.logoUrl);
        }
      })
      .catch(() => {});

    fetch('/api/storefront/auth/me', { cache: 'no-store', credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.success || !data.authenticated) return;
        setSignedInEmail(data.email || null);
        if (data.email) setEmail((prev) => prev || data.email);
        if (data.customer?.phone) setPhone((prev) => prev || data.customer.phone);
        if (data.customer?.fullName) {
          const parts = String(data.customer.fullName).trim().split(/\s+/);
          setFirstName((prev) => prev || parts[0] || '');
          setLastName((prev) => prev || parts.slice(1).join(' ') || '');
        }
        if (Array.isArray(data.addresses) && data.addresses.length > 0) {
          setSavedAddresses(data.addresses);
        }
        const defaultAddr = Array.isArray(data.addresses)
          ? data.addresses.find((a: any) => a.isDefault) || data.addresses[0]
          : null;
        if (defaultAddr) {
          setSelectedAddressId(String(defaultAddr.id));
          if (defaultAddr.line1) setAddress1((prev) => prev || defaultAddr.line1);
          if (defaultAddr.city) setCity((prev) => prev || defaultAddr.city);
          if (defaultAddr.state) setState((prev) => prev || defaultAddr.state);
          if (defaultAddr.pincode) setPincode((prev) => prev || defaultAddr.pincode);
          if (defaultAddr.phone) setPhone((prev) => prev || defaultAddr.phone);
        }
      })
      .catch(() => {});
  }, []);

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = Math.round(subtotal * (appliedDiscount / 100));
  const shippingFee = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : standardShippingFee;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const checkoutTrackedRef = useRef(false);
  useEffect(() => {
    if (!mounted || checkoutTrackedRef.current || items.length === 0) return;
    checkoutTrackedRef.current = true;
    trackBeginCheckout(
      items.map((item) => ({
        id: String(item.slug || item.id),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.isCombo ? 'Ritual Bundles' : 'Skincare',
      })),
      finalTotal
    );
  }, [mounted, items, finalTotal]);

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    if (code === 'PARIS10') {
      setAppliedDiscount(10);
      setCouponMessage({ text: 'Offer code applied: 10% discount.' });
      return;
    }
    try {
      const res = await fetch(`/api/affiliate/validate/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateRefCode(data.code);
        const disc = Number(data.customerDiscountRate || 0);
        setAppliedDiscount(disc);
        setCouponMessage({
          text:
            disc > 0
              ? `Partner code ${data.code} applied: ${disc}% discount.`
              : `Partner referral code ${data.code} applied.`,
        });
        return;
      }
    } catch {
      // fall through
    }
    setCouponMessage({ text: 'Invalid or expired offer code.', error: true });
  };

  const processOrder = async () => {
    setCheckoutError(null);

    if (items.length === 0) {
      setCheckoutError('Your bag is empty. Explore the collection.');
      return;
    }

    if (!email || !phone || !firstName || !lastName || !address1 || !city || !pincode) {
      setCheckoutError('Please complete all required contact and delivery fields.');
      return;
    }

    setIsProcessing(true);

    try {
      const orderPayload = {
        customerEmail: email,
        customerPhone: phone,
        customerName: `${firstName} ${lastName}`.trim(),
        shippingAddress: {
          addressLine1: address1,
          city,
          state,
          pincode,
          country: 'India',
        },
        items: items.map((i) => ({
          id: i.id,
          productId: i.id.toString(),
          title: i.name,
          price: i.price,
          quantity: i.quantity,
          volume: i.volume,
          sku: i.slug || 'SKU-OR',
        })),
        paymentMethod,
        couponCode: appliedDiscount > 0 ? couponCode.trim().toUpperCase() : '',
        affiliateCode: affiliateRefCode || undefined,
      };

      if (paymentMethod === 'COD') {
        const verifyRes = await fetch('/api/checkout/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: `COD-${Date.now()}`,
            razorpay_payment_id: `COD-PAY-${Date.now()}`,
            razorpay_signature: 'COD_PAYMENT',
            orderDetails: orderPayload,
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          clearCart();
          router.push(
            `/order-confirmation?orderNumber=${verifyData.orderNumber}&email=${encodeURIComponent(email)}&paymentStatus=COD`
          );
        } else {
          setCheckoutError(verifyData.error || 'Could not place your order. Please try again.');
        }
        setIsProcessing(false);
        return;
      }

      const initRes = await fetch('/api/checkout/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const initData = await initRes.json();
      if (!initData.orderId) {
        throw new Error(initData.error || 'Could not initiate payment session.');
      }

      if (typeof window.Razorpay === 'undefined') {
        setCheckoutError('Payment gateway is initializing. Please try again in a moment.');
        setIsProcessing(false);
        return;
      }

      const options = {
        key: initData.keyId || razorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amount: initData.amount,
        currency: initData.currency || STORE_CURRENCY,
        name: storeName,
        description: `${storeName} Order`,
        image: storeLogo,
        order_id: initData.orderId,
        prefill: {
          name: `${firstName} ${lastName}`,
          email,
          contact: phone,
        },
        theme: {
          color: '#000731',
        },
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderNumber: initData.orderNumber,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderDetails: orderPayload,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              clearCart();
              router.push(
                `/order-confirmation?orderNumber=${verifyData.orderNumber}&email=${encodeURIComponent(email)}&paymentStatus=PAID`
              );
            } else {
              router.push(
                `/order-confirmation?orderNumber=${verifyData.orderNumber || ''}&email=${encodeURIComponent(email)}&paymentStatus=PENDING`
              );
            }
          } catch {
            router.push(
              `/order-confirmation?email=${encodeURIComponent(email)}&paymentStatus=PENDING`
            );
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function () {
        setCheckoutError('Your payment was unsuccessful. Please try again or choose another method.');
        setIsProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      setCheckoutError(err.message || 'Your payment was unsuccessful. Please try again or choose another method.');
      setIsProcessing(false);
    }
  };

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
            Online checkout is unavailable
          </h1>
          <p
            style={{
              fontSize: '0.92rem',
              lineHeight: 1.65,
              color: 'var(--text-subtle)',
              marginBottom: '24px',
            }}
          >
            Our formulations are presented as a catalog showcase on this site. Please reach out to our concierge for personalised guidance or availability.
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

  if (!mounted) {
    return <div style={{ minHeight: '100vh', background: 'var(--bg-alabaster)' }}></div>;
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Checkout Header */}
      <header className="checkout-header">
        <div className="checkout-header-inner">
          <Link href="/shop" className="back-to-store">
            <i className="ph ph-arrow-left"></i> Back to The collection
          </Link>
          <Link href="/" className="checkout-logo-wrap" aria-label={`${storeName} home`}>
            <img src={storeLogo} alt={storeName} className="checkout-logo" />
          </Link>
          <div className="ssl-badge">
            <i className="ph ph-shield-check"></i>
            <span>Checkout</span>
          </div>
        </div>
      </header>

      <main className="checkout-wrapper">
        {/* LEFT: Checkout Information & Forms */}
        <div className="checkout-form-col">
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.8rem, 2.8vw, 2.3rem)',
              fontWeight: 400,
              color: 'var(--color-navy)',
              marginBottom: '20px',
            }}
          >
            Checkout
          </h1>

          {checkoutError && (
            <div
              role="alert"
              style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                padding: '12px 16px',
                borderRadius: '2px',
                fontSize: '0.86rem',
                marginBottom: '20px',
              }}
            >
              {checkoutError}
            </div>
          )}

          {/* Section 1: Contact details */}
          <section className="checkout-section">
            <div className="section-title">
              <span>Contact details</span>
              <span className="section-step">Step 1 of 3</span>
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-subtle)', marginBottom: '16px' }}>
              We’ll use these details for order updates.{' '}
              {signedInEmail ? (
                <span style={{ color: 'var(--color-navy)', fontWeight: 500 }}>
                  Signed in as <strong>{signedInEmail}</strong> (
                  <Link href="/my-account" style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
                    Manage account
                  </Link>
                  ).
                </span>
              ) : (
                <span>
                  Returning customer?{' '}
                  <Link href="/my-account" style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
                    Sign in with Email OTP
                  </Link>{' '}
                  or continue as guest.
                </span>
              )}
            </p>

            <div className="form-group">
              <label htmlFor="clientEmail">Email address</label>
              <input
                type="email"
                id="clientEmail"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="clientPhone">Mobile number</label>
              <input
                type="tel"
                id="clientPhone"
                className="form-control"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </section>

          {/* Section 2: Delivery address */}
          <section className="checkout-section">
            <div className="section-title">
              <span>Delivery address</span>
              <span className="section-step">Step 2 of 3</span>
            </div>

            {savedAddresses.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#5A5D6B', marginBottom: '8px' }}>
                  Select a saved address
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === String(addr.id);
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setSelectedAddressId(String(addr.id));
                          const parts = String(addr.recipientName || '').trim().split(/\s+/);
                          if (parts[0]) setFirstName(parts[0]);
                          if (parts.length > 1) setLastName(parts.slice(1).join(' '));
                          if (addr.phone) setPhone(addr.phone);
                          setAddress1(addr.line1 || '');
                          setCity(addr.city || '');
                          setState(addr.state || '');
                          setPincode(addr.pincode || '');
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          border: isSelected ? '1.5px solid #000731' : '1px solid rgba(0,7,49,0.15)',
                          background: isSelected ? '#FAF8F5' : '#FFFFFF',
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          lineHeight: 1.4,
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#000731' }}>
                          {addr.recipientName} ({addr.addressType})
                        </div>
                        <div style={{ color: '#5A5D6B' }}>
                          {addr.line1}, {addr.city} - {addr.pincode}
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAddressId('new');
                      setAddress1('');
                      setCity('');
                      setState('');
                      setPincode('');
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      border: selectedAddressId === 'new' ? '1.5px solid #000731' : '1px dashed rgba(0,7,49,0.25)',
                      background: selectedAddressId === 'new' ? '#FAF8F5' : '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#000731',
                    }}
                  >
                    + Use a new delivery address
                  </button>
                </div>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="firstName">First name</label>
                <input
                  type="text"
                  id="firstName"
                  className="form-control"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last name</label>
                <input
                  type="text"
                  id="lastName"
                  className="form-control"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address1">Street address</label>
              <input
                type="text"
                id="address1"
                className="form-control"
                placeholder="House / flat number, building, street"
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  className="form-control"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  className="form-control"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="pincode">PIN code</label>
                <input
                  type="text"
                  id="pincode"
                  className="form-control"
                  placeholder="PIN code"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="country">Country</label>
                <input type="text" id="country" className="form-control" value="India" readOnly />
              </div>
            </div>

            <div style={{ marginTop: '10px' }}>
              <label
                style={{
                  fontSize: '0.76rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  fontWeight: 600,
                  color: 'var(--text-subtle)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Delivery method
              </label>
              <div className="shipping-method-box">
                <div className="shipping-details">
                  <strong>Standard India delivery</strong>
                  <span>Estimated delivery in 3–7 business days after dispatch (7–10 business days for remote locations).</span>
                </div>
                <span className="shipping-price">Shown at summary</span>
              </div>
            </div>
          </section>

          {/* Section 3: Payment method */}
          <section className="checkout-section">
            <div className="section-title">
              <span>Payment method</span>
              <span className="section-step">Step 3 of 3</span>
            </div>

            <div className="payment-options-list">
              {razorpayEnabled && (
                <>
                  <label
                    className={`payment-option-card ${paymentMethod === 'UPI' ? 'selected' : ''}`}
                    id="cardUPI"
                    onClick={() => setPaymentMethod('UPI')}
                  >
                    <div className="payment-option-label">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="UPI"
                        checked={paymentMethod === 'UPI'}
                        onChange={() => setPaymentMethod('UPI')}
                      />
                      <span>UPI (Google Pay, PhonePe, Paytm, BHIM)</span>
                    </div>
                    <div className="payment-icons"><i className="ph ph-qr-code"></i></div>
                  </label>

                  <label
                    className={`payment-option-card ${paymentMethod === 'Card' ? 'selected' : ''}`}
                    id="cardCard"
                    onClick={() => setPaymentMethod('Card')}
                  >
                    <div className="payment-option-label">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Card"
                        checked={paymentMethod === 'Card'}
                        onChange={() => setPaymentMethod('Card')}
                      />
                      <span>Card (Visa, MasterCard, Amex, RuPay)</span>
                    </div>
                    <div className="payment-icons"><i className="ph ph-credit-card"></i></div>
                  </label>
                </>
              )}

              {codEnabled && (
                <label
                  className={`payment-option-card ${paymentMethod === 'COD' ? 'selected' : ''}`}
                  id="cardCOD"
                  onClick={() => setPaymentMethod('COD')}
                >
                  <div className="payment-option-label">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                    />
                    <span>Cash on delivery</span>
                  </div>
                  <div className="payment-icons"><i className="ph ph-hand-coins"></i></div>
                </label>
              )}
            </div>

            <button
              type="button"
              className="btn-submit-order"
              id="submitOrderBtn"
              disabled={isProcessing || items.length === 0}
              onClick={processOrder}
            >
              <i className="ph ph-lock-key"></i>{' '}
              {isProcessing
                ? 'Processing...'
                : paymentMethod === 'COD'
                  ? 'Place order'
                  : `Pay ${formatEur(finalTotal)}`}
            </button>
          </section>
        </div>

        {/* RIGHT: Sticky Order summary */}
        <aside className="summary-card">
          <h3 className="summary-title">Order summary</h3>

          <div className="order-items-list" id="orderItemsContainer">
            {items.length === 0 ? (
              <p style={{ color: 'var(--text-subtle)', fontSize: '0.85rem', padding: '1rem 0' }}>
                Your bag is empty. <Link href="/shop" style={{ textDecoration: 'underline' }}>Explore the collection.</Link>
              </p>
            ) : (
              items.map((item) => (
                <div key={item.id} className="order-item-row">
                  <div className="order-item-thumb">
                    <img
                      src={item.image || item.imageUrl || '/assets/prod-gold-elixir.png'}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    <span className="item-qty-badge">{item.quantity}</span>
                  </div>
                  <div className="order-item-info">
                    <h4>{item.name}</h4>
                    <span>{item.volume || 'Orelli Paris Formula'}</span>
                  </div>
                  <div className="order-item-price">
                    {formatEur(item.price * item.quantity)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="coupon-wrap">
            <input
              type="text"
              id="couponCode"
              className="coupon-input"
              placeholder="Enter offer code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button type="button" className="btn-apply-coupon" onClick={applyCoupon}>
              Apply
            </button>
          </div>
          {couponMessage && (
            <div
              id="couponMessage"
              style={{
                fontSize: '0.76rem',
                marginTop: '-14px',
                marginBottom: '14px',
                color: couponMessage.error ? '#991B1B' : '#15803D',
              }}
            >
              {couponMessage.text}
            </div>
          )}

          <div className="cost-row">
            <span>Subtotal</span>
            <span id="subtotalPrice">{formatEur(subtotal)}</span>
          </div>
          {appliedDiscount > 0 && (
            <div className="cost-row discount-row" id="discountRow" style={{ display: 'flex' }}>
              <span>Discount</span>
              <span id="discountPrice">-{formatEur(discountAmount)}</span>
            </div>
          )}
          <div className="cost-row">
            <span>Delivery</span>
            <span>
              {shippingFee === 0
                ? 'Complimentary'
                : formatEur(shippingFee)}
            </span>
          </div>
          <div className="cost-row">
            <span>Taxes</span>
            <span>Included</span>
          </div>

          <div className="total-row">
            <span className="total-label">Total</span>
            <span className="total-price" id="totalPrice">
              {formatEur(finalTotal)}
            </span>
          </div>
          <div className="tax-note">All applicable taxes included.</div>

          <div className="guarantees-grid">
            <div className="guarantee-item">
              <i className="ph ph-shield-check"></i>
              <span>Formulated in France</span>
            </div>
            <div className="guarantee-item">
              <i className="ph ph-package"></i>
              <span>24–72 Hour Processing</span>
            </div>
            <div className="guarantee-item">
              <i className="ph ph-truck"></i>
              <span>Tracked India Delivery</span>
            </div>
            <div className="guarantee-item">
              <i className="ph ph-envelope-simple"></i>
              <span>Customer Care Support</span>
            </div>
          </div>
        </aside>
      </main>
    </>
  );
}
