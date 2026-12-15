import type { Metadata } from 'next';
import RitualsClient from '@/components/RitualsClient';
import { fetchStorefrontRitualsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [{ pageConfig }, { branding }] = await Promise.all([
    fetchStorefrontRitualsPage(),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/rituals',
    title: pageConfig?.metaTitle?.trim() || 'Skincare Rituals & Curated Routine Sets',
    description:
      pageConfig?.metaDescription?.trim() ||
      'Discover curated morning hydration, tone refinement, and evening texture renewal skincare rituals from Orelli Paris.',
    imageUrl: pageConfig?.heroImageUrl,
    branding,
  });
}

export default async function RitualsPage() {
  const { rituals, pageConfig } = await fetchStorefrontRitualsPage();
  return <RitualsClient rituals={rituals} pageConfig={pageConfig} />;
}
