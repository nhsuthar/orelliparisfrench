import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('privacy-policy');
  return {
    title: page?.metaTitle || 'Privacy policy | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function PrivacyPolicyPage() {
  return <CmsPageRenderer slug="privacy-policy" />;
}
