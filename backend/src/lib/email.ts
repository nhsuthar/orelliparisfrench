import { Resend } from 'resend';
import { ecommerceStore } from './ecommerce-store.js';

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

function getEnvSiteUrl(): string {
  return (
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://orelliparis.com'
  ).replace(/\/$/, '');
}

function getFromAddress(): string {
  return process.env.EMAIL_FROM || 'Orelli Paris <contact@orelliparis.com>';
}

async function getEmailBranding() {
  let siteUrl = getEnvSiteUrl();
  let storeName = 'ORELLI PARIS';
  let supportEmail = 'contact@orelliparis.com';
  let logoPath = '/assets/logo-white.png';

  try {
    const branding = await ecommerceStore.getBrandingSettings();
    if (branding.siteUrl?.trim()) siteUrl = branding.siteUrl.trim().replace(/\/$/, '');
    if (branding.storeName) storeName = branding.storeName;
    if (branding.supportEmail) supportEmail = branding.supportEmail;
    // Use white crest on dark navy email header unless admin uploaded a custom logo
    if (branding.logoUrl && !branding.logoUrl.includes('orelli-paris-logo.png')) {
      logoPath = branding.logoUrl;
    }
  } catch {
    // Fallback cleanly to defaults
  }

  const logoUrl = logoPath.startsWith('http')
    ? logoPath
    : `${siteUrl}${logoPath.startsWith('/') ? logoPath : `/${logoPath}`}`;

  const adminNotifyEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL || supportEmail || 'contact@orelliparis.com';

  return { siteUrl, storeName, supportEmail, logoUrl, adminNotifyEmail };
}

function renderEmailShell(params: {
  title: string;
  subtitle?: string;
  bodyHtml: string;
  siteUrl: string;
  storeName: string;
  supportEmail: string;
  logoUrl: string;
}): string {
  const { title, subtitle, bodyHtml, siteUrl, storeName, supportEmail, logoUrl } = params;
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F5; margin: 0; padding: 36px 16px; color: #000731;">
  <table align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="max-width: 600px; width: 100%; background-color: #ffffff; border: 1px solid #00073118; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
    <tr>
      <td align="center" style="background-color: #000731; padding: 28px 20px; border-bottom: 2px solid #B8976C;">
        <a href="${siteUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
          <img src="${logoUrl}" alt="${storeName}" style="height: 44px; max-width: 190px; width: auto; display: block; margin: 0 auto;" />
        </a>
        <p style="color: #B8976C; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 10px 0 0 0;">
          ${subtitle || 'Glow, the French Way'}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 36px 30px;">
        ${bodyHtml}
        <hr style="border: none; border-top: 1px solid #00073112; margin: 28px 0;">
        <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin: 0;">
          Questions about your order or skincare routine? Contact us at
          <a href="mailto:${supportEmail}" style="color: #B8976C; text-decoration: none;">${supportEmail}</a>.
        </p>
      </td>
    </tr>
    <tr>
      <td align="center" style="background-color: #FAF8F5; padding: 18px; font-size: 11px; color: #8E909A; border-top: 1px solid #00073112;">
        &copy; ${new Date().getFullYear()} ${storeName} &middot; <a href="${siteUrl}" style="color: #8E909A; text-decoration: none;">${(() => {
          try {
            return new URL(siteUrl).hostname;
          } catch {
            return siteUrl;
          }
        })()}</a>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchEmail(params: {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; content: Buffer }>;
  logLabel: string;
}) {
  if (resend) {
    try {
      const result = await resend.emails.send({
        from: getFromAddress(),
        to: params.to,
        subject: params.subject,
        html: params.html,
        ...(params.attachments ? { attachments: params.attachments } : {}),
      });
      return { success: true, messageId: result.data?.id };
    } catch (err: any) {
      console.warn(`Resend dispatch warning (${params.logLabel}):`, err.message);
      return { success: false, error: err.message };
    }
  } else {
    console.log(`[SIMULATED EMAIL] (${params.logLabel}) -> ${params.to} | Subject: ${params.subject}`);
    return { success: true, simulated: true };
  }
}

export interface OrderEmailItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total?: number;
}

