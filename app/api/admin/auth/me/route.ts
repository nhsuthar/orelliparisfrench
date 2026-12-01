import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('orelli_admin_token')?.value;

  if (token && token.startsWith('auth_token_')) {
    return NextResponse.json({
      authenticated: true,
      email: 'admin@orelli-paris.com',
      role: 'SUPER_ADMIN',
    });
  }

  return NextResponse.json({
    authenticated: false,
  });
}
