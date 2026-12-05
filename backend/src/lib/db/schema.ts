import {
  mysqlTable,
  bigint,
  varchar,
  text,
  longtext,
  decimal,
  int,
  boolean,
  timestamp,
  json,
  mysqlEnum,
  primaryKey,
} from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

// 1. Categories & Concerns
export const categories = mysqlTable('categories', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 150 }).notNull().unique(),
  type: mysqlEnum('type', ['PRODUCT_TYPE', 'CONCERN', 'INGREDIENT']).notNull(),
  description: text('description'),
  bannerImage: varchar('banner_image', { length: 500 }),
  sortOrder: int('sort_order').default(0),
  isActive: boolean('is_active').default(true),
});

// 2. Products Master
export const products = mysqlTable('products', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  formulaNumber: varchar('formula_number', { length: 80 }),
  subtitle: varchar('subtitle', { length: 255 }),
  description: text('description'),
  howToUse: text('how_to_use'),
  fullIngredients: text('full_ingredients'),
  keyActives: json('key_actives').$type<Array<{ name: string; benefit: string; percentage?: string }>>(),
  volume: varchar('volume', { length: 50 }).default('50 ml'),
  basePrice: decimal('base_price', { precision: 10, scale: 2 }).notNull(),
  comparePrice: decimal('compare_price', { precision: 10, scale: 2 }),
  sku: varchar('sku', { length: 100 }).notNull().unique(),
  stockQuantity: int('stock_quantity').notNull().default(0),
  lowStockThreshold: int('low_stock_threshold').default(10),
  weightGrams: int('weight_grams').default(150),
  status: mysqlEnum('status', ['DRAFT', 'ACTIVE', 'ARCHIVED']).default('ACTIVE'),
  categorySlug: varchar('category_slug', { length: 150 }).default('serum'),
  categoryName: varchar('category_name', { length: 150 }).default('Serums'),
  concern: varchar('concern', { length: 150 }),
  videoUrl: varchar('video_url', { length: 500 }),
  isFeatured: boolean('is_featured').default(false),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// 3. Product Images
export const productImages = mysqlTable('product_images', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  productId: bigint('product_id', { mode: 'number' })
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  imageUrl: varchar('image_url', { length: 500 }).notNull(),
  altText: varchar('alt_text', { length: 255 }),
  sortOrder: int('sort_order').default(0),
  isPrimary: boolean('is_primary').default(false),
});

// 4. Product Categories Mapping
export const productCategoryMap = mysqlTable(
  'product_category_map',
  {
    productId: bigint('product_id', { mode: 'number' })
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    categoryId: int('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.productId, table.categoryId] }),
  })
);

// 5. Combo Rituals
export const comboRituals = mysqlTable('combo_rituals', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  tagline: varchar('tagline', { length: 255 }),
  description: text('description'),
  imageUrl: varchar('image_url', { length: 500 }).notNull(),
  bundlePrice: decimal('bundle_price', { precision: 10, scale: 2 }).notNull(),
  originalTotalPrice: decimal('original_total_price', { precision: 10, scale: 2 }).notNull(),
  savingsAmount: decimal('savings_amount', { precision: 10, scale: 2 }).notNull(),
  filterCategory: varchar('filter_category', { length: 80 }),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// 6. Combo Ritual Items
export const comboRitualItems = mysqlTable(
  'combo_ritual_items',
  {
    ritualId: bigint('ritual_id', { mode: 'number' })
      .notNull()
      .references(() => comboRituals.id, { onDelete: 'cascade' }),
    productId: bigint('product_id', { mode: 'number' })
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    quantity: int('quantity').default(1),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.ritualId, table.productId] }),
  })
);

