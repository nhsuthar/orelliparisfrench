import { NextRequest, NextResponse } from 'next/server';
import { ordersRepository } from '@/lib/orders-repository';
import { generateInvoicePdfBuffer } from '@/lib/invoiceGenerator';

interface Props {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(req: NextRequest, { params }: Props) {
  try {
    const { orderNumber } = await params;
    const order = ordersRepository.getOrderByNumber(orderNumber);

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const pdfBuffer = await generateInvoicePdfBuffer({
      invoiceNumber: order.invoiceNumber,
      orderNumber: order.orderNumber,
      orderDate: new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.total,
      })),
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      shippingFee: order.shippingFee,
      grandTotal: order.grandTotal,
      paymentMethod: order.paymentMethod,
      paymentId: order.razorpayPaymentId,
    });

    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Invoice_${order.orderNumber}.pdf"`,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error: any) {
    console.error('Invoice download error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
