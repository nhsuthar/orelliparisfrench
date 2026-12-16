/** @type {import('next').NextConfig} */
const backendUrl = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');

const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'orelliparis.fr',
      },
      {
        protocol: 'https',
        hostname: 'www.orelliparis.fr',
      },
      {
        protocol: 'https',
        hostname: 'orelliparis.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/product/advanced-repair-ritual', destination: '/rituals', permanent: true },
      { source: '/product/tone-refinement-ritual', destination: '/rituals', permanent: true },
      { source: '/product/glass-skin-hydration-ritual', destination: '/rituals', permanent: true },
      { source: '/product/complete-day-night-ritual', destination: '/rituals', permanent: true },
      { source: '/category/:slug*', destination: '/blog', permanent: true },
      { source: '/product-category/:slug*', destination: '/concerns', permanent: true },
      { source: '/sitemap_index.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/post-sitemap.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/product-sitemap.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/page-sitemap.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/category-sitemap.xml', destination: '/sitemap.xml', permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
