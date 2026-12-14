import FaqsClient from '@/components/FaqsClient';
import { fetchStorefrontFaqs, fetchStorefrontSettings } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function FaqsPage() {
  const [faqs, { branding }] = await Promise.all([
    fetchStorefrontFaqs(),
    fetchStorefrontSettings(),
  ]);
  return <FaqsClient faqs={faqs} branding={branding} />;
}
