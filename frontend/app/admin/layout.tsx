import type { Metadata } from 'next';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSubnav from '@/components/admin/AdminSubnav';

export const metadata: Metadata = {
  title: {
    default: 'Maison Admin Dashboard',
    template: '%s | ORELLI PARIS Maison Admin',
  },
  description: 'ORELLI PARIS Maison Operations, Inventory, Order Consignments & E-Commerce Management Suite',
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F3EFEA] flex flex-col text-[#000731]">
      <AdminHeader />
      <AdminSubnav />
      <div className="flex-1 max-w-[1500px] mx-auto w-full p-4 sm:p-6 lg:p-8">
        {children}
      </div>
    </div>
  );
}
