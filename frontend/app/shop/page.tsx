import ShopClient from '@/components/ShopClient';
import { fetchStorefrontShopPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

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
