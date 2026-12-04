import { Resend } from 'resend';
import { InvoiceData } from './invoiceGenerator.js';

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export interface SendOrderConfirmationParams {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  grandTotal: number;
  pdfBuffer: Buffer;
  invoiceNumber: string;
}

export async function sendOrderConfirmationEmail(params: SendOrderConfirmationParams) {
  const { toEmail, customerName, orderNumber, grandTotal, pdfBuffer, invoiceNumber } = params;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>ORELLI PARIS - Order Confirmation #${orderNumber}</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F5; margin: 0; padding: 40px 20px; color: #000731;">
      <table align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border: 1px solid #00073115; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <!-- Header -->
        <tr>
          <td align="center" style="background-color: #000731; padding: 32px 20px; border-bottom: 2px solid #B8976C;">
            <h1 style="color: #ffffff; font-family: Georgia, serif; font-size: 26px; letter-spacing: 3px; margin: 0; text-transform: uppercase;">ORELLI PARIS</h1>
            <p style="color: #B8976C; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 6px 0 0 0;">Haute Skincare &bull; Rue de la Paix</p>
          </td>
        </tr>
        
        <!-- Body -->
        <tr>
          <td style="padding: 40px 32px;">
            <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Bienvenue, ${customerName}.</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
              Thank you for choosing ORELLI PARIS. Your order <strong>#${orderNumber}</strong> has been confirmed and transferred to our Paris laboratory dispatch center for hand-inspection and velvet packaging.
            </p>
            
            <div style="background-color: #FAF8F5; border-left: 3px solid #B8976C; padding: 16px 20px; margin: 24px 0;">
              <p style="margin: 0; font-size: 13px; color: #000731;">
                <strong>Total Amount:</strong> ₹${grandTotal.toLocaleString('en-IN')}.00 (Prepaid via Razorpay)<br>
                <strong>Shipping Partner:</strong> Shiprocket Express Priority Air<br>
                <strong>Estimated Dispatch:</strong> Within 24 Hours
              </p>
            </div>
            
            <p style="font-size: 13px; line-height: 1.6; color: #5A5D6B;">
              Your official GST tax invoice (Invoice N° <strong>${invoiceNumber}</strong>) is attached to this email as a PDF document for your records.
            </p>
            
            <table border="0" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
              <tr>
                <td align="center" style="border-radius: 2px; background-color: #000731;">
                  <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://orelli-paris.com'}/account/orders" target="_blank" style="font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #ffffff; text-decoration: none; padding: 14px 28px; display: inline-block;">
                    Track Consignment &rarr;
                  </a>
                </td>
              </tr>
            </table>
            
            <hr style="border: none; border-top: 1px solid #00073110; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin: 0;">
              If you have any questions or require personalized skin guidance, reply directly to this email or contact our Concierge at <a href="mailto:concierge@orelli-paris.com" style="color: #B8976C; text-decoration: none;">concierge@orelli-paris.com</a>.
            </p>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td align="center" style="background-color: #FAF8F5; padding: 20px; font-size: 11px; color: #8E909A; border-top: 1px solid #00073110;">
            &copy; ${new Date().getFullYear()} ORELLI PARIS &middot; Rue de la Paix, 75002 Paris, France.
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  if (resend) {
    try {
      const result = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'concierge@orelli-paris.com',
        to: toEmail,
        subject: `Your ORELLI PARIS Order #${orderNumber} & Official Tax Invoice`,
        html: htmlContent,
        attachments: [
          {
            filename: `Invoice_${invoiceNumber}.pdf`,
            content: pdfBuffer,
          },
        ],
      });
      return { success: true, messageId: result.data?.id };
    } catch (err: any) {
      console.warn('Resend email dispatch error:', err.message);
      return { success: false, error: err.message };
    }
  } else {
    console.log(`[SIMULATED EMAIL] Dispatched order confirmation to ${toEmail} with attached invoice PDF (${pdfBuffer.length} bytes).`);
    return { success: true, simulated: true };
  }
}

export async function sendCustomerOtpEmail(toEmail: string, code: string) {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>ORELLI PARIS - Sign-In Code</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F5; margin: 0; padding: 40px 20px; color: #000731;">
      <table align="center" border="0" cellpadding="0" cellspacing="0" width="540" style="background-color: #ffffff; border: 1px solid #00073115; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <tr>
          <td align="center" style="background-color: #000731; padding: 28px 20px; border-bottom: 2px solid #B8976C;">
            <h1 style="color: #ffffff; font-family: Georgia, serif; font-size: 24px; letter-spacing: 3px; margin: 0; text-transform: uppercase;">ORELLI PARIS</h1>
            <p style="color: #B8976C; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 6px 0 0 0;">Glow, the French Way</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 36px 32px; text-align: center;">
            <h2 style="font-family: Georgia, serif; font-size: 20px; color: #000731; margin-top: 0;">Your Sign-In Verification Code</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #5A5D6B;">
              Use the one-time code below to sign in to your Orelli Paris account. This code expires in 10 minutes.
            </p>
            <div style="background-color: #FAF8F5; border: 1px solid #B8976C; border-radius: 4px; padding: 18px 24px; margin: 24px auto; display: inline-block;">
              <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #000731;">${code}</span>
            </div>
            <p style="font-size: 12px; color: #8E909A; line-height: 1.5; margin-bottom: 0;">
              If you did not request this code, you may safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  if (resend) {
    try {
      const result = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'contact@orelliparis.com',
        to: toEmail,
        subject: `${code} is your ORELLI PARIS sign-in code`,
        html: htmlContent,
      });
      return { success: true, messageId: result.data?.id };
    } catch (err: any) {
      console.warn('Resend OTP email dispatch error:', err.message);
      return { success: false, error: err.message };
    }
  } else {
    console.log(`[SIMULATED OTP EMAIL] Code for ${toEmail}: ${code}`);
    return { success: true, simulated: true };
  }
}