export interface SendOrderConfirmationParams {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  grandTotal: number;
  paymentMethod?: string;
  items?: OrderEmailItem[];
  shippingAddress?: {
    line1?: string;
    addressLine1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  pdfBuffer: Buffer;
  invoiceNumber: string;
}

export async function sendOrderConfirmationEmail(params: SendOrderConfirmationParams) {
  const {
    toEmail,
    customerName,
    orderNumber,
    grandTotal,
    paymentMethod = 'Prepaid (Razorpay)',
    items = [],
    shippingAddress,
    pdfBuffer,
    invoiceNumber,
  } = params;
  const brand = await getEmailBranding();

  const itemsHtml = items.length
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; margin: 18px 0; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid #00073120; color: #8E909A; text-transform: uppercase; font-size: 11px;">
            <th align="left" style="padding: 8px 0;">Formulation</th>
            <th align="center" style="padding: 8px 0;">Qty</th>
            <th align="right" style="padding: 8px 0;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (it) => `<tr style="border-bottom: 1px solid #00073110;">
                <td style="padding: 8px 0; color: #000731;">${it.name}</td>
                <td align="center" style="padding: 8px 0; color: #5A5D6B;">${it.quantity}</td>
                <td align="right" style="padding: 8px 0; color: #000731; font-weight: 600;">₹${Number(
                  it.total ?? it.unitPrice * it.quantity
                ).toLocaleString('en-IN')}.00</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>`
    : '';

  const addrLine = shippingAddress
    ? `${shippingAddress.line1 || shippingAddress.addressLine1 || ''}, ${shippingAddress.city || ''}, ${
        shippingAddress.state || ''
      } - ${shippingAddress.pincode || ''}`
    : '';

  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Bienvenue, ${customerName}.</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      Thank you for choosing ${brand.storeName}. Your order <strong>#${orderNumber}</strong> has been received and is being prepared for dispatch.
    </p>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 18px; margin: 20px 0; font-size: 13px; color: #000731; line-height: 1.6;">
      <strong>Total Amount:</strong> ₹${Number(grandTotal).toLocaleString('en-IN')}.00<br>
      <strong>Payment Method:</strong> ${paymentMethod}<br>
      ${addrLine ? `<strong>Delivery Address:</strong> ${addrLine}<br>` : ''}
      <strong>Invoice Number:</strong> ${invoiceNumber}
    </div>
    ${itemsHtml}
    <p style="font-size: 13px; line-height: 1.6; color: #5A5D6B;">
      Your GST tax invoice (<strong>${invoiceNumber}</strong>) is attached to this email as a PDF.
    </p>
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 24px 0 8px;">
      <tr>
        <td align="center" style="border-radius: 2px; background-color: #000731;">
          <a href="${brand.siteUrl}/my-account" target="_blank" style="font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #ffffff; text-decoration: none; padding: 13px 26px; display: inline-block;">
            Track Your Order &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Order #${orderNumber}`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: toEmail,
    subject: `Your ${brand.storeName} Order #${orderNumber} & Tax Invoice`,
    html,
    attachments: [{ filename: `Invoice_${invoiceNumber}.pdf`, content: pdfBuffer }],
    logLabel: 'OrderConfirmation',
  });
}

