'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ExternalLink, LogOut, UserCheck } from 'lucide-react';

export default function AdminHeader() {
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === '/admin/login') return null;

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      router.push('/admin/login');
    }
  };

  return (
    <header className="bg-[#000731] border-b border-white/10 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3 sm:gap-6">
        <Link
          href="/admin"
          className="font-serif text-lg font-bold tracking-widest text-[#B8976C] hover:opacity-90 transition-opacity"
        >
          ORELLI &bull; MAISON ADMIN
        </Link>
        <span className="hidden sm:inline-block text-[0.65rem] bg-white/10 text-[#CBD5E1] px-2 py-0.5 rounded uppercase tracking-widest font-semibold border border-white/10">
          Production Hub
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 text-xs">
        <div className="hidden md:flex items-center gap-1.5 text-[#CBD5E1] bg-white/5 px-2.5 py-1 rounded border border-white/10">
          <UserCheck className="w-3.5 h-3.5 text-[#B8976C]" />
          <span>admin@orelli-paris.com</span>
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-[#CBD5E1] hover:text-[#B8976C] transition-colors py-1 px-2.5 rounded bg-white/5 hover:bg-white/10 border border-white/10"
        >
          <span>Live Boutique</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={handleLogout}
          title="Sign out of Maison Admin"
          className="flex items-center gap-1.5 text-rose-300 hover:text-white hover:bg-rose-900/40 transition-colors py-1 px-2.5 rounded border border-rose-500/30"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
