'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  ShoppingCart,
  Package,
  FileText,
  Tags,
  Users,
  CreditCard,
  Truck,
  Menu,
  Palette,
  Sparkles,
  MessageSquare,
  FlaskConical,
  Target,
  Home,
  Share2,
  KeyRound,
  Activity,
} from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3, exact: true },
  { href: '/admin/home', label: 'Homepage', icon: Home },
  { href: '/admin/products', label: 'Products & Stock', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/concerns', label: 'Concerns', icon: Target },
  { href: '/admin/rituals', label: 'Rituals & Combos', icon: Sparkles },
  { href: '/admin/ingredients', label: 'Ingredients', icon: FlaskConical },
  { href: '/admin/orders', label: 'Orders & AWBs', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/affiliates', label: 'Affiliates', icon: Share2 },
  { href: '/admin/reviews', label: 'Reviews & Inquiries', icon: MessageSquare },
  { href: '/admin/cms', label: 'CMS, Blogs & FAQs', icon: FileText },
  { href: '/admin/settings/payments', label: 'Payment Gateway', icon: CreditCard },
  { href: '/admin/settings/shiprocket', label: 'Shiprocket Logistics', icon: Truck },
  { href: '/admin/settings/menus', label: 'Navigation Menus', icon: Menu },
  { href: '/admin/settings/branding', label: 'Branding & PDP Copy', icon: Palette },
  { href: '/admin/settings/analytics', label: 'Analytics', icon: Activity },
  { href: '/admin/settings/security', label: 'Admin Security', icon: KeyRound },
];

export default function AdminSubnav() {
  const pathname = usePathname();

  if (pathname === '/admin/login') return null;

  return (
    <nav className="bg-white border-b border-[#000731]/10 px-4 sm:px-6 shadow-sm sticky top-0 z-40">
      <div className="max-w-[1500px] mx-auto flex flex-wrap items-center gap-x-4 xl:gap-x-6 gap-y-0.5 text-[0.7rem] font-semibold uppercase tracking-wider py-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`py-2.5 sm:py-3 border-b-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-[#000731] text-[#000731] font-bold'
                  : 'border-transparent text-[#5A5D6B] hover:text-[#000731] hover:border-[#000731]/30'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 transition-colors ${
                  isActive ? 'text-[#B8976C]' : 'text-[#8E909A]'
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
