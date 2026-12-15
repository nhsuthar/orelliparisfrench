import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  fetchStorefrontBlog,
  fetchStorefrontCmsPage,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [page, { branding }] = await Promise.all([
    fetchStorefrontCmsPage(slug),
    fetchStorefrontSettings(),
  ]);
  if (!page) {
    return {
      title: 'Page Not Found | ORELLI PARIS',
    };
  }
  return buildPageMetadata({
    path: `/${page.slug}`,
    title: page.metaTitle || page.title,
    description: page.metaDescription,
    branding,
  });
}

export default async function DynamicCmsPage({ params }: Props) {
  const { slug } = await params;
  const [page, blogResult, { branding }] = await Promise.all([
    fetchStorefrontCmsPage(slug),
    fetchStorefrontBlog(slug),
    fetchStorefrontSettings(),
  ]);

  if (!page) {
    if (blogResult?.post) {
      permanentRedirect(`/blog/${blogResult.post.slug}`);
    }
    notFound();
  }

  const cmsEyebrow = branding?.cmsPageEyebrow ?? 'Orelli Paris · Atelier';

  return (
    <main>
      <section className="faq-hero">
        <div className="hero-inner">
          {cmsEyebrow.trim() && <div className="eyebrow">{cmsEyebrow}</div>}
          <h1>{page.title}</h1>
          {page.metaDescription && <p className="hero-sub">{page.metaDescription}</p>}
        </div>
      </section>

      <div className="faq-container" style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 1.5rem 5rem' }}>
        <div
          className="article-body-wrap"
          dangerouslySetInnerHTML={{ __html: page.contentHtml }}
        />

        <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(0,7,49,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <Link href="/shop" className="btn btn-dark">
            Explore the collection →
          </Link>
          <Link href="/" style={{ fontSize: '0.85rem', color: '#000731', textDecoration: 'underline' }}>
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
