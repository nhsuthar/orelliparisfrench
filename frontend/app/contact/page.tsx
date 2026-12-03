import ContactClient from '@/components/ContactClient';
import { fetchStorefrontSettings } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const { branding } = await fetchStorefrontSettings();
  return <ContactClient branding={branding} />;
}
