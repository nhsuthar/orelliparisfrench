import { Router } from 'express';
import { ordersRepository } from '../lib/orders-repository.js';
import { generateInvoicePdfBuffer } from '../lib/invoiceGenerator.js';

const router = Router();

router.get('/orders/:orderNumber', async (req, res) => {
  try {
    const order = await ordersRepository.getOrderByNumber(req.params.orderNumber);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    return res.json({ order });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Database error' });
  }
});

router.get('/invoice/:orderNumber', async (req, res) => {
  try {
    const order = await ordersRepository.getOrderByNumber(req.params.orderNumber);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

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
      paymentMethod: order.paymentMethod,
      paymentId: order.razorpayPaymentId,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice_${order.orderNumber}.pdf"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(pdfBuffer);
  } catch (error: any) {
    console.error('Invoice download error:', error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
