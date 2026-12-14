import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mysql, { ResultSetHeader } from 'mysql2/promise';

const WP_API_BASE = (process.env.WP_API_BASE || 'https://orelliparis.com').replace(/\/$/, '');
const UPLOADS_SUBDIR = 'wp-blogs';
const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads', UPLOADS_SUBDIR);

const PRODUCT_SLUG_MAP: Record<string, string> = {
  'pdrn-collagen-jelly-cream': 'jelly-cream',
  'vitamin-c-niacinamide-cream': 'vitc-cream',
  'retinol-collagen': 'retinol-collagen',
  '377-tone-and-dark-spot-corrector': 'spot-corrector',
  '24k-gold-radiance-elixir-15-in-1-advanced-serum': 'gold-elixir',
  'pdrn-bio-collagen-x-pink-vita-repair-mask': 'collagen-mask',
};

interface WpPost {
  id: number;
  date: string;
  date_gmt?: string;
  slug: string;
  status: string;
  link: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url?: string }>;
    'wp:term'?: Array<Array<{ name?: string; slug?: string; taxonomy?: string }>>;
  };
}

function decodeHtmlEntities(input: string): string {
  const named: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#039;': "'",
    '&apos;': "'",
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&rdquo;': '”',
    '&ldquo;': '“',
    '&ndash;': '–',
    '&mdash;': '—',
    '&hellip;': '…',
    '&nbsp;': ' ',
  };

  return input
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&(?:amp|lt|gt|quot|#039|apos|rsquo|lsquo|rdquo|ldquo|ndash|mdash|hellip|nbsp);/g, (m) => named[m] ?? m);
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function estimateReadTime(text: string): string {
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const mins = Math.max(2, Math.round(words / 200));
  return `${mins} min read`;
}

function buildLocalFilename(remoteUrl: string): string {
  const parsed = new URL(remoteUrl);
  const pathParts = parsed.pathname.split('/').filter(Boolean);
  const rawBase = pathParts[pathParts.length - 1] || 'image.jpg';
  const safeBase = rawBase.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uploadsIdx = pathParts.indexOf('uploads');
  const prefixParts =
    uploadsIdx >= 0 && pathParts.length > uploadsIdx + 3
      ? `${pathParts[uploadsIdx + 1]}-${pathParts[uploadsIdx + 2]}`
      : crypto.createHash('md5').update(parsed.pathname).digest('hex').slice(0, 8);
  const combined = `${prefixParts}-${safeBase}`;
  if (combined.length <= 160) return combined;
  const ext = path.extname(safeBase) || '.jpg';
  const hash = crypto.createHash('md5').update(parsed.pathname).digest('hex').slice(0, 12);
  return `${prefixParts}-${hash}${ext}`;
}

const downloadedCache = new Map<string, string>();

async function localizeMediaUrl(remoteUrl: string): Promise<string> {
  const cleanUrl = remoteUrl.split('#')[0].trim();
  if (!cleanUrl.startsWith('http')) return cleanUrl;
  const cached = downloadedCache.get(cleanUrl);
  if (cached) return cached;

  try {
    const filename = buildLocalFilename(cleanUrl);
    const localAbs = path.join(UPLOAD_ROOT, filename);
    const publicUrl = `/uploads/${UPLOADS_SUBDIR}/${filename}`;

    if (fs.existsSync(localAbs) && fs.statSync(localAbs).size > 0) {
      downloadedCache.set(cleanUrl, publicUrl);
      return publicUrl;
    }

    const res = await fetch(cleanUrl);
    if (!res.ok) {
      console.warn(`  [warn] media HTTP ${res.status}: ${cleanUrl}`);
      return cleanUrl;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) return cleanUrl;
    fs.writeFileSync(localAbs, buf);
    downloadedCache.set(cleanUrl, publicUrl);
    return publicUrl;
  } catch (err: any) {
    console.warn(`  [warn] failed downloading ${cleanUrl}: ${err?.message || err}`);
    return cleanUrl;
  }
}

async function fetchAllWordPressPosts(): Promise<WpPost[]> {
  const all: WpPost[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const url = `${WP_API_BASE}/wp-json/wp/v2/posts?per_page=50&page=${page}&_embed`;
    console.log(`Fetching ${url}...`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`WordPress REST API error on page ${page}: HTTP ${res.status}`);
    }
    const headerPages = Number(res.headers.get('x-wp-totalpages') || '1');
    if (Number.isFinite(headerPages) && headerPages > 0) {
      totalPages = headerPages;
    }
    const batch = (await res.json()) as WpPost[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    page += 1;
  }

  return all;
}

function rewriteInternalLinks(html: string, importedSlugs: Set<string>): string {
  return html.replace(
    /href=(["'])https?:\/\/(?:www\.)?orelliparis\.com\/([^"'?#]*?)\/?([?#][^"']*)?\1/gi,
    (_m, quote, rawPath, suffix = '') => {
      const cleanPath = String(rawPath || '').replace(/^\/+|\/+$/g, '');
      if (!cleanPath) return `href=${quote}/${suffix}${quote}`;

      if (cleanPath.startsWith('product/')) {
        const oldProdSlug = cleanPath.slice('product/'.length).split('/')[0];
        if (oldProdSlug.includes('ritual')) {
          return `href=${quote}/rituals${suffix}${quote}`;
        }
        const mappedProd = PRODUCT_SLUG_MAP[oldProdSlug] || oldProdSlug;
        return `href=${quote}/products/${mappedProd}${suffix}${quote}`;
      }

      if (cleanPath === 'shop') return `href=${quote}/shop${suffix}${quote}`;
      if (cleanPath === 'faq') return `href=${quote}/faqs${suffix}${quote}`;
      if (cleanPath === 'blog') return `href=${quote}/blogs${suffix}${quote}`;
      if (cleanPath === 'contact') return `href=${quote}/contact${suffix}${quote}`;
      if (cleanPath === 'shipping-refund-policy') return `href=${quote}/shipping-returns${suffix}${quote}`;
      if (cleanPath === 'terms-conditions') return `href=${quote}/terms${suffix}${quote}`;
      if (cleanPath === 'privacy-policy') return `href=${quote}/privacy-policy${suffix}${quote}`;

      const topSlug = cleanPath.split('/')[0];
      if (importedSlugs.has(topSlug)) {
        return `href=${quote}/blogs/${topSlug}${suffix}${quote}`;
      }
      return `href=${quote}/${cleanPath}${suffix}${quote}`;
    }
  );
}

async function localizeInlineImages(html: string): Promise<string> {
  // Strip srcset/sizes pointing to external WP thumbnails so local src is always used cleanly
  let cleaned = html
    .replace(/\s+srcset=(["'])[^"']*orelliparis\.com\/wp-content\/[^"']*\1/gi, '')
    .replace(/\s+sizes=(["'])[^"']*\1/gi, '');

  const matches = [
    ...cleaned.matchAll(/https?:\/\/(?:www\.)?orelliparis\.com\/wp-content\/uploads\/[^\s"'<>)]+/gi),
  ];
  const uniqueUrls = Array.from(new Set(matches.map((m) => m[0])));
  for (const remoteUrl of uniqueUrls) {
    const localUrl = await localizeMediaUrl(remoteUrl);
    if (localUrl !== remoteUrl) {
      cleaned = cleaned.split(remoteUrl).join(localUrl);
    }
  }
  return cleaned;
}

async function run() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('DATABASE_URL environment variable is required to import blog posts.');
  }

  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  const pool = mysql.createPool(dbUrl);

  try {
    const wpPosts = await fetchAllWordPressPosts();
    console.log(`Fetched ${wpPosts.length} WordPress posts.`);

    const importedSlugs = new Set(
      wpPosts.map((p) => String(p.slug || '').trim().slice(0, 150)).filter(Boolean)
    );

    let insertedOrUpdated = 0;

    for (let i = 0; i < wpPosts.length; i++) {
      const wp = wpPosts[i];
      const slug = String(wp.slug || '').trim().slice(0, 150);
      if (!slug) continue;

      const title = decodeHtmlEntities(wp.title?.rendered || slug).trim().slice(0, 255);
      const rawTerms = wp._embedded?.['wp:term']?.[0] || [];
      const rawCat = rawTerms[0]?.name ? decodeHtmlEntities(rawTerms[0].name).trim() : 'Skincare Science';
      const category = (rawCat || 'Skincare Science').slice(0, 80);

      const rawHtml = wp.content?.rendered || '';
      const plainBody = stripTags(rawHtml);
      const readTime = estimateReadTime(plainBody).slice(0, 20);
      const displayDate = formatDisplayDate(wp.date).slice(0, 50);

      const rawExcerpt = stripTags(wp.excerpt?.rendered || '');
      const excerpt =
        rawExcerpt ||
        (plainBody.length > 220 ? `${plainBody.slice(0, 217).trim()}...` : plainBody);

      const remoteCover = wp._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
      const coverImageUrl = remoteCover
        ? (await localizeMediaUrl(remoteCover)).slice(0, 500)
        : '/assets/blog-retinol-vs-antiageing.png';

      let contentHtml = await localizeInlineImages(rawHtml);
      contentHtml = rewriteInternalLinks(contentHtml, importedSlugs);

      const publishedAt = new Date(wp.date_gmt ? `${wp.date_gmt}Z` : wp.date);
      const safePublishedAt = Number.isNaN(publishedAt.getTime()) ? new Date() : publishedAt;

      await pool.query<ResultSetHeader>(
        `INSERT INTO blog_posts
           (slug, title, category, read_time, date, cover_image_url, excerpt, content_html, is_published, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           category = VALUES(category),
           read_time = VALUES(read_time),
           date = VALUES(date),
           cover_image_url = VALUES(cover_image_url),
           excerpt = VALUES(excerpt),
           content_html = VALUES(content_html),
           is_published = VALUES(is_published),
           published_at = VALUES(published_at)`,
        [
          slug,
          title,
          category,
          readTime,
          displayDate,
          coverImageUrl,
          excerpt,
          contentHtml,
          wp.status === 'publish' ? 1 : 0,
          safePublishedAt,
        ]
      );

      insertedOrUpdated += 1;
      if ((i + 1) % 10 === 0 || i + 1 === wpPosts.length) {
        console.log(`Processed ${i + 1}/${wpPosts.length} posts (${slug})`);
      }
    }

    const [countRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM blog_posts WHERE is_published = 1`
    );
    console.log(
      `Done! Upserted ${insertedOrUpdated} WordPress posts. Total published rows in blog_posts: ${countRows[0]?.total}. Images cached in ${UPLOAD_ROOT}.`
    );
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});
