export interface LiveInstagramPost {
  imageUrl: string;
  caption?: string;
  permalink?: string;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
let cache: { key: string; posts: LiveInstagramPost[]; expiresAt: number } | null = null;

async function fetchWithTimeout(url: string, timeoutMs = 4000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveInstagramPosts(
  feedJsonUrl?: string,
  accessToken?: string,
  accountId?: string
): Promise<LiveInstagramPost[]> {
  const jsonUrl = (feedJsonUrl || process.env.INSTAGRAM_FEED_JSON_URL || '').trim();
  const token = (accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const igAccountId = (accountId || process.env.INSTAGRAM_ACCOUNT_ID || '').trim();
  if (!jsonUrl && !token) return [];

  const cacheKey = `${jsonUrl}|${igAccountId}|${token.slice(0, 12)}`;
  if (cache && cache.key === cacheKey && Date.now() < cache.expiresAt) {
    return cache.posts;
  }

  let posts: LiveInstagramPost[] = [];

  try {
    if (jsonUrl) {
      const res = await fetchWithTimeout(jsonUrl);
      if (res.ok) {
        const data: any = await res.json();
        const rawList = Array.isArray(data) ? data : Array.isArray(data?.posts) ? data.posts : [];
        posts = rawList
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
      }
    } else if (token) {
      const apiUrl = igAccountId
        ? `https://graph.facebook.com/v21.0/${encodeURIComponent(igAccountId)}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`
        : `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`;
      const res = await fetchWithTimeout(apiUrl);
      if (res.ok) {
        const data: any = await res.json();
        const rawList = Array.isArray(data?.data) ? data.data : [];
        posts = rawList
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
    }
  } catch {
    // Gracefully fall back to curated posts on timeout or API error
    return cache?.key === cacheKey ? cache.posts : [];
  }

  if (posts.length > 0) {
    cache = { key: cacheKey, posts, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return posts;
}
