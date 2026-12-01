import { NextRequest, NextResponse } from 'next/server';
import { ordersRepository } from '@/lib/orders-repository';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { order_id, awb, current_status, courier_name } = body;

    if (!order_id) {
      return NextResponse.json({ error: 'order_id missing' }, { status: 400 });
    }

    const order = ordersRepository.getOrderByNumber(order_id);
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

      ordersRepository.updateOrder(order_id, {
        fulfillmentStatus,
        shiprocketAwb: awb || order.shiprocketAwb,
        shiprocketCourier: courier_name || order.shiprocketCourier,
        trackingStatus: current_status,
      });
    }

    return NextResponse.json({ success: true, processed: true });
  } catch (error: any) {
    console.error('Shiprocket webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
