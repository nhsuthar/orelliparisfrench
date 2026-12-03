import type {
  BrandingSettings,
  ConcernsPageConfig,
  HomePageConfig,
  IngredientsPageConfig,
  NavigationSettings,
  PdpCopySettings,
  RitualsPageConfig,
  ShopPageConfig,
  StoreBlogPost,
  StoreCategory,
  StoreCmsPage,
  StoreConcern,
  StoreFaq,
  StoreIngredient,
  StoreProduct,
  StoreProductReview,
  StoreRitual,
} from './types';

function getBackendBaseUrl(): string {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://127.0.0.1:4000'
  ).replace(/\/$/, '');
}

async function fetchBackendJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}${path}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchStorefrontProducts(): Promise<StoreProduct[]> {
  const data = await fetchBackendJson<{ success: boolean; products?: StoreProduct[] }>(
    '/api/storefront/products'
  );
  return data?.success && Array.isArray(data.products) ? data.products : [];
}

export async function fetchStorefrontProduct(slug: string): Promise<{
  product: StoreProduct;
  ritual: StoreRitual | null;
  relatedProducts: StoreProduct[];
  reviews: StoreProductReview[];
} | null> {
  const data = await fetchBackendJson<{
    success: boolean;
    product?: StoreProduct;
    ritual?: StoreRitual | null;
    relatedProducts?: StoreProduct[];
    reviews?: StoreProductReview[];
  }>(`/api/storefront/products/${encodeURIComponent(slug)}`);
  if (!data?.success || !data.product) return null;
  return {
    product: data.product,
    ritual: data.ritual || null,
    relatedProducts: Array.isArray(data.relatedProducts) ? data.relatedProducts : [],
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
  };
}

export async function fetchStorefrontCategories(): Promise<StoreCategory[]> {
  const data = await fetchBackendJson<{ success: boolean; categories?: StoreCategory[] }>(
    '/api/storefront/categories'
  );
  return data?.success && Array.isArray(data.categories) ? data.categories : [];
}

export async function fetchStorefrontRituals(): Promise<StoreRitual[]> {
  const data = await fetchBackendJson<{ success: boolean; rituals?: StoreRitual[] }>(
    '/api/storefront/rituals'
  );
  return data?.success && Array.isArray(data.rituals) ? data.rituals : [];
}

export async function fetchStorefrontRitualsPage(): Promise<{
  rituals: StoreRitual[];
  pageConfig: RitualsPageConfig | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    rituals?: StoreRitual[];
    pageConfig?: RitualsPageConfig;
  }>('/api/storefront/rituals');
  return {
    rituals: data?.success && Array.isArray(data.rituals) ? data.rituals : [],
    pageConfig: data?.success && data.pageConfig ? data.pageConfig : null,
  };
}

export async function fetchStorefrontIngredients(): Promise<{
  ingredients: StoreIngredient[];
  pageConfig: IngredientsPageConfig | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    ingredients?: StoreIngredient[];
    pageConfig?: IngredientsPageConfig;
  }>('/api/storefront/ingredients');
  return {
    ingredients: data?.success && Array.isArray(data.ingredients) ? data.ingredients : [],
    pageConfig: data?.success && data.pageConfig ? data.pageConfig : null,
  };
}

export async function fetchStorefrontConcernsPage(): Promise<{
  concerns: StoreConcern[];
  pageConfig: ConcernsPageConfig | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    concerns?: StoreConcern[];
    pageConfig?: ConcernsPageConfig;
  }>('/api/storefront/concerns');
  return {
    concerns: data?.success && Array.isArray(data.concerns) ? data.concerns : [],
    pageConfig: data?.success && data.pageConfig ? data.pageConfig : null,
  };
}

export async function fetchStorefrontShopPage(): Promise<{
  products: StoreProduct[];
  categories: StoreCategory[];
  concerns: StoreConcern[];
  ingredients: StoreIngredient[];
  pageConfig: ShopPageConfig | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    products?: StoreProduct[];
    categories?: StoreCategory[];
    concerns?: StoreConcern[];
    ingredients?: StoreIngredient[];
    pageConfig?: ShopPageConfig;
  }>('/api/storefront/shop');
  return {
    products: data?.success && Array.isArray(data.products) ? data.products : [],
    categories: data?.success && Array.isArray(data.categories) ? data.categories : [],
    concerns: data?.success && Array.isArray(data.concerns) ? data.concerns : [],
    ingredients: data?.success && Array.isArray(data.ingredients) ? data.ingredients : [],
    pageConfig: data?.success && data.pageConfig ? data.pageConfig : null,
  };
}

