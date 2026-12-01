import { NextResponse } from 'next/server';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    if (type === 'payments') {
      return NextResponse.json({ success: true, settings: ecommerceStore.getPaymentSettings() });
    }
    if (type === 'shiprocket') {
      return NextResponse.json({ success: true, settings: ecommerceStore.getShiprocketSettings() });
    }
    if (type === 'navigation') {
      return NextResponse.json({ success: true, settings: ecommerceStore.getNavigation() });
    }
    if (type === 'branding') {
      return NextResponse.json({ success: true, settings: ecommerceStore.getBrandingSettings() });
    }

    return NextResponse.json({
      success: true,
      payments: ecommerceStore.getPaymentSettings(),
      shiprocket: ecommerceStore.getShiprocketSettings(),
      navigation: ecommerceStore.getNavigation(),
      branding: ecommerceStore.getBrandingSettings(),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { type, ...updates } = body;

    if (type === 'payments') {
      const updated = ecommerceStore.updatePaymentSettings(updates);
      return NextResponse.json({ success: true, settings: updated });
    }
    if (type === 'shiprocket') {
      const updated = ecommerceStore.updateShiprocketSettings(updates);
      return NextResponse.json({ success: true, settings: updated });
    }
    if (type === 'navigation') {
      const updated = ecommerceStore.updateNavigation(updates);
      return NextResponse.json({ success: true, settings: updated });
    }
    if (type === 'branding') {
      const updated = ecommerceStore.updateBrandingSettings(updates);
      return NextResponse.json({ success: true, settings: updated });
    }

    return NextResponse.json({ success: false, error: 'Valid settings type required.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
