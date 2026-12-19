export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
  type: 'PRODUCT_TYPE' | 'CONCERN' | 'INGREDIENT';
  description?: string;
  bannerImage?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  formulaNumber: string;
  subtitle: string;
  description: string;
  insideFormula?: string;
  howToUse: string;
  fullIngredients: string;
  packagingDelivery?: string;
  highlightBadges?: string[];
  keyActives: Array<{ name: string; benefit: string; percentage?: string }>;
  volume: string;
  basePrice: number;
  comparePrice?: number;
  sku: string;
  stockQuantity: number;
  lowStockThreshold?: number;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  categorySlug: string;
  categoryName: string;
  concern: string;
  concernSlugs?: string[];
  ingredientSlugs?: string[];
  imageUrl: string;
  gallery?: string[];
  featureImage1Url?: string;
  featureImage2Url?: string;
  videoUrl?: string;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreCmsPage {
  id: string;
  slug: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  contentHtml: string;
  isPublished: boolean;
  updatedAt: string;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    id: string | number;
    name: string;
    slug: string;
    formula?: string;
    unitPrice: number;
    quantity: number;
    total: number;
    imageUrl?: string;
  }>;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: 'AWAITING_PAYMENT' | 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  orderStatus: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  shiprocketAwb?: string;
  shiprocketCourier?: string;
  trackingStatus?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    id: number | string;
    name: string;
    slug: string;
    formula?: string;
    unitPrice: number;
    quantity: number;
    total: number;
    imageUrl?: string;
  }>;
  subtotal: number;
  discount?: number;
  shippingFee: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: 'AWAITING_PAYMENT' | 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  fulfillmentStatus: 'UNFULFILLED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  shiprocketAwb?: string;
  shiprocketCourier?: string;
  trackingStatus?: string;
  affiliateId?: number;
  affiliateCode?: string;
  createdAt: string;
}

export interface AffiliateRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  code: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
  commissionRate: number;
  customerDiscountRate: number;
  channelUrl?: string;
  upiId?: string;
  bankDetails?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AffiliateCommissionRecord {
  id: number;
  affiliateId: number;
  orderId: number;
  orderNumber: string;
  orderAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'PENDING' | 'APPROVED' | 'CANCELLED' | 'PAID';
  payoutId?: number | null;
  createdAt: string;
  approvedAt?: string | null;
}

export interface AffiliatePayoutRecord {
  id: number;
  affiliateId: number;
  amount: number;
  paymentMethod: string;
  referenceId: string;
  notes?: string;
  paidAt: string;
}

export interface StoreCustomer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  skinConcern?: string;
  totalOrders: number;
  totalSpent: number;
  address?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface PaymentGatewaySettings {
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  razorpayWebhookSecret: string;
  currency: string;
  isTestMode: boolean;
  codEnabled: boolean;
}

export interface ShiprocketSettings {
  email: string;
  password: string;
  token: string;
  pickupPincode: string;
  defaultWarehouse: string;
  preferredCourier: string;
  autoGenerateAwb: boolean;
  freeShippingThreshold: number;
  standardShippingFee: number;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  isExternal?: boolean;
  sortOrder: number;
}

export interface NavigationSettings {
  headerMenu: MenuItem[];
  footerDiscoverMenu: MenuItem[];
  footerAssistanceMenu: MenuItem[];
}

export interface BrandingSettings {
  storeName: string;
  tagline: string;
  siteUrl?: string;
  logoUrl: string;
  faviconUrl: string;
  announcementText: string;
  announcementActive: boolean;
  supportEmail: string;
  supportPhone: string;
  addressLine: string;
  socialInstagram: string;
  socialFacebook: string;
  socialLinkedin: string;
  blogsHeroEyebrow?: string;
  blogsHeroHeading?: string;
  blogsHeroSubtitle?: string;
  blogsNewsletterEyebrow?: string;
  blogsNewsletterHeading?: string;
  blogsNewsletterSubtitle?: string;
  blogDetailSolutionsEyebrow?: string;
  blogDetailSolutionsHeading?: string;
  blogDetailRelatedEyebrow?: string;
  blogDetailRelatedHeading?: string;
  contactEyebrow?: string;
  contactHeading?: string;
  contactSubtitle?: string;
  contactFormHeading?: string;
  faqsEyebrow?: string;
  faqsHeading?: string;
  faqsSubtitle?: string;
  cmsPageEyebrow?: string;
  orderConfirmationEyebrow?: string;
  defaultOgImageUrl?: string;
  blogSeoTitle?: string;
  blogSeoDescription?: string;
  faqSeoTitle?: string;
  faqSeoDescription?: string;
  contactSeoTitle?: string;
  contactSeoDescription?: string;
  affiliateSeoTitle?: string;
  affiliateSeoDescription?: string;
  gaMeasurementId?: string;
  gtmContainerId?: string;
  metaPixelId?: string;
  googleSiteVerification?: string;
}