export async function fetchStorefrontHomePage(): Promise<{
  products: StoreProduct[];
  categories: StoreCategory[];
  concerns: StoreConcern[];
  ingredients: StoreIngredient[];
  journalPosts: StoreBlogPost[];
  branding: BrandingSettings | null;
  pageConfig: HomePageConfig | null;
  pdpCopy: PdpCopySettings | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    products?: StoreProduct[];
    categories?: StoreCategory[];
    concerns?: StoreConcern[];
    ingredients?: StoreIngredient[];
    journalPosts?: StoreBlogPost[];
    branding?: BrandingSettings;
    pageConfig?: HomePageConfig;
    pdpCopy?: PdpCopySettings;
  }>('/api/storefront/home');
  return {
    products: data?.success && Array.isArray(data.products) ? data.products : [],
    categories: data?.success && Array.isArray(data.categories) ? data.categories : [],
    concerns: data?.success && Array.isArray(data.concerns) ? data.concerns : [],
    ingredients: data?.success && Array.isArray(data.ingredients) ? data.ingredients : [],
    journalPosts: data?.success && Array.isArray(data.journalPosts) ? data.journalPosts : [],
    branding: data?.success && data.branding ? data.branding : null,
    pageConfig: data?.success && data.pageConfig ? data.pageConfig : null,
    pdpCopy: data?.success && data.pdpCopy ? data.pdpCopy : null,
  };
}

export async function fetchStorefrontBlogs(): Promise<StoreBlogPost[]> {
  const data = await fetchBackendJson<{ success: boolean; posts?: StoreBlogPost[] }>(
    '/api/storefront/blogs'
  );
  return data?.success && Array.isArray(data.posts) ? data.posts : [];
}

export async function fetchStorefrontBlog(slug: string): Promise<{
  post: StoreBlogPost;
  relatedPosts: StoreBlogPost[];
} | null> {
  const data = await fetchBackendJson<{
    success: boolean;
    post?: StoreBlogPost;
    relatedPosts?: StoreBlogPost[];
  }>(`/api/storefront/blogs/${encodeURIComponent(slug)}`);
  if (!data?.success || !data.post) return null;
  return {
    post: data.post,
    relatedPosts: Array.isArray(data.relatedPosts) ? data.relatedPosts : [],
  };
}

export async function fetchStorefrontFaqs(): Promise<StoreFaq[]> {
  const data = await fetchBackendJson<{ success: boolean; faqs?: StoreFaq[] }>(
    '/api/storefront/faqs'
  );
  return data?.success && Array.isArray(data.faqs) ? data.faqs : [];
}

export async function fetchStorefrontCmsPages(): Promise<StoreCmsPage[]> {
  const data = await fetchBackendJson<{ success: boolean; pages?: StoreCmsPage[] }>(
    '/api/storefront/pages'
  );
  return data?.success && Array.isArray(data.pages) ? data.pages : [];
}

export async function fetchStorefrontCmsPage(slug: string): Promise<StoreCmsPage | null> {
  const data = await fetchBackendJson<{ success: boolean; page?: StoreCmsPage }>(
    `/api/storefront/pages/${encodeURIComponent(slug)}`
  );
  return data?.success && data.page ? data.page : null;
}

export interface PublicCheckoutConfig {
  freeShippingThreshold: number;
  standardShippingFee: number;
  codEnabled: boolean;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  currency: string;
}

export async function fetchStorefrontSettings(): Promise<{
  branding: BrandingSettings | null;
  navigation: NavigationSettings | null;
  pdpCopy: PdpCopySettings | null;
  checkoutConfig: PublicCheckoutConfig | null;
}> {
  const data = await fetchBackendJson<{
    success: boolean;
    branding?: BrandingSettings;
    navigation?: NavigationSettings;
    pdpCopy?: PdpCopySettings;
    checkoutConfig?: PublicCheckoutConfig;
  }>('/api/storefront/settings');
  return {
    branding: data?.success && data.branding ? data.branding : null,
    navigation: data?.success && data.navigation ? data.navigation : null,
    pdpCopy: data?.success && data.pdpCopy ? data.pdpCopy : null,
    checkoutConfig: data?.success && data.checkoutConfig ? data.checkoutConfig : null,
  };
}
