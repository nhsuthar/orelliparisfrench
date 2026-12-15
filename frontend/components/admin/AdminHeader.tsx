'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ExternalLink, KeyRound, LogOut, UserCheck } from 'lucide-react';
import AdminConfirmModal, { ConfirmDialogConfig } from './AdminConfirmModal';

export default function AdminHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [adminEmail, setAdminEmail] = useState<string>('Atelier Session');
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') return;
    let active = true;
    fetch('/api/admin/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data.email) {
          setAdminEmail(data.email);
        } else if (data?.authRequired && !data?.authenticated) {
          router.replace('/admin/login');
        } else {
          setAdminEmail('Atelier Session');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname, router]);

  if (pathname === '/admin/login') return null;

  const performLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      setSigningOut(false);
      setConfirmConfig(null);
      router.push('/admin/login?loggedOut=1');
      router.refresh();
    }
  };

  const handleLogout = () => {
    setConfirmConfig({
      title: 'Confirm Sign Out',
      message: 'Are you sure you want to sign out of Maison Admin?',
      confirmLabel: 'Sign Out',
      tone: 'danger',
      onConfirm: performLogout,
    });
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
        <Link
          href="/admin/settings/security"
          title="Manage admin password & security"
          className="hidden md:flex items-center gap-1.5 text-[#CBD5E1] hover:text-[#B8976C] bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/10 transition-colors"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#B8976C]" />
          <span>{adminEmail}</span>
          <KeyRound className="w-3 h-3 opacity-75" />
        </Link>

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
      <AdminConfirmModal
        config={confirmConfig}
        busy={signingOut}
        onClose={() => setConfirmConfig(null)}
      />
    </header>
  );
}
