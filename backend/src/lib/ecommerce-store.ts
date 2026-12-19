import crypto from 'crypto';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { getPool, requirePool } from './db/index.js';
import type {
  StoreCategory,
  StoreProduct,
  StoreCmsPage,
  StoreOrder,
  StoreCustomer,
  PaymentGatewaySettings,
  ShiprocketSettings,
  MenuItem,
  NavigationSettings,
  BrandingSettings,
  AdminCredentials,
  StoreRitual,
  StoreRitualItem,
  StoreBlogPost,
  StoreFaq,
  PdpCopySettings,
  StoreProductReview,
  StoreContactInquiry,
  StoreIngredient,
  IngredientsPageConfig,
  RitualsPageConfig,
  StoreConcern,
  ConcernsPageConfig,
  ShopPageConfig,
  HomePageConfig,
  NewsletterSubscriber,
  VideoPlaybackSettings,
} from './types.js';

export type {
  StoreCategory,
  StoreProduct,
  StoreCmsPage,
  StoreOrder,
  StoreCustomer,
  PaymentGatewaySettings,
  ShiprocketSettings,
  MenuItem,
  NavigationSettings,
  BrandingSettings,
  AdminCredentials,
  StoreRitual,
  StoreRitualItem,
  StoreBlogPost,
  StoreFaq,
  PdpCopySettings,
  StoreProductReview,
  StoreContactInquiry,
  StoreIngredient,
  IngredientsPageConfig,
  RitualsPageConfig,
  StoreConcern,
  ConcernsPageConfig,
  ShopPageConfig,
  HomePageConfig,
  NewsletterSubscriber,
};

function parseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  const d = new Date(val as string | number | Date);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

const DEFAULT_NAVIGATION: NavigationSettings = {
  headerMenu: [
    { id: 'nav-1', label: 'Shop', url: '/shop', sortOrder: 1 },
    { id: 'nav-2', label: 'Concerns', url: '/concerns', sortOrder: 2 },
    { id: 'nav-3', label: 'Ingredients', url: '/ingredients', sortOrder: 3 },
    { id: 'nav-4', label: 'Rituals', url: '/rituals', sortOrder: 4 },
    { id: 'nav-6', label: 'About us', url: '/the-house-of-orelli-paris', sortOrder: 5 },
  ],
  footerDiscoverMenu: [
    { id: 'fnav-1', label: 'The collection', url: '/shop', sortOrder: 1 },
    { id: 'fnav-2', label: 'Shop by concern', url: '/concerns', sortOrder: 2 },
    { id: 'fnav-3', label: 'Ingredients', url: '/ingredients', sortOrder: 3 },
    { id: 'fnav-4', label: 'Rituals', url: '/rituals', sortOrder: 4 },
    { id: 'fnav-5', label: 'The Orelli Journal', url: '/blog', sortOrder: 5 },
  ],
  footerAssistanceMenu: [
    { id: 'fnav-6', label: 'FAQ', url: '/faq', sortOrder: 1 },
    { id: 'fnav-8', label: 'Care guide', url: '/care-guide', sortOrder: 2 },
    { id: 'fnav-9', label: 'Shipping & returns', url: '/shipping-refund-policy', sortOrder: 3 },
    { id: 'fnav-10', label: 'Track an order', url: '/my-account/orders', sortOrder: 4 },
    { id: 'fnav-11', label: 'Contact us', url: '/contact', sortOrder: 5 },
  ],
};

const DEFAULT_BRANDING: BrandingSettings = {
  storeName: 'ORELLI PARIS',
  tagline: 'Glow, the French Way.',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || '',
  logoUrl: '/assets/orelli-paris-logo.png',
  faviconUrl: '/favicon.ico',
  announcementText:
    'Complimentary shipping on eligible orders · Discover the first skincare collection from Orelli Paris',
  announcementActive: true,
  supportEmail: 'contact@orelliparis.com',
  supportPhone: '',
  addressLine: '',
  socialInstagram: 'https://instagram.com/orelliparis',
  socialFacebook: 'https://facebook.com/orelliparis',
  socialLinkedin: 'https://linkedin.com/company/orelli-paris',
  blogsHeroEyebrow: "L'Atelier Journal · Skincare Science",
  blogsHeroHeading: 'Reflections on beauty & formulation.',
  blogsHeroSubtitle:
    'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.',
  blogsNewsletterEyebrow: 'Atelier Correspondence',
  blogsNewsletterHeading: 'Receive our clinical dossiers.',
  blogsNewsletterSubtitle:
    'Subscribe for considered notes on French cellular beauty, ingredient breakthroughs, and private release invitations.',
  blogDetailSolutionsEyebrow: 'Targeted Solutions',
  blogDetailSolutionsHeading: 'Recommended Formulations in this Ritual',
  blogDetailRelatedEyebrow: 'Further Reading',
  blogDetailRelatedHeading: 'Related Formulation Dossiers',
  contactEyebrow: 'Customer care',
  contactHeading: 'Contact Orelli Paris',
  contactSubtitle:
    'For help choosing a formula, finding an order, or speaking with the house about press and partnerships, write to our team.',
  contactFormHeading: 'How can we help?',
  faqsEyebrow: 'Customer care',
  faqsHeading: 'Questions about Orelli Paris',
  faqsSubtitle:
    'Guidance on choosing a formula, placing an order, and caring for your Orelli Paris skincare.',
  cmsPageEyebrow: 'Orelli Paris · Atelier',
  orderConfirmationEyebrow: 'Orelli Paris',
  defaultOgImageUrl: '/assets/og-share.png',
  blogSeoTitle: 'Blog & Formulation Dossiers',
  blogSeoDescription:
    'Clinical evaluations, active ingredient dossiers, and French cellular formulation insights from our Parisian development lab.',
  faqSeoTitle: 'Questions About Orelli Paris — FAQs',
  faqSeoDescription:
    'Guidance on choosing an Orelli Paris formula, placing an order, delivery timelines, and caring for your skincare.',
  contactSeoTitle: 'Contact Orelli Paris — Customer Care',
  contactSeoDescription:
    'Write to Orelli Paris for help choosing a formula, tracking an order, or speaking with the house about press and partnerships.',
  affiliateSeoTitle: 'Affiliate Partner Program',
  affiliateSeoDescription:
    'Join the Orelli Paris Affiliate Partner Program and share French-Korean active skincare with your community.',
  gaMeasurementId: '',
  gtmContainerId: '',
  metaPixelId: '',
  googleSiteVerification: '',
};

const DEFAULT_PAYMENT_SETTINGS: PaymentGatewaySettings = {
  razorpayEnabled: true,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  currency: 'EUR',
  isTestMode: true,
  codEnabled: true,
};

const DEFAULT_SHIPROCKET_SETTINGS: ShiprocketSettings = {
  email: process.env.SHIPROCKET_EMAIL || 'contact@orelliparis.com',
  password: '',
  token: process.env.SHIPROCKET_TOKEN || '',
  pickupPincode: '400001',
  defaultWarehouse: 'Orelli Paris Warehouse',
  preferredCourier: 'BlueDart Air Express',
  autoGenerateAwb: true,
  freeShippingThreshold: 2500,
  standardShippingFee: 150,
};

const DEFAULT_VIDEO_OPTIONS: VideoPlaybackSettings = {
  showControls: false,
  showMuteButton: false,
  autoplay: true,
  autoplayAudio: false,
};

const DEFAULT_PDP_COPY: PdpCopySettings = {
  originBadgeText: 'Formulated in France',
  deliveryPerkTitle: 'Delivery to your address',
  deliveryPerkText: 'Enter your PIN code to view delivery options.',
  assistancePerkTitle: 'Personal assistance',
  assistanceLinkLabel: 'Contact Orelli Paris',
  assistanceSuffixText: 'for help choosing your formula.',
  trustSeal1: '256-Bit SSL Encrypted',
  trustSeal2: 'Tracked Delivery',
  trustSeal3: 'Authentic Orelli Paris',
  defaultPackagingDelivery:
    'This product’s net contents ({volume}), ingredient list, and packaging details appear on its pack. Enter your delivery PIN code above to see the options available for your address. For hygiene reasons, opened, used, or partially used skincare products are not eligible for returns or refunds.',
  ritualEyebrowPrefix: 'The Orelli Ritual',
  ritualSectionTitle: 'Its place in your ritual',
  faqEyebrow: 'Before You Choose',
  faqSectionTitle: 'Two questions',
  reviewsEyebrow: 'Orelli Paris · Verified Feedback',
  reviewsSectionTitle: 'Customer reviews',
  formulationStandards: [
    { icon: 'ph-flask', label: 'Dermatologically tested', isActive: true },
    { icon: 'ph-plant', label: 'Vegan & cruelty-free', isActive: true },
    { icon: 'ph-prohibit', label: 'Paraben-free', isActive: true },
    { icon: 'ph-drop-slash', label: 'Mineral oil-free', isActive: true },
    { icon: 'ph-waves', label: 'Sulphate-free', isActive: true },
    { icon: 'ph-percent', label: 'Designed with transparent active percentages', isActive: true },
  ],
  productVideoOptions: { ...DEFAULT_VIDEO_OPTIONS },
};

const DEFAULT_HOME_PAGE: HomePageConfig = {
  heroVideoUrl: '',
  heroPosterUrl: '',
  heroVideoOptions: { ...DEFAULT_VIDEO_OPTIONS },
  heroHeading: 'Glow, the French Way',
  heroSubtitle: 'Skincare formulated in France, shaped by Next Gen Korean Skin Science.',
  heroCtaLabel: 'Discover the collection',
  heroCtaHref: '#shop',
  concernsEyebrow: 'Shop by Skin Concern',
  concernsHeading: 'What do you notice first?',
  concernsSubtitle:
    'A mark that lingers on one cheek. Fine lines that catch the afternoon light. Skin that feels tight long before the day is over. A good skincare ritual begins with an observation that is entirely your own.',
  collectionEyebrow: 'The first collection',
  collectionHeading: 'Six formulas, up close.',
  collectionSubtitle:
    'Turn the Elixir bottle and fine gold drifts through the serum. Lift the Jelly Cream and its cool surface gives way. Discover our formulations, each with a texture to remember and a reason to reach for it.',
  collectionAllTabLabel: 'All skincare',
  collectionAddToBagLabel: 'Add to bag',
  openingBannerLeftImageUrl: '',
  openingBannerEyebrow: 'Maison Orelli Paris',
  openingBannerHeading: 'The light catches a cheekbone. A moment later, the day begins.',
  openingBannerBody: 'Glow, the French Way.',
  openingBannerCtaLabel: 'Discover the House',
  openingBannerCtaHref: '/the-house-of-orelli-paris',
  storyImageUrl: '',
  editorialPairEyebrow: 'Campagne Parisienne',
  editorialPairHeading: 'Parisian Glamour Unveiled',
  editorialPairLeftImageUrl: '',
  editorialPairRightImageUrl: '',
  editorialRow1Eyebrow: 'Luminous Ritual',
  editorialRow1Heading: 'Velvet Texture, Effortless Radiance',
  editorialRow1Body:
    'Rich yet weightless botanical actives melt on contact, enveloping skin in sustained hydration with a refined Parisian satin finish.',
  editorialRow1CtaLabel: 'Discover Retinol Collagen',
  editorialRow1CtaHref: '/product/retinol-collagen',
  editorialRow2Eyebrow: 'Precision Application',
  editorialRow2Heading: 'Every Drop Formulated with Purpose',
  editorialRow2Body:
    'Delicate serum droplets infused with concentrated French-Korean skin science to awaken clarity and luminosity from the first application.',
  editorialRow2CtaLabel: 'Explore the Elixir',
  editorialRow2CtaHref: '/product/24k-gold-radiance-elixir-15-in-1-advanced-serum',
  storyEyebrow: 'Maison Orelli Paris',
  storyHeading: 'The jar you reach for.',
  storyParagraph1:
    'There is a particular distinction a skincare house can earn. Its jar is the one you reach for half-awake. You know how the cream will feel before you lift the lid. When it is almost empty, you begin to think about the next.',
  storyParagraph2:
    'Orelli Paris was formulated in France with that place on the dressing table in mind. Our formulas draw on Korean skin science and a French appreciation for the pleasure of daily care.',
  storyCtaLabel: 'Discover the house',
  storyCtaHref: '/the-house-of-orelli-paris',
  ingredientsImageUrl: '',
  ingredientsEyebrow: 'The Ingredients Edit',
  ingredientsHeading: 'Inside the formula.',
  ingredientsSubtitle:
    'A closer look at four ingredients that give the Orelli collection its character.',
  ingredientsCtaLabel: 'Explore the ingredients',
  ingredientsCtaHref: '/ingredients',
  ritualVideoUrl: '',
  ritualPosterUrl: '',
  ritualVideoOptions: { ...DEFAULT_VIDEO_OPTIONS },
  ritualBadgeText: 'The Orelli ritual',
  ritualEyebrow: 'The Orelli ritual',
  ritualHeading: 'A few drops before you dress.',
  ritualBody:
    'Bare skin. Morning light. A few drops of Elixir smoothed over the face before cream. A small gesture with a place of its own in the day.',
  ritualCtaLabel: 'Discover the rituals',
  ritualCtaHref: '/rituals',
  campaignPairEyebrow: 'Campagne Parisienne',
  campaignPairHeading: 'The Art of Elegance',
  campaignPairLeftImageUrl: '',
  campaignPairRightImageUrl: '',
  campaignRow1Eyebrow: 'Nocturnal Repair',
  campaignRow1Heading: 'Retinol Collagen Crème in Paris',
  campaignRow1Body:
    'Formulated in Paris with encapsulated retinol and plant collagen to visibly smooth texture, firm contours, and restore luminosity overnight.',
  campaignRow1CtaLabel: 'Discover Retinol Collagen',
  campaignRow1CtaHref: '/product/retinol-collagen',
  campaignRow2Eyebrow: 'Evening Ritual',
  campaignRow2Heading: 'Timeless Radiance by Candlelight',
  campaignRow2Body:
    'A sensorial nightly routine that envelops skin in deep cellular nourishment—crafted for effortless Parisian elegance every evening.',
  campaignRow2CtaLabel: 'Explore the Ritual',
  campaignRow2CtaHref: '/product/retinol-collagen',
  instagramEnabled: true,
  instagramEyebrow: '@orelliparis',
  instagramHeading: 'On Instagram',
  instagramSubtitle:
    'Daily Parisian rituals, textures, and behind-the-scenes moments from the house.',
  instagramCtaLabel: 'Follow @orelliparis',
  instagramFeedJsonUrl: '',
  instagramAccountId: '',
  instagramAccessToken: '',
  instagramPosts: [],
  journalEyebrow: 'Notes on beauty',
  journalHeading: 'The Orelli Journal',
  journalSubtitle:
    'Notes on ingredients, textures, and the small decisions that make skincare personal.',
  journalCardEyebrowPrefix: 'The Orelli Journal',
  journalReadMoreLabel: 'Read Article',
  journalCtaLabel: 'View All Journal Notes',
  journalCtaHref: '/blog',
  policyEyebrow: 'Client care · Return & refund policy',
  policyHeading: 'Opened products are not eligible for returns or refunds.',
  policyBody:
    'For hygiene reasons, opened, used, or partially used skincare products cannot be returned, exchanged, or refunded. If a parcel arrives damaged, leaking, incorrect, or missing an item, write to {email} within 24 hours of delivery.',
  policyCtaLabel: 'Shipping & returns policy',
  policyCtaHref: '/shipping-refund-policy',
  newsletterEyebrow: 'A note from the house',
  newsletterHeading: 'Letters from Orelli Paris',
  newsletterSubtitle:
    'New creations, notes from the house, and invitations to discover the collection.',
  newsletterPlaceholder: 'Your email address',
  newsletterButtonLabel: 'Subscribe',
  newsletterSuccessMessage:
    'Bienvenue. Thank you for subscribing to Letters from Orelli Paris.',
  metaTitle: 'ORELLI PARIS — Glow, the French Way.',
  metaDescription:
    'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
  metaKeywords:
    'French skincare, Orelli Paris, Korean skin science, 24K Gold Elixir Serum, 377 Tone & Dark Spot Corrector, PDRN Collagen Jelly Cream, Retinol Collagen, Vitamin C Radiance Cream',
  ogImageUrl: '/assets/og-share.png',
};

class MySqlStoreRepository {
  private schemaReadyPromise: Promise<void> | null = null;

