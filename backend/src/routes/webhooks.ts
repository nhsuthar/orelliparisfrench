import { Router } from 'express';
import { verifyWebhookSignature } from '../lib/razorpay.js';
import { ordersRepository } from '../lib/orders-repository.js';
import { generateInvoicePdfBuffer } from '../lib/invoiceGenerator.js';
import { sendOrderConfirmationEmail } from '../lib/email.js';
import { createShiprocketOrder } from '../lib/shiprocket.js';

const router = Router();

router.post('/razorpay', async (req, res) => {
  try {
    const rawBody = (req as any).rawBody || JSON.stringify(req.body || {});
    const signature = req.header('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'orelli_webhook_secret_2025';

    if (signature && !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }

    const event = typeof req.body === 'object' && req.body ? req.body : JSON.parse(rawBody);

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderReceipt = paymentEntity?.notes?.receipt || paymentEntity?.description;
      const razorpayPaymentId = paymentEntity?.id;

      if (orderReceipt) {
        const order = await ordersRepository.getOrderByNumber(orderReceipt);
        if (order && order.paymentStatus !== 'PAID') {
          const updatedOrder = await ordersRepository.updateOrder(orderReceipt, {
            paymentStatus: 'PAID',
            razorpayPaymentId,
            fulfillmentStatus: 'PROCESSING',
          });

          if (updatedOrder) {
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
                paymentMethod: 'Prepaid (Razorpay Webhook Verified)',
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

              await createShiprocketOrder({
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
            } catch (err: any) {
              console.warn('Webhook background fulfill error:', err.message);
            }
          }
        }
      }
    }

    return res.json({ status: 'ok', received: true });
  } catch (error: any) {
    console.error('Razorpay webhook error:', error);
    return res.status(500).json({ error: error.message });
  }
});

router.post('/shiprocket', async (req, res) => {
  try {
    const { order_id, awb, current_status, courier_name } = req.body || {};
    if (!order_id) {
      return res.status(400).json({ error: 'order_id missing' });
    }

    const order = await ordersRepository.getOrderByNumber(order_id);
    if (order) {
      let fulfillmentStatus = order.fulfillmentStatus;
      const statusUpper = (current_status || '').toUpperCase();

      if (statusUpper.includes('DELIVERED')) {
        fulfillmentStatus = 'DELIVERED';
      } else if (statusUpper.includes('TRANSIT') || statusUpper.includes('OUT FOR DELIVERY')) {
        fulfillmentStatus = 'SHIPPED';
      } else if (statusUpper.includes('PICKED UP') || statusUpper.includes('PACKED')) {
        fulfillmentStatus = 'PROCESSING';
      }

      await ordersRepository.updateOrder(order_id, {
        fulfillmentStatus,
        shiprocketAwb: awb || order.shiprocketAwb,
        shiprocketCourier: courier_name || order.shiprocketCourier,
        trackingStatus: current_status,
      });
    }

    return res.json({ success: true, processed: true });
  } catch (error: any) {
    console.error('Shiprocket webhook error:', error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
