'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { BrandingSettings } from '@/lib/types';

interface Props {
  initialBranding?: BrandingSettings | null;
}

export default function AnnouncementBar({ initialBranding = null }: Props) {
  const pathname = usePathname();
  const [text, setText] = useState(initialBranding?.announcementText || '');
  const [active, setActive] = useState(Boolean(initialBranding?.announcementActive));

  useEffect(() => {
    if (pathname === '/checkout' || pathname.startsWith('/admin')) return;
    fetch('/api/storefront/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.branding) {
          setText(data.branding.announcementText || '');
          setActive(Boolean(data.branding.announcementActive));
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === '/checkout' || pathname.startsWith('/admin') || !active || !text) {
    return null;
  }

  return <div className="announcement">{text}</div>;
}
