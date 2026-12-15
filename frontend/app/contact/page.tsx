import type { Metadata } from 'next';
import ContactClient from '@/components/ContactClient';
import { fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { branding } = await fetchStorefrontSettings();
  return buildPageMetadata({
    path: '/contact',
    title: branding?.contactSeoTitle?.trim() || 'Contact Orelli Paris — Customer Care',
    description:
      branding?.contactSeoDescription?.trim() ||
      'Write to Orelli Paris for help choosing a formula, tracking an order, or speaking with the house about press and partnerships.',
    branding,
  });
}

export default async function ContactPage() {
  const { branding } = await fetchStorefrontSettings();
  return <ContactClient branding={branding} />;
}
