import { NextResponse } from 'next/server';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function GET() {
  try {
    const customers = ecommerceStore.getCustomers();
    return NextResponse.json({ success: true, customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.fullName || !body.email || !body.phone) {
      return NextResponse.json(
        { success: false, error: 'Full name, email address, and phone number are required.' },
        { status: 400 }
      );
    }

    const saved = ecommerceStore.saveCustomer(body);
    return NextResponse.json({ success: true, customer: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id && !body.email) {
      return NextResponse.json({ success: false, error: 'Customer ID or email is required.' }, { status: 400 });
    }

    const updated = ecommerceStore.saveCustomer(body);
    return NextResponse.json({ success: true, customer: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
