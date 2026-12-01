import fs from 'fs';
import path from 'path';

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
    id: number;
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
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: 'AWAITING_PAYMENT' | 'PAID' | 'PENDING' | 'FAILED';
  fulfillmentStatus: 'UNFULFILLED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  shiprocketAwb?: string;
  shiprocketCourier?: string;
  trackingStatus?: string;
  createdAt: string;
}

// In-memory persistent order repository
const ordersMap = new Map<string, OrderRecord>();

// Pre-populate with sample orders for demonstration & account testing
const sampleOrder: OrderRecord = {
  id: 'ord_sample_101',
  orderNumber: 'OR-892104',
  invoiceNumber: 'INV-2025-0104',
  customerName: 'Aarav Sharma',
  customerEmail: 'aarav@example.com',
  customerPhone: '+919876543210',
  shippingAddress: {
    line1: 'B-402, Signature Towers',
    line2: 'Sector 54, Golf Course Road',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122002',
  },
  items: [
    {
      id: 1,
      name: '24K Gold Radiance Elixir 15-IN-1',
      slug: 'gold-elixir',
      formula: 'Formula N° 01 • Advanced Treatment',
      unitPrice: 1699,
      quantity: 1,
      total: 1699,
    },
    {
      id: 4,
      name: 'Retinol Collagen Firming Cream',
      slug: 'retinol-collagen',
      formula: 'Formula N° 04 • Advanced Collagen Matrix',
      unitPrice: 1899,
      quantity: 1,
      total: 1899,
    },
  ],
  subtotal: 3598,
  shippingFee: 0,
  taxAmount: 549,
  grandTotal: 3598,
  paymentMethod: 'RAZORPAY',
  razorpayOrderId: 'order_sample_rzp_1',
  razorpayPaymentId: 'pay_sample_rzp_987',
  paymentStatus: 'PAID',
  fulfillmentStatus: 'SHIPPED',
  shiprocketOrderId: 'SR-29831',
  shiprocketShipmentId: 'SH-98124',
  shiprocketAwb: '14328901239',
  shiprocketCourier: 'BlueDart Air Express',
  trackingStatus: 'In Transit - Out for Delivery',
  createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
};

ordersMap.set(sampleOrder.orderNumber, sampleOrder);
ordersMap.set(sampleOrder.id, sampleOrder);

export const ordersRepository = {
  createOrder(orderData: Omit<OrderRecord, 'id'>): OrderRecord {
    const id = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const record: OrderRecord = {
      ...orderData,
      id,
    };
    ordersMap.set(record.id, record);
    ordersMap.set(record.orderNumber, record);
    return record;
  },

  getOrderByNumber(orderNumber: string): OrderRecord | undefined {
    return ordersMap.get(orderNumber);
  },

  getOrderById(id: string): OrderRecord | undefined {
    return ordersMap.get(id);
  },

  getOrdersByEmail(email: string): OrderRecord[] {
    const normalized = email.toLowerCase().trim();
    const result: OrderRecord[] = [];
    const seen = new Set<string>();

    ordersMap.forEach((order) => {
      if (order.customerEmail.toLowerCase().trim() === normalized && !seen.has(order.orderNumber)) {
        seen.add(order.orderNumber);
        result.push(order);
      }
    });

    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getAllOrders(): OrderRecord[] {
    const result: OrderRecord[] = [];
    const seen = new Set<string>();
    ordersMap.forEach((order) => {
      if (!seen.has(order.orderNumber)) {
        seen.add(order.orderNumber);
        result.push(order);
      }
    });
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  updateOrder(orderNumber: string, updates: Partial<OrderRecord>): OrderRecord | undefined {
    const existing = ordersMap.get(orderNumber);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    ordersMap.set(existing.id, updated);
    ordersMap.set(existing.orderNumber, updated);
    return updated;
  },
};
