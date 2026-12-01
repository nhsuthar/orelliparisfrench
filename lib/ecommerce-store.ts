import fs from 'fs';
import path from 'path';
import { PRODUCTS as DEFAULT_PRODUCTS } from './catalog';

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
  howToUse: string;
  fullIngredients: string;
  keyActives: Array<{ name: string; benefit: string; percentage?: string }>;
  volume: string;
  basePrice: number; // Regular / Selling price
  comparePrice?: number; // Offer / MRP strikethrough price
  sku: string;
  stockQuantity: number;
  lowStockThreshold?: number;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  categorySlug: string;
  categoryName: string;
  concern: string;
  imageUrl: string;
  gallery?: string[];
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
}

export interface AdminCredentials {
  email: string;
  passwordHashOrPlain: string;
}

export interface FullStoreData {
  categories: StoreCategory[];
  products: StoreProduct[];
  cmsPages: StoreCmsPage[];
  orders: StoreOrder[];
  customers: StoreCustomer[];
  paymentSettings: PaymentGatewaySettings;
  shiprocketSettings: ShiprocketSettings;
  navigation: NavigationSettings;
  branding: BrandingSettings;
  adminCredentials: AdminCredentials;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'ecommerce-store.json');

// Initial Categories Seed
const DEFAULT_CATEGORIES: StoreCategory[] = [
  { id: 'cat-1', name: 'Cellular Serums', slug: 'serum', type: 'PRODUCT_TYPE', description: 'Concentrated French botanical elixirs delivering direct cellular rejuvenation.', sortOrder: 1, isActive: true },
  { id: 'cat-2', name: 'Treatment Crèmes', slug: 'creme', type: 'PRODUCT_TYPE', description: 'Deep barrier restoration crèmes enriched with ocean marine collagen and golden actives.', sortOrder: 2, isActive: true },
  { id: 'cat-3', name: 'Bio-Cellulose Masks', slug: 'mask', type: 'PRODUCT_TYPE', description: 'Infusion recovery masks for immediate post-treatment plumping and barrier repair.', sortOrder: 3, isActive: true },
  { id: 'cat-4', name: 'Anti-Ageing & Firming', slug: 'anti-ageing', type: 'CONCERN', description: 'Target fine lines, cellular density loss, and architectural contour firmness.', sortOrder: 4, isActive: true },
  { id: 'cat-5', name: 'Dark Spots & Pigmentation', slug: 'dark-spots', type: 'CONCERN', description: 'Inhibit melanogenesis and clarify post-inflammatory hyperpigmentation.', sortOrder: 5, isActive: true },
  { id: 'cat-6', name: 'Hydration & Barrier Repair', slug: 'hydration', type: 'CONCERN', description: 'Multi-depth dermal hydration with high-weight hyaluronic reservoirs.', sortOrder: 6, isActive: true },
  { id: 'cat-7', name: 'Dullness & Radiance Loss', slug: 'dullness', type: 'CONCERN', description: '24K optical radiance and micro-circulation brightening for tired complexions.', sortOrder: 7, isActive: true },
];

