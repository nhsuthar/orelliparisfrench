import AccountClient from '@/components/AccountClient';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ query?: string; order?: string; email?: string }>;
}

export default async function AccountDashboardPage({ searchParams }: Props) {
  const sp = await searchParams;
  const initialQuery = sp.query || sp.order || sp.email || '';
  return <AccountClient initialQuery={initialQuery} />;
}
