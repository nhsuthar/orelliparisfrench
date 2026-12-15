import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import { fetchStorefrontHomePage } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { branding, pageConfig } = await fetchStorefrontHomePage();
  const storeName = branding?.storeName || 'ORELLI PARIS';
  return buildPageMetadata({
    path: '/',
    title: pageConfig?.metaTitle?.trim() || `${storeName} — Glow, the French Way.`,
    description:
      pageConfig?.metaDescription?.trim() ||
      'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
    imageUrl: pageConfig?.ogImageUrl?.trim() || branding?.defaultOgImageUrl,
    keywords: pageConfig?.metaKeywords,
    branding,
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const { products, categories, concerns, ingredients, journalPosts, branding, pageConfig, pdpCopy } =
    await fetchStorefrontHomePage();

  return (
    <HomeClient
      products={products}
      categories={categories}
      concerns={concerns}
      ingredients={ingredients}
      journalPosts={journalPosts}
      branding={branding}
      pageConfig={pageConfig}
      pdpCopy={pdpCopy}
    />
  );
}