export async function sendOrderStatusEmail(params: {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  status: 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
  awbCode?: string;
  courierName?: string;
  trackingStatus?: string;
}) {
  const { toEmail, customerName, orderNumber, status, awbCode, courierName, trackingStatus } = params;
  const brand = await getEmailBranding();

  let headline = `Update on Order #${orderNumber}`;
  let leadText = `Your order status has been updated to ${status}.`;
  let extraBox = '';

  if (status === 'SHIPPED') {
    headline = `Your Order #${orderNumber} Has Been Dispatched`;
    leadText = `Your ${brand.storeName} parcel is on its way.`;
    extraBox = `<div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 18px; margin: 20px 0; font-size: 13px; color: #000731; line-height: 1.6;">
      ${courierName ? `<strong>Courier Partner:</strong> ${courierName}<br>` : ''}
      ${awbCode ? `<strong>AWB Tracking Number:</strong> ${awbCode}<br>` : ''}
      ${trackingStatus ? `<strong>Latest Status:</strong> ${trackingStatus}` : ''}
    </div>`;
  } else if (status === 'DELIVERED') {
    headline = `Your Order #${orderNumber} Has Been Delivered`;
    leadText = `Your ${brand.storeName} formulations have arrived. We hope you enjoy your ritual.`;
    extraBox = `<div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 18px; margin: 20px 0; font-size: 12px; color: #5A5D6B; line-height: 1.6;">
      If anything arrived damaged, leaking, or missing, please reach out within <strong>24 hours of delivery</strong> with your unboxing video at <a href="mailto:${brand.supportEmail}" style="color: #000731;">${brand.supportEmail}</a>.
    </div>`;
  } else if (status === 'CANCELLED') {
    headline = `Order #${orderNumber} Cancelled`;
    leadText = `Your order #${orderNumber} has been cancelled. Any applicable prepaid refund will be processed to your original payment method within 5–10 business days.`;
  } else if (status === 'REFUNDED') {
    headline = `Refund Processed for Order #${orderNumber}`;
    leadText = `A refund for order #${orderNumber} has been initiated to your original payment method. Please allow 5–10 business days for your bank to reflect the credit.`;
  }

  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">${headline}</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">Bonjour ${customerName},</p>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">${leadText}</p>
    ${extraBox}
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 24px 0 8px;">
      <tr>
        <td align="center" style="border-radius: 2px; background-color: #000731;">
          <a href="${brand.siteUrl}/my-account" target="_blank" style="font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #ffffff; text-decoration: none; padding: 13px 26px; display: inline-block;">
            View Order Details &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - ${headline}`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: toEmail,
    subject: `${brand.storeName}: ${headline}`,
    html,
    logLabel: `OrderStatus:${status}`,
  });
}

export async function sendAdminNewOrderEmail(params: {
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: string;
  grandTotal: number;
  items: OrderEmailItem[];
  shippingAddress: {
    line1?: string;
    addressLine1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  pdfBuffer?: Buffer;
}) {
  const brand = await getEmailBranding();
  const addr = `${params.shippingAddress.line1 || params.shippingAddress.addressLine1 || ''}, ${
    params.shippingAddress.city || ''
  }, ${params.shippingAddress.state || ''} - ${params.shippingAddress.pincode || ''}`;

  const itemsList = params.items
    .map(
      (i) =>
        `<li>${i.quantity}&times; <strong>${i.name}</strong> — ₹${Number(
          i.total ?? i.unitPrice * i.quantity
        ).toLocaleString('en-IN')}.00</li>`
    )
    .join('');

  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">New Order Received: #${params.orderNumber}</h2>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 18px; margin: 18px 0; font-size: 13px; color: #000731; line-height: 1.65;">
      <strong>Order Number:</strong> #${params.orderNumber}<br>
      <strong>Invoice:</strong> ${params.invoiceNumber}<br>
      <strong>Total Amount:</strong> ₹${Number(params.grandTotal).toLocaleString('en-IN')}.00<br>
      <strong>Payment Method:</strong> ${params.paymentMethod}<br>
      <strong>Customer:</strong> ${params.customerName} (${params.customerEmail} · ${params.customerPhone})<br>
      <strong>Shipping Address:</strong> ${addr}
    </div>
    <p style="font-size: 13px; font-weight: 600; color: #000731; margin-bottom: 6px;">Ordered Items:</p>
    <ul style="font-size: 13px; color: #5A5D6B; line-height: 1.65; padding-left: 18px; margin-top: 0;">
      ${itemsList}
    </ul>
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 22px 0 8px;">
      <tr>
        <td align="center" style="border-radius: 2px; background-color: #000731;">
          <a href="${brand.siteUrl}/admin/orders" target="_blank" style="font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #ffffff; text-decoration: none; padding: 12px 24px; display: inline-block;">
            Open Admin Orders &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailShell({
    title: `Admin Alert: New Order #${params.orderNumber}`,
    subtitle: 'Maison Admin · New Order Alert',
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: brand.adminNotifyEmail,
    subject: `[New Order #${params.orderNumber}] ₹${Number(params.grandTotal).toLocaleString('en-IN')} (${params.paymentMethod})`,
    html,
    attachments: params.pdfBuffer
      ? [{ filename: `Invoice_${params.invoiceNumber}.pdf`, content: params.pdfBuffer }]
      : undefined,
    logLabel: 'AdminNewOrder',
  });
}

