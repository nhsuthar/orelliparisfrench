import IngredientsClient from '@/components/IngredientsClient';
import { fetchStorefrontIngredients } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function IngredientsPage() {
  const { ingredients, pageConfig } = await fetchStorefrontIngredients();
  return <IngredientsClient ingredients={ingredients} pageConfig={pageConfig} />;
}
