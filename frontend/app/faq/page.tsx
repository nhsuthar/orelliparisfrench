import type { Metadata } from 'next';
import FaqsClient from '@/components/FaqsClient';
import { fetchStorefrontFaqs, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { branding } = await fetchStorefrontSettings();
  return buildPageMetadata({
    path: '/faq',
    title: branding?.faqSeoTitle?.trim() || 'Questions About Orelli Paris — FAQs',
    description:
      branding?.faqSeoDescription?.trim() ||
      'Guidance on choosing an Orelli Paris formula, placing an order, delivery timelines, and caring for your skincare.',
    branding,
  });
}

export default async function FaqsPage() {
  const [faqs, { branding }] = await Promise.all([
    fetchStorefrontFaqs(),
    fetchStorefrontSettings(),
  ]);
  return <FaqsClient faqs={faqs} branding={branding} />;
}
