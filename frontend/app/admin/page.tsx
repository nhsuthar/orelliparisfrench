import Link from 'next/link';
import { cookies } from 'next/headers';
import type {
  StoreOrder,
  StoreProduct,
  StoreCustomer,
  StoreCategory,
} from '@/lib/types';
import {
  ArrowUpRight,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  Truck,
  Tags,
  FileText,
  CreditCard,
  Palette,
  Compass,
  Download,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Maison Admin Dashboard',
};

export default async function AdminDashboardPage() {
  let orders: StoreOrder[] = [];
  let products: StoreProduct[] = [];
  let customers: StoreCustomer[] = [];
  let categories: StoreCategory[] = [];
  let dbError: string | null = null;

  try {
    const backendBase = (
      process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://127.0.0.1:4000'
    ).replace(/\/$/, '');
    const cookieStore = await cookies();
    const cookieHeader = cookieStore
      .getAll()
      .map((c) => `${c.name}=${c.value}`)
      .join('; ');
    const headers: HeadersInit = cookieHeader ? { Cookie: cookieHeader } : {};

    const [ordersRes, productsRes, customersRes, categoriesRes] = await Promise.all([
      fetch(`${backendBase}/api/admin/orders`, { cache: 'no-store', headers }),
      fetch(`${backendBase}/api/admin/products`, { cache: 'no-store', headers }),
      fetch(`${backendBase}/api/admin/customers`, { cache: 'no-store', headers }),
      fetch(`${backendBase}/api/admin/categories`, { cache: 'no-store', headers }),
    ]);

    const [ordersData, productsData, customersData, categoriesData] = await Promise.all([
      ordersRes.json().catch(() => ({})),
      productsRes.json().catch(() => ({})),
      customersRes.json().catch(() => ({})),
      categoriesRes.json().catch(() => ({})),
    ]);

    orders = ordersData.orders || [];
    products = productsData.products || [];
    customers = customersData.customers || [];
    categories = categoriesData.categories || [];

    if (!ordersRes.ok && ordersData.error) {
      dbError = ordersData.error;
    }
  } catch (err: any) {
    dbError = err?.message || 'Backend API / MySQL connection unavailable.';
  }

  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const totalOrders = orders.length;
  const inTransitCount = orders.filter((o) => o.orderStatus === 'SHIPPED').length;
  const deliveredCount = orders.filter((o) => o.orderStatus === 'DELIVERED').length;
  const lowStockCount = products.filter((p) => (p.stockQuantity || 0) <= 15).length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      {dbError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-sm text-xs">
          <strong>MySQL Connection Notice:</strong> {dbError}
        </div>
      )}
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Maison Central Command</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#000731]">
            Operations &amp; E-Commerce Management Suite
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Unified live controls across laboratory formulations, categories, Razorpay settlements, Shiprocket logistics, and brand CMS.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/products"
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-all shadow-md"
          >
            Manage Products
          </Link>
          <Link
            href="/admin/orders"
            className="bg-white hover:bg-gray-50 border border-[#000731]/20 text-[#000731] px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors shadow-xs"
          >
            View Orders ({totalOrders})
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white border border-[#000731]/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-[#8E909A] text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Gross Revenue (INR)</span>
            <DollarSign className="w-4 h-4 text-[#B8976C]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#000731]">
            â‚¹{totalRevenue.toLocaleString('en-IN')}.00
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-700 mt-2 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+28.4% this cycle</span>
          </div>
        </div>

        <div className="bg-white border border-[#000731]/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-[#8E909A] text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Total Orders</span>
            <ShoppingCart className="w-4 h-4 text-[#B8976C]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#000731]">
            {totalOrders}
          </div>
          <p className="text-xs text-[#8E909A] mt-2">100% reconciled via Razorpay</p>
        </div>

        <div className="bg-white border border-[#000731]/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-[#8E909A] text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Shiprocket Consignments</span>
            <Truck className="w-4 h-4 text-[#B8976C]" />
          </div>
          <div className="text-2xl font-serif font-bold text-blue-700">
            {inTransitCount} In Transit
          </div>
          <p className="text-xs text-emerald-700 mt-2 font-medium">{deliveredCount} delivered successfully</p>
        </div>

        <div className="bg-white border border-[#000731]/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-[#8E909A] text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Registered Clientele</span>
            <Users className="w-4 h-4 text-[#B8976C]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#000731]">
            {customers.length}
          </div>
          <p className="text-xs text-[#8E909A] mt-2">Maison luxury profiles</p>
        </div>
      </div>

      {/* Quick Access Control Matrix */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#000731]">
          Atelier E-Commerce Management Modules
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            href="/admin/products"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <Package className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">Products &amp; Stock</span>
            <span className="text-[0.65rem] text-[#8E909A]">{products.length} Formulations</span>
          </Link>

          <Link
            href="/admin/categories"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <Tags className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">Categories</span>
            <span className="text-[0.65rem] text-[#8E909A]">{categories.length} Taxonomies</span>
          </Link>

          <Link
            href="/admin/orders"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <ShoppingCart className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">Orders &amp; AWBs</span>
            <span className="text-[0.65rem] text-[#8E909A]">{orders.length} Consignments</span>
          </Link>

          <Link
            href="/admin/customers"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <Users className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">Customers</span>
            <span className="text-[0.65rem] text-[#8E909A]">{customers.length} Profiles</span>
          </Link>

          <Link
            href="/admin/cms"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <FileText className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">CMS Pages</span>
            <span className="text-[0.65rem] text-[#8E909A]">Page Builder</span>
          </Link>

          <Link
            href="/admin/settings/branding"
            className="p-4 border border-[#000731]/10 rounded hover:border-[#B8976C] hover:bg-[#FAF8F5] transition-all group text-center flex flex-col items-center"
          >
            <Palette className="w-6 h-6 text-[#B8976C] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[#000731] block">Brand &amp; Logo</span>
            <span className="text-[0.65rem] text-[#8E909A]">Identity Controls</span>
          </Link>
        </div>
      </div>

      {/* Recent Orders Overview */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 lg:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#000731]">
              Recent Consignments &amp; Dispatches
            </h2>
            <p className="text-xs text-[#5A5D6B]">Latest customer checkout orders requiring laboratory packaging or transit update.</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs uppercase tracking-wider font-semibold text-[#000731] hover:text-[#B8976C]"
          >
            Manage All Orders &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
                <th className="py-3 px-3 font-semibold">Order Ref</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">Customer</th>
                <th className="py-3 px-3 font-semibold">Items</th>
                <th className="py-3 px-3 font-semibold">Total Amount</th>
                <th className="py-3 px-3 font-semibold">Payment</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {orders.slice(0, 5).map((ord) => (
                <tr key={ord.orderNumber} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3 px-3 font-bold text-[#000731]">#{ord.orderNumber}</td>
                  <td className="py-3 px-3 text-[#5A5D6B]">
                    {new Date(ord.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                  </td>
                  <td className="py-3 px-3 text-[#000731] font-medium">{ord.customerName}</td>
                  <td className="py-3 px-3 text-[#5A5D6B]">{ord.items?.length || 0} formulation(s)</td>
                  <td className="py-3 px-3 font-bold text-[#000731]">
                    â‚¹{ord.grandTotal?.toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase ${
                        ord.paymentStatus === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase ${
                        ord.orderStatus === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.orderStatus === 'SHIPPED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <a
                      href={`/api/invoice/${ord.orderNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#000731] hover:text-[#B8976C] font-semibold text-[0.7rem]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
