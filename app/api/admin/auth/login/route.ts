import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ecommerceStore } from '@/lib/ecommerce-store';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Administrative email and password are required.' },
        { status: 400 }
      );
    }

    const isValid = ecommerceStore.verifyAdminCredentials(email, password);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid administrative email or security key.' },
        { status: 401 }
      );
    }

    // Set secure auth cookie
    const cookieStore = await cookies();
    cookieStore.set('orelli_admin_token', `auth_token_${Date.now()}_secure`, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({
      success: true,
      message: 'Maison Admin authentication successful.',
      admin: { email: email.toLowerCase().trim() },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Authentication failed.' },
      { status: 500 }
    );
  }
}
