import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete('orelli_admin_token');

  return NextResponse.json({
    success: true,
    message: 'Logged out from Maison Admin successfully.',
  });
}
