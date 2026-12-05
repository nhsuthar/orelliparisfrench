import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { requirePool } from './db/index.js';
import type { OrderRecord } from './types.js';
import { ensureAffiliateTables } from './affiliate-repository.js';

export type { OrderRecord };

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

function mapOrderRow(r: RowDataPacket, items: RowDataPacket[]): OrderRecord {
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
    discount: Number(r.discount ?? 0),
    shippingFee: Number(r.shipping_fee ?? 0),
    taxAmount: Number(r.tax_amount ?? 0),
    grandTotal: Number(r.total_amount),
    paymentMethod: r.payment_method || 'RAZORPAY',
    razorpayOrderId: r.razorpay_order_id || undefined,
    razorpayPaymentId: r.razorpay_payment_id || undefined,
    paymentStatus: r.payment_status,
    fulfillmentStatus:
      r.order_status === 'PENDING' ? 'UNFULFILLED' : (r.order_status as OrderRecord['fulfillmentStatus']),
    shiprocketOrderId: r.shiprocket_order_id ? String(r.shiprocket_order_id) : undefined,
    shiprocketShipmentId: r.shiprocket_shipment_id ? String(r.shiprocket_shipment_id) : undefined,
    shiprocketAwb: r.awb_code || undefined,
    shiprocketCourier: r.courier_name || undefined,
    trackingStatus: r.tracking_status || undefined,
    affiliateId: r.affiliate_id ? Number(r.affiliate_id) : undefined,
    affiliateCode: r.affiliate_code || undefined,
    createdAt: toIso(r.created_at),
  };
}