export async function sendAdminLowStockEmail(
  lowStockItems: Array<{ name: string; sku: string; stockQuantity: number; lowStockThreshold: number }>
) {
  if (!lowStockItems.length) return { success: true, skipped: true };
  const brand = await getEmailBranding();
  const rows = lowStockItems
    .map(
      (p) =>
        `<li><strong>${p.name}</strong> (${p.sku}) — <strong>${p.stockQuantity}</strong> unit(s) left (threshold: ${p.lowStockThreshold})</li>`
    )
    .join('');

  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #991B1B; margin-top: 0;">Low Stock Inventory Alert</h2>
    <p style="font-size: 13px; color: #5A5D6B;">The following formulations have reached or fallen below their low-stock threshold after recent order activity:</p>
    <ul style="font-size: 13px; color: #000731; line-height: 1.7; padding-left: 18px;">
      ${rows}
    </ul>
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 22px 0 8px;">
      <tr>
        <td align="center" style="border-radius: 2px; background-color: #000731;">
          <a href="${brand.siteUrl}/admin/products" target="_blank" style="font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #ffffff; text-decoration: none; padding: 12px 24px; display: inline-block;">
            Manage Inventory &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Low Stock Alert`,
    subtitle: 'Maison Admin · Inventory Alert',
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: brand.adminNotifyEmail,
    subject: `[Low Stock Alert] ${lowStockItems.length} product(s) need restocking`,
    html,
    logLabel: 'AdminLowStock',
  });
}

export async function sendAdminInquiryEmail(params: {
  fullName: string;
  email: string;
  orderNumber?: string;
  subject: string;
  message: string;
}) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">New Client Inquiry</h2>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 18px; margin: 18px 0; font-size: 13px; color: #000731; line-height: 1.65;">
      <strong>From:</strong> ${params.fullName} (${params.email})<br>
      ${params.orderNumber ? `<strong>Order Reference:</strong> ${params.orderNumber}<br>` : ''}
      <strong>Subject:</strong> ${params.subject}
    </div>
    <p style="font-size: 13px; color: #5A5D6B; line-height: 1.7; white-space: pre-wrap;">${params.message}</p>
  `;

  const html = renderEmailShell({
    title: `New Client Inquiry: ${params.subject}`,
    subtitle: 'Maison Admin · Client Concierge',
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: brand.adminNotifyEmail,
    subject: `[Contact Inquiry] ${params.subject} — ${params.fullName}`,
    html,
    logLabel: 'AdminInquiry',
  });
}

export async function sendCustomerOtpEmail(toEmail: string, code: string) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <div style="text-align: center;">
      <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Your Sign-In Verification Code</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
        Use the one-time code below to sign in to your ${brand.storeName} account. This code expires in 10 minutes.
      </p>
      <div style="background-color: #FAF8F5; border: 1px solid #B8976C; border-radius: 4px; padding: 18px 24px; margin: 22px auto; display: inline-block;">
        <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #000731;">${code}</span>
      </div>
      <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin-bottom: 0;">
        If you did not request this code, you may safely ignore this email.
      </p>
    </div>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Sign-In Code`,
    bodyHtml,
    ...brand,
  });

  if (!resend) {
    console.log(`[SIMULATED OTP EMAIL] Code for ${toEmail}: ${code}`);
    return { success: true, simulated: true };
  }

  return dispatchEmail({
    to: toEmail,
    subject: `${code} is your ${brand.storeName} sign-in code`,
    html,
    logLabel: 'CustomerOTP',
  });
}

export async function sendAffiliateOtpEmail(toEmail: string, code: string) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <div style="text-align: center;">
      <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Affiliate Portal Verification Code</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
        Use the one-time code below to verify your email or sign in to the ${brand.storeName} Affiliate Portal. This code expires in 10 minutes.
      </p>
      <div style="background-color: #FAF8F5; border: 1px solid #B8976C; border-radius: 4px; padding: 18px 24px; margin: 22px auto; display: inline-block;">
        <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #000731;">${code}</span>
      </div>
      <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin-bottom: 0;">
        If you did not request this code, you may safely ignore this email.
      </p>
    </div>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Affiliate Sign-In Code`,
    bodyHtml,
    ...brand,
  });

  if (!resend) {
    console.log(`[SIMULATED AFFILIATE OTP] Code for ${toEmail}: ${code}`);
    return { success: true, simulated: true };
  }

  return dispatchEmail({
    to: toEmail,
    subject: `${code} is your ${brand.storeName} Affiliate verification code`,
    html,
    logLabel: 'AffiliateOTP',
  });
}

