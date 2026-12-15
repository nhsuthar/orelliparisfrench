import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('about');
  return {
    title: page?.metaTitle || 'The House of Orelli Paris — About Us | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function AboutPage() {
  return <CmsPageRenderer slug="about" />;
}