  private async ensureSchemaExtensions(): Promise<void> {
    if (this.schemaReadyPromise) return this.schemaReadyPromise;
    this.schemaReadyPromise = (async () => {
      const pool = requirePool();
      const [cols] = await pool.query<RowDataPacket[]>(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'packaging_delivery'`
      );
      if (cols.length === 0) {
        await pool.query(
          `ALTER TABLE products ADD COLUMN packaging_delivery TEXT NULL AFTER full_ingredients`
        );
      }

      const [filterCols] = await pool.query<RowDataPacket[]>(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME IN ('concern_slugs', 'ingredient_slugs', 'highlight_badges', 'inside_formula')`
      );
      const existingProdCols = new Set(filterCols.map((c) => String(c.COLUMN_NAME)));
      if (!existingProdCols.has('concern_slugs')) {
        await pool.query(
          `ALTER TABLE products ADD COLUMN concern_slugs JSON NULL AFTER concern`
        );
      }
      if (!existingProdCols.has('ingredient_slugs')) {
        await pool.query(
          `ALTER TABLE products ADD COLUMN ingredient_slugs JSON NULL AFTER concern_slugs`
        );
      }
      if (!existingProdCols.has('highlight_badges')) {
        await pool.query(
          `ALTER TABLE products ADD COLUMN highlight_badges JSON NULL AFTER key_actives`
        );
      }
      if (!existingProdCols.has('inside_formula')) {
        await pool.query(
          `ALTER TABLE products ADD COLUMN inside_formula TEXT NULL AFTER description`
        );
      }

      // Migrate product slugs & storefront links to exact WordPress /product/<slug> URLs
      const wpProductSlugMap: Array<[string, string]> = [
        ['jelly-cream', 'pdrn-collagen-jelly-cream'],
        ['vitc-cream', 'vitamin-c-niacinamide-cream'],
        ['spot-corrector', '377-tone-and-dark-spot-corrector'],
        ['gold-elixir', '24k-gold-radiance-elixir-15-in-1-advanced-serum'],
        ['collagen-mask', 'pdrn-bio-collagen-x-pink-vita-repair-mask'],
      ];
      for (const [oldSlug, newSlug] of wpProductSlugMap) {
        const [existingNew] = await pool.query<RowDataPacket[]>(
          `SELECT id FROM products WHERE slug = ? LIMIT 1`,
          [newSlug]
        );
        if (existingNew.length === 0) {
          await pool.query(`UPDATE products SET slug = ? WHERE slug = ?`, [newSlug, oldSlug]);
        }
        await pool.query(
          `UPDATE concerns
           SET lead_product_slug = ?,
               cta_href = REPLACE(REPLACE(cta_href, CONCAT('/products/', ?), CONCAT('/product/', ?)), CONCAT('/product/', ?), CONCAT('/product/', ?))
           WHERE lead_product_slug = ? OR cta_href LIKE CONCAT('%/products/', ?, '%')`,
          [newSlug, oldSlug, newSlug, oldSlug, newSlug, oldSlug, oldSlug]
        );
      }
      await pool.query(
        `UPDATE concerns
         SET cta_href = REPLACE(cta_href, '/products/', '/product/')
         WHERE cta_href LIKE '%/products/%'`
      );
      for (const settingKey of ['home_page', 'shop_page', 'navigation']) {
        const [sRows] = await pool.query<RowDataPacket[]>(
          `SELECT setting_value FROM store_settings WHERE setting_key = ? LIMIT 1`,
          [settingKey]
        );
        if (sRows.length > 0 && sRows[0].setting_value) {
          const raw =
            typeof sRows[0].setting_value === 'string'
              ? sRows[0].setting_value
              : JSON.stringify(sRows[0].setting_value);
          let next = raw;
          for (const [oldSlug, newSlug] of wpProductSlugMap) {
            next = next.split(`/products/${oldSlug}`).join(`/product/${newSlug}`);
            next = next.split(`/product/${oldSlug}`).join(`/product/${newSlug}`);
          }
          next = next.split('/products/').join('/product/');
          next = next
            .split('"/blogs/"')
            .join('"/blog/"')
            .split('"/blogs"')
            .join('"/blog"')
            .split('"/faqs"')
            .join('"/faq"')
            .split('"/shipping-returns"')
            .join('"/shipping-refund-policy"')
            .split('"/terms"')
            .join('"/terms-conditions"')
            .split('"/account/orders"')
            .join('"/my-account/orders"')
            .split('"/account"')
            .join('"/my-account"')
            .split('"/affiliate"')
            .join('"/affiliate-program"')
            .split('"/about"')
            .join('"/the-house-of-orelli-paris"')
            .split('"/heritage"')
            .join('"/heritage-and-responsibility"');
          if (next !== raw) {
            await pool.query(
              `UPDATE store_settings SET setting_value = ? WHERE setting_key = ?`,
              [next, settingKey]
            );
          }
        }
      }

      const [catV2Rows] = await pool.query<RowDataPacket[]>(
        `SELECT setting_value FROM store_settings WHERE setting_key = 'product_type_categories_v2_migrated' LIMIT 1`
      );
      if (catV2Rows.length === 0) {
        await pool.query(`DELETE FROM categories WHERE type = 'PRODUCT_TYPE'`);

        const productTypeCategories: Array<{
          name: string;
          slug: string;
          description: string;
          sortOrder: number;
        }> = [
          {
            name: 'Serum',
            slug: 'serum',
            description: 'Concentrated active serums and elixirs formulated in France.',
            sortOrder: 1,
          },
          {
            name: 'Dark spot corrector',
            slug: 'dark-spot-corrector',
            description: 'Targeted brightening and dark spot correcting treatments.',
            sortOrder: 2,
          },
          {
            name: 'Hydration mask',
            slug: 'hydration-mask',
            description: 'Bio-cellulose hydration and intensive repair sheet masks.',
            sortOrder: 3,
          },
          {
            name: 'Daily moisturiser',
            slug: 'daily-moisturiser',
            description: 'Lightweight daily hydrating jelly and barrier moisturisers.',
            sortOrder: 4,
          },
          {
            name: 'Retinol cream',
            slug: 'retinol-cream',
            description: 'Encapsulated retinol and collagen firming night and day creams.',
            sortOrder: 5,
          },
          {
            name: 'Radiance cream',
            slug: 'radiance-cream',
            description: 'Vitamin C and niacinamide illuminating daily creams.',
            sortOrder: 6,
          },
        ];

        for (const cat of productTypeCategories) {
          await pool.query(
            `INSERT INTO categories (name, slug, type, description, banner_image, sort_order, is_active)
             VALUES (?, ?, 'PRODUCT_TYPE', ?, '', ?, 1)
             ON DUPLICATE KEY UPDATE
               name = VALUES(name),
               type = 'PRODUCT_TYPE',
               description = VALUES(description),
               sort_order = VALUES(sort_order),
               is_active = 1`,
            [cat.name, cat.slug, cat.description, cat.sortOrder]
          );
        }

        const productCategoryAssignMap: Array<[string, string, string]> = [
          ['24k-gold-radiance-elixir-15-in-1-advanced-serum', 'serum', 'Serum'],
          ['gold-elixir', 'serum', 'Serum'],
          ['377-tone-and-dark-spot-corrector', 'dark-spot-corrector', 'Dark spot corrector'],
          ['spot-corrector', 'dark-spot-corrector', 'Dark spot corrector'],
          ['pdrn-bio-collagen-x-pink-vita-repair-mask', 'hydration-mask', 'Hydration mask'],
          ['collagen-mask', 'hydration-mask', 'Hydration mask'],
          ['pdrn-collagen-jelly-cream', 'daily-moisturiser', 'Daily moisturiser'],
          ['jelly-cream', 'daily-moisturiser', 'Daily moisturiser'],
          ['retinol-collagen', 'retinol-cream', 'Retinol cream'],
          ['vitamin-c-niacinamide-cream', 'radiance-cream', 'Radiance cream'],
          ['vitc-cream', 'radiance-cream', 'Radiance cream'],
        ];

        for (const [productSlug, categorySlug, categoryName] of productCategoryAssignMap) {
          await pool.query(
            `UPDATE products SET category_slug = ?, category_name = ? WHERE slug = ?`,
            [categorySlug, categoryName, productSlug]
          );
        }

        await pool.query(
          `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('product_type_categories_v2_migrated', 'true')`
        );
      }

      // Backfill initial filter tags on products when NULL so /shop filters match immediately
      const defaultTagMap: Record<string, { concerns: string[]; ingredients: string[] }> = {
        '24k-gold-radiance-elixir-15-in-1-advanced-serum': { concerns: ['radiance', 'dullness'], ingredients: ['gold', 'vitc-niacinamide'] },
        'gold-elixir': { concerns: ['radiance', 'dullness'], ingredients: ['gold', 'vitc-niacinamide'] },
        '377-tone-and-dark-spot-corrector': { concerns: ['dark-spots'], ingredients: ['377'] },
        'spot-corrector': { concerns: ['dark-spots'], ingredients: ['377'] },
        'pdrn-bio-collagen-x-pink-vita-repair-mask': { concerns: ['anti-ageing', 'hydration'], ingredients: ['pdrn'] },
        'collagen-mask': { concerns: ['anti-ageing', 'hydration'], ingredients: ['pdrn'] },
        'pdrn-collagen-jelly-cream': { concerns: ['hydration'], ingredients: ['pdrn', 'hyaluronic-panthenol'] },
        'jelly-cream': { concerns: ['hydration'], ingredients: ['pdrn', 'hyaluronic-panthenol'] },
        'retinol-collagen': { concerns: ['anti-ageing'], ingredients: ['retinol'] },
        'vitamin-c-niacinamide-cream': { concerns: ['radiance', 'dullness'], ingredients: ['vitc-niacinamide'] },
        'vitc-cream': { concerns: ['radiance', 'dullness'], ingredients: ['vitc-niacinamide'] },
      };
      const [nullTagProducts] = await pool.query<RowDataPacket[]>(
        `SELECT id, slug FROM products WHERE concern_slugs IS NULL OR ingredient_slugs IS NULL`
      );
      for (const row of nullTagProducts) {
        const mapped = defaultTagMap[String(row.slug)] || { concerns: [], ingredients: [] };
        await pool.query(
          `UPDATE products
           SET concern_slugs = COALESCE(concern_slugs, ?),
               ingredient_slugs = COALESCE(ingredient_slugs, ?)
           WHERE id = ?`,
          [JSON.stringify(mapped.concerns), JSON.stringify(mapped.ingredients), row.id]
        );
      }
      await pool.query(
        `UPDATE products
         SET packaging_delivery = CONCAT(
           'This product’s net contents (', COALESCE(volume, '50 ml'),
           '), ingredient list, and packaging details appear on its pack. Enter your delivery PIN code above to see the options available for your address. For hygiene reasons, opened, used, or partially used skincare products are not eligible for returns or refunds.'
         )
         WHERE packaging_delivery IS NULL OR TRIM(packaging_delivery) = ''`
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS product_reviews (
          id INT NOT NULL AUTO_INCREMENT,
          product_id BIGINT NOT NULL,
          reviewer_name VARCHAR(120) NOT NULL,
          reviewer_email VARCHAR(160) DEFAULT NULL,
          rating TINYINT NOT NULL DEFAULT 5,
          title VARCHAR(160) DEFAULT NULL,
          comment TEXT NOT NULL,
          status ENUM('APPROVED','PENDING','REJECTED') NOT NULL DEFAULT 'APPROVED',
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_reviews_product (product_id, status),
          CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      const [reviewCntRows] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM product_reviews`
      );
      if (Number(reviewCntRows[0]?.cnt || 0) === 0) {
        const seedReviews: Array<[string, string, number, string, string]> = [
          ['24k-gold-radiance-elixir-15-in-1-advanced-serum', 'Ananya Verma', 5, 'Silky luminosity without heaviness', 'Two drops right after cleansing give my skin a rested morning sheen and layer cleanly under moisturiser.'],
          ['24k-gold-radiance-elixir-15-in-1-advanced-serum', 'Camille Laurent', 5, 'Refined texture and subtle radiance', 'The gold flakes melt smoothly on the fingertips and my skin feels supple all afternoon.'],
          ['retinol-collagen', 'Meera Nair', 5, 'Gentle evening renewal', 'Started two nights a week as directed. Zero dryness around the cheeks and my fine lines look noticeably softer.'],
          ['retinol-collagen', 'Claire Beaumont', 5, 'Cushioning cream texture', 'Rich enough for dry areas yet absorbs cleanly before sleep. Waking up with smoother skin texture.'],
          ['pdrn-collagen-jelly-cream', 'Rhea Kapoor', 5, 'Cool dewy comfort', 'Swiping this over serum feels immediately soothing. Locks in hydration all day without any sticky film.'],
          ['pdrn-collagen-jelly-cream', 'Sophie Moreau', 5, 'Bouncy hydration for sensitive days', 'My barrier felt tight after cleansing and this light jelly brought comfort back in the very first week.'],
          ['377-tone-and-dark-spot-corrector', 'Nandini Rao', 5, 'Targeted care for post-blemish marks', 'Easy to dab right onto lingering cheek marks before morning SPF. Tone looks visibly calmer and more even.'],
          ['377-tone-and-dark-spot-corrector', 'Elena Rossi', 5, 'Light texture that layers cleanly', 'Concentrated without feeling heavy or chalky under makeup or sunscreen.'],
          ['vitamin-c-niacinamide-cream', 'Divya Menon', 5, 'Brightening morning staple', 'Gives an understated daytime radiance and sits so smoothly beneath sunscreen and tint.'],
          ['vitamin-c-niacinamide-cream', 'juliette Moreau', 5, 'Balanced daily moisture & glow', 'Zero sting from the vitamin C derivative and leaves skin feeling soft and calm.'],
          ['pdrn-bio-collagen-x-pink-vita-repair-mask', 'Kavya Sharma', 5, 'Glass-skin reset before events', 'Generous 34 ml essence in every sachet. Skin feels bouncy and deeply hydrated right after lifting the sheet.'],
          ['pdrn-bio-collagen-x-pink-vita-repair-mask', 'Amélie Girard', 5, 'Sunday evening ritual essential', 'Love pressing the extra serum into the neck afterwards—feels cool, calming, and refreshing.'],
        ];
        const [prodSlugRows] = await pool.query<RowDataPacket[]>(`SELECT id, slug FROM products`);
        const slugToId = new Map(prodSlugRows.map((r) => [String(r.slug), Number(r.id)]));
        for (const [slug, name, rating, title, comment] of seedReviews) {
          const pid = slugToId.get(slug);
          if (pid) {
            await pool.query(
              `INSERT INTO product_reviews (product_id, reviewer_name, rating, title, comment, status)
               VALUES (?, ?, ?, ?, ?, 'APPROVED')`,
              [pid, name, rating, title, comment]
            );
          }
        }
      }

      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_inquiries (
          id INT NOT NULL AUTO_INCREMENT,
          full_name VARCHAR(160) NOT NULL,
          email VARCHAR(160) NOT NULL,
          order_number VARCHAR(64) DEFAULT NULL,
          subject VARCHAR(200) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('pdp_copy', ?)`,
        [JSON.stringify(DEFAULT_PDP_COPY)]
      );

      await pool.query(`
        CREATE TABLE IF NOT EXISTS ingredients (
          id INT NOT NULL AUTO_INCREMENT,
          slug VARCHAR(150) NOT NULL,
          name VARCHAR(200) NOT NULL,
          category VARCHAR(100) NOT NULL DEFAULT 'radiance',
          category_label VARCHAR(120) NOT NULL DEFAULT 'Radiance & Glow',
          badge VARCHAR(200) NOT NULL DEFAULT '',
          inci VARCHAR(255) NOT NULL DEFAULT '',
          description TEXT NOT NULL,
          place_in_formula TEXT NOT NULL,
          formulation VARCHAR(255) NOT NULL DEFAULT '',
          cta_label VARCHAR(160) NOT NULL DEFAULT 'Discover the formula',
          cta_href VARCHAR(255) NOT NULL DEFAULT '/shop',
          sort_order INT NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY ingredients_slug_unique (slug)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const [ingCountRows] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM ingredients`
      );
      if (Number(ingCountRows[0]?.cnt || 0) === 0) {
        const defaultIngredients = [
          ['gold', '24K gold', 'radiance', 'Radiance & Glow', 'Suspended Gold Flakes · Serum Step', 'Gold (24K Flakes in Suspension)', 'Fine gold flakes give the Elixir a presence you can recognise across a dressing table. Watch them move through the serum as the bottle turns.', 'Suspended inside the multi-active hydration base to give the 24K Gold Elixir its unmistakable visual character alongside vitamin C, niacinamide, peptides, and hyaluronic acid.', '15-in-1 24K Gold Elixir Serum', 'Discover the Gold Elixir', '/products/gold-elixir', 1],
          ['377', '377', 'brightening', 'Focused Tone', 'Focused Tone Care · Spot Corrector', 'Phenylethyl Resorcinol (377)', 'The signature active in our Tone & Dark Spot Corrector. Find it in a formula for the appearance of individual marks and areas of uneven tone.', 'Featured alongside tranexamic acid, arbutin, and niacinamide in targeted care for lingering post-blemish marks and localised dark spots.', '377 Tone & Dark Spot Corrector', 'Discover the 377 Corrector', '/products/spot-corrector', 2],
          ['pdrn', 'PDRN', 'hydration', 'Hydration & PDRN', 'Daily Jelly & Evening Mask', 'Sodium DNA (Polydeoxyribonucleotide)', 'PDRN is short for polydeoxyribonucleotide. Orelli explores it through two finished formulas: the cool texture of a daily jelly cream and the more deliberate ritual of a mask.', 'Allows you to choose how PDRN fits your day—either as a cool, light daily moisturiser in Jelly Cream or as an occasional hydration mask in Pink-Vita.', 'PDRN Collagen Jelly Cream & Pink-Vita Mask', 'Explore the PDRN collection', '/shop?ingredient=pdrn', 3],
          ['retinol', 'Encapsulated retinol & collagen', 'texture', 'Texture Care', 'Gradual Surface Care · Silky Cream', 'Encapsulated Retinol & Hydrolyzed Collagen', 'Encapsulated retinol and hydrolysed collagen feature in the house cream for fine lines and uneven-looking texture. Read the directions for the finished cream before introducing it.', 'Paired with hyaluronic acid inside a silky cream base to address the look of fine lines and less smooth skin texture over continued use.', 'Retinol Collagen Advanced Repair Day & Night Cream', 'Discover Retinol Collagen', '/products/retinol-collagen', 4],
          ['hyaluronic-panthenol', 'Hyaluronic acid & panthenol', 'hydration', 'Hydration & PDRN', 'Fresh Hydration · Daily Moisturiser', 'Sodium Hyaluronate & Panthenol', 'Both appear in the Jelly Cream’s moisturising formula. Its light texture makes it a natural starting point for someone who wants hydration with a fresh finish.', 'Works alongside PDRN and peptides to quench skin that feels tight without the weight of a richer cream.', 'PDRN Collagen Jelly Cream', 'Discover Jelly Cream', '/products/jelly-cream', 5],
          ['vitc-niacinamide', 'Vitamin C & niacinamide', 'radiance', 'Radiance & Glow', 'Two Rituals · Cream or Serum', '3-O-Ethyl Ascorbic Acid & Niacinamide', 'This pairing appears in two different rituals. The Radiance Cream brings it into a daily moisturising step. The Elixir offers a serum for those who enjoy a few drops before cream.', 'Offers two textures for all-over radiance care—either a lightweight morning cream with arbutin or a silky serum beneath moisturiser.', 'Vitamin C Niacinamide Radiance Cream & 24K Gold Elixir', 'Explore radiance care', '/shop?concern=radiance', 6],
        ];
        for (const row of defaultIngredients) {
          await pool.query(
            `INSERT IGNORE INTO ingredients (slug, name, category, category_label, badge, inci, description, place_in_formula, formulation, cta_label, cta_href, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            row
          );
        }
      }

      const defaultIngredientsPage: IngredientsPageConfig = {
        eyebrow: 'Featured Ingredients',
        heading: 'Inside the',
        headingEmphasis: 'formula',
        subtitle:
          'An ingredient can explain how a product feels, what gives it its appearance, or why you might choose it. Discover six ingredient stories and the Orelli formulas to which they belong.',
        allTabLabel: 'All ingredients',
        filterTabs: [
          { slug: 'radiance', label: 'Radiance & Glow', isActive: true },
          { slug: 'brightening', label: 'Focused Tone', isActive: true },
          { slug: 'hydration', label: 'Hydration & PDRN', isActive: true },
          { slug: 'texture', label: 'Texture Care', isActive: true },
        ],
        closingEyebrow: 'Label & Pack Guidance',
        closingHeading: 'Reading a formula',
        closingBody:
          'Featured ingredients introduce the product. The full ingredient list describes the formula you will use. Consult the ingredients, directions, and precautions on the pack for your chosen creation.',
        closingCtaLabel: 'Explore the collection',
        closingCtaHref: '/shop',
      };
      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('ingredients_page', ?)`,
        [JSON.stringify(defaultIngredientsPage)]
      );

      const [ingCols] = await pool.query<RowDataPacket[]>(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ingredients' AND COLUMN_NAME = 'show_in_shop_filter'`
      );
      if (ingCols.length === 0) {
        await pool.query(
          `ALTER TABLE ingredients ADD COLUMN show_in_shop_filter TINYINT(1) NOT NULL DEFAULT 1 AFTER cta_href`
        );
      }

      const defaultRitualsPage: RitualsPageConfig = {
        heroEyebrow: 'Paired skincare',
        heroHeading: 'Curated routines from the Paris collection.',
        heroSubtitle:
          'Discover how Orelli Paris formulas sit together across morning hydration, targeted tone care, and evening texture renewal. Explore each individual product or bring the full routine into your bag.',
        allTabLabel: 'All Rituals',
        filterTabs: [
          { value: 'Texture & Renewal', label: 'Texture & Renewal', isActive: true },
          { value: 'Complete Day & Night', label: 'Complete Day & Night', isActive: true },
          { value: 'Hydration Care', label: 'Hydration Care', isActive: true },
          { value: 'Radiance & Tone', label: 'Radiance & Tone', isActive: true },
        ],
        insideTitleLabel: 'Inside the ritual',
        exploreLabel: 'Explore each formula',
        addToBagLabel: 'Add ritual to bag',
        buyNowLabel: 'Buy now',
        guidanceEyebrow: 'Routine Guidance',
        guidanceHeading: 'Choosing your ritual',
        guidanceBody:
          'Start with the concern you notice most. Each product can be explored individually, so you can see what it brings to the set and decide which steps belong in your routine.',
        guidanceCtaLabel: 'Shop by concern',
        guidanceCtaHref: '/concerns',
      };
      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('rituals_page', ?)`,
        [JSON.stringify(defaultRitualsPage)]
      );

      await pool.query(`
        CREATE TABLE IF NOT EXISTS concerns (
          id INT NOT NULL AUTO_INCREMENT,
          slug VARCHAR(150) NOT NULL,
          tag VARCHAR(160) NOT NULL DEFAULT '',
          title VARCHAR(200) NOT NULL,
          description TEXT NOT NULL,
          image_url VARCHAR(500) NOT NULL DEFAULT '',
          lead_product_slug VARCHAR(150) DEFAULT '',
          lead_product_name VARCHAR(200) DEFAULT '',
          cta_label VARCHAR(160) NOT NULL DEFAULT 'Discover formula',
          cta_href VARCHAR(255) NOT NULL DEFAULT '/shop',
          show_in_shop_filter TINYINT(1) NOT NULL DEFAULT 1,
          sort_order INT NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY concerns_slug_unique (slug)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const [concernCountRows] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM concerns`
      );
      if (Number(concernCountRows[0]?.cnt || 0) === 0) {
        const defaultConcerns = [
          [
            'dark-spots',
            'Melanin Regulation',
            'Dark spots & uneven tone',
            'For the visible trace a blemish leaves behind and particular areas that appear darker than the skin around them.',
            '/assets/prod-spot-corrector.png',
            '377-tone-and-dark-spot-corrector',
            '377 Tone & Dark Spot Corrector',
            'Discover the 377 Corrector',
            '/product/377-tone-and-dark-spot-corrector',
            1,
            1,
          ],
          [
            'radiance',
            'Optical Luminosity',
            'Dullness & radiance',
            'When the whole complexion looks a little flat, choose between the silk of a serum and the familiar gesture of a daily cream.',
            '/assets/prod-gold-elixir.png',
            '24k-gold-radiance-elixir-15-in-1-advanced-serum',
            '15-in-1 24K Gold Elixir Serum',
            'Explore radiance care',
            '/shop?concern=radiance',
            1,
            2,
          ],
          [
            'anti-ageing',
            'Structural Longevity',
            'Fine lines & texture',
            'For fine lines that catch the light and a skin surface that has begun to look less smooth.',
            '/assets/prod-retinol-collagen.png',
            'retinol-collagen',
            'Retinol Collagen Advanced Repair Day & Night Cream',
            'Discover Retinol Collagen',
            '/product/retinol-collagen',
            1,
            3,
          ],
          [
            'hydration',
            'Barrier Defense',
            'Dryness & hydration',
            'The cool touch of a jelly cream for daily moisture. A mask for the evenings you have a little longer.',
            '/assets/prod-jelly-cream.png',
            'pdrn-collagen-jelly-cream',
            'PDRN Collagen Jelly Cream',
            'Explore hydration care',
            '/shop?concern=hydration',
            1,
            4,
          ],
        ];
        for (const row of defaultConcerns) {
          await pool.query(
            `INSERT IGNORE INTO concerns
               (slug, tag, title, description, image_url, lead_product_slug, lead_product_name, cta_label, cta_href, show_in_shop_filter, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            row
          );
        }
      }

      const defaultConcernsPage: ConcernsPageConfig = {
        breadcrumbHomeLabel: 'Home',
        breadcrumbCurrentLabel: 'Shop by concern',
        heroEyebrow: 'Shop by concern',
        heroHeading: 'Find your formula',
        heroSubtitle:
          'Look closely. What would you like your skincare to care for first?',
        heroImageUrl: '/assets/concerns-hero.jpg',
        leadFormulaLabel: 'Lead formula:',
        bottomCtaLabel: 'Explore the full collection',
        bottomCtaHref: '/shop',
      };
      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('concerns_page', ?)`,
        [JSON.stringify(defaultConcernsPage)]
      );

      const defaultShopPage: ShopPageConfig = {
        breadcrumbHomeLabel: 'Home',
        breadcrumbCurrentLabel: 'The collection',
        heroEyebrow: 'ORELLI PARIS SKINCARE',
        heroHeading: 'The Paris Collection',
        heroSubtitle:
          'A gold-flecked elixir. A cool PDRN jelly. A cream for the dark mark that lingers. Formulated in France and shaped by Korean skin science, the first Orelli collection brings six distinct expressions of care to the dressing table.',
        sidebarTitle: 'Find your formula',
        clearFiltersLabel: 'Clear filters',
        showCategoryFilter: true,
        categoryFilterTitle: 'Category',
        showConcernFilter: true,
        concernFilterTitle: 'Skin Concern',
        showIngredientFilter: true,
        ingredientFilterTitle: 'Featured ingredients',
        collectionCountLabel: 'The collection',
        emptyHeading: 'No Formulations Found',
        emptyBody: 'There are no treatments matching your exact filter selection.',
      };
      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('shop_page', ?)`,
        [JSON.stringify(defaultShopPage)]
      );

      const [footerContactMigratedRows] = await pool.query<RowDataPacket[]>(
        `SELECT setting_value FROM store_settings WHERE setting_key = 'footer_contact_link_v1' LIMIT 1`
      );
      if (footerContactMigratedRows.length === 0) {
        const [navRows] = await pool.query<RowDataPacket[]>(
          `SELECT setting_value FROM store_settings WHERE setting_key = 'navigation' LIMIT 1`
        );
        if (navRows.length > 0) {
          const parsedNav = parseJson<Partial<NavigationSettings>>(navRows[0].setting_value, {});
          const assistance = Array.isArray(parsedNav.footerAssistanceMenu)
            ? [...parsedNav.footerAssistanceMenu]
            : [...DEFAULT_NAVIGATION.footerAssistanceMenu];
          if (!assistance.some((item) => String(item.url || '').trim() === '/contact')) {
            const maxSort = assistance.reduce((m, item) => Math.max(m, Number(item.sortOrder || 0)), 0);
            assistance.push({
              id: 'fnav-11',
              label: 'Contact us',
              url: '/contact',
              sortOrder: maxSort + 1,
            });
            await pool.query(
              `UPDATE store_settings SET setting_value = ? WHERE setting_key = 'navigation'`,
              [JSON.stringify({ ...parsedNav, footerAssistanceMenu: assistance })]
            );
          }
        }
        await pool.query(
          `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('footer_contact_link_v1', 'true')`
        );
      }

      const [catFilterMigratedRows] = await pool.query<RowDataPacket[]>(
        `SELECT setting_value FROM store_settings WHERE setting_key = 'shop_category_filter_defaulted_v1' LIMIT 1`
      );
      if (catFilterMigratedRows.length === 0) {
        const [shopRows] = await pool.query<RowDataPacket[]>(
          `SELECT setting_value FROM store_settings WHERE setting_key = 'shop_page' LIMIT 1`
        );
        if (shopRows.length > 0) {
          const parsedShop = parseJson<Partial<ShopPageConfig>>(shopRows[0].setting_value, {});
          if (
            parsedShop.showCategoryFilter === false &&
            (!parsedShop.categoryFilterTitle || parsedShop.categoryFilterTitle === 'Formula Type')
          ) {
            await pool.query(
              `UPDATE store_settings SET setting_value = ? WHERE setting_key = 'shop_page'`,
              [
                JSON.stringify({
                  ...parsedShop,
                  showCategoryFilter: true,
                  categoryFilterTitle: 'Category',
                }),
              ]
            );
          }
        }
        await pool.query(
          `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('shop_category_filter_defaulted_v1', 'true')`
        );
      }

      await pool.query(
        `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('home_page', ?)`,
        [JSON.stringify(DEFAULT_HOME_PAGE)]
      );

      await pool.query(`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          id INT NOT NULL AUTO_INCREMENT,
          email VARCHAR(200) NOT NULL,
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY newsletter_email_unique (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS customer_otps (
          id INT NOT NULL AUTO_INCREMENT,
          email VARCHAR(160) NOT NULL,
          otp_hash VARCHAR(128) NOT NULL,
          attempts INT NOT NULL DEFAULT 0,
          expires_at DATETIME NOT NULL,
          created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_customer_otps_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
    })().catch((err) => {
      this.schemaReadyPromise = null;
      throw err;
    });
    return this.schemaReadyPromise;
  }
  // ---------------- CATEGORIES ----------------
  async getCategories(): Promise<StoreCategory[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, slug, type, description, banner_image, sort_order, is_active
       FROM categories
       ORDER BY sort_order ASC, id ASC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      name: r.name,
      slug: r.slug,
      type: r.type,
      description: r.description || '',
      bannerImage: r.banner_image || '',
      sortOrder: Number(r.sort_order ?? 0),
      isActive: Boolean(r.is_active),
    }));
  }

  async saveCategory(cat: Partial<StoreCategory>): Promise<StoreCategory> {
    const pool = requirePool();
    const numericId = cat.id && /^\d+$/.test(String(cat.id)) ? Number(cat.id) : null;
    const generatedSlug =
      cat.slug ||
      (cat.name
        ? cat.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : '');

    if (numericId) {
      const [prevRows] = await pool.query<RowDataPacket[]>(
        `SELECT slug, name, type FROM categories WHERE id = ? LIMIT 1`,
        [numericId]
      );
      const prevCat = prevRows[0];

      await pool.query(
        `UPDATE categories
         SET name = COALESCE(?, name),
             slug = COALESCE(?, slug),
             type = COALESCE(?, type),
             description = COALESCE(?, description),
             banner_image = COALESCE(?, banner_image),
             sort_order = COALESCE(?, sort_order),
             is_active = COALESCE(?, is_active)
         WHERE id = ?`,
        [
          cat.name ?? null,
          cat.slug || (cat.name ? generatedSlug : null),
          cat.type ?? null,
          cat.description ?? null,
          cat.bannerImage ?? null,
          cat.sortOrder ?? null,
          cat.isActive === undefined ? null : cat.isActive ? 1 : 0,
          numericId,
        ]
      );
      const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM categories WHERE id = ?`, [
        numericId,
      ]);
      const r = rows[0];
      if (prevCat && r.type === 'PRODUCT_TYPE' && (prevCat.slug !== r.slug || prevCat.name !== r.name)) {
        await pool.query(
          `UPDATE products
           SET category_slug = ?, category_name = ?
           WHERE category_slug = ?`,
          [r.slug, r.name, prevCat.slug]
        );
      }
      return {
        id: String(r.id),
        name: r.name,
        slug: r.slug,
        type: r.type,
        description: r.description || '',
        bannerImage: r.banner_image || '',
        sortOrder: Number(r.sort_order ?? 0),
        isActive: Boolean(r.is_active),
      };
    }

    const slug = generatedSlug || `category-${Date.now().toString().slice(-5)}`;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO categories (name, slug, type, description, banner_image, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         type = VALUES(type),
         description = VALUES(description),
         banner_image = VALUES(banner_image),
         sort_order = VALUES(sort_order),
         is_active = VALUES(is_active)`,
      [
        cat.name || 'New Category',
        slug,
        cat.type || 'PRODUCT_TYPE',
        cat.description || '',
        cat.bannerImage || '',
        cat.sortOrder ?? 99,
        cat.isActive !== false ? 1 : 0,
      ]
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM categories WHERE id = ? OR slug = ? LIMIT 1`,
      [result.insertId || 0, slug]
    );
    const r = rows[0];
    return {
      id: String(r.id),
      name: r.name,
      slug: r.slug,
      type: r.type,
      description: r.description || '',
      bannerImage: r.banner_image || '',
      sortOrder: Number(r.sort_order ?? 0),
      isActive: Boolean(r.is_active),
    };
  }

  async deleteCategory(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM categories WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  // ---------------- PRODUCTS ----------------
  private mapProductRow(r: RowDataPacket, images: RowDataPacket[]): StoreProduct {
    const sortedImgs = [...images].sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
    const primary = sortedImgs.find((im) => Boolean(im.is_primary)) || sortedImgs[0];
    const gallery = sortedImgs.filter((im) => im !== primary).map((im) => String(im.image_url));

    return {
      id: String(r.id),
      name: r.name,
      slug: r.slug,
      formulaNumber: r.formula_number || 'Formula N° 01',
      subtitle: r.subtitle || '',
      description: r.description || '',
      insideFormula: r.inside_formula || '',
      howToUse: r.how_to_use || '',
      fullIngredients: r.full_ingredients || '',
      packagingDelivery: r.packaging_delivery || '',
      highlightBadges: parseJson<string[]>(r.highlight_badges, []),
      keyActives: parseJson<Array<{ name: string; benefit: string; percentage?: string }>>(
        r.key_actives,
        []
      ),
      volume: r.volume || '50 ml',
      basePrice: Number(r.base_price),
      comparePrice: r.compare_price !== null && r.compare_price !== undefined ? Number(r.compare_price) : undefined,
      sku: r.sku,
      stockQuantity: Number(r.stock_quantity ?? 0),
      lowStockThreshold: Number(r.low_stock_threshold ?? 10),
      status: (r.status || 'ACTIVE') as 'ACTIVE' | 'DRAFT' | 'ARCHIVED',
      categorySlug: r.category_slug || 'serum',
      categoryName: r.category_name || 'Serums',
      concern: r.concern || '',
      concernSlugs: parseJson<string[]>(r.concern_slugs, []),
      ingredientSlugs: parseJson<string[]>(r.ingredient_slugs, []),
      imageUrl: primary?.image_url || '/assets/prod-gold-elixir.png',
      gallery,
      featureImage1Url: r.feature_image_1_url || undefined,
      featureImage2Url: r.feature_image_2_url || undefined,
      videoUrl: r.video_url || undefined,
      isFeatured: Boolean(r.is_featured),
      metaTitle: r.meta_title || undefined,
      metaDescription: r.meta_description || undefined,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  }

  async getProducts(): Promise<StoreProduct[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [prodRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM products ORDER BY id ASC`
    );
    if (prodRows.length === 0) return [];

    const [imgRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM product_images ORDER BY sort_order ASC, id ASC`
    );
    const imgsByProd = new Map<number, RowDataPacket[]>();
    for (const img of imgRows) {
      const pid = Number(img.product_id);
      if (!imgsByProd.has(pid)) imgsByProd.set(pid, []);
      imgsByProd.get(pid)!.push(img);
    }

    return prodRows.map((p) => this.mapProductRow(p, imgsByProd.get(Number(p.id)) || []));
  }

  async getProductBySlug(slug: string): Promise<StoreProduct | undefined> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [prodRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM products WHERE slug = ? LIMIT 1`,
      [slug]
    );
    if (prodRows.length === 0) return undefined;
    const p = prodRows[0];
    const [imgRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC`,
      [p.id]
    );
    return this.mapProductRow(p, imgRows);
  }

  async saveProduct(prod: Partial<StoreProduct>): Promise<StoreProduct> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const generatedSlug =
        prod.slug ||
        (prod.name
          ? prod.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
          : '');
      const slug = generatedSlug || `product-${Date.now().toString().slice(-5)}`;
      const sku = prod.sku || `OR-${Date.now().toString().slice(-5)}`;
      const numericId = prod.id && /^\d+$/.test(String(prod.id)) ? Number(prod.id) : null;

      let existingId = numericId;
      if (!existingId && prod.slug) {
        const [found] = await conn.query<RowDataPacket[]>(
          `SELECT id FROM products WHERE slug = ? LIMIT 1`,
          [prod.slug]
        );
        if (found.length > 0) existingId = Number(found[0].id);
      }

      if (existingId) {
        const hasFullPayload = prod.name !== undefined;
        await conn.query(
          `UPDATE products
           SET name = COALESCE(?, name),
               slug = COALESCE(?, slug),
               formula_number = COALESCE(?, formula_number),
               subtitle = COALESCE(?, subtitle),
               description = COALESCE(?, description),
               inside_formula = COALESCE(?, inside_formula),
               how_to_use = COALESCE(?, how_to_use),
               full_ingredients = COALESCE(?, full_ingredients),
               packaging_delivery = COALESCE(?, packaging_delivery),
               highlight_badges = IF(? = 1, ?, highlight_badges),
               key_actives = COALESCE(?, key_actives),
               volume = COALESCE(?, volume),
               base_price = COALESCE(?, base_price),
               compare_price = IF(? = 1, ?, compare_price),
               sku = COALESCE(?, sku),
               stock_quantity = COALESCE(?, stock_quantity),
               low_stock_threshold = COALESCE(?, low_stock_threshold),
               status = COALESCE(?, status),
               category_slug = COALESCE(?, category_slug),
               category_name = COALESCE(?, category_name),
               concern = COALESCE(?, concern),
               concern_slugs = IF(? = 1, ?, concern_slugs),
               ingredient_slugs = IF(? = 1, ?, ingredient_slugs),
               video_url = IF(? = 1, ?, video_url),
               feature_image_1_url = IF(? = 1, ?, feature_image_1_url),
               feature_image_2_url = IF(? = 1, ?, feature_image_2_url),
               is_featured = COALESCE(?, is_featured),
               meta_title = COALESCE(?, meta_title),
               meta_description = COALESCE(?, meta_description)
           WHERE id = ?`,
          [
            prod.name ?? null,
            prod.slug || (prod.name ? generatedSlug : null),
            prod.formulaNumber ?? null,
            prod.subtitle ?? null,
            prod.description ?? null,
            prod.insideFormula ?? null,
            prod.howToUse ?? null,
            prod.fullIngredients ?? null,
            prod.packagingDelivery ?? null,
            Object.prototype.hasOwnProperty.call(prod, 'highlightBadges') ? 1 : 0,
            JSON.stringify(Array.isArray(prod.highlightBadges) ? prod.highlightBadges : []),
            prod.keyActives ? JSON.stringify(prod.keyActives) : null,
            prod.volume ?? null,
            prod.basePrice !== undefined ? Number(prod.basePrice) : null,
            hasFullPayload || Object.prototype.hasOwnProperty.call(prod, 'comparePrice') ? 1 : 0,
            prod.comparePrice !== undefined && prod.comparePrice !== null ? Number(prod.comparePrice) : null,
            prod.sku ?? null,
            prod.stockQuantity !== undefined ? Number(prod.stockQuantity) : null,
            prod.lowStockThreshold !== undefined ? Number(prod.lowStockThreshold) : null,
            prod.status ?? null,
            prod.categorySlug ?? null,
            prod.categoryName ?? null,
            prod.concern ?? null,
            Object.prototype.hasOwnProperty.call(prod, 'concernSlugs') ? 1 : 0,
            JSON.stringify(Array.isArray(prod.concernSlugs) ? prod.concernSlugs : []),
            Object.prototype.hasOwnProperty.call(prod, 'ingredientSlugs') ? 1 : 0,
            JSON.stringify(Array.isArray(prod.ingredientSlugs) ? prod.ingredientSlugs : []),
            hasFullPayload || Object.prototype.hasOwnProperty.call(prod, 'videoUrl') ? 1 : 0,
            prod.videoUrl ?? null,
            hasFullPayload || Object.prototype.hasOwnProperty.call(prod, 'featureImage1Url') ? 1 : 0,
            prod.featureImage1Url ?? null,
            hasFullPayload || Object.prototype.hasOwnProperty.call(prod, 'featureImage2Url') ? 1 : 0,
            prod.featureImage2Url ?? null,
            prod.isFeatured === undefined ? null : prod.isFeatured ? 1 : 0,
            prod.metaTitle ?? null,
            prod.metaDescription ?? null,
            existingId,
          ]
        );
      } else {
        const [ins] = await conn.query<ResultSetHeader>(
          `INSERT INTO products
             (name, slug, formula_number, subtitle, description, inside_formula, how_to_use, full_ingredients, packaging_delivery, highlight_badges, key_actives,
              volume, base_price, compare_price, sku, stock_quantity, low_stock_threshold, weight_grams, status,
              category_slug, category_name, concern, concern_slugs, ingredient_slugs, video_url, feature_image_1_url, feature_image_2_url, is_featured, meta_title, meta_description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 150, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            prod.name || 'New Formula',
            slug,
            prod.formulaNumber || 'Formula N° 07',
            prod.subtitle || '',
            prod.description || '',
            prod.insideFormula || '',
            prod.howToUse || '',
            prod.fullIngredients || '',
            prod.packagingDelivery ||
              `This product’s net contents (${prod.volume || '50 ml'}), ingredient list, and packaging details appear on its pack. Enter your delivery PIN code above to see the options available for your address. For hygiene reasons, opened, used, or partially used skincare products are not eligible for returns or refunds.`,
            JSON.stringify(Array.isArray(prod.highlightBadges) ? prod.highlightBadges : []),
            JSON.stringify(prod.keyActives || []),
            prod.volume || '50 ml',
            Number(prod.basePrice || 0),
            prod.comparePrice ? Number(prod.comparePrice) : null,
            sku,
            Number(prod.stockQuantity || 0),
            Number(prod.lowStockThreshold || 10),
            prod.status || 'ACTIVE',
            prod.categorySlug || 'serum',
            prod.categoryName || 'Serums',
            prod.concern || '',
            JSON.stringify(Array.isArray(prod.concernSlugs) ? prod.concernSlugs : []),
            JSON.stringify(Array.isArray(prod.ingredientSlugs) ? prod.ingredientSlugs : []),
            prod.videoUrl || null,
            prod.featureImage1Url || null,
            prod.featureImage2Url || null,
            prod.isFeatured ? 1 : 0,
            prod.metaTitle || prod.name || 'New Formula',
            prod.metaDescription || prod.subtitle || '',
          ]
        );
        existingId = ins.insertId;
      }

      if (prod.imageUrl !== undefined || prod.gallery !== undefined) {
        await conn.query(`DELETE FROM product_images WHERE product_id = ?`, [existingId]);
        const primaryUrl = prod.imageUrl || '/assets/prod-gold-elixir.png';
        await conn.query(
          `INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary)
           VALUES (?, ?, ?, 1, 1)`,
          [existingId, primaryUrl, prod.name || slug]
        );
        const galleryUrls = Array.isArray(prod.gallery) ? prod.gallery : [];
        for (let i = 0; i < galleryUrls.length; i++) {
          if (galleryUrls[i]) {
            await conn.query(
              `INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary)
               VALUES (?, ?, ?, ?, 0)`,
              [existingId, galleryUrls[i], `${prod.name || slug} view ${i + 2}`, i + 2]
            );
          }
        }
      }

      if (prod.categorySlug) {
        const [catRows] = await conn.query<RowDataPacket[]>(
          `SELECT id FROM categories WHERE slug = ? LIMIT 1`,
          [prod.categorySlug]
        );
        if (catRows.length > 0) {
          await conn.query(`DELETE FROM product_category_map WHERE product_id = ?`, [existingId]);
          await conn.query(
            `INSERT IGNORE INTO product_category_map (product_id, category_id) VALUES (?, ?)`,
            [existingId, catRows[0].id]
          );
        }
      }

      await conn.commit();

      const [savedRows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM products WHERE id = ?`,
        [existingId]
      );
      const [imgRows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC`,
        [existingId]
      );
      return this.mapProductRow(savedRows[0], imgRows);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM products WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  // ---------------- CMS PAGES ----------------
  async getCmsPages(): Promise<StoreCmsPage[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM content_pages ORDER BY id ASC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      metaTitle: r.meta_title || '',
      metaDescription: r.meta_description || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      updatedAt: toIso(r.updated_at),
    }));
  }

  async saveCmsPage(page: Partial<StoreCmsPage>): Promise<StoreCmsPage> {
    const pool = requirePool();
    const generatedSlug =
      page.slug ||
      (page.title
        ? page.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : '');
    const numericId = page.id && /^\d+$/.test(String(page.id)) ? Number(page.id) : null;

    if (numericId) {
      await pool.query(
        `UPDATE content_pages
         SET slug = COALESCE(?, slug),
             title = COALESCE(?, title),
             meta_title = COALESCE(?, meta_title),
             meta_description = COALESCE(?, meta_description),
             content_html = COALESCE(?, content_html),
             is_published = COALESCE(?, is_published)
         WHERE id = ?`,
        [
          page.slug || (page.title ? generatedSlug : null),
          page.title ?? null,
          page.metaTitle ?? null,
          page.metaDescription ?? null,
          page.contentHtml ?? null,
          page.isPublished === undefined ? null : page.isPublished ? 1 : 0,
          numericId,
        ]
      );
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT * FROM content_pages WHERE id = ?`,
        [numericId]
      );
      const r = rows[0];
      return {
        id: String(r.id),
        slug: r.slug,
        title: r.title,
        metaTitle: r.meta_title || '',
        metaDescription: r.meta_description || '',
        contentHtml: r.content_html || '',
        isPublished: Boolean(r.is_published),
        updatedAt: toIso(r.updated_at),
      };
    }

    const slug = generatedSlug || `page-${Date.now().toString().slice(-5)}`;

    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO content_pages (slug, title, meta_title, meta_description, content_html, is_published)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         meta_title = VALUES(meta_title),
         meta_description = VALUES(meta_description),
         content_html = VALUES(content_html),
         is_published = VALUES(is_published)`,
      [
        slug,
        page.title || 'New Page',
        page.metaTitle || '',
        page.metaDescription || '',
        page.contentHtml || '',
        page.isPublished !== false ? 1 : 0,
      ]
    );
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM content_pages WHERE id = ? OR slug = ? LIMIT 1`,
      [ins.insertId || 0, slug]
    );
    const r = rows[0];
    return {
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      metaTitle: r.meta_title || '',
      metaDescription: r.meta_description || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      updatedAt: toIso(r.updated_at),
    };
  }

  async deleteCmsPage(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM content_pages WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  async getPublishedCmsPages(): Promise<StoreCmsPage[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM content_pages WHERE is_published = 1 ORDER BY id ASC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      metaTitle: r.meta_title || '',
      metaDescription: r.meta_description || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      updatedAt: toIso(r.updated_at),
    }));
  }

  async getCmsPageBySlug(slug: string): Promise<StoreCmsPage | undefined> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM content_pages WHERE slug = ? AND is_published = 1 LIMIT 1`,
      [slug]
    );
    if (rows.length === 0) return undefined;
    const r = rows[0];
    return {
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      metaTitle: r.meta_title || '',
      metaDescription: r.meta_description || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      updatedAt: toIso(r.updated_at),
    };
  }

  // ---------------- STOREFRONT ACTIVE CATALOG, RITUALS, BLOGS & FAQS ----------------
  async getActiveCategories(): Promise<StoreCategory[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, slug, type, description, banner_image, sort_order, is_active
       FROM categories
       WHERE is_active = 1
       ORDER BY sort_order ASC, id ASC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      name: r.name,
      slug: r.slug,
      type: r.type,
      description: r.description || '',
      bannerImage: r.banner_image || '',
      sortOrder: Number(r.sort_order ?? 0),
      isActive: Boolean(r.is_active),
    }));
  }

  async getActiveProducts(): Promise<StoreProduct[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [prodRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM products WHERE status = 'ACTIVE' ORDER BY id ASC`
    );
    if (prodRows.length === 0) return [];

    const [imgRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM product_images ORDER BY sort_order ASC, id ASC`
    );
    const imgsByProd = new Map<number, RowDataPacket[]>();
    for (const img of imgRows) {
      const pid = Number(img.product_id);
      if (!imgsByProd.has(pid)) imgsByProd.set(pid, []);
      imgsByProd.get(pid)!.push(img);
    }

    return prodRows.map((p) => this.mapProductRow(p, imgsByProd.get(Number(p.id)) || []));
  }

  async getActiveProductBySlug(slug: string): Promise<StoreProduct | undefined> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [prodRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM products WHERE slug = ? AND status = 'ACTIVE' LIMIT 1`,
      [slug]
    );
    if (prodRows.length === 0) return undefined;
    const p = prodRows[0];
    const [imgRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC`,
      [p.id]
    );
    return this.mapProductRow(p, imgRows);
  }

  async getRituals(includeInactive = false): Promise<StoreRitual[]> {
    const pool = requirePool();
    const sql = includeInactive
      ? `SELECT * FROM combo_rituals ORDER BY id ASC`
      : `SELECT * FROM combo_rituals WHERE is_active = 1 ORDER BY id ASC`;
    const [ritualRows] = await pool.query<RowDataPacket[]>(sql);
    if (ritualRows.length === 0) return [];

    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT cri.ritual_id, cri.quantity,
              p.id AS product_id, p.slug, p.name, p.formula_number, p.volume, p.base_price, p.compare_price,
              pi.image_url
       FROM combo_ritual_items cri
       INNER JOIN products p ON p.id = cri.product_id
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
       ORDER BY cri.ritual_id ASC, p.id ASC`
    );

    const itemsByRitual = new Map<number, StoreRitualItem[]>();
    for (const row of itemRows) {
      const rid = Number(row.ritual_id);
      if (!itemsByRitual.has(rid)) itemsByRitual.set(rid, []);
      itemsByRitual.get(rid)!.push({
        productId: String(row.product_id),
        slug: row.slug,
        name: row.name,
        formulaNumber: row.formula_number || '',
        volume: row.volume || '50 ml',
        basePrice: Number(row.base_price),
        comparePrice: row.compare_price !== null ? Number(row.compare_price) : undefined,
        imageUrl: row.image_url || '/assets/prod-gold-elixir.png',
        quantity: Number(row.quantity ?? 1),
      });
    }

    return ritualRows.map((r) => ({
      id: String(r.id),
      name: r.name,
      slug: r.slug,
      tagline: r.tagline || '',
      description: r.description || '',
      imageUrl: r.image_url,
      editorialImageUrl: r.editorial_image_url || '',
      bundlePrice: Number(r.bundle_price),
      originalTotalPrice: Number(r.original_total_price),
      savingsAmount: Number(r.savings_amount),
      filterCategory: r.filter_category || '',
      isActive: Boolean(r.is_active),
      items: itemsByRitual.get(Number(r.id)) || [],
    }));
  }

  async getBlogPosts(includeDrafts = false): Promise<StoreBlogPost[]> {
    const pool = requirePool();
    const sql = includeDrafts
      ? `SELECT * FROM blog_posts ORDER BY published_at DESC, id DESC`
      : `SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC, id DESC`;
    const [rows] = await pool.query<RowDataPacket[]>(sql);
    return rows.map((r) => ({
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      category: r.category,
      readTime: r.read_time || '5 min read',
      date: r.date || '',
      coverImageUrl: r.cover_image_url,
      excerpt: r.excerpt || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      publishedAt: toIso(r.published_at),
    }));
  }

  async getBlogPostBySlug(slug: string): Promise<StoreBlogPost | undefined> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1`,
      [slug]
    );
    if (rows.length === 0) return undefined;
    const r = rows[0];
    return {
      id: String(r.id),
      slug: r.slug,
      title: r.title,
      category: r.category,
      readTime: r.read_time || '5 min read',
      date: r.date || '',
      coverImageUrl: r.cover_image_url,
      excerpt: r.excerpt || '',
      contentHtml: r.content_html || '',
      isPublished: Boolean(r.is_published),
      publishedAt: toIso(r.published_at),
    };
  }

  async getFaqs(): Promise<StoreFaq[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, category, question, answer, sort_order
       FROM faqs
       ORDER BY sort_order ASC, id ASC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      category: r.category,
      question: r.question,
      answer: r.answer,
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async saveRitual(
    input: Partial<StoreRitual> & { productIds?: Array<string | number> }
  ): Promise<StoreRitual> {
    const pool = requirePool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const generatedSlug =
        input.slug ||
        (input.name
          ? input.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
          : '');
      const slug = generatedSlug || `ritual-${Date.now().toString().slice(-5)}`;
      const numericId = input.id && /^\d+$/.test(String(input.id)) ? Number(input.id) : null;
      let ritualId = numericId;

      if (ritualId) {
        await conn.query(
          `UPDATE combo_rituals
           SET name = COALESCE(?, name),
               slug = COALESCE(?, slug),
               tagline = COALESCE(?, tagline),
               description = COALESCE(?, description),
               image_url = COALESCE(?, image_url),
               editorial_image_url = COALESCE(?, editorial_image_url),
               bundle_price = COALESCE(?, bundle_price),
               original_total_price = COALESCE(?, original_total_price),
               savings_amount = COALESCE(?, savings_amount),
               filter_category = COALESCE(?, filter_category),
               is_active = COALESCE(?, is_active)
           WHERE id = ?`,
          [
            input.name ?? null,
            input.slug || (input.name ? generatedSlug : null),
            input.tagline ?? null,
            input.description ?? null,
            input.imageUrl ?? null,
            input.editorialImageUrl ?? null,
            input.bundlePrice !== undefined ? Number(input.bundlePrice) : null,
            input.originalTotalPrice !== undefined ? Number(input.originalTotalPrice) : null,
            input.savingsAmount !== undefined ? Number(input.savingsAmount) : null,
            input.filterCategory ?? null,
            input.isActive === undefined ? null : input.isActive ? 1 : 0,
            ritualId,
          ]
        );
      } else {
        const bundlePrice = Number(input.bundlePrice || 0);
        const origPrice = Number(input.originalTotalPrice || bundlePrice);
        const savings = input.savingsAmount !== undefined ? Number(input.savingsAmount) : Math.max(0, origPrice - bundlePrice);
        const [ins] = await conn.query<ResultSetHeader>(
          `INSERT INTO combo_rituals
             (name, slug, tagline, description, image_url, editorial_image_url, bundle_price, original_total_price, savings_amount, filter_category, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            input.name || 'New Ritual',
            slug,
            input.tagline || '',
            input.description || '',
            input.imageUrl || '/assets/combo-advanced-repair.png',
            input.editorialImageUrl || '',
            bundlePrice,
            origPrice,
            savings,
            input.filterCategory || 'Curated Rituals',
            input.isActive !== false ? 1 : 0,
          ]
        );
        ritualId = ins.insertId;
      }

      const productIds = Array.isArray(input.productIds)
        ? input.productIds.map((pid) => Number(pid)).filter((pid) => Number.isInteger(pid) && pid > 0)
        : Array.isArray(input.items)
          ? input.items.map((it) => Number(it.productId)).filter((pid) => Number.isInteger(pid) && pid > 0)
          : null;

      if (productIds !== null && ritualId) {
        await conn.query(`DELETE FROM combo_ritual_items WHERE ritual_id = ?`, [ritualId]);
        for (const pid of productIds) {
          await conn.query(
            `INSERT IGNORE INTO combo_ritual_items (ritual_id, product_id, quantity) VALUES (?, ?, 1)`,
            [ritualId, pid]
          );
        }
      }

      await conn.commit();
      const all = await this.getRituals(true);
      const saved = all.find((r) => r.id === String(ritualId));
      if (!saved) throw new Error('Saved ritual could not be loaded.');
      return saved;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async deleteRitual(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM combo_rituals WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  async saveBlogPost(post: Partial<StoreBlogPost>): Promise<StoreBlogPost> {
    const pool = requirePool();
    const generatedSlug =
      post.slug ||
      (post.title
        ? post.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : '');
    const slug = generatedSlug || `blog-${Date.now().toString().slice(-5)}`;
    const numericId = post.id && /^\d+$/.test(String(post.id)) ? Number(post.id) : null;

    if (numericId) {
      await pool.query(
        `UPDATE blog_posts
         SET slug = COALESCE(?, slug),
             title = COALESCE(?, title),
             category = COALESCE(?, category),
             read_time = COALESCE(?, read_time),
             date = COALESCE(?, date),
             cover_image_url = COALESCE(?, cover_image_url),
             excerpt = COALESCE(?, excerpt),
             content_html = COALESCE(?, content_html),
             is_published = COALESCE(?, is_published)
         WHERE id = ?`,
        [
          post.slug || (post.title ? generatedSlug : null),
          post.title ?? null,
          post.category ?? null,
          post.readTime ?? null,
          post.date ?? null,
          post.coverImageUrl ?? null,
          post.excerpt ?? null,
          post.contentHtml ?? null,
          post.isPublished === undefined ? null : post.isPublished ? 1 : 0,
          numericId,
        ]
      );
      const all = await this.getBlogPosts(true);
      const updated = all.find((b) => b.id === String(numericId));
      if (!updated) throw new Error('Updated blog post not found.');
      return updated;
    }

    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO blog_posts
         (slug, title, category, read_time, date, cover_image_url, excerpt, content_html, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        post.title || 'New Journal Entry',
        post.category || 'Skincare Science',
        post.readTime || '4 min read',
        post.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        post.coverImageUrl || '/assets/blog-retinol-vs-antiageing.png',
        post.excerpt || '',
        post.contentHtml || '<p>Journal content...</p>',
        post.isPublished !== false ? 1 : 0,
      ]
    );
    const all = await this.getBlogPosts(true);
    const created = all.find((b) => b.id === String(ins.insertId));
    if (!created) throw new Error('Created blog post not found.');
    return created;
  }

  async deleteBlogPost(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM blog_posts WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  async saveFaq(faq: Partial<StoreFaq>): Promise<StoreFaq> {
    const pool = requirePool();
    const numericId = faq.id && /^\d+$/.test(String(faq.id)) ? Number(faq.id) : null;
    if (numericId) {
      await pool.query(
        `UPDATE faqs
         SET category = COALESCE(?, category),
             question = COALESCE(?, question),
             answer = COALESCE(?, answer),
             sort_order = COALESCE(?, sort_order)
         WHERE id = ?`,
        [
          faq.category ?? null,
          faq.question ?? null,
          faq.answer ?? null,
          faq.sortOrder !== undefined ? Number(faq.sortOrder) : null,
          numericId,
        ]
      );
      const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM faqs WHERE id = ?`, [numericId]);
      const r = rows[0];
      return {
        id: String(r.id),
        category: r.category,
        question: r.question,
        answer: r.answer,
        sortOrder: Number(r.sort_order ?? 0),
      };
    }

    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO faqs (category, question, answer, sort_order) VALUES (?, ?, ?, ?)`,
      [faq.category || 'formulas', faq.question || '', faq.answer || '', Number(faq.sortOrder ?? 99)]
    );
    const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM faqs WHERE id = ?`, [ins.insertId]);
    const r = rows[0];
    return {
      id: String(r.id),
      category: r.category,
      question: r.question,
      answer: r.answer,
      sortOrder: Number(r.sort_order ?? 0),
    };
  }

  async deleteFaq(id: string): Promise<boolean> {
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(`DELETE FROM faqs WHERE id = ?`, [Number(id) || 0]);
    return result.affectedRows > 0;
  }

  // ---------------- PRODUCT REVIEWS & INQUIRIES ----------------
  async getProductReviews(productIdOrSlug: string, includeAll = false): Promise<StoreProductReview[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const statusSql = includeAll ? '' : `AND pr.status = 'APPROVED'`;
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT pr.*, p.slug AS product_slug, p.name AS product_name
       FROM product_reviews pr
       INNER JOIN products p ON p.id = pr.product_id
       WHERE (p.id = ? OR p.slug = ?) ${statusSql}
       ORDER BY pr.created_at DESC, pr.id DESC`,
      [Number(productIdOrSlug) || 0, productIdOrSlug]
    );
    return rows.map((r) => ({
      id: String(r.id),
      productId: String(r.product_id),
      productSlug: r.product_slug || '',
      productName: r.product_name || '',
      reviewerName: r.reviewer_name,
      reviewerEmail: r.reviewer_email || undefined,
      rating: Number(r.rating ?? 5),
      title: r.title || undefined,
      comment: r.comment,
      status: (r.status || 'APPROVED') as 'APPROVED' | 'PENDING' | 'REJECTED',
      createdAt: toIso(r.created_at),
    }));
  }

  async submitProductReview(input: {
    productIdOrSlug: string;
    reviewerName: string;
    reviewerEmail?: string;
    rating: number;
    title?: string;
    comment: string;
    status?: 'APPROVED' | 'PENDING' | 'REJECTED';
  }): Promise<StoreProductReview> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [prodRows] = await pool.query<RowDataPacket[]>(
      `SELECT id, slug, name FROM products WHERE id = ? OR slug = ? LIMIT 1`,
      [Number(input.productIdOrSlug) || 0, input.productIdOrSlug]
    );
    if (prodRows.length === 0) {
      throw new Error('Product not found.');
    }
    const prod = prodRows[0];
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(input.rating || 5))));
    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO product_reviews (product_id, reviewer_name, reviewer_email, rating, title, comment, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(prod.id),
        input.reviewerName.trim(),
        input.reviewerEmail?.trim() || null,
        cleanRating,
        input.title?.trim() || null,
        input.comment.trim(),
        input.status || 'APPROVED',
      ]
    );
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM product_reviews WHERE id = ?`,
      [ins.insertId]
    );
    const r = rows[0];
    return {
      id: String(r.id),
      productId: String(prod.id),
      productSlug: prod.slug,
      productName: prod.name,
      reviewerName: r.reviewer_name,
      reviewerEmail: r.reviewer_email || undefined,
      rating: Number(r.rating),
      title: r.title || undefined,
      comment: r.comment,
      status: r.status,
      createdAt: toIso(r.created_at),
    };
  }

  async getAllReviews(): Promise<StoreProductReview[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT pr.*, p.slug AS product_slug, p.name AS product_name
       FROM product_reviews pr
       INNER JOIN products p ON p.id = pr.product_id
       ORDER BY pr.created_at DESC, pr.id DESC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      productId: String(r.product_id),
      productSlug: r.product_slug || '',
      productName: r.product_name || '',
      reviewerName: r.reviewer_name,
      reviewerEmail: r.reviewer_email || undefined,
      rating: Number(r.rating ?? 5),
      title: r.title || undefined,
      comment: r.comment,
      status: (r.status || 'APPROVED') as 'APPROVED' | 'PENDING' | 'REJECTED',
      createdAt: toIso(r.created_at),
    }));
  }

  async updateReview(
    id: string,
    updates: Partial<Pick<StoreProductReview, 'status' | 'rating' | 'title' | 'comment'>>
  ): Promise<StoreProductReview | undefined> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const numericId = Number(id) || 0;
    await pool.query(
      `UPDATE product_reviews
       SET status = COALESCE(?, status),
           rating = COALESCE(?, rating),
           title = COALESCE(?, title),
           comment = COALESCE(?, comment)
       WHERE id = ?`,
      [
        updates.status ?? null,
        updates.rating !== undefined ? Math.min(5, Math.max(1, Number(updates.rating))) : null,
        updates.title ?? null,
        updates.comment ?? null,
        numericId,
      ]
    );
    const all = await this.getAllReviews();
    return all.find((r) => r.id === String(numericId));
  }

  async deleteReview(id: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM product_reviews WHERE id = ?`,
      [Number(id) || 0]
    );
    return result.affectedRows > 0;
  }

  async getContactInquiries(): Promise<StoreContactInquiry[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM contact_inquiries ORDER BY created_at DESC, id DESC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      fullName: r.full_name,
      email: r.email,
      orderNumber: r.order_number || undefined,
      subject: r.subject,
      message: r.message,
      createdAt: toIso(r.created_at),
    }));
  }

  async deleteContactInquiry(id: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM contact_inquiries WHERE id = ?`,
      [Number(id) || 0]
    );
    return result.affectedRows > 0;
  }

  // ---------------- INGREDIENTS & PAGE CONFIG ----------------
  async getIngredients(includeInactive = false): Promise<StoreIngredient[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const sql = includeInactive
      ? `SELECT * FROM ingredients ORDER BY sort_order ASC, id ASC`
      : `SELECT * FROM ingredients WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`;
    const [rows] = await pool.query<RowDataPacket[]>(sql);
    return rows.map((r) => ({
      id: String(r.id),
      slug: r.slug,
      name: r.name,
      category: r.category || 'radiance',
      categoryLabel: r.category_label || r.category || 'Radiance & Glow',
      badge: r.badge || '',
      inci: r.inci || '',
      description: r.description || '',
      placeInFormula: r.place_in_formula || '',
      formulation: r.formulation || '',
      ctaLabel: r.cta_label || 'Discover the formula',
      ctaHref: r.cta_href || '/shop',
      showInShopFilter: r.show_in_shop_filter === undefined ? true : Boolean(r.show_in_shop_filter),
      sortOrder: Number(r.sort_order ?? 0),
      isActive: Boolean(r.is_active),
    }));
  }

  async saveIngredient(ing: Partial<StoreIngredient>): Promise<StoreIngredient> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const generatedSlug =
      ing.slug ||
      (ing.name
        ? ing.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : '');
    const slug = generatedSlug || `ingredient-${Date.now().toString().slice(-5)}`;
    const numericId = ing.id && /^\d+$/.test(String(ing.id)) ? Number(ing.id) : null;

    if (numericId) {
      await pool.query(
        `UPDATE ingredients
         SET slug = COALESCE(?, slug),
             name = COALESCE(?, name),
             category = COALESCE(?, category),
             category_label = COALESCE(?, category_label),
             badge = COALESCE(?, badge),
             inci = COALESCE(?, inci),
             description = COALESCE(?, description),
             place_in_formula = COALESCE(?, place_in_formula),
             formulation = COALESCE(?, formulation),
             cta_label = COALESCE(?, cta_label),
             cta_href = COALESCE(?, cta_href),
             show_in_shop_filter = COALESCE(?, show_in_shop_filter),
             sort_order = COALESCE(?, sort_order),
             is_active = COALESCE(?, is_active)
         WHERE id = ?`,
        [
          ing.slug || (ing.name ? generatedSlug : null),
          ing.name ?? null,
          ing.category ?? null,
          ing.categoryLabel ?? null,
          ing.badge ?? null,
          ing.inci ?? null,
          ing.description ?? null,
          ing.placeInFormula ?? null,
          ing.formulation ?? null,
          ing.ctaLabel ?? null,
          ing.ctaHref ?? null,
          ing.showInShopFilter === undefined ? null : ing.showInShopFilter ? 1 : 0,
          ing.sortOrder !== undefined ? Number(ing.sortOrder) : null,
          ing.isActive === undefined ? null : ing.isActive ? 1 : 0,
          numericId,
        ]
      );
      const all = await this.getIngredients(true);
      const updated = all.find((x) => x.id === String(numericId));
      if (!updated) throw new Error('Updated ingredient not found.');
      return updated;
    }

    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO ingredients
         (slug, name, category, category_label, badge, inci, description, place_in_formula, formulation, cta_label, cta_href, show_in_shop_filter, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        ing.name || 'New Ingredient',
        ing.category || 'radiance',
        ing.categoryLabel || 'Radiance & Glow',
        ing.badge || '',
        ing.inci || '',
        ing.description || '',
        ing.placeInFormula || '',
        ing.formulation || '',
        ing.ctaLabel || 'Explore formulation',
        ing.ctaHref || '/shop',
        ing.showInShopFilter !== false ? 1 : 0,
        Number(ing.sortOrder ?? 99),
        ing.isActive !== false ? 1 : 0,
      ]
    );
    const all = await this.getIngredients(true);
    const created = all.find((x) => x.id === String(ins.insertId));
    if (!created) throw new Error('Created ingredient not found.');
    return created;
  }

  async deleteIngredient(id: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM ingredients WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  async getIngredientsPageSettings(): Promise<IngredientsPageConfig> {
    await this.ensureSchemaExtensions();
    const defaults: IngredientsPageConfig = {
      eyebrow: 'Featured Ingredients',
      heading: 'Inside the',
      headingEmphasis: 'formula',
      subtitle:
        'An ingredient can explain how a product feels, what gives it its appearance, or why you might choose it.',
      allTabLabel: 'All ingredients',
      filterTabs: [
        { slug: 'radiance', label: 'Radiance & Glow', isActive: true },
        { slug: 'brightening', label: 'Focused Tone', isActive: true },
        { slug: 'hydration', label: 'Hydration & PDRN', isActive: true },
        { slug: 'texture', label: 'Texture Care', isActive: true },
      ],
      closingEyebrow: 'Label & Pack Guidance',
      closingHeading: 'Reading a formula',
      closingBody:
        'Featured ingredients introduce the product. The full ingredient list describes the formula you will use.',
      closingCtaLabel: 'Explore the collection',
      closingCtaHref: '/shop',
      metaTitle: 'Featured Ingredients — Inside the Formula',
      metaDescription:
        'Explore key actives across the Orelli Paris collection: 24K Colloidal Gold, SymWhite 377, Salmon PDRN, Retinol, Vitamin C, and Niacinamide.',
    };
    const stored = await this.getSetting<Partial<IngredientsPageConfig>>('ingredients_page', defaults);
    return {
      ...defaults,
      ...stored,
      allTabLabel: stored.allTabLabel ?? defaults.allTabLabel,
      filterTabs:
        Array.isArray(stored.filterTabs) && stored.filterTabs.length > 0
          ? stored.filterTabs
          : defaults.filterTabs,
    };
  }

  async updateIngredientsPageSettings(
    updates: Partial<IngredientsPageConfig>
  ): Promise<IngredientsPageConfig> {
    await this.ensureSchemaExtensions();
    const current = await this.getIngredientsPageSettings();
    return this.upsertSetting('ingredients_page', { ...current, ...updates });
  }

  async getRitualsPageSettings(): Promise<RitualsPageConfig> {
    await this.ensureSchemaExtensions();
    const defaults: RitualsPageConfig = {
      heroEyebrow: 'Paired skincare',
      heroHeading: 'Curated routines from the Paris collection.',
      heroSubtitle:
        'Discover how Orelli Paris formulas sit together across morning hydration, targeted tone care, and evening texture renewal. Explore each individual product or bring the full routine into your bag.',
      allTabLabel: 'All Rituals',
      filterTabs: [
        { value: 'Texture & Renewal', label: 'Texture & Renewal', isActive: true },
        { value: 'Complete Day & Night', label: 'Complete Day & Night', isActive: true },
        { value: 'Hydration Care', label: 'Hydration Care', isActive: true },
        { value: 'Radiance & Tone', label: 'Radiance & Tone', isActive: true },
      ],
      insideTitleLabel: 'Inside the ritual',
      exploreLabel: 'Explore each formula',
      addToBagLabel: 'Add ritual to bag',
      buyNowLabel: 'Buy now',
      guidanceEyebrow: 'Routine Guidance',
      guidanceHeading: 'Choosing your ritual',
      guidanceBody:
        'Start with the concern you notice most. Each product can be explored individually, so you can see what it brings to the set and decide which steps belong in your routine.',
      guidanceCtaLabel: 'Shop by concern',
      guidanceCtaHref: '/concerns',
      metaTitle: 'Skincare Rituals & Curated Routine Sets',
      metaDescription:
        'Discover curated morning hydration, tone refinement, and evening texture renewal skincare rituals from Orelli Paris.',
    };
    const stored = await this.getSetting<Partial<RitualsPageConfig>>('rituals_page', defaults);
    return {
      ...defaults,
      ...stored,
      filterTabs:
        Array.isArray(stored.filterTabs) && stored.filterTabs.length > 0
          ? stored.filterTabs
          : defaults.filterTabs,
    };
  }

  async updateRitualsPageSettings(
    updates: Partial<RitualsPageConfig>
  ): Promise<RitualsPageConfig> {
    await this.ensureSchemaExtensions();
    const current = await this.getRitualsPageSettings();
    return this.upsertSetting('rituals_page', { ...current, ...updates });
  }

  // ---------------- CONCERNS ----------------
  async getConcerns(includeInactive = false): Promise<StoreConcern[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const sql = includeInactive
      ? `SELECT * FROM concerns ORDER BY sort_order ASC, id ASC`
      : `SELECT * FROM concerns WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`;
    const [rows] = await pool.query<RowDataPacket[]>(sql);
    return rows.map((r) => ({
      id: String(r.id),
      slug: r.slug,
      tag: r.tag || '',
      title: r.title,
      description: r.description || '',
      imageUrl: r.image_url || '/assets/prod-gold-elixir.png',
      leadProductSlug: r.lead_product_slug || '',
      leadProductName: r.lead_product_name || '',
      ctaLabel: r.cta_label || 'Explore concern',
      ctaHref: r.cta_href || `/shop?concern=${encodeURIComponent(r.slug)}`,
      showInShopFilter: r.show_in_shop_filter === undefined ? true : Boolean(r.show_in_shop_filter),
      sortOrder: Number(r.sort_order ?? 0),
      isActive: Boolean(r.is_active),
    }));
  }

  async saveConcern(c: Partial<StoreConcern>): Promise<StoreConcern> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const generatedSlug =
      c.slug ||
      (c.title
        ? c.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : '');
    const slug = generatedSlug || `concern-${Date.now().toString().slice(-5)}`;
    const numericId = c.id && /^\d+$/.test(String(c.id)) ? Number(c.id) : null;

    if (numericId) {
      await pool.query(
        `UPDATE concerns
         SET slug = COALESCE(?, slug),
             tag = COALESCE(?, tag),
             title = COALESCE(?, title),
             description = COALESCE(?, description),
             image_url = COALESCE(?, image_url),
             lead_product_slug = COALESCE(?, lead_product_slug),
             lead_product_name = COALESCE(?, lead_product_name),
             cta_label = COALESCE(?, cta_label),
             cta_href = COALESCE(?, cta_href),
             show_in_shop_filter = COALESCE(?, show_in_shop_filter),
             sort_order = COALESCE(?, sort_order),
             is_active = COALESCE(?, is_active)
         WHERE id = ?`,
        [
          c.slug || (c.title ? generatedSlug : null),
          c.tag ?? null,
          c.title ?? null,
          c.description ?? null,
          c.imageUrl ?? null,
          c.leadProductSlug ?? null,
          c.leadProductName ?? null,
          c.ctaLabel ?? null,
          c.ctaHref ?? null,
          c.showInShopFilter === undefined ? null : c.showInShopFilter ? 1 : 0,
          c.sortOrder !== undefined ? Number(c.sortOrder) : null,
          c.isActive === undefined ? null : c.isActive ? 1 : 0,
          numericId,
        ]
      );
      const all = await this.getConcerns(true);
      const updated = all.find((x) => x.id === String(numericId));
      if (!updated) throw new Error('Updated concern not found.');
      return updated;
    }

    const [ins] = await pool.query<ResultSetHeader>(
      `INSERT INTO concerns
         (slug, tag, title, description, image_url, lead_product_slug, lead_product_name, cta_label, cta_href, show_in_shop_filter, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        c.tag || 'Skin Concern',
        c.title || 'New Concern',
        c.description || '',
        c.imageUrl || '/assets/prod-gold-elixir.png',
        c.leadProductSlug || '',
        c.leadProductName || '',
        c.ctaLabel || 'Explore concern',
        c.ctaHref || `/shop?concern=${encodeURIComponent(slug)}`,
        c.showInShopFilter !== false ? 1 : 0,
        Number(c.sortOrder ?? 99),
        c.isActive !== false ? 1 : 0,
      ]
    );
    const all = await this.getConcerns(true);
    const created = all.find((x) => x.id === String(ins.insertId));
    if (!created) throw new Error('Created concern not found.');
    return created;
  }

  async deleteConcern(id: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM concerns WHERE id = ? OR slug = ?`,
      [Number(id) || 0, id]
    );
    return result.affectedRows > 0;
  }

  async getConcernsPageSettings(): Promise<ConcernsPageConfig> {
    await this.ensureSchemaExtensions();
    const defaults: ConcernsPageConfig = {
      breadcrumbHomeLabel: 'Home',
      breadcrumbCurrentLabel: 'Shop by concern',
      heroEyebrow: 'Shop by concern',
      heroHeading: 'Find your formula',
      heroSubtitle:
        'Look closely. What would you like your skincare to care for first?',
      heroImageUrl: '/assets/concerns-hero.jpg',
      leadFormulaLabel: 'Lead formula:',
      bottomCtaLabel: 'Explore the full collection',
      bottomCtaHref: '/shop',
      metaTitle: 'Find Your Formula — Shop by Skin Concern',
      metaDescription:
        'Begin with what you see in the mirror or feel on your skin. Find the right Orelli Paris formula for dark spots, dullness, fine lines, or hydration.',
    };
    const stored = await this.getSetting<Partial<ConcernsPageConfig>>('concerns_page', defaults);
    return { ...defaults, ...stored };
  }

  async updateConcernsPageSettings(
    updates: Partial<ConcernsPageConfig>
  ): Promise<ConcernsPageConfig> {
    await this.ensureSchemaExtensions();
    const current = await this.getConcernsPageSettings();
    return this.upsertSetting('concerns_page', { ...current, ...updates });
  }

  async getShopPageSettings(): Promise<ShopPageConfig> {
    await this.ensureSchemaExtensions();
    const defaults: ShopPageConfig = {
      breadcrumbHomeLabel: 'Home',
      breadcrumbCurrentLabel: 'The collection',
      heroEyebrow: 'ORELLI PARIS SKINCARE',
      heroHeading: 'The Paris Collection',
      heroSubtitle:
        'A gold-flecked elixir. A cool PDRN jelly. A cream for the dark mark that lingers. Formulated in France and shaped by Korean skin science, the first Orelli collection brings six distinct expressions of care to the dressing table.',
      sidebarTitle: 'Find your formula',
      clearFiltersLabel: 'Clear filters',
      showCategoryFilter: true,
      categoryFilterTitle: 'Category',
      showConcernFilter: true,
      concernFilterTitle: 'Skin Concern',
      showIngredientFilter: true,
      ingredientFilterTitle: 'Featured ingredients',
      collectionCountLabel: 'The collection',
      emptyHeading: 'No Formulations Found',
      emptyBody: 'There are no treatments matching your exact filter selection.',
      editorialPairEyebrow: 'Campagne Parisienne',
      editorialPairHeading: 'Nightly Glow Ritual',
      editorialPairLeftImageUrl: '/assets/campaign-shop-1.jpg',
      editorialPairRightImageUrl: '/assets/campaign-shop-2.jpg',
      metaTitle: 'Shop The Paris Collection — Skincare & Serums',
      metaDescription:
        'Explore Orelli Paris serums, dark spot correctors, PDRN jelly cream, retinol collagen, and collagen sheet masks formulated in France.',
    };
    const stored = await this.getSetting<Partial<ShopPageConfig>>('shop_page', defaults);
    return { ...defaults, ...stored };
  }

  async updateShopPageSettings(updates: Partial<ShopPageConfig>): Promise<ShopPageConfig> {
    await this.ensureSchemaExtensions();
    const current = await this.getShopPageSettings();
    return this.upsertSetting('shop_page', { ...current, ...updates });
  }

  // ---------------- HOME PAGE & NEWSLETTER ----------------
  async getHomePageSettings(): Promise<HomePageConfig> {
    await this.ensureSchemaExtensions();
    const stored = await this.getSetting<Partial<HomePageConfig>>('home_page', DEFAULT_HOME_PAGE);
    return {
      ...DEFAULT_HOME_PAGE,
      ...stored,
      heroVideoOptions: { ...DEFAULT_VIDEO_OPTIONS, ...(stored.heroVideoOptions || {}) },
      ritualVideoOptions: { ...DEFAULT_VIDEO_OPTIONS, ...(stored.ritualVideoOptions || {}) },
    };
  }

  async updateHomePageSettings(updates: Partial<HomePageConfig>): Promise<HomePageConfig> {
    await this.ensureSchemaExtensions();
    const current = await this.getHomePageSettings();
    return this.upsertSetting('home_page', { ...current, ...updates });
  }

  async saveNewsletterSubscriber(email: string): Promise<NewsletterSubscriber> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const cleanEmail = email.trim().toLowerCase();
    await pool.query(
      `INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)`,
      [cleanEmail]
    );
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, email, created_at FROM newsletter_subscribers WHERE email = ? LIMIT 1`,
      [cleanEmail]
    );
    const r = rows[0];
    return {
      id: String(r.id),
      email: String(r.email),
      createdAt: toIso(r.created_at),
    };
  }

  async getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC`
    );
    return rows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      createdAt: toIso(r.created_at),
    }));
  }

  async deleteNewsletterSubscriber(id: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM newsletter_subscribers WHERE id = ?`,
      [Number(id) || 0]
    );
    return result.affectedRows > 0;
  }

  // ---------------- ORDERS ----------------
  private mapOrderRow(r: RowDataPacket, items: RowDataPacket[]): StoreOrder {
    const addr = parseJson<Record<string, string>>(r.shipping_address, {});
    return {
      id: String(r.id),
      orderNumber: r.order_number,
      invoiceNumber: r.invoice_number || '',
      customerName: r.customer_name,
      customerEmail: r.customer_email,
      customerPhone: r.customer_phone,
      shippingAddress: {
        line1: addr.line1 || addr.addressLine1 || '',
        line2: addr.line2,
        city: addr.city || '',
        state: addr.state || '',
        pincode: addr.pincode || '',
      },
      items: items.map((it) => ({
        id: it.product_id ?? it.id,
        name: it.product_name,
        slug: it.product_slug || '',
        formula: it.formula || undefined,
        unitPrice: Number(it.unit_price),
        quantity: Number(it.quantity),
        total: Number(it.total_price),
        imageUrl: it.image_url || undefined,
      })),
      subtotal: Number(r.subtotal),
      shippingFee: Number(r.shipping_fee ?? 0),
      taxAmount: Number(r.tax_amount ?? 0),
      grandTotal: Number(r.total_amount),
      paymentMethod: r.payment_method || 'RAZORPAY',
      paymentStatus: r.payment_status,
      orderStatus: r.order_status,
      shiprocketAwb: r.awb_code || undefined,
      shiprocketCourier: r.courier_name || undefined,
      trackingStatus: r.tracking_status || undefined,
      notes: r.notes || undefined,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at || r.created_at),
    };
  }

  async getOrders(): Promise<StoreOrder[]> {
    const pool = requirePool();
    const [orderRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders ORDER BY created_at DESC, id DESC`
    );
    if (orderRows.length === 0) return [];

    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items ORDER BY id ASC`
    );
    const itemsByOrder = new Map<number, RowDataPacket[]>();
    for (const item of itemRows) {
      const oid = Number(item.order_id);
      if (!itemsByOrder.has(oid)) itemsByOrder.set(oid, []);
      itemsByOrder.get(oid)!.push(item);
    }

    return orderRows.map((o) => this.mapOrderRow(o, itemsByOrder.get(Number(o.id)) || []));
  }

  async getOrderByNumber(orderNumber: string): Promise<StoreOrder | undefined> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE order_number = ? LIMIT 1`,
      [orderNumber]
    );
    if (rows.length === 0) return undefined;
    const o = rows[0];
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
      [o.id]
    );
    return this.mapOrderRow(o, items);
  }

  async updateOrderStatus(
    orderNumber: string,
    updates: Partial<StoreOrder>
  ): Promise<StoreOrder | undefined> {
    const pool = requirePool();
    await pool.query(
      `UPDATE orders
       SET payment_status = COALESCE(?, payment_status),
           order_status = COALESCE(?, order_status),
           awb_code = COALESCE(?, awb_code),
           courier_name = COALESCE(?, courier_name),
           tracking_status = COALESCE(?, tracking_status),
           notes = COALESCE(?, notes)
       WHERE order_number = ?`,
      [
        updates.paymentStatus ?? null,
        updates.orderStatus ?? null,
        updates.shiprocketAwb ?? null,
        updates.shiprocketCourier ?? null,
        updates.trackingStatus ?? null,
        updates.notes ?? null,
        orderNumber,
      ]
    );

    const updated = await this.getOrderByNumber(orderNumber);
    if (updated) {
      await pool.query(
        `INSERT INTO order_timeline (order_id, event_type, description, actor)
         VALUES (?, 'STATUS_UPDATED', ?, 'ADMIN')`,
        [
          Number(updated.id),
          updates.trackingStatus || `Order updated to ${updated.orderStatus}`,
        ]
      );
    }
    return updated;
  }

  // ---------------- CUSTOMERS ----------------
  async getCustomers(): Promise<StoreCustomer[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT u.*,
              ua.address_line1, ua.address_line2, ua.city, ua.state, ua.pincode,
              COUNT(o.id) AS total_orders,
              COALESCE(SUM(o.total_amount), 0) AS total_spent
       FROM users u
       LEFT JOIN user_addresses ua ON ua.user_id = u.id AND ua.is_default = 1
       LEFT JOIN orders o ON LOWER(o.customer_email) = LOWER(u.email)
       WHERE u.role = 'CUSTOMER'
       GROUP BY u.id, ua.id
       ORDER BY u.created_at DESC, u.id DESC`
    );

    return rows.map((r) => ({
      id: String(r.id),
      fullName: r.full_name || '',
      email: r.email || '',
      phone: r.phone,
      skinConcern: r.skin_concern || '',
      totalOrders: Number(r.total_orders ?? 0),
      totalSpent: Number(r.total_spent ?? 0),
      address: r.address_line1
        ? {
            line1: r.address_line1,
            line2: r.address_line2 || undefined,
            city: r.city || '',
            state: r.state || '',
            pincode: r.pincode || '',
          }
        : undefined,
      status: (r.status || 'ACTIVE') as 'ACTIVE' | 'INACTIVE',
      createdAt: toIso(r.created_at),
    }));
  }

  async saveCustomer(cust: Partial<StoreCustomer>): Promise<StoreCustomer> {
    const pool = requirePool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const numericId = cust.id && /^\d+$/.test(String(cust.id)) ? Number(cust.id) : null;
      let userId = numericId;

      if (!userId && cust.email) {
        const [found] = await conn.query<RowDataPacket[]>(
          `SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`,
          [cust.email]
        );
        if (found.length > 0) userId = Number(found[0].id);
      }

      if (userId) {
        await conn.query(
          `UPDATE users
           SET full_name = COALESCE(?, full_name),
               email = COALESCE(?, email),
               phone = COALESCE(?, phone),
               skin_concern = COALESCE(?, skin_concern),
               status = COALESCE(?, status)
           WHERE id = ?`,
          [
            cust.fullName ?? null,
            cust.email ?? null,
            cust.phone ?? null,
            cust.skinConcern ?? null,
            cust.status ?? null,
            userId,
          ]
        );
      } else {
        const [ins] = await conn.query<ResultSetHeader>(
          `INSERT INTO users (full_name, email, phone, skin_concern, role, status)
           VALUES (?, ?, ?, ?, 'CUSTOMER', ?)
           ON DUPLICATE KEY UPDATE
             full_name = VALUES(full_name),
             email = COALESCE(VALUES(email), email),
             skin_concern = COALESCE(VALUES(skin_concern), skin_concern)`,
          [
            cust.fullName || 'Client',
            cust.email || null,
            cust.phone || `unknown-${Date.now()}`,
            cust.skinConcern || '',
            cust.status || 'ACTIVE',
          ]
        );
        userId = ins.insertId;
        if (!userId && cust.phone) {
          const [row] = await conn.query<RowDataPacket[]>(
            `SELECT id FROM users WHERE phone = ? LIMIT 1`,
            [cust.phone]
          );
          userId = Number(row[0].id);
        }
      }

      if (cust.address && cust.address.line1 && userId) {
        await conn.query(`DELETE FROM user_addresses WHERE user_id = ? AND is_default = 1`, [
          userId,
        ]);
        await conn.query(
          `INSERT INTO user_addresses
             (user_id, address_type, recipient_name, phone, address_line1, address_line2, city, state, pincode, is_default)
           VALUES (?, 'HOME', ?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            userId,
            cust.fullName || 'Client',
            cust.phone || '',
            cust.address.line1,
            cust.address.line2 || null,
            cust.address.city || '',
            cust.address.state || '',
            cust.address.pincode || '',
          ]
        );
      }

      await conn.commit();
      const all = await this.getCustomers();
      return all.find((c) => c.id === String(userId)) || all[0];
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async getCustomerAccountLookup(rawQuery: string): Promise<{
    customer: StoreCustomer | null;
    addresses: Array<{
      id: string;
      addressType: string;
      recipientName: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      isDefault: boolean;
    }>;
    orders: StoreOrder[];
  }> {
    const pool = requirePool();
    const query = String(rawQuery || '').trim();
    if (!query) {
      return { customer: null, addresses: [], orders: [] };
    }

    const isEmail = query.includes('@');
    let email = isEmail ? query.toLowerCase() : '';
    let orders: StoreOrder[] = [];

    if (isEmail) {
      const [orderRows] = await pool.query<RowDataPacket[]>(
        `SELECT order_number FROM orders WHERE LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC, id DESC`,
        [email]
      );
      for (const r of orderRows) {
        const ord = await this.getOrderByNumber(String(r.order_number));
        if (ord) orders.push(ord);
      }
    } else {
      const ord = await this.getOrderByNumber(query);
      if (ord) {
        orders = [ord];
        email = (ord.customerEmail || '').toLowerCase();
      }
    }

    let customer: StoreCustomer | null = null;
    const addresses: Array<{
      id: string;
      addressType: string;
      recipientName: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      isDefault: boolean;
    }> = [];

    if (email) {
      const allCustomers = await this.getCustomers();
      customer = allCustomers.find((c) => c.email.toLowerCase() === email) || null;
      if (customer) {
        const [addrRows] = await pool.query<RowDataPacket[]>(
          `SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC`,
          [Number(customer.id)]
        );
        for (const a of addrRows) {
          addresses.push({
            id: String(a.id),
            addressType: a.address_type || 'HOME',
            recipientName: a.recipient_name || customer.fullName,
            phone: a.phone || customer.phone,
            line1: a.address_line1 || '',
            line2: a.address_line2 || undefined,
            city: a.city || '',
            state: a.state || '',
            pincode: a.pincode || '',
            isDefault: Boolean(a.is_default),
          });
        }
      }
    }

    return { customer, addresses, orders };
  }

  private async getUserIdByEmail(rawEmail: string): Promise<number | null> {
    const pool = requirePool();
    const email = rawEmail.trim().toLowerCase();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1`,
      [email]
    );
    return rows.length ? Number(rows[0].id) : null;
  }

  async listCustomerAddresses(rawEmail: string) {
    const pool = requirePool();
    const userId = await this.getUserIdByEmail(rawEmail);
    if (!userId) return [];
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC`,
      [userId]
    );
    return rows.map((a) => ({
      id: String(a.id),
      addressType: a.address_type || 'HOME',
      recipientName: a.recipient_name || '',
      phone: a.phone || '',
      line1: a.address_line1 || '',
      line2: a.address_line2 || undefined,
      city: a.city || '',
      state: a.state || '',
      pincode: a.pincode || '',
      isDefault: Boolean(a.is_default),
    }));
  }

  async addCustomerAddress(
    rawEmail: string,
    input: {
      addressType?: 'HOME' | 'WORK' | 'OTHER';
      recipientName: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      isDefault?: boolean;
    }
  ) {
    const pool = requirePool();
    let userId = await this.getUserIdByEmail(rawEmail);
    if (!userId) {
      const [ins] = await pool.query<ResultSetHeader>(
        `INSERT INTO users (full_name, email, phone, role, status) VALUES (?, ?, ?, 'CUSTOMER', 'ACTIVE')`,
        [input.recipientName.trim(), rawEmail.trim().toLowerCase(), input.phone.trim()]
      );
      userId = ins.insertId;
    }

    const existing = await this.listCustomerAddresses(rawEmail);
    const makeDefault = Boolean(input.isDefault) || existing.length === 0;
    if (makeDefault) {
      await pool.query(`UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    }

    const addrType = ['HOME', 'WORK', 'OTHER'].includes(String(input.addressType || '').toUpperCase())
      ? String(input.addressType).toUpperCase()
      : 'HOME';

    await pool.query(
      `INSERT INTO user_addresses
         (user_id, address_type, recipient_name, phone, address_line1, address_line2, city, state, pincode, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        addrType,
        input.recipientName.trim(),
        input.phone.trim(),
        input.line1.trim(),
        input.line2?.trim() || null,
        input.city.trim(),
        input.state.trim(),
        input.pincode.trim(),
        makeDefault ? 1 : 0,
      ]
    );
    return this.listCustomerAddresses(rawEmail);
  }

  async updateCustomerAddress(
    rawEmail: string,
    addressId: number,
    input: {
      addressType?: 'HOME' | 'WORK' | 'OTHER';
      recipientName: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      isDefault?: boolean;
    }
  ) {
    const pool = requirePool();
    const userId = await this.getUserIdByEmail(rawEmail);
    if (!userId) throw new Error('Customer account not found.');

    const addrType = ['HOME', 'WORK', 'OTHER'].includes(String(input.addressType || '').toUpperCase())
      ? String(input.addressType).toUpperCase()
      : 'HOME';

    if (input.isDefault) {
      await pool.query(`UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    }

    const [res] = await pool.query<ResultSetHeader>(
      `UPDATE user_addresses
       SET address_type = ?, recipient_name = ?, phone = ?, address_line1 = ?, address_line2 = ?,
           city = ?, state = ?, pincode = ?, is_default = COALESCE(?, is_default)
       WHERE id = ? AND user_id = ?`,
      [
        addrType,
        input.recipientName.trim(),
        input.phone.trim(),
        input.line1.trim(),
        input.line2?.trim() || null,
        input.city.trim(),
        input.state.trim(),
        input.pincode.trim(),
        input.isDefault !== undefined ? (input.isDefault ? 1 : 0) : null,
        addressId,
        userId,
      ]
    );
    if (res.affectedRows === 0) throw new Error('Address not found.');
    return this.listCustomerAddresses(rawEmail);
  }

  async deleteCustomerAddress(rawEmail: string, addressId: number) {
    const pool = requirePool();
    const userId = await this.getUserIdByEmail(rawEmail);
    if (!userId) throw new Error('Customer account not found.');

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT is_default FROM user_addresses WHERE id = ? AND user_id = ? LIMIT 1`,
      [addressId, userId]
    );
    if (!rows.length) throw new Error('Address not found.');
    const wasDefault = Boolean(rows[0].is_default);

    await pool.query(`DELETE FROM user_addresses WHERE id = ? AND user_id = ?`, [addressId, userId]);

    if (wasDefault) {
      const [remaining] = await pool.query<RowDataPacket[]>(
        `SELECT id FROM user_addresses WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
        [userId]
      );
      if (remaining.length) {
        await pool.query(`UPDATE user_addresses SET is_default = 1 WHERE id = ?`, [remaining[0].id]);
      }
    }
    return this.listCustomerAddresses(rawEmail);
  }

  async setDefaultCustomerAddress(rawEmail: string, addressId: number) {
    const pool = requirePool();
    const userId = await this.getUserIdByEmail(rawEmail);
    if (!userId) throw new Error('Customer account not found.');

    await pool.query(`UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    const [res] = await pool.query<ResultSetHeader>(
      `UPDATE user_addresses SET is_default = 1 WHERE id = ? AND user_id = ?`,
      [addressId, userId]
    );
    if (res.affectedRows === 0) throw new Error('Address not found.');
    return this.listCustomerAddresses(rawEmail);
  }

  async createCustomerOtp(rawEmail: string): Promise<{ code: string }> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const email = rawEmail.trim().toLowerCase();

    // Simple 30-second cooldown per email to prevent spam
    const [recent] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM customer_otps
       WHERE email = ? AND created_at > DATE_SUB(NOW(), INTERVAL 30 SECOND)
       LIMIT 1`,
      [email]
    );
    if (recent.length > 0) {
      throw new Error('Please wait 30 seconds before requesting another verification code.');
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const otpHash = crypto.createHash('sha256').update(`${email}:${code}`).digest('hex');

    await pool.query(`DELETE FROM customer_otps WHERE email = ?`, [email]);
    await pool.query(
      `INSERT INTO customer_otps (email, otp_hash, attempts, expires_at)
       VALUES (?, ?, 0, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [email, otpHash]
    );

    return { code };
  }

  async verifyCustomerOtp(rawEmail: string, rawCode: string): Promise<boolean> {
    await this.ensureSchemaExtensions();
    const pool = requirePool();
    const email = rawEmail.trim().toLowerCase();
    const code = rawCode.trim();

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, otp_hash, attempts FROM customer_otps
       WHERE email = ? AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [email]
    );
    if (rows.length === 0) {
      throw new Error('Verification code expired or not found. Please request a new code.');
    }

    const row = rows[0];
    if (Number(row.attempts) >= 5) {
      await pool.query(`DELETE FROM customer_otps WHERE email = ?`, [email]);
      throw new Error('Too many incorrect attempts. Please request a new verification code.');
    }

    const expectedHash = crypto.createHash('sha256').update(`${email}:${code}`).digest('hex');
    const a = Buffer.from(String(row.otp_hash), 'utf8');
    const b = Buffer.from(expectedHash, 'utf8');
    const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!matches) {
      await pool.query(`UPDATE customer_otps SET attempts = attempts + 1 WHERE id = ?`, [row.id]);
      throw new Error('Incorrect verification code. Please try again.');
    }

    await pool.query(`DELETE FROM customer_otps WHERE email = ?`, [email]);
    return true;
  }

  async updateCustomerProfile(
    rawEmail: string,
    updates: { fullName: string; phone: string; skinConcern?: string }
  ): Promise<StoreCustomer> {
    await this.ensureSchemaExtensions();
    const email = rawEmail.trim().toLowerCase();
    return this.saveCustomer({
      email,
      fullName: updates.fullName.trim(),
      phone: updates.phone.trim(),
      skinConcern: updates.skinConcern?.trim() || '',
    });
  }

  async trackGuestOrder(
    rawOrderNumber: string,
    rawContact: string
  ): Promise<StoreOrder | null> {
    const orderNumber = rawOrderNumber.trim();
    const contact = rawContact.trim().toLowerCase();
    if (!orderNumber || !contact) return null;

    const ord = await this.getOrderByNumber(orderNumber);
    if (!ord) return null;

    const emailMatch = (ord.customerEmail || '').toLowerCase() === contact;
    const phoneClean = (ord.customerPhone || '').replace(/\D/g, '').slice(-10);
    const contactPhoneClean = contact.replace(/\D/g, '').slice(-10);
    const phoneMatch = Boolean(phoneClean && contactPhoneClean && phoneClean === contactPhoneClean);

    if (!emailMatch && !phoneMatch) return null;
    return ord;
  }

  async saveContactInquiry(input: {
    fullName: string;
    email: string;
    orderNumber?: string;
    subject: string;
    message: string;
  }): Promise<{ id: number; createdAt: string }> {
    const pool = requirePool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_inquiries (
        id INT NOT NULL AUTO_INCREMENT,
        full_name VARCHAR(160) NOT NULL,
        email VARCHAR(160) NOT NULL,
        order_number VARCHAR(64) DEFAULT NULL,
        subject VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO contact_inquiries (full_name, email, order_number, subject, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        input.fullName.trim(),
        input.email.trim(),
        input.orderNumber?.trim() || null,
        input.subject.trim(),
        input.message.trim(),
      ]
    );
    return { id: Number(res.insertId), createdAt: new Date().toISOString() };
  }

  // ---------------- SETTINGS ----------------
  isDatabaseConfigured(): boolean {
    return getPool() !== null;
  }

  private async getSetting<T>(key: string, fallback: T): Promise<T> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT setting_value FROM store_settings WHERE setting_key = ? LIMIT 1`,
      [key]
    );
    if (rows.length === 0) return fallback;
    return parseJson<T>(rows[0].setting_value, fallback);
  }

  private async upsertSetting<T>(key: string, value: T): Promise<T> {
    const pool = requirePool();
    await pool.query(
      `INSERT INTO store_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, JSON.stringify(value)]
    );
    return value;
  }

  async getPaymentSettings(): Promise<PaymentGatewaySettings> {
    return this.getSetting('payments', DEFAULT_PAYMENT_SETTINGS);
  }

  async updatePaymentSettings(
    updates: Partial<PaymentGatewaySettings>
  ): Promise<PaymentGatewaySettings> {
    const current = await this.getPaymentSettings();
    return this.upsertSetting('payments', { ...current, ...updates });
  }

  async getShiprocketSettings(): Promise<ShiprocketSettings> {
    return this.getSetting('shiprocket', DEFAULT_SHIPROCKET_SETTINGS);
  }

  async updateShiprocketSettings(
    updates: Partial<ShiprocketSettings>
  ): Promise<ShiprocketSettings> {
    const current = await this.getShiprocketSettings();
    return this.upsertSetting('shiprocket', { ...current, ...updates });
  }

  async getNavigation(): Promise<NavigationSettings> {
    return this.getSetting('navigation', DEFAULT_NAVIGATION);
  }

  async updateNavigation(updates: Partial<NavigationSettings>): Promise<NavigationSettings> {
    const current = await this.getNavigation();
    return this.upsertSetting('navigation', { ...current, ...updates });
  }

  async getBrandingSettings(): Promise<BrandingSettings> {
    const stored = await this.getSetting<Partial<BrandingSettings>>('branding', DEFAULT_BRANDING);
    return { ...DEFAULT_BRANDING, ...stored };
  }

  async updateBrandingSettings(
    updates: Partial<BrandingSettings>
  ): Promise<BrandingSettings> {
    const sanitized: Partial<BrandingSettings> = { ...updates };

    if (updates.gaMeasurementId !== undefined) {
      const ga = String(updates.gaMeasurementId || '').trim().toUpperCase();
      if (ga && !/^(G|AW|DC|UA)-[A-Z0-9-]+$/.test(ga)) {
        throw new Error('Invalid Google Analytics ID format. Expected e.g. G-XXXXXXXXXX.');
      }
      sanitized.gaMeasurementId = ga;
    }

    if (updates.gtmContainerId !== undefined) {
      const gtm = String(updates.gtmContainerId || '').trim().toUpperCase();
      if (gtm && !/^GTM-[A-Z0-9]+$/.test(gtm)) {
        throw new Error('Invalid Google Tag Manager ID format. Expected e.g. GTM-XXXXXXX.');
      }
      sanitized.gtmContainerId = gtm;
    }

    if (updates.metaPixelId !== undefined) {
      const pixel = String(updates.metaPixelId || '').trim();
      if (pixel && !/^\d{5,25}$/.test(pixel)) {
        throw new Error('Invalid Meta Pixel ID format. Expected numeric ID only.');
      }
      sanitized.metaPixelId = pixel;
    }

    if (updates.googleSiteVerification !== undefined) {
      let token = String(updates.googleSiteVerification || '').trim();
      const metaMatch = token.match(/content\s*=\s*["']([^"']+)["']/i);
      if (metaMatch?.[1]) {
        token = metaMatch[1].trim();
      }
      if (token && !/^[A-Za-z0-9_-]{8,128}$/.test(token)) {
        throw new Error(
          'Invalid Google Search Console verification code. Paste either the content token or full <meta> tag.'
        );
      }
      sanitized.googleSiteVerification = token;
    }

    const current = await this.getBrandingSettings();
    return this.upsertSetting('branding', { ...current, ...sanitized });
  }

  async getPdpCopySettings(): Promise<PdpCopySettings> {
    await this.ensureSchemaExtensions();
    const stored = await this.getSetting<Partial<PdpCopySettings>>('pdp_copy', DEFAULT_PDP_COPY);
    return {
      ...DEFAULT_PDP_COPY,
      ...stored,
      formulationStandards:
        Array.isArray(stored.formulationStandards) && stored.formulationStandards.length > 0
          ? stored.formulationStandards
          : DEFAULT_PDP_COPY.formulationStandards,
      productVideoOptions: { ...DEFAULT_VIDEO_OPTIONS, ...(stored.productVideoOptions || {}) },
    };
  }

  async updatePdpCopySettings(
    updates: Partial<PdpCopySettings>
  ): Promise<PdpCopySettings> {
    await this.ensureSchemaExtensions();
    const current = await this.getPdpCopySettings();
    return this.upsertSetting('pdp_copy', { ...current, ...updates });
  }

  // ---------------- AUTH ----------------
  private inMemoryAdminCreds: AdminCredentials | null = null;
  private inMemoryAdminReset: {
    email: string;
    otpHash: string;
    createdAt: number;
    expiresAt: number;
    attempts: number;
  } | null = null;

  private hashAdminPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt:${salt}:${derived}`;
  }

  private verifyAdminPasswordSecret(pass: string, storedValue: string): boolean {
    if (!storedValue) return false;
    if (storedValue.startsWith('scrypt:')) {
      const parts = storedValue.split(':');
      if (parts.length !== 3) return false;
      const [, salt, hexHash] = parts;
      if (!salt || !hexHash) return false;
      try {
        const expected = Buffer.from(hexHash, 'hex');
        const actual = crypto.scryptSync(pass, salt, expected.length);
        return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
      } catch {
        return false;
      }
    }
    const passBuf = Buffer.from(pass);
    const storedBuf = Buffer.from(storedValue);
    return passBuf.length === storedBuf.length && crypto.timingSafeEqual(passBuf, storedBuf);
  }

  private async getExplicitStoredAdminCreds(): Promise<AdminCredentials | null> {
    if (getPool()) {
      const pool = requirePool();
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT setting_value FROM store_settings WHERE setting_key = ? LIMIT 1`,
        ['admin_credentials']
      );
      if (rows.length > 0) {
        const parsed = parseJson<AdminCredentials | null>(rows[0].setting_value, null);
        if (parsed?.email && parsed?.passwordHashOrPlain) {
          return parsed;
        }
      }
    }
    return this.inMemoryAdminCreds;
  }

  async getEffectiveAdminInfo(): Promise<{
    email: string;
    source: 'database' | 'env' | 'default';
    hasCustomPassword: boolean;
  }> {
    const creds = await this.getEffectiveAdminCredentials();
    return {
      email: creds.email,
      source: creds.source,
      hasCustomPassword: creds.source === 'database',
    };
  }

  private async getEffectiveAdminCredentials(): Promise<
    AdminCredentials & { source: 'database' | 'env' | 'default' }
  > {
    const stored = await this.getExplicitStoredAdminCreds();
    if (stored) {
      return { ...stored, source: 'database' };
    }

    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envEmail && envPass) {
      return {
        email: envEmail,
        passwordHashOrPlain: envPass,
        source: 'env',
      };
    }

    return {
      email: 'contact@orelliparis.com',
      passwordHashOrPlain: 'Admin@#1357',
      source: 'default',
    };
  }

  private async saveAdminCredentials(creds: AdminCredentials): Promise<void> {
    this.inMemoryAdminCreds = creds;
    if (getPool()) {
      await this.upsertSetting('admin_credentials', creds);
    }
  }

  async verifyAdminCredentials(email: string, pass: string): Promise<boolean> {
    const normalizedInput = String(email || '').toLowerCase().trim();
    if (!normalizedInput || !pass) return false;
    const effective = await this.getEffectiveAdminCredentials();
    return (
      normalizedInput === effective.email.toLowerCase().trim() &&
      this.verifyAdminPasswordSecret(pass, effective.passwordHashOrPlain)
    );
  }

  async changeAdminPassword(params: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ email: string }> {
    const currentPassword = String(params.currentPassword || '');
    const newPassword = String(params.newPassword || '');
    if (!currentPassword || !newPassword) {
      throw new Error('Current password and new password are required.');
    }
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }

    const effective = await this.getEffectiveAdminCredentials();
    if (!this.verifyAdminPasswordSecret(currentPassword, effective.passwordHashOrPlain)) {
      throw new Error('Current password is incorrect.');
    }

    await this.saveAdminCredentials({
      email: effective.email.toLowerCase().trim(),
      passwordHashOrPlain: this.hashAdminPassword(newPassword),
    });
    return { email: effective.email.toLowerCase().trim() };
  }

  async requestAdminPasswordReset(email: string): Promise<{
    matched: boolean;
    email?: string;
    otpCode?: string;
    expiresInMinutes: number;
    cooldownSecondsRemaining?: number;
  }> {
    const normalizedInput = String(email || '').toLowerCase().trim();
    const effective = await this.getEffectiveAdminCredentials();
    const adminEmail = effective.email.toLowerCase().trim();

    if (!normalizedInput || normalizedInput !== adminEmail) {
      return { matched: false, expiresInMinutes: 10 };
    }

    const now = Date.now();
    const existingReset = getPool()
      ? await this.getSetting<{
          email: string;
          otpHash: string;
          createdAt: number;
          expiresAt: number;
          attempts: number;
        } | null>('admin_password_reset', null)
      : this.inMemoryAdminReset;

    if (existingReset && now - Number(existingReset.createdAt || 0) < 30_000) {
      const waitSec = Math.ceil((30_000 - (now - Number(existingReset.createdAt || 0))) / 1000);
      return {
        matched: true,
        email: adminEmail,
        expiresInMinutes: 10,
        cooldownSecondsRemaining: waitSec,
      };
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const otpHash = crypto.createHash('sha256').update(`${adminEmail}:${otpCode}`).digest('hex');
    const resetRecord = {
      email: adminEmail,
      otpHash,
      createdAt: now,
      expiresAt: now + 10 * 60 * 1000,
      attempts: 0,
    };

    this.inMemoryAdminReset = resetRecord;
    if (getPool()) {
      await this.upsertSetting('admin_password_reset', resetRecord);
    }

    return {
      matched: true,
      email: adminEmail,
      otpCode,
      expiresInMinutes: 10,
    };
  }

  async resetAdminPasswordWithOtp(params: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<{ email: string }> {
    const normalizedInput = String(params.email || '').toLowerCase().trim();
    const code = String(params.code || '').trim();
    const newPassword = String(params.newPassword || '');

    if (!normalizedInput || !code || !newPassword) {
      throw new Error('Admin email, 6-digit verification code, and new password are required.');
    }
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }

    const resetRecord = getPool()
      ? await this.getSetting<{
          email: string;
          otpHash: string;
          createdAt: number;
          expiresAt: number;
          attempts: number;
        } | null>('admin_password_reset', null)
      : this.inMemoryAdminReset;

    if (
      !resetRecord ||
      resetRecord.email.toLowerCase().trim() !== normalizedInput ||
      Date.now() > Number(resetRecord.expiresAt || 0)
    ) {
      throw new Error('Reset code is invalid or has expired. Request a new code.');
    }

    if (Number(resetRecord.attempts || 0) >= 5) {
      throw new Error('Too many failed verification attempts. Request a new reset code.');
    }

    const candidateHash = crypto
      .createHash('sha256')
      .update(`${normalizedInput}:${code}`)
      .digest('hex');
    const expectedBuf = Buffer.from(resetRecord.otpHash, 'hex');
    const actualBuf = Buffer.from(candidateHash, 'hex');
    const isMatch =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isMatch) {
      const updated = { ...resetRecord, attempts: Number(resetRecord.attempts || 0) + 1 };
      this.inMemoryAdminReset = updated;
      if (getPool()) {
        await this.upsertSetting('admin_password_reset', updated);
      }
      throw new Error('Invalid verification code. Please check your email and try again.');
    }

    const effective = await this.getEffectiveAdminCredentials();
    const adminEmail = effective.email.toLowerCase().trim();

    await this.saveAdminCredentials({
      email: adminEmail,
      passwordHashOrPlain: this.hashAdminPassword(newPassword),
    });

    this.inMemoryAdminReset = null;
    if (getPool()) {
      const pool = requirePool();
      await pool.query(`DELETE FROM store_settings WHERE setting_key = ?`, ['admin_password_reset']);
    }

    return { email: adminEmail };
  }
}

declare global {
  var __ecommerceStoreInstance: MySqlStoreRepository | undefined;
}

export const ecommerceStore = globalThis.__ecommerceStoreInstance || new MySqlStoreRepository();
if (process.env.NODE_ENV !== 'production') {
  globalThis.__ecommerceStoreInstance = ecommerceStore;
}
