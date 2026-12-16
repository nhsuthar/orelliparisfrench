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
        disallow: ['/admin/', '/api/', '/my-account/', '/checkout/', '/order-confirmation/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot', 'ClaudeBot', 'Applebot-Extended'],
        allow: ['/', '/shop', '/rituals', '/product/', '/blog/', '/ingredients', '/the-house-of-orelli-paris', '/heritage-and-responsibility', '/faq', '/llms.txt'],
        disallow: ['/admin/', '/api/', '/my-account/', '/checkout/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
