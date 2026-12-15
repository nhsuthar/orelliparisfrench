import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('terms'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/terms-conditions',
    title: page?.metaTitle || 'Terms & Conditions',
    description: page?.metaDescription,
    branding,
  });
}

export default async function TermsPage() {
  return <CmsPageRenderer slug="terms" />;
}
