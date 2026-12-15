import type { Metadata } from 'next';
import BlogsClient from '@/components/BlogsClient';
import { fetchStorefrontBlogs, fetchStorefrontSettings } from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { branding } = await fetchStorefrontSettings();
  return buildPageMetadata({
    path: '/blog',
    title: branding?.blogSeoTitle?.trim() || 'Blog & Formulation Dossiers',
    description:
      branding?.blogSeoDescription?.trim() ||
      'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.',
    branding,
  });
}

export default async function BlogsPage() {
  const [posts, { branding }] = await Promise.all([
    fetchStorefrontBlogs(),
    fetchStorefrontSettings(),
  ]);
  return <BlogsClient posts={posts} branding={branding} />;
}
