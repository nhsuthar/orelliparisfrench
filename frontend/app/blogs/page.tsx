import BlogsClient from '@/components/BlogsClient';
import { fetchStorefrontBlogs } from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const posts = await fetchStorefrontBlogs();
  return <BlogsClient posts={posts} />;
}
