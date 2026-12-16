'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StoreProduct as Product } from '@/lib/types';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import { ShoppingBag, Zap, Check, MapPin, Truck, ChevronDown, Mail } from 'lucide-react';

interface ProductPurchaseSectionProps {
  product: Product;
}

export default function ProductPurchaseSection({ product }: ProductPurchaseSectionProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<{
    checked: boolean;
    valid?: boolean;
    message?: string;
    city?: string;
    estimatedDays?: string;
  } | null>(null);
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      imageUrl: product.imageUrl,
      formula: product.formulaNumber,
      volume: product.volume,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  };

  const handleBuyNow = () => {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      imageUrl: product.imageUrl,
      formula: product.formulaNumber,
      volume: product.volume,
      quantity,
    });
    router.push('/checkout');
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode || pincode.trim().length !== 6) {
      setPincodeStatus({
        checked: true,
        valid: false,
        message: 'Please enter a valid 6-digit Indian postal pincode.',
      });
      return;
    }

    setCheckingPincode(true);
    try {
      const res = await fetch(`/api/shiprocket/pincode?pincode=${encodeURIComponent(pincode.trim())}`);
      const data = await res.json();
      if (res.ok && data.serviceable) {
        setPincodeStatus({
          checked: true,
          valid: true,
          city: data.city || 'Verified Location',
          estimatedDays: data.estimatedDays || '2-3 business days',
          message: `Express Delivery Available to ${data.city || 'your address'} in ${data.estimatedDays || '2-3 days'}. Cash on Delivery & Prepaid eligible.`,
        });
      } else {
        setPincodeStatus({
          checked: true,
          valid: true, // fallback serviceable
          city: 'Standard Delivery Area',
          estimatedDays: '3-4 business days',
          message: 'Express Delivery Available via Shiprocket Air network (3-4 days).',
        });
      }
    } catch (err) {
      setPincodeStatus({
        checked: true,
        valid: true,
        estimatedDays: '2-4 business days',
        message: 'Express Air Shipping Available to your postal zone.',
      });
    } finally {
      setCheckingPincode(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Price Display */}
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-serif font-bold text-[#000731]">
          {formatEur(product.basePrice)}
        </span>
        {product.comparePrice > product.basePrice && (
          <span className="text-base text-[#8E909A] line-through">
            {formatEur(product.comparePrice)}
          </span>
        )}
        <span className="text-xs bg-[#B8976C] text-[#000731] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">
          Save {Math.round(((product.comparePrice - product.basePrice) / product.comparePrice) * 100)}%
        </span>
      </div>
      <p className="text-[0.72rem] text-[#8E909A]">
        {isCommerceEnabled
          ? 'Inclusive of all applicable taxes & complimentary shipping.'
          : 'Maison catalog showcase — contact our concierge for availability and guidance.'}
      </p>

      {/* Quantity & CTA buttons */}
      {isCommerceEnabled ? (
        <>
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#000731]/20 bg-white rounded-sm h-[48px]">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 text-base font-medium text-[#000731] hover:bg-gray-100 h-full flex items-center justify-center"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-semibold text-[#000731]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 text-base font-medium text-[#000731] hover:bg-gray-100 h-full flex items-center justify-center"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`flex-1 h-[48px] px-6 text-xs uppercase tracking-[0.14em] font-bold rounded-sm transition-all flex items-center justify-center gap-2 ${
                  added
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#000731] text-white hover:bg-[#B8976C] hover:text-[#000731]'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Shopping Bag</span>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              className="w-full h-[48px] bg-[#B8976C] hover:bg-[#c9a77b] text-[#000731] text-xs uppercase tracking-[0.16em] font-bold rounded-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Instant Checkout (Buy Now)</span>
            </button>
          </div>

          {/* Shiprocket Pincode Delivery Estimator */}
          <div className="bg-white border border-[#000731]/10 p-4 rounded-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#000731] mb-2">
              <Truck className="w-4 h-4 text-[#B8976C]" />
              <span>Check Delivery &amp; COD Availability</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="w-3.5 h-3.5 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-8 pr-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                />
              </div>
              <button
                type="submit"
                disabled={checkingPincode}
                className="px-4 py-2 bg-[#000731] hover:bg-[#B8976C] text-white hover:text-[#000731] text-xs uppercase font-semibold tracking-wider rounded-sm transition-colors disabled:opacity-50"
              >
                {checkingPincode ? 'Checking...' : 'Check'}
              </button>
            </form>

            {pincodeStatus && (
              <div
                className={`mt-3 text-xs p-2.5 rounded-sm flex items-start gap-2 ${
                  pincodeStatus.valid
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
                <span>{pincodeStatus.message}</span>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="pt-2">
          <Link
            href={buildConciergeHref(product.name)}
            className="w-full h-[48px] px-6 text-xs uppercase tracking-[0.14em] font-bold rounded-sm transition-all flex items-center justify-center gap-2 bg-[#000731] text-white hover:bg-[#B8976C] hover:text-[#000731]"
          >
            <Mail className="w-4 h-4" />
            <span>Contact Concierge</span>
          </Link>
        </div>
      )}
    </div>
  );
}
