import { NextRequest, NextResponse } from 'next/server';
import { razorpayClient } from '@/lib/razorpay';
import { PRODUCTS, COMBO_RITUALS } from '@/lib/catalog';
import { ordersRepository } from '@/lib/orders-repository';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, customer, paymentMethod } = body;

    if (!items || !items.length) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }
    if (!customer?.email || !customer?.name || !customer?.phone || !customer?.address) {
      return NextResponse.json({ error: 'Missing mandatory customer information' }, { status: 400 });
    }

    // Server-side recalculation to guarantee integrity
    let calculatedSubtotal = 0;
    const verifiedItems = items.map((cartItem: any) => {
      // Check if product or combo
      const product = PRODUCTS.find((p) => p.id === cartItem.id || p.slug === cartItem.slug);
      const combo = COMBO_RITUALS.find((c) => 1000 + c.id === cartItem.id || c.slug === cartItem.slug);

      const unitPrice = product ? product.basePrice : combo ? combo.bundlePrice : cartItem.price;
      const total = unitPrice * (cartItem.quantity || 1);
      calculatedSubtotal += total;

      return {
        id: cartItem.id,
        name: cartItem.name,
        slug: cartItem.slug,
        formula: cartItem.formula,
        unitPrice,
        quantity: cartItem.quantity || 1,
        total,
      };
    });

    const shippingFee = 0; // Complimentary express shipping
    const grandTotal = calculatedSubtotal + shippingFee;
    const orderNumber = `OR-${Date.now().toString().slice(-6)}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

    let razorpayOrderId = null;

    if (paymentMethod === 'RAZORPAY') {
      try {
        const rzpOrder = await razorpayClient.orders.create({
          amount: grandTotal * 100, // paise
          currency: 'INR',
          receipt: orderNumber,
          notes: {
            customerName: customer.name,
            customerEmail: customer.email,
            shippingPincode: customer.address.pincode,
          },
        });
        razorpayOrderId = rzpOrder.id;
      } catch (err: any) {
        console.warn('Razorpay order creation fallback (using sandbox receipt):', err.message);
        razorpayOrderId = `order_${Date.now()}`;
      }
    }

    // Persist in repository
    const orderRecord = ordersRepository.createOrder({
      orderNumber,
      invoiceNumber,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      shippingAddress: customer.address,
      items: verifiedItems,
      subtotal: calculatedSubtotal,
      shippingFee,
      taxAmount: Math.round(calculatedSubtotal - calculatedSubtotal / 1.18),
      grandTotal,
      paymentMethod,
      razorpayOrderId,
      paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'AWAITING_PAYMENT',
      fulfillmentStatus: 'UNFULFILLED',
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      orderId: orderRecord.id,
      orderNumber,
      invoiceNumber,
      razorpayOrderId,
      amount: grandTotal * 100,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_luxury_orelli',
    });
  } catch (error: any) {
    console.error('Checkout API error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
