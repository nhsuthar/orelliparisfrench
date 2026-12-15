import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('about'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/the-house-of-orelli-paris',
    title: page?.metaTitle || 'The House of Orelli Paris — About Us',
    description: page?.metaDescription,
    branding,
  });
}

export default async function AboutPage() {
  return <CmsPageRenderer slug="about" />;
}
