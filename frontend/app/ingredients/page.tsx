import type { Metadata } from 'next';
import IngredientsClient from '@/components/IngredientsClient';
import { fetchStorefrontIngredients, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [{ pageConfig }, { branding }] = await Promise.all([
    fetchStorefrontIngredients(),
    fetchStorefrontSettings(),
  ]);
  return buildPageMetadata({
    path: '/ingredients',
    title: pageConfig?.metaTitle?.trim() || 'Featured Ingredients — Inside the Formula',
    description:
      pageConfig?.metaDescription?.trim() ||
      'Explore key actives across the Orelli Paris collection: 24K Colloidal Gold, SymWhite 377, Salmon PDRN, Retinol, Vitamin C, and Niacinamide.',
    imageUrl: pageConfig?.heroImageUrl,
    branding,
  });
}

export default async function IngredientsPage() {
  const { ingredients, pageConfig } = await fetchStorefrontIngredients();
  return <IngredientsClient ingredients={ingredients} pageConfig={pageConfig} />;
}
