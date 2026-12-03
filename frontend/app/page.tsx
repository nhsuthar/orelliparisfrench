import HomeClient from '@/components/HomeClient';
import { fetchStorefrontHomePage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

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
