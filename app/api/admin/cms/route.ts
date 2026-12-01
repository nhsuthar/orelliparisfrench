import { NextResponse } from 'next/server';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function GET() {
  try {
    const cmsPages = ecommerceStore.getCmsPages();
    return NextResponse.json({ success: true, pages: cmsPages });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ success: false, error: 'Page title is required.' }, { status: 400 });
    }

    const saved = ecommerceStore.saveCmsPage(body);
    return NextResponse.json({ success: true, page: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id && !body.slug) {
      return NextResponse.json({ success: false, error: 'Page ID or slug is required.' }, { status: 400 });
    }

    const updated = ecommerceStore.saveCmsPage(body);
    return NextResponse.json({ success: true, page: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Page ID is required.' }, { status: 400 });
    }

    const deleted = ecommerceStore.deleteCmsPage(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'CMS page not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'CMS page removed successfully.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
