import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { ordersRepository } from '@/lib/orders-repository';
import { generateInvoicePdfBuffer } from '@/lib/invoiceGenerator';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { createShiprocketOrder } from '@/lib/shiprocket';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'orelli_webhook_secret_2025';

    if (signature && !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderReceipt = paymentEntity?.notes?.receipt || paymentEntity?.description;
      const razorpayPaymentId = paymentEntity?.id;

      if (orderReceipt) {
        const order = ordersRepository.getOrderByNumber(orderReceipt);
        if (order && order.paymentStatus !== 'PAID') {
          const updatedOrder = ordersRepository.updateOrder(orderReceipt, {
            paymentStatus: 'PAID',
            razorpayPaymentId,
            fulfillmentStatus: 'PROCESSING',
          });

          if (updatedOrder) {
            // Generate invoice & email asynchronously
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

    return NextResponse.json({ status: 'ok', received: true });
  } catch (error: any) {
    console.error('Razorpay webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
