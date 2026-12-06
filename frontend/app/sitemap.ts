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
      url: `${baseUrl}/blogs`,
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
      url: `${baseUrl}/faqs`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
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
    url: `${baseUrl}/blogs/${blog.slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const cmsRoutes: MetadataRoute.Sitemap = cmsPages.map((page) => ({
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
