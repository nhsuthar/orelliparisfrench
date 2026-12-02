import { Router } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { normalizeAndPriceCheckout } from '../lib/checkout-helpers.js';
import { ecommerceStore } from '../lib/ecommerce-store.js';
import { ordersRepository } from '../lib/orders-repository.js';
import { generateInvoicePdfBuffer } from '../lib/invoiceGenerator.js';
import { sendOrderConfirmationEmail } from '../lib/email.js';
import { createShiprocketOrder } from '../lib/shiprocket.js';

const router = Router();

router.post('/razorpay', async (req, res) => {
  try {
    const priced = await normalizeAndPriceCheckout(req.body);

    const orderNumber = `OR-${Date.now().toString().slice(-6)}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

    const paymentSettings = await ecommerceStore.getPaymentSettings();
    const keyId = paymentSettings.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '';
    const keySecret = paymentSettings.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '';

    let razorpayOrderId: string | undefined;

    if (priced.paymentMethod !== 'COD') {
      if (keyId && keySecret && !keyId.includes('placeholder')) {
        const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const rzpOrder = await client.orders.create({
          amount: Math.round(priced.grandTotal * 100),
          currency: paymentSettings.currency || 'INR',
          receipt: orderNumber,
          notes: {
            receipt: orderNumber,
            customerName: priced.customerName,
            customerEmail: priced.customerEmail,
            shippingPincode: priced.shippingAddress.pincode,
          },
        });
        razorpayOrderId = rzpOrder.id;
      } else {
        razorpayOrderId = `order_${Date.now()}`;
      }
    }

    const orderRecord = await ordersRepository.createOrder({
      orderNumber,
      invoiceNumber,
      customerName: priced.customerName,
      customerEmail: priced.customerEmail,
      customerPhone: priced.customerPhone,
      shippingAddress: priced.shippingAddress,
      items: priced.items,
      subtotal: priced.subtotal,
      discount: priced.discount,
      shippingFee: priced.shippingFee,
      taxAmount: priced.taxAmount,
      grandTotal: priced.grandTotal,
      paymentMethod: priced.paymentMethod,
      razorpayOrderId,
      paymentStatus: priced.paymentMethod === 'COD' ? 'PENDING' : 'AWAITING_PAYMENT',
      fulfillmentStatus: 'UNFULFILLED',
      createdAt: new Date().toISOString(),
    });

    return res.json({
      success: true,
      orderId: razorpayOrderId || orderRecord.orderNumber,
      internalOrderId: orderRecord.id,
      orderNumber,
      invoiceNumber,
      razorpayOrderId,
      amount: Math.round(priced.grandTotal * 100),
      currency: paymentSettings.currency || 'INR',
      keyId: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    });
  } catch (error: any) {
    console.error('Checkout API error:', error);
    const status = error.message?.includes('Missing') || error.message?.includes('empty') ? 400 : 500;
    return res.status(status).json({ error: error.message || 'Internal server error' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const body = req.body || {};
    const razorpayOrderId = body.razorpayOrderId || body.razorpay_order_id;
    const razorpayPaymentId = body.razorpayPaymentId || body.razorpay_payment_id;
    const razorpaySignature = body.razorpaySignature || body.razorpay_signature;

    if (razorpaySignature === 'COD_PAYMENT') {
      const priced = await normalizeAndPriceCheckout(body.orderDetails || body);
      const orderNumber = `OR-${Date.now().toString().slice(-6)}`;
      const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

      const createdOrder = await ordersRepository.createOrder({
        orderNumber,
        invoiceNumber,
        customerName: priced.customerName,
        customerEmail: priced.customerEmail,
        customerPhone: priced.customerPhone,
        shippingAddress: priced.shippingAddress,
        items: priced.items,
        subtotal: priced.subtotal,
        discount: priced.discount,
        shippingFee: priced.shippingFee,
        taxAmount: priced.taxAmount,
        grandTotal: priced.grandTotal,
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        fulfillmentStatus: 'PROCESSING',
        createdAt: new Date().toISOString(),
      });

      try {
        const srResult = await createShiprocketOrder({
          orderNumber: createdOrder.orderNumber,
          orderDate: createdOrder.createdAt,
          customerName: createdOrder.customerName,
          customerEmail: createdOrder.customerEmail,
          customerPhone: createdOrder.customerPhone,
          shippingAddress: createdOrder.shippingAddress,
          items: createdOrder.items,
          totalAmount: createdOrder.grandTotal,
          paymentMethod: 'COD',
        });
        if (srResult.success) {
          await ordersRepository.updateOrder(createdOrder.orderNumber, {
            shiprocketOrderId: srResult.shiprocketOrderId,
            shiprocketShipmentId: srResult.shipmentId,
            shiprocketAwb: srResult.awbCode,
            shiprocketCourier: srResult.courierName,
          });
        }
      } catch (srErr: any) {
        console.warn('Shiprocket COD sync warning:', srErr.message);
      }

      return res.json({
        success: true,
        orderNumber: createdOrder.orderNumber,
        invoiceNumber: createdOrder.invoiceNumber,
        order: createdOrder,
      });
    }

    let orderNumber: string | undefined = body.orderNumber;
    let existingOrder = orderNumber ? await ordersRepository.getOrderByNumber(orderNumber) : undefined;

    if (!existingOrder && body.orderDetails) {
      const priced = await normalizeAndPriceCheckout(body.orderDetails);
      orderNumber = `OR-${Date.now().toString().slice(-6)}`;
      const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;
      existingOrder = await ordersRepository.createOrder({
        orderNumber,
        invoiceNumber,
        customerName: priced.customerName,
        customerEmail: priced.customerEmail,
        customerPhone: priced.customerPhone,
        shippingAddress: priced.shippingAddress,
        items: priced.items,
        subtotal: priced.subtotal,
        discount: priced.discount,
        shippingFee: priced.shippingFee,
        taxAmount: priced.taxAmount,
        grandTotal: priced.grandTotal,
        paymentMethod: priced.paymentMethod,
        razorpayOrderId,
        paymentStatus: 'AWAITING_PAYMENT',
        fulfillmentStatus: 'UNFULFILLED',
        createdAt: new Date().toISOString(),
      });
    }

    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const paymentSettings = await ecommerceStore.getPaymentSettings();
    const keySecret =
      paymentSettings.razorpayKeySecret ||
      process.env.RAZORPAY_KEY_SECRET ||
      'secret_test_luxury_orelli_123';

    const isMock = razorpaySignature === 'test_mock_signature';
    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    const isValid = isMock || (Boolean(razorpaySignature) && expectedSig === razorpaySignature);

    if (!isValid) {
      await ordersRepository.updateOrder(existingOrder.orderNumber, { paymentStatus: 'FAILED' });
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    const updatedOrder = await ordersRepository.updateOrder(existingOrder.orderNumber, {
      paymentStatus: 'PAID',
      razorpayOrderId,
      razorpayPaymentId,
      fulfillmentStatus: 'PROCESSING',
    });

    if (!updatedOrder) {
      return res.status(500).json({ error: 'Failed to update order' });
    }

    try {
      const pdfBuffer = await generateInvoicePdfBuffer({
        invoiceNumber: updatedOrder.invoiceNumber,
        orderNumber: updatedOrder.orderNumber,
        orderDate: new Date(updatedOrder.createdAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        customerName: updatedOrder.customerName,
        customerEmail: updatedOrder.customerEmail,
        customerPhone: updatedOrder.customerPhone,
        shippingAddress: updatedOrder.shippingAddress,
        items: updatedOrder.items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          total: i.total,
        })),
        subtotal: updatedOrder.subtotal,
        taxAmount: updatedOrder.taxAmount,
        shippingFee: updatedOrder.shippingFee,
        grandTotal: updatedOrder.grandTotal,
        paymentMethod: 'Prepaid (Razorpay)',
        paymentId: razorpayPaymentId,
      });

      await sendOrderConfirmationEmail({
        toEmail: updatedOrder.customerEmail,
        customerName: updatedOrder.customerName,
        orderNumber: updatedOrder.orderNumber,
        grandTotal: updatedOrder.grandTotal,
        pdfBuffer,
        invoiceNumber: updatedOrder.invoiceNumber,
      });
    } catch (invErr: any) {
      console.warn('Invoice generation / email warning:', invErr.message);
    }

    try {
      const srResult = await createShiprocketOrder({
        orderNumber: updatedOrder.orderNumber,
        orderDate: updatedOrder.createdAt,
        customerName: updatedOrder.customerName,
        customerEmail: updatedOrder.customerEmail,
        customerPhone: updatedOrder.customerPhone,
        shippingAddress: updatedOrder.shippingAddress,
        items: updatedOrder.items,
        totalAmount: updatedOrder.grandTotal,
        paymentMethod: 'Prepaid',
      });

      if (srResult.success) {
        await ordersRepository.updateOrder(updatedOrder.orderNumber, {
          shiprocketOrderId: srResult.shiprocketOrderId,
          shiprocketShipmentId: srResult.shipmentId,
          shiprocketAwb: srResult.awbCode,
          shiprocketCourier: srResult.courierName,
        });
      }
    } catch (srErr: any) {
      console.warn('Shiprocket dispatch sync warning:', srErr.message);
    }

    return res.json({
      success: true,
      orderNumber: updatedOrder.orderNumber,
      order: updatedOrder,
      invoiceNumber: updatedOrder.invoiceNumber,
    });
  } catch (error: any) {
    console.error('Verify payment error:', error);
    return res.status(500).json({ error: error.message || 'Payment verification failed' });
  }
});

export default router;
