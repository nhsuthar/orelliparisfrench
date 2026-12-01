import { NextRequest, NextResponse } from 'next/server';
import { checkPincodeServiceability } from '@/lib/shiprocket';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get('pincode');

  if (!pincode || pincode.trim().length !== 6) {
    return NextResponse.json(
      { error: 'Valid 6-digit postal pincode required' },
      { status: 400 }
    );
  }

  const result = await checkPincodeServiceability(pincode.trim());
  return NextResponse.json(result);
}
