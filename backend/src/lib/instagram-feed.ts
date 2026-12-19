export interface LiveInstagramPost {
  imageUrl: string;
  caption?: string;
  permalink?: string;
}

export interface InstagramFetchResult {
  posts: LiveInstagramPost[];
  source: 'json' | 'facebook_graph' | 'instagram_graph' | 'none';
  error?: string;
  status?: number;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
let cache: { key: string; posts: LiveInstagramPost[]; expiresAt: number } | null = null;

export function clearInstagramFeedCache(): void {
  cache = null;
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function mapGraphMediaItems(rawList: any[]): LiveInstagramPost[] {
  return rawList
    .map((item: any): LiveInstagramPost | null => {
      const imageUrl =
        item?.media_type === 'VIDEO'
          ? item?.thumbnail_url || item?.media_url || ''
          : item?.media_url || item?.thumbnail_url || '';
      if (!imageUrl) return null;
      return {
        imageUrl,
        caption: typeof item?.caption === 'string' ? item.caption : undefined,
        permalink: typeof item?.permalink === 'string' ? item.permalink : undefined,
      };
    })
    .filter((p: LiveInstagramPost | null): p is LiveInstagramPost => Boolean(p))
    .slice(0, 8);
}

export async function fetchLiveInstagramPostsWithDiagnostics(
  feedJsonUrl?: string,
  accessToken?: string,
  accountId?: string,
  options?: { bypassCache?: boolean }
): Promise<InstagramFetchResult> {
  const jsonUrl = (feedJsonUrl || process.env.INSTAGRAM_FEED_JSON_URL || '').trim();
  const token = (accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const igAccountId = (accountId || process.env.INSTAGRAM_ACCOUNT_ID || '').trim();
  if (!jsonUrl && !token) {
    return { posts: [], source: 'none', error: 'No Instagram feed URL or access token configured.' };
  }

  const cacheKey = `${jsonUrl}|${igAccountId}|${token}`;
  if (!options?.bypassCache && cache && cache.key === cacheKey && Date.now() < cache.expiresAt) {
    return {
      posts: cache.posts,
      source: jsonUrl ? 'json' : igAccountId ? 'facebook_graph' : 'instagram_graph',
    };
  }

  let lastError: string | undefined;
  let lastStatus: number | undefined;

  if (jsonUrl) {
    try {
      const res = await fetchWithTimeout(jsonUrl);
      lastStatus = res.status;
      if (res.ok) {
        const data: any = await res.json();
        const rawList = Array.isArray(data) ? data : Array.isArray(data?.posts) ? data.posts : [];
        const posts = rawList
          .map((item: any): LiveInstagramPost | null => {
            const imageUrl =
              item?.sizes?.medium?.mediaUrl ||
              item?.sizes?.large?.mediaUrl ||
              item?.thumbnailUrl ||
              item?.mediaUrl ||
              item?.media_url ||
              '';
            if (!imageUrl) return null;
            return {
              imageUrl,
              caption: typeof item?.caption === 'string' ? item.caption : undefined,
              permalink: typeof item?.permalink === 'string' ? item.permalink : undefined,
            };
          })
          .filter((p: LiveInstagramPost | null): p is LiveInstagramPost => Boolean(p))
          .slice(0, 8);

        if (posts.length > 0) {
          cache = { key: cacheKey, posts, expiresAt: Date.now() + CACHE_TTL_MS };
          return { posts, source: 'json', status: res.status };
        }
        lastError = 'Feed JSON URL returned 0 posts.';
      } else {
        lastError = `Feed JSON URL returned HTTP ${res.status}.`;
        console.warn('[InstagramFeed]', lastError);
      }
    } catch (err: any) {
      lastError = err?.message || 'Feed JSON URL request failed.';
      console.warn('[InstagramFeed] JSON fetch error:', lastError);
    }
  }

  if (token) {
    if (!igAccountId && token.startsWith('EAA')) {
      lastError = 'Instagram Account ID is required when using an EAA... Meta Graph token.';
      console.warn('[InstagramFeed]', lastError);
      return { posts: [], source: 'facebook_graph', error: lastError };
    }

    const source = igAccountId ? 'facebook_graph' : 'instagram_graph';
    const apiUrl = igAccountId
      ? `https://graph.facebook.com/v21.0/${encodeURIComponent(igAccountId)}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`
      : `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`;

    try {
      const res = await fetchWithTimeout(apiUrl);
      lastStatus = res.status;
      const data: any = await res.json().catch(() => ({}));
      if (res.ok) {
        const rawList = Array.isArray(data?.data) ? data.data : [];
        const posts = mapGraphMediaItems(rawList);
        if (posts.length > 0) {
          cache = { key: cacheKey, posts, expiresAt: Date.now() + CACHE_TTL_MS };
          return { posts, source, status: res.status };
        }
        lastError = 'Graph API returned 0 media items with image/thumbnail URLs.';
        console.warn('[InstagramFeed]', lastError);
      } else {
        lastError =
          data?.error?.message || `Graph API returned HTTP ${res.status}.`;
        console.warn('[InstagramFeed] Graph API error:', res.status, lastError);
      }
    } catch (err: any) {
      lastError = err?.message || 'Graph API request failed.';
      console.warn('[InstagramFeed] Graph fetch error:', lastError);
    }

    return { posts: [], source, status: lastStatus, error: lastError };
  }

  return { posts: [], source: jsonUrl ? 'json' : 'none', status: lastStatus, error: lastError };
}

export async function fetchLiveInstagramPosts(
  feedJsonUrl?: string,
  accessToken?: string,
  accountId?: string
): Promise<LiveInstagramPost[]> {
  const result = await fetchLiveInstagramPostsWithDiagnostics(feedJsonUrl, accessToken, accountId);
  if (result.posts.length > 0) return result.posts;
  const cacheKey = `${(feedJsonUrl || process.env.INSTAGRAM_FEED_JSON_URL || '').trim()}|${(accountId || process.env.INSTAGRAM_ACCOUNT_ID || '').trim()}|${(accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim()}`;
  return cache?.key === cacheKey ? cache.posts : [];
}
