import { headers } from 'next/headers';

function normalizeOrigin(raw?: string): string | null {
  const val = String(raw || '').trim().replace(/\/$/, '');
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `https://${val}`;
}

/**
 * Resolves the active storefront base URL in priority order:
 * 1. Admin Branding setting (`branding.siteUrl`)
 * 2. Environment variable (`NEXT_PUBLIC_SITE_URL` / `SITE_URL`)
 * 3. Incoming request `x-forwarded-host` / `host` header (SSR)
 * 4. Safe fallback (`http://localhost:3000` or `https://orelliparis.com`)
 */
export async function resolveSiteUrl(brandingSiteUrl?: string): Promise<string> {
  const fromBranding = normalizeOrigin(brandingSiteUrl);
  if (fromBranding) return fromBranding;

  const fromEnv = normalizeOrigin(
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL
  );
  if (fromEnv) return fromEnv;

  try {
    const h = await headers();
    const host = h.get('x-forwarded-host') || h.get('host');
    if (host) {
      const proto =
        h.get('x-forwarded-proto') ||
        (host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https');
      return `${proto}://${host}`.replace(/\/$/, '');
    }
  } catch {
    // Outside request scope (e.g., static build)
  }

  return 'http://localhost:3000';
}

export function toAbsoluteUrl(siteUrl: string, pathOrUrl?: string): string {
  const base = siteUrl.replace(/\/$/, '');
  if (!pathOrUrl) return base;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}
