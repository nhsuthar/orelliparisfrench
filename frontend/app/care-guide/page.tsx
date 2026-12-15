import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('care-guide'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/care-guide',
    title: page?.metaTitle || 'Care Guide — Caring for your skincare',
    description: page?.metaDescription,
    branding,
  });
}

export default async function CareGuidePage() {
  return <CmsPageRenderer slug="care-guide" />;
}
