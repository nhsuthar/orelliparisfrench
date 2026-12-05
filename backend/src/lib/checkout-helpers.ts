import { RowDataPacket } from 'mysql2/promise';
import { requirePool } from './db/index.js';
import { ecommerceStore } from './ecommerce-store.js';
import { affiliateRepository } from './affiliate-repository.js';

export interface NormalizedCheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    id: number | string;
    name: string;
    slug: string;
    formula?: string;
    unitPrice: number;
    quantity: number;
    total: number;
    imageUrl?: string;
  }>;
  subtotal: number;
  discount: number;
  shippingFee: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: string;
  affiliateId?: number;
  affiliateCode?: string;
}

export async function normalizeAndPriceCheckout(body: any): Promise<NormalizedCheckoutPayload> {
  const details = body?.orderDetails || body;
  const rawItems = Array.isArray(details?.items) ? details.items : [];

  if (rawItems.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const customerName =
    details?.customerName ||
    details?.customer?.name ||
    '';
  const customerEmail =
    details?.customerEmail ||
    details?.customer?.email ||
    '';
  const customerPhone =
    details?.customerPhone ||
    details?.customer?.phone ||
    '';
  const rawAddr = details?.shippingAddress || details?.customer?.address || {};

  const line1 = rawAddr.line1 || rawAddr.addressLine1 || '';
  const city = rawAddr.city || '';
  const state = rawAddr.state || '';
  const pincode = rawAddr.pincode || '';

  if (!customerEmail || !customerName || !customerPhone || !line1 || !city || !pincode) {
    throw new Error('Missing mandatory customer or delivery address fields.');
  }

  const pool = requirePool();
  const [dbProducts] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.name, p.slug, p.formula_number, p.base_price, pi.image_url
     FROM products p
     LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1`
  );
  const [dbRituals] = await pool.query<RowDataPacket[]>(
    `SELECT id, name, slug, bundle_price, image_url FROM combo_rituals`
  );

  let subtotal = 0;
  const items = rawItems.map((it: any) => {
    const qty = Math.max(1, Number(it.quantity || 1));
    const itemId = Number(it.productId ?? it.id ?? 0);
    const slug = String(it.sku || it.slug || '');

    const prod = dbProducts.find(
      (p) => Number(p.id) === itemId || (slug && p.slug === slug)
    );
    const ritual = dbRituals.find(
      (r) => 1000 + Number(r.id) === itemId || (slug && r.slug === slug)
    );

    const unitPrice = prod
      ? Number(prod.base_price)
      : ritual
        ? Number(ritual.bundle_price)
        : Number(it.price || it.unitPrice || 0);

    const total = unitPrice * qty;
    subtotal += total;

    return {
      id: prod ? Number(prod.id) : ritual ? 1000 + Number(ritual.id) : itemId || slug,
      name: prod ? prod.name : ritual ? ritual.name : String(it.title || it.name || 'Formula'),
      slug: prod ? prod.slug : ritual ? ritual.slug : slug,
      formula: prod?.formula_number || it.formula || undefined,
      unitPrice,
      quantity: qty,
      total,
      imageUrl: prod?.image_url || ritual?.image_url || it.imageUrl || undefined,
    };
  });

  const couponCode = String(details?.couponCode || '').trim().toUpperCase();
  const rawAffCode = String(details?.affiliateCode || body?.affiliateCode || '').trim().toUpperCase();
  let discount = couponCode === 'PARIS10' ? Math.round(subtotal * 0.1) : 0;

  let affiliateId: number | undefined;
  let affiliateCode: string | undefined;
  const candidateAffCode = rawAffCode || (couponCode && couponCode !== 'PARIS10' ? couponCode : '');
  if (candidateAffCode) {
    try {
      const aff = await affiliateRepository.getActiveByCode(candidateAffCode);
      if (aff && aff.email.toLowerCase() !== String(customerEmail).toLowerCase().trim()) {
        affiliateId = aff.id;
        affiliateCode = aff.code;
        if (discount === 0 && aff.customerDiscountRate > 0) {
          discount = Math.round((subtotal * aff.customerDiscountRate) / 100);
        }
      }
    } catch {
      // Non-blocking affiliate lookup
    }
  }

  let shippingFee = 0;
  try {
    const sr = await ecommerceStore.getShiprocketSettings();
    const threshold = Number(sr.freeShippingThreshold ?? 2500);
    const stdFee = Number(sr.standardShippingFee ?? 150);
    shippingFee = subtotal - discount >= threshold ? 0 : stdFee;
  } catch {
    shippingFee = subtotal - discount >= 2500 ? 0 : 150;
  }

  const grandTotal = Math.max(0, subtotal - discount + shippingFee);
  const taxAmount = Math.round(grandTotal - grandTotal / 1.18);

  return {
    customerName: String(customerName).trim(),
    customerEmail: String(customerEmail).trim(),
    customerPhone: String(customerPhone).trim(),
    shippingAddress: {
      line1,
      line2: rawAddr.line2,
      city,
      state,
      pincode,
    },
    items,
    subtotal,
    discount,
    shippingFee,
    taxAmount,
    grandTotal,
    paymentMethod: String(details?.paymentMethod || 'RAZORPAY'),
    affiliateId,
    affiliateCode,
  };
}
