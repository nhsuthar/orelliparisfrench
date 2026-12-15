import type { Metadata } from 'next';
import ShopClient from '@/components/ShopClient';
import { fetchStorefrontSettings, fetchStorefrontShopPage } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [{ pageConfig }, { branding }] = await Promise.all([
    fetchStorefrontShopPage(),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/shop',
    title: pageConfig?.metaTitle?.trim() || 'Shop The Paris Collection — Skincare & Serums',
    description:
      pageConfig?.metaDescription?.trim() ||
      'Explore Orelli Paris serums, dark spot correctors, PDRN jelly cream, retinol collagen, and collagen sheet masks formulated in France.',
    branding,
  });
}

export default async function ShopPage() {
  const { products, categories, concerns, ingredients, pageConfig } =
    await fetchStorefrontShopPage();
  return (
    <ShopClient
      products={products}
      categories={categories}
      concerns={concerns}
      ingredients={ingredients}
      pageConfig={pageConfig}
    />
  );
}