export async function sendAdminNewAffiliateEmail(params: {
  name: string;
  email: string;
  phone: string;
  code: string;
  channelUrl?: string;
}) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">New Affiliate Application</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      A new partner has applied to join the ${brand.storeName} Affiliate Program and is awaiting review.
    </p>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 16px; margin: 18px 0; font-size: 13px; color: #000731;">
      <strong>Name:</strong> ${params.name}<br/>
      <strong>Email:</strong> ${params.email}<br/>
      <strong>Phone:</strong> ${params.phone}<br/>
      <strong>Requested Code:</strong> ${params.code}<br/>
      ${params.channelUrl ? `<strong>Channel / Website:</strong> ${params.channelUrl}<br/>` : ''}
    </div>
    <p style="font-size: 13px; color: #5A5D6B;">
      Review and approve this application in <a href="${brand.siteUrl}/admin/affiliates" style="color: #B8976C; font-weight: 600;">Admin &rarr; Affiliates</a>.
    </p>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - New Affiliate Application`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: brand.adminNotifyEmail,
    subject: `[Affiliate Application] ${params.name} (${params.code})`,
    html,
    logLabel: 'AdminNewAffiliate',
  });
}

export async function sendAffiliateApprovedEmail(params: {
  toEmail: string;
  name: string;
  code: string;
  commissionRate: number;
  customerDiscountRate: number;
}) {
  const brand = await getEmailBranding();
  const refUrl = `${brand.siteUrl}/?ref=${encodeURIComponent(params.code)}`;
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 21px; color: #000731; margin-top: 0;">Welcome to the ${brand.storeName} Affiliate Program</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      Bonjour ${params.name}, your affiliate partner account is now <strong>active</strong>. Share your link or referral code to earn <strong>${params.commissionRate}% commission</strong> on every delivered order${
        params.customerDiscountRate > 0
          ? ` (and your audience receives <strong>${params.customerDiscountRate}% off</strong>)`
          : ''
      }.
    </p>
    <div style="background-color: #FAF8F5; border: 1px solid #B8976C; padding: 16px 18px; margin: 20px 0; font-size: 13px; color: #000731;">
      <strong>Your Referral Code:</strong> <span style="font-family: 'Courier New', monospace; font-weight: 700;">${params.code}</span><br/>
      <strong>Your Referral Link:</strong> <a href="${refUrl}" style="color: #B8976C; word-break: break-all;">${refUrl}</a><br/>
      <strong>Commission Rate:</strong> ${params.commissionRate}%
    </div>
    <p style="text-align: center; margin: 24px 0;">
      <a href="${brand.siteUrl}/affiliate-program" style="display: inline-block; background-color: #000731; color: #FAF8F5; padding: 12px 24px; text-decoration: none; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase;">Open Affiliate Dashboard</a>
    </p>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Affiliate Account Approved`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: params.toEmail,
    subject: `Welcome to ${brand.storeName} Affiliates — Your Code: ${params.code}`,
    html,
    logLabel: 'AffiliateApproved',
  });
}

