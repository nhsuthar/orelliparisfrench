import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('terms');
  return {
    title: page?.metaTitle || 'Terms & conditions | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function TermsPage() {
  return <CmsPageRenderer slug="terms" />;
}
