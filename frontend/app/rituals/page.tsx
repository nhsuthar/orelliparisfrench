import RitualsClient from '@/components/RitualsClient';
import { fetchStorefrontRitualsPage } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function RitualsPage() {
  const { rituals, pageConfig } = await fetchStorefrontRitualsPage();
  return <RitualsClient rituals={rituals} pageConfig={pageConfig} />;
}