export interface AdminCredentials {
  email: string;
  passwordHashOrPlain: string;
}

export interface StoreRitualItem {
  productId: string;
  slug: string;
  name: string;
  formulaNumber: string;
  volume: string;
  basePrice: number;
  comparePrice?: number;
  imageUrl: string;
  quantity: number;
}

export interface StoreRitual {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  imageUrl: string;
  editorialImageUrl?: string;
  bundlePrice: number;
  originalTotalPrice: number;
  savingsAmount: number;
  filterCategory: string;
  isActive: boolean;
  items: StoreRitualItem[];
}

export interface StoreBlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  coverImageUrl: string;
  excerpt: string;
  contentHtml: string;
  isPublished: boolean;
  publishedAt: string;
}

export interface StoreFaq {
  id: string;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface VideoPlaybackSettings {
  showControls: boolean;
  showMuteButton: boolean;
  autoplay: boolean;
  autoplayAudio: boolean;
}

export interface PdpCopySettings {
  originBadgeText: string;
  deliveryPerkTitle: string;
  deliveryPerkText: string;
  assistancePerkTitle: string;
  assistanceLinkLabel: string;
  assistanceSuffixText: string;
  trustSeal1: string;
  trustSeal2: string;
  trustSeal3: string;
  defaultPackagingDelivery: string;
  ritualEyebrowPrefix?: string;
  ritualSectionTitle?: string;
  faqEyebrow?: string;
  faqSectionTitle?: string;
  reviewsEyebrow?: string;
  reviewsSectionTitle?: string;
  formulationStandards?: Array<{ icon: string; label: string; isActive?: boolean }>;
  productVideoOptions?: VideoPlaybackSettings;
}

export interface StoreProductReview {
  id: string;
  productId: string;
  productSlug?: string;
  productName?: string;
  reviewerName: string;
  reviewerEmail?: string;
  rating: number;
  title?: string;
  comment: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt: string;
}

export interface StoreContactInquiry {
  id: string;
  fullName: string;
  email: string;
  orderNumber?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreIngredient {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  badge: string;
  inci: string;
  description: string;
  placeInFormula: string;
  formulation: string;
  ctaLabel: string;
  ctaHref: string;
  showInShopFilter?: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface IngredientsPageConfig {
  eyebrow: string;
  heading: string;
  headingEmphasis: string;
  subtitle: string;
  heroImageUrl?: string;
  allTabLabel?: string;
  filterTabs?: Array<{ slug: string; label: string; isActive?: boolean }>;
  closingEyebrow: string;
  closingHeading: string;
  closingBody: string;
  closingCtaLabel: string;
  closingCtaHref: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface RitualsPageConfig {
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  heroImageUrl?: string;
  allTabLabel: string;
  filterTabs?: Array<{ value: string; label: string; isActive?: boolean }>;
  insideTitleLabel: string;
  exploreLabel: string;
  addToBagLabel: string;
  buyNowLabel: string;
  guidanceEyebrow: string;
  guidanceHeading: string;
  guidanceBody: string;
  guidanceCtaLabel: string;
  guidanceCtaHref: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface StoreConcern {
  id: string;
  slug: string;
  tag: string;
  title: string;
  description: string;
  imageUrl: string;
  leadProductSlug: string;
  leadProductName: string;
  ctaLabel: string;
  ctaHref: string;
  showInShopFilter: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface ConcernsPageConfig {
  breadcrumbHomeLabel: string;
  breadcrumbCurrentLabel: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  heroImageUrl?: string;
  leadFormulaLabel: string;
  bottomCtaLabel: string;
  bottomCtaHref: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ShopPageConfig {
  breadcrumbHomeLabel: string;
  breadcrumbCurrentLabel: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  sidebarTitle: string;
  clearFiltersLabel: string;
  showCategoryFilter: boolean;
  categoryFilterTitle: string;
  showConcernFilter: boolean;
  concernFilterTitle: string;
  showIngredientFilter: boolean;
  ingredientFilterTitle: string;
  collectionCountLabel: string;
  emptyHeading: string;
  emptyBody: string;
  editorialPairEyebrow?: string;
  editorialPairHeading?: string;
  editorialPairLeftImageUrl?: string;
  editorialPairRightImageUrl?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface HomePageConfig {
  heroVideoUrl: string;
  heroPosterUrl: string;
  heroVideoOptions?: VideoPlaybackSettings;
  heroHeading: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  concernsEyebrow: string;
  concernsHeading: string;
  concernsSubtitle: string;
  collectionEyebrow: string;
  collectionHeading: string;
  collectionSubtitle: string;
  collectionAllTabLabel: string;
  collectionAddToBagLabel: string;
  openingBannerLeftImageUrl?: string;
  openingBannerEyebrow?: string;
  openingBannerHeading?: string;
  openingBannerBody?: string;
  openingBannerCtaLabel?: string;
  openingBannerCtaHref?: string;
  storyImageUrl: string;
  editorialPairEyebrow?: string;
  editorialPairHeading?: string;
  editorialPairLeftImageUrl?: string;
  editorialPairRightImageUrl?: string;
  editorialRow1Eyebrow?: string;
  editorialRow1Heading?: string;
  editorialRow1Body?: string;
  editorialRow1CtaLabel?: string;
  editorialRow1CtaHref?: string;
  editorialRow2Eyebrow?: string;
  editorialRow2Heading?: string;
  editorialRow2Body?: string;
  editorialRow2CtaLabel?: string;
  editorialRow2CtaHref?: string;
  storyEyebrow: string;
  storyHeading: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyCtaLabel: string;
  storyCtaHref: string;
  ingredientsImageUrl: string;
  ingredientsEyebrow: string;
  ingredientsHeading: string;
  ingredientsSubtitle: string;
  ingredientsCtaLabel: string;
  ingredientsCtaHref: string;
  ritualVideoUrl: string;
  ritualPosterUrl: string;
  ritualVideoOptions?: VideoPlaybackSettings;
  ritualBadgeText: string;
  ritualEyebrow: string;
  ritualHeading: string;
  ritualBody: string;
  ritualCtaLabel: string;
  ritualCtaHref: string;
  campaignPairEyebrow?: string;
  campaignPairHeading?: string;
  campaignPairLeftImageUrl?: string;
  campaignPairRightImageUrl?: string;
  campaignRow1Eyebrow?: string;
  campaignRow1Heading?: string;
  campaignRow1Body?: string;
  campaignRow1CtaLabel?: string;
  campaignRow1CtaHref?: string;
  campaignRow2Eyebrow?: string;
  campaignRow2Heading?: string;
  campaignRow2Body?: string;
  campaignRow2CtaLabel?: string;
  campaignRow2CtaHref?: string;
  instagramEnabled?: boolean;
  instagramEyebrow?: string;
  instagramHeading?: string;
  instagramSubtitle?: string;
  instagramCtaLabel?: string;
  instagramFeedJsonUrl?: string;
  instagramAccountId?: string;
  instagramAccessToken?: string;
  instagramPosts?: Array<{ imageUrl: string; caption?: string; permalink?: string }>;
  journalEyebrow: string;
  journalHeading: string;
  journalSubtitle: string;
  journalCardEyebrowPrefix: string;
  journalReadMoreLabel: string;
  journalCtaLabel: string;
  journalCtaHref: string;
  policyEyebrow: string;
  policyHeading: string;
  policyBody: string;
  policyCtaLabel: string;
  policyCtaHref: string;
  newsletterEyebrow: string;
  newsletterHeading: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterButtonLabel: string;
  newsletterSuccessMessage: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImageUrl?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}
