import { NextResponse } from 'next/server';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function GET() {
  try {
    const products = ecommerceStore.getProducts();
    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || body.basePrice === undefined) {
      return NextResponse.json(
        { success: false, error: 'Product name and regular selling price are required.' },
        { status: 400 }
      );
    }

    const saved = ecommerceStore.saveProduct(body);
    return NextResponse.json({ success: true, product: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id && !body.slug) {
      return NextResponse.json({ success: false, error: 'Product ID or slug is required.' }, { status: 400 });
    }

    const updated = ecommerceStore.saveProduct(body);
    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required.' }, { status: 400 });
    }

    const deleted = ecommerceStore.deleteProduct(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product formulation removed.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
