import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('heritage');
  return {
    title: page?.metaTitle || 'Heritage & Responsibility | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function HeritagePage() {
  return <CmsPageRenderer slug="heritage" />;
}
