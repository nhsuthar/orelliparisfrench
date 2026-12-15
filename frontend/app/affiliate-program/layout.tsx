import type { Metadata } from 'next';
import { fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const { branding } = await fetchStorefrontSettings();
  return buildPageMetadata({
    path: '/affiliate-program',
    title: branding?.affiliateSeoTitle?.trim() || 'Affiliate Partner Program',
    description:
      branding?.affiliateSeoDescription?.trim() ||
      'Join the Orelli Paris Affiliate Partner Program and share French-Korean active skincare with your community.',
    branding,
  });
}

export default function AffiliateProgramLayout({ children }: { children: React.ReactNode }) {
  return children;
}
