import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import crypto from 'crypto';
import { requirePool } from './db/index.js';
import type {
  AffiliateRecord,
  AffiliateCommissionRecord,
  AffiliatePayoutRecord,
} from './types.js';

let tablesEnsured = false;

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  const d = new Date(val as string | number | Date);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function normalizeCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

function mapAffiliate(r: RowDataPacket): AffiliateRecord {
  return {
    id: Number(r.id),
    name: r.name,
    email: r.email,
    phone: r.phone,
    code: r.code,
    status: r.status,
    commissionRate: Number(r.commission_rate ?? 10),
    customerDiscountRate: Number(r.customer_discount_rate ?? 0),
    channelUrl: r.channel_url || undefined,
    upiId: r.upi_id || undefined,
    bankDetails: r.bank_details || undefined,
    notes: r.notes || undefined,
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
  };
}

function mapCommission(r: RowDataPacket): AffiliateCommissionRecord {
  return {
    id: Number(r.id),
    affiliateId: Number(r.affiliate_id),
    orderId: Number(r.order_id),
    orderNumber: r.order_number,
    orderAmount: Number(r.order_amount ?? 0),
    commissionRate: Number(r.commission_rate ?? 0),
    commissionAmount: Number(r.commission_amount ?? 0),
    status: r.status,
    payoutId: r.payout_id ? Number(r.payout_id) : null,
    createdAt: toIso(r.created_at),
    approvedAt: r.approved_at ? toIso(r.approved_at) : null,
  };
}

function mapPayout(r: RowDataPacket): AffiliatePayoutRecord {
  return {
    id: Number(r.id),
    affiliateId: Number(r.affiliate_id),
    amount: Number(r.amount ?? 0),
    paymentMethod: r.payment_method || 'UPI',
    referenceId: r.reference_id,
    notes: r.notes || undefined,
    paidAt: toIso(r.paid_at),
  };
}

