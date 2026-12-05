'use client';

import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const STORAGE_KEY = 'orelli_affiliate_ref';
const SESSION_KEY = 'orelli_affiliate_tracked';

export function getStoredAffiliateRef(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.code || !parsed?.expiresAt || Date.now() > Number(parsed.expiresAt)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return String(parsed.code);
  } catch {
    return null;
  }
}

function TrackerInner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const ref = searchParams?.get('ref')?.trim();
    if (!ref) return;

    const cleanCode = ref.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleanCode) return;

    const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ code: cleanCode, expiresAt })
      );
    } catch {
      // Ignore storage quota errors
    }

    const sessionMarker = `${cleanCode}:${pathname || '/'}`;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === sessionMarker) return;
      window.sessionStorage.setItem(SESSION_KEY, sessionMarker);
    } catch {
      // Ignore
    }

    fetch('/api/affiliate/track-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: cleanCode,
        landingPath: pathname || '/',
        referrer: typeof document !== 'undefined' ? document.referrer : '',
      }),
    }).catch(() => {});
  }, [searchParams, pathname]);

  return null;
}

export default function AffiliateTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}
