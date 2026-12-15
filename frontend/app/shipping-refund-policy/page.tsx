import type { Metadata } from 'next';
import CmsPageRenderer from '@/components/CmsPageRenderer';
import { fetchStorefrontCmsPage, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage('shipping-returns'),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/shipping-refund-policy',
    title: page?.metaTitle || 'Shipping & Refund Policy',
    description: page?.metaDescription,
    branding,
  });
}

export default async function ShippingReturnsPage() {
  return <CmsPageRenderer slug="shipping-returns" />;
}
