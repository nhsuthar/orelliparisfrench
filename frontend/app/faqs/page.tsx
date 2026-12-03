import FaqsClient from '@/components/FaqsClient';
import { fetchStorefrontFaqs } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function FaqsPage() {
  const faqs = await fetchStorefrontFaqs();
  return <FaqsClient faqs={faqs} />;
}
