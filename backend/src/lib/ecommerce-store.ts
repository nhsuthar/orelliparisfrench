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
    { id: 'fnav-6', label: 'FAQ', url: '/faqs', sortOrder: 1 },
    { id: 'fnav-8', label: 'Care guide', url: '/care-guide', sortOrder: 2 },
    { id: 'fnav-9', label: 'Shipping & returns', url: '/shipping-returns', sortOrder: 3 },
    { id: 'fnav-10', label: 'Track an order', url: '/account/orders', sortOrder: 4 },
  ],
};

const DEFAULT_BRANDING: BrandingSettings = {
  storeName: 'ORELLI PARIS',
  tagline: 'Glow, the French Way.',
  logoUrl: '/assets/orelli-paris-logo.png',
  faviconUrl: '/favicon.ico',
  announcementText:
    'Complimentary shipping on orders above ₹2,500 · Discover the first skincare collection from Orelli Paris',
  announcementActive: true,
  supportEmail: 'contact@orelliparis.com',
  supportPhone: '',
  addressLine: '',
  socialInstagram: 'https://instagram.com/orelliparis',
  socialFacebook: 'https://facebook.com/orelliparis',
  socialLinkedin: 'https://linkedin.com/company/orelli-paris',
};

const DEFAULT_PAYMENT_SETTINGS: PaymentGatewaySettings = {
  razorpayEnabled: true,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  currency: 'INR',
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

class MySqlStoreRepository {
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
      howToUse: r.how_to_use || '',
      fullIngredients: r.full_ingredients || '',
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
      imageUrl: primary?.image_url || '/assets/prod-gold-elixir.png',
      gallery,
      videoUrl: r.video_url || undefined,
      isFeatured: Boolean(r.is_featured),
      metaTitle: r.meta_title || undefined,
      metaDescription: r.meta_description || undefined,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  }

  async getProducts(): Promise<StoreProduct[]> {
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
               how_to_use = COALESCE(?, how_to_use),
               full_ingredients = COALESCE(?, full_ingredients),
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
               video_url = IF(? = 1, ?, video_url),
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
            prod.howToUse ?? null,
            prod.fullIngredients ?? null,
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
            hasFullPayload || Object.prototype.hasOwnProperty.call(prod, 'videoUrl') ? 1 : 0,
            prod.videoUrl ?? null,
            prod.isFeatured === undefined ? null : prod.isFeatured ? 1 : 0,
            prod.metaTitle ?? null,
            prod.metaDescription ?? null,
            existingId,
          ]
        );
      } else {
        const [ins] = await conn.query<ResultSetHeader>(
          `INSERT INTO products
             (name, slug, formula_number, subtitle, description, how_to_use, full_ingredients, key_actives,
              volume, base_price, compare_price, sku, stock_quantity, low_stock_threshold, weight_grams, status,
              category_slug, category_name, concern, video_url, is_featured, meta_title, meta_description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 150, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            prod.name || 'New Formula',
            slug,
            prod.formulaNumber || 'Formula N° 07',
            prod.subtitle || '',
            prod.description || '',
            prod.howToUse || '',
            prod.fullIngredients || '',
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
            prod.videoUrl || null,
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

  private async getSettingOrFallback<T>(key: string, fallback: T): Promise<T> {
    if (!getPool()) return fallback;
    return this.getSetting(key, fallback);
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
    return this.getSettingOrFallback('payments', DEFAULT_PAYMENT_SETTINGS);
  }

  async updatePaymentSettings(
    updates: Partial<PaymentGatewaySettings>
  ): Promise<PaymentGatewaySettings> {
    const current = await this.getPaymentSettings();
    return this.upsertSetting('payments', { ...current, ...updates });
  }

  async getShiprocketSettings(): Promise<ShiprocketSettings> {
    return this.getSettingOrFallback('shiprocket', DEFAULT_SHIPROCKET_SETTINGS);
  }

  async updateShiprocketSettings(
    updates: Partial<ShiprocketSettings>
  ): Promise<ShiprocketSettings> {
    const current = await this.getShiprocketSettings();
    return this.upsertSetting('shiprocket', { ...current, ...updates });
  }

  async getNavigation(): Promise<NavigationSettings> {
    return this.getSettingOrFallback('navigation', DEFAULT_NAVIGATION);
  }

  async updateNavigation(updates: Partial<NavigationSettings>): Promise<NavigationSettings> {
    const current = await this.getNavigation();
    return this.upsertSetting('navigation', { ...current, ...updates });
  }

  async getBrandingSettings(): Promise<BrandingSettings> {
    return this.getSettingOrFallback('branding', DEFAULT_BRANDING);
  }

  async updateBrandingSettings(
    updates: Partial<BrandingSettings>
  ): Promise<BrandingSettings> {
    const current = await this.getBrandingSettings();
    return this.upsertSetting('branding', { ...current, ...updates });
  }

  // ---------------- AUTH ----------------
  async verifyAdminCredentials(email: string, pass: string): Promise<boolean> {
    const normalizedInput = email.toLowerCase().trim();
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;

    if (envEmail && envPass) {
      return normalizedInput === envEmail && pass === envPass;
    }

    const defaultCreds: AdminCredentials = {
      email: 'admin@orelli-paris.com',
      passwordHashOrPlain: 'Admin@Orelli2026!',
    };

    const stored = getPool()
      ? await this.getSetting<AdminCredentials>('admin_credentials', defaultCreds)
      : defaultCreds;
    return normalizedInput === stored.email.toLowerCase().trim() && pass === stored.passwordHashOrPlain;
  }
}

declare global {
  var __ecommerceStoreInstance: MySqlStoreRepository | undefined;
}

export const ecommerceStore = globalThis.__ecommerceStoreInstance || new MySqlStoreRepository();
if (process.env.NODE_ENV !== 'production') {
  globalThis.__ecommerceStoreInstance = ecommerceStore;
}
