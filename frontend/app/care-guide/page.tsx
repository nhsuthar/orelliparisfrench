import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('care-guide');
  return {
    title: page?.metaTitle || 'Care Guide — Caring for your skincare | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function CareGuidePage() {
  return <CmsPageRenderer slug="care-guide" />;
}
