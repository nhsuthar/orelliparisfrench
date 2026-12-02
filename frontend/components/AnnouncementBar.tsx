'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function AnnouncementBar() {
  const pathname = usePathname();
  const [text, setText] = useState(
    'Complimentary shipping on orders above ₹2,500 · Discover the first skincare collection from Orelli Paris'
  );
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (pathname === '/checkout' || pathname.startsWith('/admin')) return;
    fetch('/api/admin/settings?type=branding')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          if (data.settings.announcementText) setText(data.settings.announcementText);
          if (data.settings.announcementActive !== undefined) setActive(data.settings.announcementActive);
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === '/checkout' || pathname.startsWith('/admin') || !active) return null;

  return (
    <div className="announcement">
      {text}
    </div>
  );
}
