import AccountDashboardPage from '../page';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Consignments & Orders',
  description: 'View your live Shiprocket delivery tracking and download official GST tax invoices.',
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ query?: string; order?: string; email?: string }>;
}

export default async function AccountOrdersPage({ searchParams }: Props) {
  return <AccountDashboardPage searchParams={searchParams} />;
}
