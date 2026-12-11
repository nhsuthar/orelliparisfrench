import { Router } from 'express';
import { ecommerceStore } from '../lib/ecommerce-store.js';
import { verifyWebhookSignature } from '../lib/razorpay.js';
import { ordersRepository } from '../lib/orders-repository.js';
import { affiliateRepository } from '../lib/affiliate-repository.js';
import { sendPostOrderNotifications } from '../lib/order-notifications.js';
import { sendOrderStatusEmail } from '../lib/email.js';
import { createShiprocketOrder } from '../lib/shiprocket.js';

const router = Router();

router.post('/razorpay', async (req, res) => {
  try {
    const rawBody = (req as any).rawBody || JSON.stringify(req.body || {});
    const signature = req.header('x-razorpay-signature');
    const paymentSettings = await ecommerceStore.getPaymentSettings();
    const dbWebhookSecret =
      paymentSettings.razorpayWebhookSecret &&
      !paymentSettings.razorpayWebhookSecret.includes('placeholder')
        ? paymentSettings.razorpayWebhookSecret.trim()
        : '';
    const envWebhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET &&
      !process.env.RAZORPAY_WEBHOOK_SECRET.includes('placeholder')
        ? process.env.RAZORPAY_WEBHOOK_SECRET.trim()
        : '';
    const webhookSecret = envWebhookSecret || dbWebhookSecret;

    if (!webhookSecret) {
      return res.status(503).json({ error: 'Razorpay webhook secret is not configured.' });
    }
    if (!signature || !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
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
              await sendPostOrderNotifications({
                order: updatedOrder,
                paymentLabel: 'Prepaid (Razorpay Webhook Verified)',
                paymentId: razorpayPaymentId,
              });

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

      if (
        fulfillmentStatus !== order.fulfillmentStatus &&
        (fulfillmentStatus === 'SHIPPED' || fulfillmentStatus === 'DELIVERED')
      ) {
        if (fulfillmentStatus === 'DELIVERED') {
          try {
            await affiliateRepository.syncCommissionStatusForOrder(order.orderNumber, 'APPROVED');
          } catch (affErr: any) {
            console.warn('Affiliate commission approval sync warning:', affErr.message);
          }
        }
        try {
          await sendOrderStatusEmail({
            toEmail: order.customerEmail,
            customerName: order.customerName,
            orderNumber: order.orderNumber,
            status: fulfillmentStatus,
            awbCode: awb || order.shiprocketAwb,
            courierName: courier_name || order.shiprocketCourier,
            trackingStatus: current_status,
          });
        } catch (emailErr: any) {
          console.warn('Shiprocket status email warning:', emailErr.message);
        }
      }
    }

    return res.json({ success: true, processed: true });
  } catch (error: any) {
    console.error('Shiprocket webhook error:', error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
