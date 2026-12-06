import { MetadataRoute } from 'next';
import { fetchStorefrontSettings } from '@/lib/storefront-api';
import { resolveSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { branding } = await fetchStorefrontSettings();
  const baseUrl = await resolveSiteUrl(branding?.siteUrl);

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/account/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot', 'ClaudeBot', 'Applebot-Extended'],
        allow: ['/', '/shop', '/rituals', '/products/', '/blogs/', '/ingredients', '/about', '/faqs', '/llms.txt'],
        disallow: ['/admin/', '/api/', '/account/', '/checkout/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
