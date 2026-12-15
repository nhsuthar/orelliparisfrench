import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('privacy-policy'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/privacy-policy',
    title: page?.metaTitle || 'Privacy Policy',
    description: page?.metaDescription,
    branding,
  });
}

export default async function PrivacyPolicyPage() {
  return <CmsPageRenderer slug="privacy-policy" />;
}
