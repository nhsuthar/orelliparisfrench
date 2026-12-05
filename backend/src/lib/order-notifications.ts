import { generateInvoicePdfBuffer } from './invoiceGenerator.js';
import {
  sendOrderConfirmationEmail,
  sendAdminNewOrderEmail,
  sendAdminLowStockEmail,
  sendAffiliateCommissionEmail,
} from './email.js';
import { ecommerceStore } from './ecommerce-store.js';
import { affiliateRepository } from './affiliate-repository.js';
import type { OrderRecord } from './types.js';

/**
 * Dispatches post-order customer confirmation (with GST PDF invoice),
 * admin new-order notification, and low-stock inventory alert if any
 * ordered SKU dropped to or below its threshold. Non-blocking.
 */
export async function sendPostOrderNotifications(params: {
  order: OrderRecord;
  paymentLabel: string;
  paymentId?: string;
}): Promise<void> {
  const { order, paymentLabel, paymentId } = params;

  try {
    const pdfBuffer = await generateInvoicePdfBuffer({
      invoiceNumber: order.invoiceNumber,
      orderNumber: order.orderNumber,
      orderDate: new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.total,
      })),
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      shippingFee: order.shippingFee,
      grandTotal: order.grandTotal,
      paymentMethod: paymentLabel,
      paymentId,
    });

    await sendOrderConfirmationEmail({
      toEmail: order.customerEmail,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      grandTotal: order.grandTotal,
      paymentMethod: paymentLabel,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.total,
      })),
      shippingAddress: order.shippingAddress,
      pdfBuffer,
      invoiceNumber: order.invoiceNumber,
    });

    await sendAdminNewOrderEmail({
      orderNumber: order.orderNumber,
      invoiceNumber: order.invoiceNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      paymentMethod: paymentLabel,
      grandTotal: order.grandTotal,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.total,
      })),
      shippingAddress: order.shippingAddress,
      pdfBuffer,
    });
  } catch (err: any) {
    console.warn('Post-order invoice / email warning:', err.message);
  }

  try {
    const orderedSlugs = new Set(order.items.map((i) => i.slug).filter(Boolean));
    const orderedNames = new Set(order.items.map((i) => i.name.toLowerCase()));
    const products = await ecommerceStore.getProducts();
    const lowStockItems = products
      .filter((p) => {
        const isOrdered =
          (p.slug && orderedSlugs.has(p.slug)) || orderedNames.has(p.name.toLowerCase());
        if (!isOrdered) return false;
        const threshold = p.lowStockThreshold ?? 10;
        return p.stockQuantity <= threshold;
      })
      .map((p) => ({
        name: p.name,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
        lowStockThreshold: p.lowStockThreshold ?? 10,
      }));

    if (lowStockItems.length > 0) {
      await sendAdminLowStockEmail(lowStockItems);
    }
  } catch (stockErr: any) {
    console.warn('Low-stock alert check warning:', stockErr.message);
  }

  if (order.affiliateId && order.affiliateCode) {
    try {
      const affiliate = await affiliateRepository.getById(order.affiliateId);
      if (affiliate && affiliate.status === 'ACTIVE') {
        const commissionableAmount = Math.max(0, order.subtotal - (order.discount || 0));
        const comm = await affiliateRepository.recordOrderCommission({
          affiliateId: affiliate.id,
          orderId: Number(order.id),
          orderNumber: order.orderNumber,
          orderAmount: commissionableAmount,
          commissionRate: affiliate.commissionRate,
        });
        if (comm) {
          await sendAffiliateCommissionEmail({
            toEmail: affiliate.email,
            name: affiliate.name,
            orderNumber: order.orderNumber,
            commissionAmount: comm.commissionAmount,
            commissionRate: affiliate.commissionRate,
          });
        }
      }
    } catch (affErr: any) {
      console.warn('Affiliate commission record warning:', affErr.message);
    }
  }
}
