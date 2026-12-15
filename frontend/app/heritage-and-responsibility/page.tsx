import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('heritage'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/heritage-and-responsibility',
    title: page?.metaTitle || 'Heritage & Responsibility',
    description: page?.metaDescription,
    branding,
  });
}

export default async function HeritagePage() {
  return <CmsPageRenderer slug="heritage" />;
}
