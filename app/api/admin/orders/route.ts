import { NextResponse } from 'next/server';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function GET() {
  try {
    const orders = ecommerceStore.getOrders();
    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { orderNumber, ...updates } = body;

    if (!orderNumber) {
      return NextResponse.json({ success: false, error: 'Order reference is required.' }, { status: 400 });
    }

    const updated = ecommerceStore.updateOrderStatus(orderNumber, updates);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Order not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
