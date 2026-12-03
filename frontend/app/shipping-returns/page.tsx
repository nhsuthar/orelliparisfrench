import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchStorefrontCmsPage('shipping-returns');
  return {
    title: page?.metaTitle || 'Shipping & returns | ORELLI PARIS',
    description: page?.metaDescription,
  };
}

export default async function ShippingReturnsPage() {
  return <CmsPageRenderer slug="shipping-returns" />;
}
