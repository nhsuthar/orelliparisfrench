'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { formatEur } from '@/lib/currency';

export default function CartDrawer() {
  const [mounted, setMounted] = useState(false);
  const [bagNotice, setBagNotice] = useState<string | null>(null);
  const prevCountRef = useRef<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { items, isOpen, closeCart, updateQuantity, removeItem, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (prevCountRef.current === null) {
      prevCountRef.current = totalQty;
      return;
    }
    if (totalQty > prevCountRef.current) {
      setBagNotice('Added to your bag.');
      const t = setTimeout(() => setBagNotice(null), 3000);
      prevCountRef.current = totalQty;
      return () => clearTimeout(t);
    }
    prevCountRef.current = totalQty;
  }, [totalQty, mounted]);

  useEffect(() => {
    if (pathname.startsWith('/checkout')) {
      closeCart();
    }
  }, [pathname, closeCart]);

  if (!mounted || pathname.startsWith('/admin') || pathname.startsWith('/checkout')) return null;

  const handleRemove = (id: string | number) => {
    removeItem(id);
    setBagNotice('Item removed.');
    setTimeout(() => setBagNotice(null), 3000);
  };

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? 'active' : ''}`}
        id="bagOverlay"
        onClick={closeCart}
      />
      <aside className={`cart-drawer ${isOpen ? 'active' : ''}`} id="bagDrawer" aria-label="Your bag">
        <div className="drawer-header">
          <h3>Your bag (<span id="bagCounterTitle">{items.length}</span>)</h3>
          <button className="drawer-close-btn" id="closeBagBtn" aria-label="Close your bag" onClick={closeCart}>
            <X className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>

        {bagNotice && (
          <div
            className="shipping-progress-box"
            role="status"
            style={{ background: 'var(--bg-stone)', borderBottom: '1px solid var(--border-light)', padding: '10px 24px' }}
          >
            <span id="bagStatusNotice" style={{ fontSize: '0.8rem', color: 'var(--color-navy)', fontWeight: 500 }}>
              {bagNotice}
            </span>
          </div>
        )}

        <div className="drawer-items-list" id="bagItemsContainer">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--text-noir)', marginBottom: '12px' }}>
                Your bag is empty.
              </p>
              <p style={{ fontSize: '0.85rem', marginBottom: '24px', color: 'var(--text-subtle)' }}>
                Explore the collection.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="button button-dark"
                style={{ minHeight: '42px', padding: '10px 24px', fontSize: '0.74rem' }}
              >
                Explore the collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="drawer-item">
                <img
                  src={item.image || item.imageUrl || '/assets/prod-gold-elixir.png'}
                  alt={item.name}
                  className="drawer-item-img"
                />
                <div className="drawer-item-details">
                  <h4 className="drawer-item-title">{item.name}</h4>
                  {item.formula && <p className="drawer-item-formula">{item.formula}</p>}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                    <div className="drawer-item-price">
                      {formatEur(item.price)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '2px' }}>
                      <button
                        onClick={() => {
                          if (item.quantity <= 1) {
                            handleRemove(item.id);
                          } else {
                            updateQuantity(item.id, item.quantity - 1);
                          }
                        }}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        -
                      </button>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  className="drawer-item-remove"
                  onClick={() => handleRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <i className="ph ph-trash" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="subtotal-row">
            <span>Subtotal</span>
            <span className="subtotal-amount" id="subtotalVal">
              {formatEur(subtotal)}
            </span>
          </div>
          <p className="drawer-note" style={{ marginBottom: '12px', textAlign: 'left' }}>
            Delivery calculated at checkout.
          </p>
          <button
            className="drawer-checkout-btn"
            id="checkoutBtn"
            disabled={items.length === 0}
            onClick={() => {
              closeCart();
              router.push('/checkout');
            }}
          >
            <i className="ph ph-lock-simple" /> Checkout
          </button>
        </div>
      </aside>
    </>
  );
}
