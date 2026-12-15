import { MetadataRoute } from 'next';
import {
  fetchStorefrontBlogs,
  fetchStorefrontCmsPages,
  fetchStorefrontProducts,
  fetchStorefrontRituals,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';
import { resolveSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ branding }, products, rituals, blogs, cmsPages] = await Promise.all([
    fetchStorefrontSettings(),
    fetchStorefrontProducts(),
    fetchStorefrontRituals(),
    fetchStorefrontBlogs(),
    fetchStorefrontCmsPages(),
  ]);
  const baseUrl = await resolveSiteUrl(branding?.siteUrl);
  const currentDate = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/rituals`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/ingredients`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/concerns`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/the-house-of-orelli-paris`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/heritage-and-responsibility`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/shipping-refund-policy`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms-conditions`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/affiliate-program`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: 0.95,
  }));

  const ritualRoutes: MetadataRoute.Sitemap = rituals.map((ritual) => ({
    url: `${baseUrl}/rituals#${ritual.slug}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const staticManagedSlugs = new Set([
    'about',
    'heritage',
    'privacy-policy',
    'terms',
    'shipping-returns',
    'the-house-of-orelli-paris',
    'heritage-and-responsibility',
    'terms-conditions',
    'shipping-refund-policy',
  ]);
  const cmsRoutes: MetadataRoute.Sitemap = cmsPages
    .filter((page) => !staticManagedSlugs.has(page.slug))
    .map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: page.updatedAt ? new Date(page.updatedAt) : currentDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  return [
    ...staticRoutes,
    ...productRoutes,
    ...ritualRoutes,
    ...blogRoutes,
    ...cmsRoutes,
  ];
}