export async function sendAffiliateCommissionEmail(params: {
  toEmail: string;
  name: string;
  orderNumber: string;
  commissionAmount: number;
  commissionRate: number;
}) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">New Commission Recorded</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      Bonjour ${params.name}, a customer just placed an order using your referral link!
    </p>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 16px; margin: 18px 0; font-size: 13px; color: #000731;">
      <strong>Order Reference:</strong> #${params.orderNumber}<br/>
      <strong>Commission (${params.commissionRate}%):</strong> ₹${params.commissionAmount.toLocaleString('en-IN')}<br/>
      <strong>Status:</strong> Pending Delivery (Approved automatically upon delivery)
    </div>
    <p style="font-size: 13px; color: #5A5D6B;">
      Track all clicks, conversions, and payouts anytime in your <a href="${brand.siteUrl}/affiliate-program" style="color: #B8976C; font-weight: 600;">Affiliate Dashboard</a>.
    </p>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - New Commission (#${params.orderNumber})`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: params.toEmail,
    subject: `New Referral Sale (#${params.orderNumber}) — ₹${params.commissionAmount.toLocaleString('en-IN')} Commission`,
    html,
    logLabel: 'AffiliateCommission',
  });
}

export async function sendAffiliatePayoutEmail(params: {
  toEmail: string;
  name: string;
  amount: number;
  paymentMethod: string;
  referenceId: string;
}) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Affiliate Payout Processed</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      Bonjour ${params.name}, your approved affiliate commissions have been settled.
    </p>
    <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 14px 16px; margin: 18px 0; font-size: 13px; color: #000731;">
      <strong>Payout Amount:</strong> ₹${params.amount.toLocaleString('en-IN')}<br/>
      <strong>Payment Method:</strong> ${params.paymentMethod}<br/>
      <strong>Transaction Reference:</strong> ${params.referenceId}
    </div>
    <p style="font-size: 13px; color: #5A5D6B;">
      Thank you for partnering with ${brand.storeName}. View your payout receipt in your <a href="${brand.siteUrl}/affiliate-program" style="color: #B8976C; font-weight: 600;">Affiliate Dashboard</a>.
    </p>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Payout Processed`,
    bodyHtml,
    ...brand,
  });

  return dispatchEmail({
    to: params.toEmail,
    subject: `Affiliate Payout Sent — ₹${params.amount.toLocaleString('en-IN')} (${params.referenceId})`,
    html,
    logLabel: 'AffiliatePayout',
  });
}

export async function sendAdminResetOtpEmail(toEmail: string, code: string) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <div style="text-align: center;">
      <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Atelier Admin Password Reset</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
        Use the 6-digit verification code below to reset your ${brand.storeName} Maison Admin password. This code expires in 10 minutes.
      </p>
      <div style="background-color: #FAF8F5; border: 1px solid #B8976C; border-radius: 4px; padding: 18px 24px; margin: 22px auto; display: inline-block;">
        <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #000731;">${code}</span>
      </div>
      <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin-bottom: 0;">
        If you did not request an admin password reset, ignore this email and review your security settings.
      </p>
    </div>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Admin Password Reset Code`,
    bodyHtml,
    ...brand,
  });

  if (!resend) {
    console.log(`[SIMULATED ADMIN RESET OTP] Code for ${toEmail}: ${code}`);
    return { success: true, simulated: true };
  }

  return dispatchEmail({
    to: toEmail,
    subject: `${code} is your ${brand.storeName} Admin password reset code`,
    html,
    logLabel: 'AdminResetOTP',
  });
}

export async function sendAdminPasswordChangedEmail(toEmail: string) {
  const brand = await getEmailBranding();
  const bodyHtml = `
    <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Admin Security Key Updated</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
      The Maison Admin password for <strong>${toEmail}</strong> was just changed.
    </p>
    <p style="font-size: 13px; line-height: 1.6; color: #5A5D6B;">
      If this was you, no further action is required. If you do not recognize this change, reset the password immediately from <a href="${brand.siteUrl}/admin/login" style="color: #B8976C; font-weight: 600;">${brand.siteUrl}/admin/login</a>.
    </p>
  `;

  const html = renderEmailShell({
    title: `${brand.storeName} - Admin Password Changed`,
    bodyHtml,
    ...brand,
  });

  if (!resend) {
    console.log(`[SIMULATED EMAIL] (AdminPasswordChanged) -> ${toEmail}`);
    return { success: true, simulated: true };
  }

  return dispatchEmail({
    to: toEmail,
    subject: `${brand.storeName} Maison Admin Password Updated`,
    html,
    logLabel: 'AdminPasswordChanged',
  });
}
