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
  basePrice: number;
  comparePrice?: number;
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
  createdAt: string;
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