export async function ensureAffiliateTables(): Promise<void> {
  if (tablesEnsured) return;
  const pool = requirePool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS affiliates (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      code VARCHAR(40) NOT NULL UNIQUE,
      status ENUM('PENDING', 'ACTIVE', 'SUSPENDED') DEFAULT 'PENDING',
      commission_rate DECIMAL(5,2) DEFAULT 10.00,
      customer_discount_rate DECIMAL(5,2) DEFAULT 0.00,
      channel_url VARCHAR(300),
      upi_id VARCHAR(150),
      bank_details TEXT,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS affiliate_clicks (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      affiliate_id BIGINT NOT NULL,
      landing_path VARCHAR(255),
      referrer VARCHAR(255),
      ip_hash VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_aff_clicks_aff FOREIGN KEY (affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS affiliate_payouts (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      affiliate_id BIGINT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      payment_method VARCHAR(40) DEFAULT 'UPI',
      reference_id VARCHAR(120) NOT NULL,
      notes TEXT,
      paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_aff_payouts_aff FOREIGN KEY (affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS affiliate_commissions (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      affiliate_id BIGINT NOT NULL,
      order_id BIGINT NOT NULL,
      order_number VARCHAR(50) NOT NULL UNIQUE,
      order_amount DECIMAL(10,2) NOT NULL,
      commission_rate DECIMAL(5,2) NOT NULL,
      commission_amount DECIMAL(10,2) NOT NULL,
      status ENUM('PENDING', 'APPROVED', 'CANCELLED', 'PAID') DEFAULT 'PENDING',
      payout_id BIGINT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      approved_at TIMESTAMP NULL,
      CONSTRAINT fk_aff_comm_aff FOREIGN KEY (affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE,
      CONSTRAINT fk_aff_comm_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      CONSTRAINT fk_aff_comm_payout FOREIGN KEY (payout_id) REFERENCES affiliate_payouts(id) ON DELETE SET NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS affiliate_otps (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(150) NOT NULL,
      otp_code VARCHAR(10) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Ensure affiliate columns exist on orders table
  const [cols] = await pool.query<RowDataPacket[]>(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME IN ('affiliate_id', 'affiliate_code')`
  );
  const existingCols = new Set(cols.map((c) => String(c.COLUMN_NAME)));
  if (!existingCols.has('affiliate_id')) {
    await pool.query(`ALTER TABLE orders ADD COLUMN affiliate_id BIGINT NULL`);
  }
  if (!existingCols.has('affiliate_code')) {
    await pool.query(`ALTER TABLE orders ADD COLUMN affiliate_code VARCHAR(40) NULL`);
  }

  tablesEnsured = true;
}

export const affiliateRepository = {
  async getByEmail(email: string): Promise<AffiliateRecord | null> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliates WHERE LOWER(email) = LOWER(?) LIMIT 1`,
      [email.trim()]
    );
    return rows.length ? mapAffiliate(rows[0]) : null;
  },

  async getById(id: number): Promise<AffiliateRecord | null> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliates WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows.length ? mapAffiliate(rows[0]) : null;
  },

  async getByCode(code: string): Promise<AffiliateRecord | null> {
    await ensureAffiliateTables();
    const clean = normalizeCode(code);
    if (!clean) return null;
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliates WHERE UPPER(code) = ? LIMIT 1`,
      [clean]
    );
    return rows.length ? mapAffiliate(rows[0]) : null;
  },

  async getActiveByCode(code: string): Promise<AffiliateRecord | null> {
    const aff = await this.getByCode(code);
    if (!aff || aff.status !== 'ACTIVE') return null;
    return aff;
  },

  async createAffiliate(input: {
    name: string;
    email: string;
    phone: string;
    code?: string;
    status?: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
    commissionRate?: number;
    customerDiscountRate?: number;
    channelUrl?: string;
    upiId?: string;
    bankDetails?: string;
    notes?: string;
  }): Promise<AffiliateRecord> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const email = input.email.toLowerCase().trim();

    const existingEmail = await this.getByEmail(email);
    if (existingEmail) {
      throw new Error('An affiliate account with this email already exists.');
    }

    let code = normalizeCode(input.code || input.name.split(/\s+/)[0] || 'ORELLI');
    if (code.length < 3) {
      code = `ORELLI${Math.floor(100 + Math.random() * 900)}`;
    }
    const existingCode = await this.getByCode(code);
    if (existingCode) {
      if (input.code) {
        throw new Error(`Referral code "${code}" is already taken. Please choose another.`);
      }
      code = `${code.slice(0, 12)}${Math.floor(10 + Math.random() * 89)}`;
    }

    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO affiliates
       (name, email, phone, code, status, commission_rate, customer_discount_rate, channel_url, upi_id, bank_details, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.name.trim(),
        email,
        input.phone.trim(),
        code,
        input.status || 'PENDING',
        Number(input.commissionRate ?? 10),
        Number(input.customerDiscountRate ?? 0),
        input.channelUrl?.trim() || null,
        input.upiId?.trim() || null,
        input.bankDetails?.trim() || null,
        input.notes?.trim() || null,
      ]
    );

    const created = await this.getById(res.insertId);
    if (!created) throw new Error('Failed to create affiliate.');
    return created;
  },

  async updateAffiliate(
    id: number,
    updates: Partial<{
      name: string;
      phone: string;
      code: string;
      status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
      commissionRate: number;
      customerDiscountRate: number;
      channelUrl: string;
      upiId: string;
      bankDetails: string;
      notes: string;
    }>
  ): Promise<AffiliateRecord | null> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const existing = await this.getById(id);
    if (!existing) return null;

    let nextCode = existing.code;
    if (updates.code !== undefined) {
      const normalized = normalizeCode(updates.code);
      if (normalized.length < 3) {
        throw new Error('Referral code must be at least 3 alphanumeric characters.');
      }
      if (normalized !== existing.code) {
        const collision = await this.getByCode(normalized);
        if (collision && collision.id !== id) {
          throw new Error(`Referral code "${normalized}" is already in use.`);
        }
      }
      nextCode = normalized;
    }

    await pool.query(
      `UPDATE affiliates
       SET name = ?, phone = ?, code = ?, status = ?, commission_rate = ?, customer_discount_rate = ?,
           channel_url = ?, upi_id = ?, bank_details = ?, notes = ?
       WHERE id = ?`,
      [
        updates.name !== undefined ? updates.name.trim() : existing.name,
        updates.phone !== undefined ? updates.phone.trim() : existing.phone,
        nextCode,
        updates.status ?? existing.status,
        updates.commissionRate !== undefined ? Number(updates.commissionRate) : existing.commissionRate,
        updates.customerDiscountRate !== undefined
          ? Number(updates.customerDiscountRate)
          : existing.customerDiscountRate,
        updates.channelUrl !== undefined ? updates.channelUrl || null : existing.channelUrl || null,
        updates.upiId !== undefined ? updates.upiId || null : existing.upiId || null,
        updates.bankDetails !== undefined ? updates.bankDetails || null : existing.bankDetails || null,
        updates.notes !== undefined ? updates.notes || null : existing.notes || null,
        id,
      ]
    );

    return this.getById(id);
  },

  async requestOtp(email: string): Promise<{ otpCode: string; expiresInMinutes: number }> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const cleanEmail = email.toLowerCase().trim();
    const otpCode = String(crypto.randomInt(100000, 999999));

    await pool.query(`DELETE FROM affiliate_otps WHERE LOWER(email) = ?`, [cleanEmail]);
    await pool.query(
      `INSERT INTO affiliate_otps (email, otp_code, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [cleanEmail, otpCode]
    );

    return { otpCode, expiresInMinutes: 10 };
  },

  async verifyOtp(email: string, otpCode: string): Promise<boolean> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const cleanEmail = email.toLowerCase().trim();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM affiliate_otps
       WHERE LOWER(email) = ? AND otp_code = ? AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [cleanEmail, otpCode.trim()]
    );
    if (!rows.length) return false;
    await pool.query(`DELETE FROM affiliate_otps WHERE LOWER(email) = ?`, [cleanEmail]);
    return true;
  },

  async recordClick(params: {
    code: string;
    landingPath?: string;
    referrer?: string;
    ip?: string;
  }): Promise<{ tracked: boolean; code?: string; discountRate?: number }> {
    await ensureAffiliateTables();
    const aff = await this.getActiveByCode(params.code);
    if (!aff) return { tracked: false };

    const pool = requirePool();
    const ipHash = params.ip
      ? crypto.createHash('sha256').update(params.ip).digest('hex').slice(0, 32)
      : null;

    await pool.query(
      `INSERT INTO affiliate_clicks (affiliate_id, landing_path, referrer, ip_hash)
       VALUES (?, ?, ?, ?)`,
      [
        aff.id,
        (params.landingPath || '/').slice(0, 255),
        (params.referrer || '').slice(0, 255) || null,
        ipHash,
      ]
    );

    return {
      tracked: true,
      code: aff.code,
      discountRate: aff.customerDiscountRate,
    };
  },

  async recordOrderCommission(params: {
    affiliateId: number;
    orderId: number;
    orderNumber: string;
    orderAmount: number;
    commissionRate: number;
  }): Promise<AffiliateCommissionRecord | null> {
    await ensureAffiliateTables();
    const pool = requirePool();

    const commissionAmount = Number(
      ((params.orderAmount * params.commissionRate) / 100).toFixed(2)
    );

    await pool.query(
      `INSERT INTO affiliate_commissions
       (affiliate_id, order_id, order_number, order_amount, commission_rate, commission_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
       ON DUPLICATE KEY UPDATE id = id`,
      [
        params.affiliateId,
        params.orderId,
        params.orderNumber,
        params.orderAmount,
        params.commissionRate,
        commissionAmount,
      ]
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliate_commissions WHERE order_number = ? LIMIT 1`,
      [params.orderNumber]
    );
    return rows.length ? mapCommission(rows[0]) : null;
  },

  async syncCommissionStatusForOrder(
    orderNumber: string,
    target: 'APPROVED' | 'CANCELLED'
  ): Promise<AffiliateCommissionRecord | null> {
    await ensureAffiliateTables();
    const pool = requirePool();

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliate_commissions WHERE order_number = ? LIMIT 1`,
      [orderNumber]
    );
    if (!rows.length) return null;

    const current = mapCommission(rows[0]);
    if (current.status === 'PAID') return current; // Never revert already paid commissions

    if (target === 'APPROVED' && current.status === 'PENDING') {
      await pool.query(
        `UPDATE affiliate_commissions SET status = 'APPROVED', approved_at = NOW() WHERE id = ?`,
        [current.id]
      );
    } else if (target === 'CANCELLED' && (current.status === 'PENDING' || current.status === 'APPROVED')) {
      await pool.query(
        `UPDATE affiliate_commissions SET status = 'CANCELLED' WHERE id = ?`,
        [current.id]
      );
    }

    const [updated] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliate_commissions WHERE id = ? LIMIT 1`,
      [current.id]
    );
    return updated.length ? mapCommission(updated[0]) : null;
  },

  async getDashboard(affiliateId: number) {
    await ensureAffiliateTables();
    const pool = requirePool();
    const affiliate = await this.getById(affiliateId);
    if (!affiliate) return null;

    const [[clickRow]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS totalClicks FROM affiliate_clicks WHERE affiliate_id = ?`,
      [affiliateId]
    );

    const [commRows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, o.order_status, o.payment_method
       FROM affiliate_commissions c
       LEFT JOIN orders o ON o.id = c.order_id
       WHERE c.affiliate_id = ?
       ORDER BY c.created_at DESC
       LIMIT 100`,
      [affiliateId]
    );

    const [payoutRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM affiliate_payouts WHERE affiliate_id = ? ORDER BY paid_at DESC LIMIT 50`,
      [affiliateId]
    );

    const commissions = commRows.map((r) => ({
      ...mapCommission(r),
      orderStatus: r.order_status || 'PENDING',
      paymentMethod: r.payment_method || 'RAZORPAY',
    }));

    const payouts = payoutRows.map(mapPayout);

    let totalSales = 0;
    let pendingCommission = 0;
    let approvedCommission = 0;
    let paidCommission = 0;
    let activeOrdersCount = 0;

    for (const c of commissions) {
      if (c.status !== 'CANCELLED') {
        totalSales += c.orderAmount;
        activeOrdersCount += 1;
      }
      if (c.status === 'PENDING') pendingCommission += c.commissionAmount;
      if (c.status === 'APPROVED') approvedCommission += c.commissionAmount;
      if (c.status === 'PAID') paidCommission += c.commissionAmount;
    }

    const totalClicks = Number(clickRow?.totalClicks ?? 0);
    const conversionRate =
      totalClicks > 0 ? Number(((activeOrdersCount / totalClicks) * 100).toFixed(2)) : 0;

    return {
      affiliate,
      stats: {
        totalClicks,
        totalOrders: activeOrdersCount,
        conversionRate,
        totalSales: Number(totalSales.toFixed(2)),
        pendingCommission: Number(pendingCommission.toFixed(2)),
        approvedCommission: Number(approvedCommission.toFixed(2)),
        paidCommission: Number(paidCommission.toFixed(2)),
      },
      commissions,
      payouts,
    };
  },

  async listAdminAffiliates() {
    await ensureAffiliateTables();
    const pool = requirePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT a.*,
              (SELECT COUNT(*) FROM affiliate_clicks cl WHERE cl.affiliate_id = a.id) AS total_clicks,
              COALESCE(SUM(CASE WHEN c.status != 'CANCELLED' THEN 1 ELSE 0 END), 0) AS total_orders,
              COALESCE(SUM(CASE WHEN c.status != 'CANCELLED' THEN c.order_amount ELSE 0 END), 0) AS total_sales,
              COALESCE(SUM(CASE WHEN c.status = 'PENDING' THEN c.commission_amount ELSE 0 END), 0) AS pending_commission,
              COALESCE(SUM(CASE WHEN c.status = 'APPROVED' THEN c.commission_amount ELSE 0 END), 0) AS approved_commission,
              COALESCE(SUM(CASE WHEN c.status = 'PAID' THEN c.commission_amount ELSE 0 END), 0) AS paid_commission
       FROM affiliates a
       LEFT JOIN affiliate_commissions c ON c.affiliate_id = a.id
       GROUP BY a.id
       ORDER BY a.created_at DESC`
    );

    return rows.map((r) => ({
      ...mapAffiliate(r),
      stats: {
        totalClicks: Number(r.total_clicks ?? 0),
        totalOrders: Number(r.total_orders ?? 0),
        totalSales: Number(r.total_sales ?? 0),
        pendingCommission: Number(r.pending_commission ?? 0),
        approvedCommission: Number(r.approved_commission ?? 0),
        paidCommission: Number(r.paid_commission ?? 0),
      },
    }));
  },

  async recordPayout(params: {
    affiliateId: number;
    paymentMethod?: string;
    referenceId: string;
    notes?: string;
  }): Promise<{ payout: AffiliatePayoutRecord; settledCount: number; affiliate: AffiliateRecord }> {
    await ensureAffiliateTables();
    const pool = requirePool();
    const affiliate = await this.getById(params.affiliateId);
    if (!affiliate) throw new Error('Affiliate not found.');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [approvedRows] = await conn.query<RowDataPacket[]>(
        `SELECT id, commission_amount FROM affiliate_commissions
         WHERE affiliate_id = ? AND status = 'APPROVED' FOR UPDATE`,
        [params.affiliateId]
      );

      if (!approvedRows.length) {
        throw new Error('No approved unpaid commissions available for payout.');
      }

      const totalAmount = Number(
        approvedRows.reduce((sum, r) => sum + Number(r.commission_amount), 0).toFixed(2)
      );
      const commIds = approvedRows.map((r) => Number(r.id));

      const [payoutRes] = await conn.query<ResultSetHeader>(
        `INSERT INTO affiliate_payouts (affiliate_id, amount, payment_method, reference_id, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          params.affiliateId,
          totalAmount,
          params.paymentMethod || 'UPI',
          params.referenceId.trim(),
          params.notes?.trim() || null,
        ]
      );

      const placeholders = commIds.map(() => '?').join(',');
      await conn.query(
        `UPDATE affiliate_commissions
         SET status = 'PAID', payout_id = ?
         WHERE id IN (${placeholders})`,
        [payoutRes.insertId, ...commIds]
      );

      await conn.commit();

      const [payoutRows] = await pool.query<RowDataPacket[]>(
        `SELECT * FROM affiliate_payouts WHERE id = ? LIMIT 1`,
        [payoutRes.insertId]
      );

      return {
        payout: mapPayout(payoutRows[0]),
        settledCount: commIds.length,
        affiliate,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};