export const ordersRepository = {
  async createOrder(orderData: Omit<OrderRecord, 'id'> & { discount?: number }): Promise<OrderRecord> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // Map items to database products / combo rituals and perform atomic stock checks
      const resolvedItems: Array<{
        productId: number | null;
        name: string;
        slug: string;
        formula: string | null;
        sku: string;
        unitPrice: number;
        quantity: number;
        total: number;
        imageUrl: string | null;
      }> = [];

      for (const item of orderData.items) {
        const qty = Math.max(1, Number(item.quantity || 1));
        const rawId = Number(item.id);
        let matchedProduct: RowDataPacket | null = null;

        // Check individual product by id or slug
        if (Number.isInteger(rawId) && rawId > 0 && rawId < 1000) {
          const [pRows] = await conn.query<RowDataPacket[]>(
            `SELECT id, name, slug, sku, stock_quantity FROM products WHERE id = ? LIMIT 1`,
            [rawId]
          );
          if (pRows.length > 0) matchedProduct = pRows[0];
        } else if (item.slug) {
          const [pRows] = await conn.query<RowDataPacket[]>(
            `SELECT id, name, slug, sku, stock_quantity FROM products WHERE slug = ? LIMIT 1`,
            [item.slug]
          );
          if (pRows.length > 0) matchedProduct = pRows[0];
        }

        if (matchedProduct) {
          const [stockRes] = await conn.query<ResultSetHeader>(
            `UPDATE products
             SET stock_quantity = stock_quantity - ?
             WHERE id = ? AND stock_quantity >= ?`,
            [qty, matchedProduct.id, qty]
          );
          if (stockRes.affectedRows === 0) {
            throw new Error(`Insufficient stock for "${matchedProduct.name}".`);
          }
          resolvedItems.push({
            productId: Number(matchedProduct.id),
            name: item.name,
            slug: item.slug || matchedProduct.slug,
            formula: item.formula || null,
            sku: matchedProduct.sku,
            unitPrice: item.unitPrice,
            quantity: qty,
            total: item.total,
            imageUrl: item.imageUrl || null,
          });
        } else {
          // Check if combo ritual (id = 1000 + ritual.id or slug)
          const ritualLookupId = Number.isInteger(rawId) && rawId >= 1000 ? rawId - 1000 : 0;
          const [rRows] = await conn.query<RowDataPacket[]>(
            `SELECT r.id, r.slug FROM combo_rituals r WHERE r.id = ? OR r.slug = ? LIMIT 1`,
            [ritualLookupId, item.slug || '']
          );
          if (rRows.length > 0) {
            const [cItems] = await conn.query<RowDataPacket[]>(
              `SELECT cri.product_id, cri.quantity, p.name
               FROM combo_ritual_items cri
               JOIN products p ON p.id = cri.product_id
               WHERE cri.ritual_id = ?`,
              [rRows[0].id]
            );
            for (const ci of cItems) {
              const decQty = qty * Number(ci.quantity || 1);
              const [stockRes] = await conn.query<ResultSetHeader>(
                `UPDATE products
                 SET stock_quantity = stock_quantity - ?
                 WHERE id = ? AND stock_quantity >= ?`,
                [decQty, ci.product_id, decQty]
              );
              if (stockRes.affectedRows === 0) {
                throw new Error(`Insufficient stock for "${ci.name}" in ritual.`);
              }
            }
          }

          resolvedItems.push({
            productId: null,
            name: item.name,
            slug: item.slug || 'ritual',
            formula: item.formula || null,
            sku: item.slug ? `OR-${item.slug.toUpperCase().slice(0, 12)}` : 'OR-RITUAL',
            unitPrice: item.unitPrice,
            quantity: qty,
            total: item.total,
            imageUrl: item.imageUrl || null,
          });
        }
      }

      const orderStatus =
        orderData.fulfillmentStatus === 'UNFULFILLED' ? 'PENDING' : orderData.fulfillmentStatus;

      const [orderInsert] = await conn.query<ResultSetHeader>(
        `INSERT INTO orders
           (order_number, customer_name, customer_email, customer_phone, subtotal, discount,
            shipping_fee, tax_amount, total_amount, payment_method, payment_status, order_status,
            razorpay_order_id, razorpay_payment_id, shiprocket_order_id, shiprocket_shipment_id,
            awb_code, courier_name, tracking_status, shipping_address, invoice_number,
            affiliate_id, affiliate_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderData.orderNumber,
          orderData.customerName,
          orderData.customerEmail,
          orderData.customerPhone,
          orderData.subtotal,
          orderData.discount ?? 0,
          orderData.shippingFee,
          orderData.taxAmount,
          orderData.grandTotal,
          orderData.paymentMethod,
          orderData.paymentStatus,
          orderStatus,
          orderData.razorpayOrderId || null,
          orderData.razorpayPaymentId || null,
          orderData.shiprocketOrderId || null,
          orderData.shiprocketShipmentId || null,
          orderData.shiprocketAwb || null,
          orderData.shiprocketCourier || null,
          orderData.trackingStatus || 'Order received',
          JSON.stringify(orderData.shippingAddress),
          orderData.invoiceNumber,
          orderData.affiliateId || null,
          orderData.affiliateCode || null,
        ]
      );

      const newOrderId = orderInsert.insertId;

      for (const ri of resolvedItems) {
        await conn.query(
          `INSERT INTO order_items
             (order_id, product_id, product_name, product_slug, formula, sku, unit_price, quantity, total_price, image_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newOrderId,
            ri.productId,
            ri.name,
            ri.slug,
            ri.formula,
            ri.sku,
            ri.unitPrice,
            ri.quantity,
            ri.total,
            ri.imageUrl,
          ]
        );
      }

      await conn.query(
        `INSERT INTO order_timeline (order_id, event_type, description, actor)
         VALUES (?, 'ORDER_CREATED', 'Order placed and recorded in MySQL', 'SYSTEM')`,
        [newOrderId]
      );

      // Upsert customer record in users + user_addresses
      const [userIns] = await conn.query<ResultSetHeader>(
        `INSERT INTO users (full_name, email, phone, role, status)
         VALUES (?, ?, ?, 'CUSTOMER', 'ACTIVE')
         ON DUPLICATE KEY UPDATE
           full_name = VALUES(full_name),
           email = COALESCE(VALUES(email), email)`,
        [orderData.customerName, orderData.customerEmail, orderData.customerPhone]
      );

      let userId = userIns.insertId;
      if (!userId) {
        const [uRows] = await conn.query<RowDataPacket[]>(
          `SELECT id FROM users WHERE phone = ? OR LOWER(email) = LOWER(?) LIMIT 1`,
          [orderData.customerPhone, orderData.customerEmail]
        );
        if (uRows.length > 0) userId = Number(uRows[0].id);
      }

      if (userId && orderData.shippingAddress?.line1) {
        const [existingAddrs] = await conn.query<RowDataPacket[]>(
          `SELECT id, address_line1, pincode, is_default FROM user_addresses WHERE user_id = ?`,
          [userId]
        );
        const alreadySaved = existingAddrs.some(
          (a) =>
            String(a.address_line1 || '').trim().toLowerCase() ===
              String(orderData.shippingAddress.line1).trim().toLowerCase() &&
            String(a.pincode || '').trim() === String(orderData.shippingAddress.pincode || '').trim()
        );
        if (!alreadySaved) {
          const hasDefault = existingAddrs.some((a) => Boolean(a.is_default));
          await conn.query(
            `INSERT INTO user_addresses
               (user_id, address_type, recipient_name, phone, address_line1, address_line2, city, state, pincode, is_default)
             VALUES (?, 'HOME', ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              userId,
              orderData.customerName,
              orderData.customerPhone,
              orderData.shippingAddress.line1,
              orderData.shippingAddress.line2 || null,
              orderData.shippingAddress.city || '',
              orderData.shippingAddress.state || '',
              orderData.shippingAddress.pincode || '',
              hasDefault ? 0 : 1,
            ]
          );
        }
      }

      await conn.commit();

      const created = await this.getOrderByNumber(orderData.orderNumber);
      if (!created) {
        throw new Error('Failed to load newly created order.');
      }
      return created;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async getOrderByNumber(orderNumber: string): Promise<OrderRecord | undefined> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE order_number = ? LIMIT 1`,
      [orderNumber]
    );
    if (rows.length === 0) return undefined;
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
      [rows[0].id]
    );
    return mapOrderRow(rows[0], items);
  },

  async getOrderById(id: string): Promise<OrderRecord | undefined> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE id = ? LIMIT 1`,
      [Number(id) || 0]
    );
    if (rows.length === 0) return undefined;
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
      [rows[0].id]
    );
    return mapOrderRow(rows[0], items);
  },

  async getOrdersByEmail(email: string): Promise<OrderRecord[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC, id DESC`,
      [email.trim()]
    );
    if (rows.length === 0) return [];
    const orderIds = rows.map((r) => r.id);
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id ASC`,
      [orderIds]
    );
    const byOrder = new Map<number, RowDataPacket[]>();
    for (const it of items) {
      const oid = Number(it.order_id);
      if (!byOrder.has(oid)) byOrder.set(oid, []);
      byOrder.get(oid)!.push(it);
    }
    return rows.map((r) => mapOrderRow(r, byOrder.get(Number(r.id)) || []));
  },

  async getAllOrders(): Promise<OrderRecord[]> {
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM orders ORDER BY created_at DESC, id DESC`
    );
    if (rows.length === 0) return [];
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM order_items ORDER BY id ASC`
    );
    const byOrder = new Map<number, RowDataPacket[]>();
    for (const it of items) {
      const oid = Number(it.order_id);
      if (!byOrder.has(oid)) byOrder.set(oid, []);
      byOrder.get(oid)!.push(it);
    }
    return rows.map((r) => mapOrderRow(r, byOrder.get(Number(r.id)) || []));
  },

  async updateOrder(
    orderNumber: string,
    updates: Partial<OrderRecord>
  ): Promise<OrderRecord | undefined> {
    const pool = requirePool();
    const orderStatus =
      updates.fulfillmentStatus === 'UNFULFILLED' ? 'PENDING' : updates.fulfillmentStatus ?? null;

    await pool.query(
      `UPDATE orders
       SET payment_status = COALESCE(?, payment_status),
           order_status = COALESCE(?, order_status),
           razorpay_order_id = COALESCE(?, razorpay_order_id),
           razorpay_payment_id = COALESCE(?, razorpay_payment_id),
           shiprocket_order_id = COALESCE(?, shiprocket_order_id),
           shiprocket_shipment_id = COALESCE(?, shiprocket_shipment_id),
           awb_code = COALESCE(?, awb_code),
           courier_name = COALESCE(?, courier_name),
           tracking_status = COALESCE(?, tracking_status)
       WHERE order_number = ?`,
      [
        updates.paymentStatus ?? null,
        orderStatus,
        updates.razorpayOrderId ?? null,
        updates.razorpayPaymentId ?? null,
        updates.shiprocketOrderId ?? null,
        updates.shiprocketShipmentId ?? null,
        updates.shiprocketAwb ?? null,
        updates.shiprocketCourier ?? null,
        updates.trackingStatus ?? null,
        orderNumber,
      ]
    );

    const updated = await this.getOrderByNumber(orderNumber);
    if (updated) {
      await pool.query(
        `INSERT INTO order_timeline (order_id, event_type, description, actor)
         VALUES (?, 'ORDER_UPDATED', ?, 'SYSTEM')`,
        [
          Number(updated.id),
          updates.trackingStatus || `Updated payment=${updated.paymentStatus}, fulfillment=${updated.fulfillmentStatus}`,
        ]
      );
    }
    return updated;
  },
};
