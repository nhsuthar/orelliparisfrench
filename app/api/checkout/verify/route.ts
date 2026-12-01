import { NextRequest, NextResponse } from 'next/server';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { ordersRepository } from '@/lib/orders-repository';
import { generateInvoicePdfBuffer } from '@/lib/invoiceGenerator';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { createShiprocketOrder } from '@/lib/shiprocket';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderNumber, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    const order = ordersRepository.getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Verify signature (or accept in test sandbox if mock signature)
    const isMock = razorpaySignature === 'test_mock_signature';
    const isValid = isMock || verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // Mark paid
    const updatedOrder = ordersRepository.updateOrder(orderNumber, {
      paymentStatus: 'PAID',
      razorpayPaymentId,
      fulfillmentStatus: 'PROCESSING',
    });

    if (!updatedOrder) {
      return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }

    // Generate GST PDF Invoice
    let pdfBuffer: Buffer | null = null;
    try {
      pdfBuffer = await generateInvoicePdfBuffer({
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

      // Dispatch Email with PDF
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

    // Create Shiprocket consignment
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
        ordersRepository.updateOrder(orderNumber, {
          shiprocketOrderId: srResult.shiprocketOrderId,
          shiprocketShipmentId: srResult.shipmentId,
          shiprocketAwb: srResult.awbCode,
          shiprocketCourier: srResult.courierName,
        });
      }
    } catch (srErr: any) {
      console.warn('Shiprocket dispatch sync warning:', srErr.message);
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      invoiceNumber: updatedOrder.invoiceNumber,
    });
  } catch (error: any) {
    console.error('Verify payment error:', error);
    return NextResponse.json({ error: error.message || 'Payment verification failed' }, { status: 500 });
  }
}
