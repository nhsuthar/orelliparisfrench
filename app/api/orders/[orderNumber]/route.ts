import { NextRequest, NextResponse } from 'next/server';
import { ordersRepository } from '@/lib/orders-repository';

interface Props {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(req: NextRequest, { params }: Props) {
  const { orderNumber } = await params;
  const order = ordersRepository.getOrderByNumber(orderNumber);

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json({ order });
}