// 7. Customers / Users
export const users = mysqlTable('users', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  fullName: varchar('full_name', { length: 150 }),
  email: varchar('email', { length: 150 }).unique(),
  phone: varchar('phone', { length: 20 }).unique().notNull(),
  skinConcern: varchar('skin_concern', { length: 80 }),
  role: mysqlEnum('role', ['CUSTOMER', 'ADMIN']).default('CUSTOMER'),
  status: mysqlEnum('status', ['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 8. User Addresses
export const userAddresses = mysqlTable('user_addresses', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  userId: bigint('user_id', { mode: 'number' })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  addressType: mysqlEnum('address_type', ['HOME', 'WORK', 'OTHER']).default('HOME'),
  recipientName: varchar('recipient_name', { length: 150 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  addressLine1: varchar('address_line1', { length: 255 }).notNull(),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  pincode: varchar('pincode', { length: 10 }).notNull(),
  isDefault: boolean('is_default').default(false),
});

// 9. Orders
export const orders = mysqlTable('orders', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  orderNumber: varchar('order_number', { length: 50 }).notNull().unique(),
  customerName: varchar('customer_name', { length: 150 }).notNull(),
  customerEmail: varchar('customer_email', { length: 150 }).notNull(),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
  discount: decimal('discount', { precision: 10, scale: 2 }).default('0.00'),
  shippingFee: decimal('shipping_fee', { precision: 10, scale: 2 }).default('0.00'),
  taxAmount: decimal('tax_amount', { precision: 10, scale: 2 }).default('0.00'),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).default('RAZORPAY'),
  paymentStatus: mysqlEnum('payment_status', ['AWAITING_PAYMENT', 'PENDING', 'PAID', 'FAILED', 'REFUNDED']).default('PENDING'),
  orderStatus: mysqlEnum('order_status', ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).default('PENDING'),
  razorpayOrderId: varchar('razorpay_order_id', { length: 100 }),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 100 }),
  shiprocketOrderId: varchar('shiprocket_order_id', { length: 100 }),
  shiprocketShipmentId: varchar('shiprocket_shipment_id', { length: 100 }),
  awbCode: varchar('awb_code', { length: 100 }),
  courierName: varchar('courier_name', { length: 100 }),
  trackingStatus: varchar('tracking_status', { length: 255 }),
  notes: text('notes'),
  shippingAddress: json('shipping_address').notNull(),
  invoiceNumber: varchar('invoice_number', { length: 100 }),
  invoicePdfUrl: varchar('invoice_pdf_url', { length: 500 }),
  affiliateId: bigint('affiliate_id', { mode: 'number' }),
  affiliateCode: varchar('affiliate_code', { length: 40 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// 10. Order Items
export const orderItems = mysqlTable('order_items', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  orderId: bigint('order_id', { mode: 'number' })
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: bigint('product_id', { mode: 'number' }).references(() => products.id, { onDelete: 'set null' }),
  productName: varchar('product_name', { length: 255 }).notNull(),
  productSlug: varchar('product_slug', { length: 255 }),
  formula: varchar('formula', { length: 120 }),
  sku: varchar('sku', { length: 100 }).notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
  quantity: int('quantity').notNull().default(1),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
  imageUrl: varchar('image_url', { length: 500 }),
});

// 11. Order Timeline / Activity Log
export const orderTimeline = mysqlTable('order_timeline', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  orderId: bigint('order_id', { mode: 'number' })
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  eventType: varchar('event_type', { length: 100 }).notNull(),
  description: text('description'),
  actor: varchar('actor', { length: 100 }).default('SYSTEM'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 12. Content Pages CMS
export const contentPages = mysqlTable('content_pages', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  contentHtml: longtext('content_html').notNull(),
  isPublished: boolean('is_published').default(true),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// 13. Blog Posts & Formulation Dossiers
export const blogPosts = mysqlTable('blog_posts', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 150 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 80 }).notNull(),
  readTime: varchar('read_time', { length: 20 }).default('5 min read'),
  date: varchar('date', { length: 50 }).notNull(),
  coverImageUrl: varchar('cover_image_url', { length: 500 }).notNull(),
  excerpt: text('excerpt'),
  contentHtml: longtext('content_html').notNull(),
  isPublished: boolean('is_published').default(true),
  publishedAt: timestamp('published_at').defaultNow(),
});

// 14. FAQs
export const faqs = mysqlTable('faqs', {
  id: int('id').autoincrement().primaryKey(),
  category: varchar('category', { length: 80 }).notNull(),
  question: varchar('question', { length: 300 }).notNull(),
  answer: text('answer').notNull(),
  sortOrder: int('sort_order').default(0),
});

// 15. Store Settings (Branding, Navigation Menus, Payments, Shiprocket, Admin Credentials)
export const storeSettings = mysqlTable('store_settings', {
  settingKey: varchar('setting_key', { length: 80 }).primaryKey(),
  settingValue: json('setting_value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// 16. Affiliates
export const affiliates = mysqlTable('affiliates', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  email: varchar('email', { length: 150 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }).notNull(),
  code: varchar('code', { length: 40 }).notNull().unique(),
  status: mysqlEnum('status', ['PENDING', 'ACTIVE', 'SUSPENDED']).default('PENDING'),
  commissionRate: decimal('commission_rate', { precision: 5, scale: 2 }).default('10.00'),
  customerDiscountRate: decimal('customer_discount_rate', { precision: 5, scale: 2 }).default('0.00'),
  channelUrl: varchar('channel_url', { length: 300 }),
  upiId: varchar('upi_id', { length: 150 }),
  bankDetails: text('bank_details'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// 17. Affiliate Clicks
export const affiliateClicks = mysqlTable('affiliate_clicks', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  affiliateId: bigint('affiliate_id', { mode: 'number' })
    .notNull()
    .references(() => affiliates.id, { onDelete: 'cascade' }),
  landingPath: varchar('landing_path', { length: 255 }),
  referrer: varchar('referrer', { length: 255 }),
  ipHash: varchar('ip_hash', { length: 64 }),
  createdAt: timestamp('created_at').defaultNow(),
});

// 18. Affiliate Payouts
export const affiliatePayouts = mysqlTable('affiliate_payouts', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  affiliateId: bigint('affiliate_id', { mode: 'number' })
    .notNull()
    .references(() => affiliates.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 40 }).default('UPI'),
  referenceId: varchar('reference_id', { length: 120 }).notNull(),
  notes: text('notes'),
  paidAt: timestamp('paid_at').defaultNow(),
});

// 19. Affiliate Commissions
export const affiliateCommissions = mysqlTable('affiliate_commissions', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  affiliateId: bigint('affiliate_id', { mode: 'number' })
    .notNull()
    .references(() => affiliates.id, { onDelete: 'cascade' }),
  orderId: bigint('order_id', { mode: 'number' })
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  orderNumber: varchar('order_number', { length: 50 }).notNull().unique(),
  orderAmount: decimal('order_amount', { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal('commission_rate', { precision: 5, scale: 2 }).notNull(),
  commissionAmount: decimal('commission_amount', { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum('status', ['PENDING', 'APPROVED', 'CANCELLED', 'PAID']).default('PENDING'),
  payoutId: bigint('payout_id', { mode: 'number' }).references(() => affiliatePayouts.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow(),
  approvedAt: timestamp('approved_at'),
});

// 20. Affiliate OTPs
export const affiliateOtps = mysqlTable('affiliate_otps', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  email: varchar('email', { length: 150 }).notNull(),
  otpCode: varchar('otp_code', { length: 10 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const productsRelations = relations(products, ({ many }) => ({
  images: many(productImages),
  categoryMaps: many(productCategoryMap),
  comboItems: many(comboRitualItems),
}));

export const comboRitualsRelations = relations(comboRituals, ({ many }) => ({
  items: many(comboRitualItems),
}));

export const comboRitualItemsRelations = relations(comboRitualItems, ({ one }) => ({
  ritual: one(comboRituals, { fields: [comboRitualItems.ritualId], references: [comboRituals.id] }),
  product: one(products, { fields: [comboRitualItems.productId], references: [products.id] }),
}));

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
  timeline: many(orderTimeline),
}));
