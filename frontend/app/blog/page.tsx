import BlogsClient from '@/components/BlogsClient';
import { fetchStorefrontBlogs, fetchStorefrontSettings } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const [posts, { branding }] = await Promise.all([
    fetchStorefrontBlogs(),
    fetchStorefrontSettings(),
  ]);
  return <BlogsClient posts={posts} branding={branding} />;
}
