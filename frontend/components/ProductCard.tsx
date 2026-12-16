'use client';

import Image from 'next/image';
import Link from 'next/link';
import { StoreProduct as Product } from '@/lib/types';
import { useCartStore } from '@/lib/cart-store';
import { buildConciergeHref, isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import { ShoppingBag, Star, Check, Mail } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.basePrice,
      originalPrice: product.comparePrice,
      imageUrl: product.imageUrl,
      formula: product.formulaNumber,
      volume: product.volume,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  };

  const discountPercent =
    product.comparePrice && product.comparePrice > product.basePrice
      ? Math.round(((product.comparePrice - product.basePrice) / product.comparePrice) * 100)
      : 0;

  return (
    <div className="group relative flex flex-col bg-white border border-[#000731]/10 rounded-sm overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Category Tag */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        <span className="bg-[#000731]/80 backdrop-blur-sm text-white text-[0.65rem] tracking-wider px-2 py-0.5 uppercase">
          {product.categoryName}
        </span>
      </div>

      {/* Product Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square bg-[#FAF8F5] p-6 overflow-hidden flex items-center justify-center cursor-pointer"
      >
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={400}
          height={400}
          className="max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Product Meta & Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[0.68rem] tracking-[0.16em] uppercase text-[#8E909A] font-medium mb-1">
            {product.formulaNumber}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="block font-serif text-base lg:text-lg font-medium text-[#000731] hover:text-[#B8976C] transition-colors leading-snug line-clamp-2"
          >
            {product.name}
          </Link>

          <p className="text-xs text-[#5A5D6B] mt-1.5 line-clamp-2 font-light">
            {product.description}
          </p>

          <div className="flex items-center gap-1.5 mt-3 text-xs text-[#B8976C]">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="text-[#8E909A] text-[0.7rem]">(4.9 • 128 Reviews)</span>
          </div>
        </div>

        {/* Pricing & Add to Bag */}
        <div className="pt-4 mt-4 border-t border-[#000731]/5 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#000731]">
              {formatEur(product.basePrice)}
            </div>
          </div>

          {isCommerceEnabled ? (
            <button
              onClick={handleAddToCart}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-wider font-semibold transition-all rounded-sm ${
                added
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#000731] text-white hover:bg-[#B8976C] hover:text-[#000731]'
              }`}
              aria-label={`Add ${product.name} to bag`}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          ) : (
            <Link
              href={buildConciergeHref(product.name)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-wider font-semibold transition-all rounded-sm bg-[#000731] text-white hover:bg-[#B8976C] hover:text-[#000731]"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Concierge</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
