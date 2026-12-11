import Razorpay from 'razorpay';
import crypto from 'crypto';

const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_luxury_orelli';
const keySecret = process.env.RAZORPAY_KEY_SECRET || 'secret_test_luxury_orelli_123';

export const razorpayClient = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});

function verifyHmacHex(payload: string, signature: string, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secretOverride?: string
): boolean {
  if (!orderId || !paymentId) return false;
  return verifyHmacHex(`${orderId}|${paymentId}`, signature, secretOverride || keySecret);
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string
): boolean {
  return verifyHmacHex(rawBody, signature, webhookSecret);
}