// Initial CMS Pages Seed
const DEFAULT_CMS_PAGES: StoreCmsPage[] = [
  {
    id: 'cms-1',
    slug: 'about',
    title: 'About Our Atelier & Heritage',
    metaTitle: 'About ORELLI PARIS — Parisian Haute Skincare Atelier',
    metaDescription: 'Discover the heritage of ORELLI PARIS, formulated on Rue de la Paix with rare botanicals and cellular science.',
    contentHtml: '<h3>Rue de la Paix Heritage</h3><p>Founded at the intersection of haute couture and cellular dermatology, ORELLI PARIS crafts exquisite skincare formulations in limited micro-batches.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-2',
    slug: 'ingredients',
    title: 'Active Ingredients Codex',
    metaTitle: 'Active Ingredients Codex — 15 Synergistic Bio-Actives | ORELLI PARIS',
    metaDescription: 'Explore our master ingredient glossary: 24K colloidal gold, SymWhite 377, pure marine collagen, and ethyl ascorbic acid.',
    contentHtml: '<h3>Clinical Bio-Actives</h3><p>Every active is harvested in Grasse, France or sourced from verified European biotechnological laboratories.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-3',
    slug: 'faqs',
    title: 'Frequently Asked Questions',
    metaTitle: 'Concierge FAQs & Customer Care | ORELLI PARIS',
    metaDescription: 'Answers to inquiries regarding formulation synergy, application rituals, shipping, and returns.',
    contentHtml: '<h3>Haute Concierge FAQs</h3><p>All formulations are formulated without parabens, silicones, sulfates, or artificial fragrances.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-4',
    slug: 'shipping-returns',
    title: 'Shipping & White-Glove Returns',
    metaTitle: 'Express Shipping & Returns | ORELLI PARIS',
    metaDescription: 'Complimentary BlueDart air express across India on orders above ₹2,500. 14-day boutique return policy.',
    contentHtml: '<h3>Express Logistics</h3><p>Orders are dispatched within 24 hours from our climate-controlled boutique fulfillment centers in Mumbai and Gurugram.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-5',
    slug: 'privacy-policy',
    title: 'Privacy & Data Protection',
    metaTitle: 'Privacy Policy | ORELLI PARIS',
    metaDescription: 'Your personal data and payment credentials are encrypted using 256-bit bank-grade SSL protocol.',
    contentHtml: '<h3>Data Security</h3><p>We respect client discretion and never monetize or disclose customer personal data.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-6',
    slug: 'terms',
    title: 'Terms of Service & Atelier Privileges',
    metaTitle: 'Terms of Service | ORELLI PARIS',
    metaDescription: 'Official terms governing orders, deliveries, intellectual property, and client satisfaction.',
    contentHtml: '<h3>Maison Terms</h3><p>By engaging with ORELLI PARIS, clients enjoy access to exclusive formulations and consultation privileges.</p>',
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
];

// Initial Customers Seed
const DEFAULT_CUSTOMERS: StoreCustomer[] = [
  {
    id: 'cust-1',
    fullName: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 98765 43210',
    skinConcern: 'Dullness & Radiance Loss',
    totalOrders: 2,
    totalSpent: 7196,
    address: {
      line1: 'B-402, Signature Towers',
      line2: 'Sector 54, Golf Course Road',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
    },
    status: 'ACTIVE',
    createdAt: '2025-10-12T08:30:00Z',
  },
  {
    id: 'cust-2',
    fullName: 'Kavita Iyer',
    email: 'kavita@example.com',
    phone: '+91 98201 12345',
    skinConcern: 'Dark Spots & Pigmentation',
    totalOrders: 1,
    totalSpent: 1599,
    address: {
      line1: '14, Silver Beach Enclave',
      line2: 'Juhu Tara Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400049',
    },
    status: 'ACTIVE',
    createdAt: '2025-10-14T12:00:00Z',
  },
  {
    id: 'cust-3',
    fullName: 'Rohan Mehra',
    email: 'rohan@example.com',
    phone: '+91 99110 54321',
    skinConcern: 'Anti-Ageing & Firming',
    totalOrders: 1,
    totalSpent: 4999,
    address: {
      line1: 'House 42, Vasant Vihar',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110057',
    },
    status: 'ACTIVE',
    createdAt: '2025-11-20T14:15:00Z',
  },
];

// Initial Orders Seed
const DEFAULT_ORDERS: StoreOrder[] = [
  {
    id: 'ord_1',
    orderNumber: 'OR-892104',
    invoiceNumber: 'INV-2025-0104',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav@example.com',
    customerPhone: '+91 98765 43210',
    shippingAddress: {
      line1: 'B-402, Signature Towers',
      line2: 'Sector 54, Golf Course Road',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
    },
    items: [
      { id: 1, name: '24K Gold Radiance Elixir 15-IN-1', slug: 'gold-elixir', formula: 'Formula N° 01', unitPrice: 1699, quantity: 1, total: 1699 },
      { id: 2, name: 'Retinol Collagen Firming Cream', slug: 'retinol-collagen', formula: 'Formula N° 02', unitPrice: 1899, quantity: 1, total: 1899 },
    ],
    subtotal: 3598,
    shippingFee: 0,
    taxAmount: 549,
    grandTotal: 3598,
    paymentMethod: 'RAZORPAY',
    paymentStatus: 'PAID',
    orderStatus: 'SHIPPED',
    shiprocketAwb: '14328901239',
    shiprocketCourier: 'BlueDart Air Express (Shiprocket)',
    trackingStatus: 'In Transit — Dispatched from Delhi Hub',
    notes: 'Fragile handling requested by client.',
    createdAt: '2025-11-28T10:30:00Z',
    updatedAt: '2025-11-28T16:00:00Z',
  },
  {
    id: 'ord_2',
    orderNumber: 'OR-781902',
    invoiceNumber: 'INV-2025-0098',
    customerName: 'Kavita Iyer',
    customerEmail: 'kavita@example.com',
    customerPhone: '+91 98201 12345',
    shippingAddress: {
      line1: '14, Silver Beach Enclave',
      line2: 'Juhu Tara Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400049',
    },
    items: [
      { id: 3, name: '377 Tone & Dark Spot Corrector', slug: 'spot-corrector', formula: 'Formula N° 03', unitPrice: 1599, quantity: 1, total: 1599 },
    ],
    subtotal: 1599,
    shippingFee: 0,
    taxAmount: 244,
    grandTotal: 1599,
    paymentMethod: 'RAZORPAY',
    paymentStatus: 'PAID',
    orderStatus: 'DELIVERED',
    shiprocketAwb: '14328892110',
    shiprocketCourier: 'Delhivery Priority Air',
    trackingStatus: 'Delivered — Signature on delivery by recipient',
    notes: 'Complimentary sample included.',
    createdAt: '2025-10-14T14:15:00Z',
    updatedAt: '2025-10-17T11:20:00Z',
  },
  {
    id: 'ord_3',
    orderNumber: 'OR-991205',
    invoiceNumber: 'INV-2025-0105',
    customerName: 'Rohan Mehra',
    customerEmail: 'rohan@example.com',
    customerPhone: '+91 99110 54321',
    shippingAddress: {
      line1: 'House 42, Vasant Vihar',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110057',
    },
    items: [
      { id: 'combo-1', name: 'Radiant Glass Skin Quad (Combo Ritual)', slug: 'glass-skin-quad', formula: 'Atelier Synergy Set', unitPrice: 4999, quantity: 1, total: 4999 },
    ],
    subtotal: 4999,
    shippingFee: 0,
    taxAmount: 762,
    grandTotal: 4999,
    paymentMethod: 'COD',
    paymentStatus: 'PENDING',
    orderStatus: 'PROCESSING',
    shiprocketAwb: 'SR29831001IN',
    shiprocketCourier: 'Shadowfax Air',
    trackingStatus: 'Manifested — Scheduled for Courier Pickup',
    notes: 'Verify contact before delivery.',
    createdAt: '2025-11-29T18:45:00Z',
    updatedAt: '2025-11-29T19:00:00Z',
  },
];

// Initial Navigation Settings Seed
const DEFAULT_NAVIGATION: NavigationSettings = {
  headerMenu: [
    { id: 'nav-1', label: 'Shop', url: '/shop', sortOrder: 1 },
    { id: 'nav-2', label: 'Concerns', url: '/concerns', sortOrder: 2 },
    { id: 'nav-3', label: 'Ingredients', url: '/ingredients', sortOrder: 3 },
    { id: 'nav-4', label: 'Rituals', url: '/rituals', sortOrder: 4 },
    { id: 'nav-6', label: 'About us', url: '/about', sortOrder: 5 },
  ],
  footerDiscoverMenu: [
    { id: 'fnav-1', label: 'The collection', url: '/shop', sortOrder: 1 },
    { id: 'fnav-2', label: 'Shop by concern', url: '/concerns', sortOrder: 2 },
    { id: 'fnav-3', label: 'Ingredients', url: '/ingredients', sortOrder: 3 },
    { id: 'fnav-4', label: 'Rituals', url: '/rituals', sortOrder: 4 },
    { id: 'fnav-5', label: 'The Orelli Journal', url: '/blogs', sortOrder: 5 },
  ],
  footerAssistanceMenu: [
    { id: 'fnav-6', label: 'Contact us', url: '/contact', sortOrder: 1 },
    { id: 'fnav-7', label: 'Questions & care guide', url: '/faqs', sortOrder: 2 },
    { id: 'fnav-8', label: 'Care guide', url: '/care-guide', sortOrder: 3 },
    { id: 'fnav-9', label: 'Shipping & returns', url: '/shipping-returns', sortOrder: 4 },
    { id: 'fnav-10', label: 'Track an order', url: '/account/orders', sortOrder: 5 },
  ],
};

// Initial Branding Settings Seed
const DEFAULT_BRANDING: BrandingSettings = {
  storeName: 'ORELLI PARIS',
  tagline: 'Glow, the French Way.',
  logoUrl: '/assets/orelli-paris-logo.png',
  faviconUrl: '/favicon.ico',
  announcementText: 'Complimentary shipping on orders above ₹2,500 · Discover the first skincare collection from Orelli Paris',
  announcementActive: true,
  supportEmail: 'contact@orelliparis.com',
  supportPhone: '',
  addressLine: '',
  socialInstagram: 'https://instagram.com/orelliparis',
  socialFacebook: 'https://facebook.com/orelliparis',
  socialLinkedin: 'https://linkedin.com/company/orelli-paris',
};

// Initial Payment Settings
const DEFAULT_PAYMENT_SETTINGS: PaymentGatewaySettings = {
  razorpayEnabled: true,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_luxury_orelli',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || 'secret_sample_key',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_orelli',
  currency: 'INR',
  isTestMode: true,
  codEnabled: true,
};

// Initial Shiprocket Settings
const DEFAULT_SHIPROCKET_SETTINGS: ShiprocketSettings = {
  email: process.env.SHIPROCKET_EMAIL || 'logistics@orelli-paris.com',
  password: '••••••••••••',
  token: process.env.SHIPROCKET_TOKEN || 'sr_live_token_verified',
  pickupPincode: '400001',
  defaultWarehouse: 'ORELLI Mumbai Atelier Hub',
  preferredCourier: 'BlueDart Air Express',
  autoGenerateAwb: true,
  freeShippingThreshold: 2500,
  standardShippingFee: 150,
};

// Initial Admin Credentials
const DEFAULT_ADMIN_CREDENTIALS: AdminCredentials = {
  email: process.env.ADMIN_EMAIL || 'admin@orelli-paris.com',
  passwordHashOrPlain: process.env.ADMIN_PASSWORD || 'Admin@Orelli2026!',
};

class StoreRepository {
  private data: FullStoreData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): FullStoreData {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed: FullStoreData = JSON.parse(raw);
        if (parsed.products) {
          parsed.products = parsed.products.map((p) => {
            const gallery = p.gallery && p.gallery.length
              ? [...p.gallery]
              : [
                  '/assets/story-science-pipette.jpg',
                  '/assets/story-grasse-harvest.jpg',
                  '/assets/story-dermatology.jpg',
                ];
            while (gallery.length < 3) {
              gallery.push('/assets/story-science-pipette.jpg');
            }
            return {
              ...p,
              gallery,
              videoUrl: p.videoUrl || '/assets/hero-video.mp4',
            };
          });
        }
        return parsed;
      }
    } catch (err) {
      console.warn('Could not read existing store data, initializing fresh defaults:', err);
    }

    // Map default products into StoreProduct format
    const products: StoreProduct[] = DEFAULT_PRODUCTS.map((p) => ({
      id: String(p.id),
      name: p.name,
      slug: p.slug,
      formulaNumber: p.formulaNumber,
      subtitle: p.subtitle,
      description: p.description,
      howToUse: p.howToUse,
      fullIngredients: p.fullIngredients,
      keyActives: p.keyActives,
      volume: p.volume,
      basePrice: p.basePrice,
      comparePrice: p.comparePrice,
      sku: p.sku,
      stockQuantity: p.stockQuantity,
      status: p.status,
      categorySlug: p.categorySlug,
      categoryName: p.categoryName,
      concern: p.concern,
      imageUrl: p.imageUrl,
      gallery: [
        '/assets/story-science-pipette.jpg',
        '/assets/story-grasse-harvest.jpg',
        '/assets/story-dermatology.jpg',
      ],
      videoUrl: '/assets/hero-video.mp4',
      isFeatured: true,
      metaTitle: `${p.name} — Haute Skincare | ORELLI PARIS`,
      metaDescription: p.subtitle,
      createdAt: '2025-10-01T00:00:00Z',
      updatedAt: new Date().toISOString(),
    }));

    const initialData: FullStoreData = {
      categories: DEFAULT_CATEGORIES,
      products,
      cmsPages: DEFAULT_CMS_PAGES,
      orders: DEFAULT_ORDERS,
      customers: DEFAULT_CUSTOMERS,
      paymentSettings: DEFAULT_PAYMENT_SETTINGS,
      shiprocketSettings: DEFAULT_SHIPROCKET_SETTINGS,
      navigation: DEFAULT_NAVIGATION,
      branding: DEFAULT_BRANDING,
      adminCredentials: DEFAULT_ADMIN_CREDENTIALS,
    };

    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Could not write initial store data to disk:', err);
    }

    return initialData;
  }

  private persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist store data:', err);
    }
  }

  // --- CATEGORIES ---
  public getCategories(): StoreCategory[] {
    return [...this.data.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  public getCategory(id: string): StoreCategory | undefined {
    return this.data.categories.find((c) => c.id === id || c.slug === id);
  }

  public saveCategory(category: Partial<StoreCategory> & { name?: string }): StoreCategory {
    let existingIndex = this.data.categories.findIndex(
      (c) => (category.id && c.id === category.id) || (category.slug && c.slug === category.slug)
    );

    if (existingIndex >= 0) {
      const existing = this.data.categories[existingIndex];
      const slug = category.slug || (category.name ? category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : existing.slug);
      this.data.categories[existingIndex] = {
        ...existing,
        ...category,
        slug,
      };
      this.persist();
      return this.data.categories[existingIndex];
    } else {
      const name = category.name || 'New Category';
      const slug = category.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const newCat: StoreCategory = {
        id: category.id || `cat-${Date.now()}`,
        name,
        slug,
        type: category.type || 'PRODUCT_TYPE',
        description: category.description || '',
        bannerImage: category.bannerImage || '',
        sortOrder: category.sortOrder ?? this.data.categories.length + 1,
        isActive: category.isActive !== undefined ? category.isActive : true,
      };
      this.data.categories.push(newCat);
      this.persist();
      return newCat;
    }
  }

  public deleteCategory(id: string): boolean {
    const initialLen = this.data.categories.length;
    this.data.categories = this.data.categories.filter((c) => c.id !== id && c.slug !== id);
    if (this.data.categories.length !== initialLen) {
      this.persist();
      return true;
    }
    return false;
  }

  // --- PRODUCTS ---
  public getProducts(): StoreProduct[] {
    return [...this.data.products];
  }

  public getProduct(idOrSlug: string): StoreProduct | undefined {
    return this.data.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  }

  public saveProduct(product: Partial<StoreProduct>): StoreProduct {
    let existingIndex = this.data.products.findIndex(
      (p) => (product.id && p.id === product.id) || (product.slug && p.slug === product.slug)
    );

    if (existingIndex >= 0) {
      const existing = this.data.products[existingIndex];
      const slug = product.slug || (product.name ? product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : existing.slug);
      this.data.products[existingIndex] = {
        ...existing,
        ...product,
        slug,
        updatedAt: new Date().toISOString(),
      };
      this.persist();
      return this.data.products[existingIndex];
    } else {
      const name = product.name || 'New Formulation';
      const slug = product.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const newProd: StoreProduct = {
        id: product.id || `prod-${Date.now()}`,
        name,
        slug,
        formulaNumber: product.formulaNumber || `Formula N° ${this.data.products.length + 1}`,
        subtitle: product.subtitle || name,
        description: product.description || '',
        howToUse: product.howToUse || '',
        fullIngredients: product.fullIngredients || '',
        keyActives: product.keyActives || [],
        volume: product.volume || '50 ml',
        basePrice: product.basePrice || 1699,
        comparePrice: product.comparePrice || (product.basePrice ? product.basePrice + 500 : 2199),
        sku: product.sku || `ORELLI-${slug.toUpperCase()}`,
        stockQuantity: product.stockQuantity !== undefined ? product.stockQuantity : 50,
        status: product.status || 'ACTIVE',
        categorySlug: product.categorySlug || 'serum',
        categoryName: product.categoryName || 'Cellular Serums',
        concern: product.concern || 'Anti-Ageing & Firming',
        imageUrl: product.imageUrl || '/assets/prod-gold-elixir.png',
        gallery: product.gallery && product.gallery.length ? product.gallery : [
          '/assets/prod-gold-elixir.png',
          '/assets/story-science-pipette.jpg',
          '/assets/story-grasse-harvest.jpg',
        ],
        videoUrl: product.videoUrl || '/assets/hero-video.mp4',
        isFeatured: product.isFeatured !== undefined ? product.isFeatured : true,
        metaTitle: product.metaTitle || `${name} — Haute Skincare | ORELLI PARIS`,
        metaDescription: product.metaDescription || product.subtitle || product.description?.slice(0, 160) || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.products.push(newProd);
      this.persist();
      return newProd;
    }
  }

  public deleteProduct(id: string): boolean {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter((p) => p.id !== id && p.slug !== id);
    if (this.data.products.length !== initialLen) {
      this.persist();
      return true;
    }
    return false;
  }

  // --- CMS PAGES ---
  public getCmsPages(): StoreCmsPage[] {
    return [...this.data.cmsPages];
  }

  public getCmsPage(idOrSlug: string): StoreCmsPage | undefined {
    return this.data.cmsPages.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  }

  public saveCmsPage(page: Partial<StoreCmsPage> & { title: string }): StoreCmsPage {
    const slug = page.slug || page.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let existingIndex = this.data.cmsPages.findIndex((p) => p.id === page.id || p.slug === slug);

    if (existingIndex >= 0) {
      this.data.cmsPages[existingIndex] = {
        ...this.data.cmsPages[existingIndex],
        ...page,
        slug,
        updatedAt: new Date().toISOString(),
      };
      this.persist();
      return this.data.cmsPages[existingIndex];
    } else {
      const newPage: StoreCmsPage = {
        id: page.id || `cms-${Date.now()}`,
        slug,
        title: page.title,
        metaTitle: page.metaTitle || `${page.title} | ORELLI PARIS`,
        metaDescription: page.metaDescription || '',
        contentHtml: page.contentHtml || '',
        isPublished: page.isPublished !== undefined ? page.isPublished : true,
        updatedAt: new Date().toISOString(),
      };
      this.data.cmsPages.push(newPage);
      this.persist();
      return newPage;
    }
  }

  public deleteCmsPage(id: string): boolean {
    const initialLen = this.data.cmsPages.length;
    this.data.cmsPages = this.data.cmsPages.filter((p) => p.id !== id && p.slug !== id);
    if (this.data.cmsPages.length !== initialLen) {
      this.persist();
      return true;
    }
    return false;
  }

  // --- ORDERS ---
  public getOrders(): StoreOrder[] {
    return [...this.data.orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getOrder(idOrNumber: string): StoreOrder | undefined {
    return this.data.orders.find((o) => o.id === idOrNumber || o.orderNumber === idOrNumber);
  }

  public updateOrderStatus(
    orderNumber: string,
    updates: {
      orderStatus?: StoreOrder['orderStatus'];
      paymentStatus?: StoreOrder['paymentStatus'];
      shiprocketAwb?: string;
      shiprocketCourier?: string;
      trackingStatus?: string;
      notes?: string;
    }
  ): StoreOrder | null {
    const order = this.data.orders.find((o) => o.orderNumber === orderNumber);
    if (!order) return null;

    if (updates.orderStatus) order.orderStatus = updates.orderStatus;
    if (updates.paymentStatus) order.paymentStatus = updates.paymentStatus;
    if (updates.shiprocketAwb) order.shiprocketAwb = updates.shiprocketAwb;
    if (updates.shiprocketCourier) order.shiprocketCourier = updates.shiprocketCourier;
    if (updates.trackingStatus) order.trackingStatus = updates.trackingStatus;
    if (updates.notes) order.notes = updates.notes;
    order.updatedAt = new Date().toISOString();

    this.persist();
    return order;
  }

  public addOrder(order: StoreOrder): StoreOrder {
    this.data.orders.unshift(order);
    this.persist();
    return order;
  }

  // --- CUSTOMERS ---
  public getCustomers(): StoreCustomer[] {
    return [...this.data.customers];
  }

  public getCustomer(idOrEmail: string): StoreCustomer | undefined {
    return this.data.customers.find((c) => c.id === idOrEmail || c.email === idOrEmail);
  }

  public saveCustomer(customer: Partial<StoreCustomer> & { fullName: string; email: string; phone: string }): StoreCustomer {
    const existingIndex = this.data.customers.findIndex((c) => c.id === customer.id || c.email === customer.email);
    if (existingIndex >= 0) {
      this.data.customers[existingIndex] = {
        ...this.data.customers[existingIndex],
        ...customer,
      };
      this.persist();
      return this.data.customers[existingIndex];
    } else {
      const newCust: StoreCustomer = {
        id: customer.id || `cust-${Date.now()}`,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        skinConcern: customer.skinConcern || 'General Radiance',
        totalOrders: customer.totalOrders || 0,
        totalSpent: customer.totalSpent || 0,
        address: customer.address,
        status: customer.status || 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      this.data.customers.push(newCust);
      this.persist();
      return newCust;
    }
  }

  // --- SETTINGS (GATEWAYS, SHIPROCKET, BRANDING, NAVIGATION) ---
  public getPaymentSettings(): PaymentGatewaySettings {
    return { ...this.data.paymentSettings };
  }

  public updatePaymentSettings(updates: Partial<PaymentGatewaySettings>): PaymentGatewaySettings {
    this.data.paymentSettings = {
      ...this.data.paymentSettings,
      ...updates,
    };
    this.persist();
    return this.data.paymentSettings;
  }

  public getShiprocketSettings(): ShiprocketSettings {
    return { ...this.data.shiprocketSettings };
  }

  public updateShiprocketSettings(updates: Partial<ShiprocketSettings>): ShiprocketSettings {
    this.data.shiprocketSettings = {
      ...this.data.shiprocketSettings,
      ...updates,
    };
    this.persist();
    return this.data.shiprocketSettings;
  }

  public getBrandingSettings(): BrandingSettings {
    return { ...this.data.branding };
  }

  public updateBrandingSettings(updates: Partial<BrandingSettings>): BrandingSettings {
    this.data.branding = {
      ...this.data.branding,
      ...updates,
    };
    this.persist();
    return this.data.branding;
  }

  public getNavigation(): NavigationSettings {
    return { ...this.data.navigation };
  }

  public updateNavigation(updates: Partial<NavigationSettings>): NavigationSettings {
    this.data.navigation = {
      ...this.data.navigation,
      ...updates,
    };
    this.persist();
    return this.data.navigation;
  }

  // --- ADMIN CREDENTIALS ---
  public verifyAdminCredentials(email: string, password: string): boolean {
    const creds = this.data.adminCredentials;
    if (email.toLowerCase().trim() === creds.email.toLowerCase().trim() && password === creds.passwordHashOrPlain) {
      return true;
    }
    // Fallback default admin access
    if (email.toLowerCase().trim() === 'admin@orelli-paris.com' && password === 'Admin@Orelli2026!') {
      return true;
    }
    return false;
  }

  public updateAdminCredentials(email: string, password: string): boolean {
    this.data.adminCredentials = {
      email: email.trim(),
      passwordHashOrPlain: password,
    };
    this.persist();
    return true;
  }
}

// Global Singleton
declare global {
  var __ecommerceStoreInstance: StoreRepository | undefined;
}

export const ecommerceStore = globalThis.__ecommerceStoreInstance || new StoreRepository();
if (process.env.NODE_ENV !== 'production') {
  globalThis.__ecommerceStoreInstance = ecommerceStore;
}
