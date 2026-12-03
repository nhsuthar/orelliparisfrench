import { notFound } from 'next/navigation';
import {
  fetchStorefrontCmsPage,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';

interface Props {
  slug: string;
}

export default async function CmsPageRenderer({ slug }: Props) {
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage(slug),
    fetchStorefrontSettings(),
  ]);

  if (!page) {
    notFound();
  }

  const liveEmail = branding?.supportEmail || 'contact@orelliparis.com';
  const html = page.contentHtml.replaceAll('contact@orelliparis.com', liveEmail);

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
