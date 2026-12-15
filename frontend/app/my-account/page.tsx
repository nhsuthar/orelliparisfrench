import type { Metadata } from 'next';
import AccountClient from '@/components/AccountClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Sign in to manage your Orelli Paris saved addresses and order history.',
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ query?: string; order?: string; email?: string }>;
}

export default async function AccountDashboardPage({ searchParams }: Props) {
  const sp = await searchParams;
  const initialQuery = sp.query || sp.order || sp.email || '';
  return <AccountClient initialQuery={initialQuery} />;
}
