import crypto from 'crypto';
import type { Request } from 'express';

export const CUSTOMER_COOKIE_NAME = 'orelli_customer_token';

function getCustomerSigningSecret(): string {
  return (
    process.env.CUSTOMER_AUTH_SECRET ||
    process.env.ADMIN_AUTH_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'orelli-paris-dev-customer-secret'
  );
}

export function createCustomerToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.toLowerCase().trim(),
      role: 'CUSTOMER',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getCustomerSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCustomerToken(token?: string): { email: string; role: string } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getCustomerSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > Number(parsed.exp) || !parsed.email) return null;
    return { email: String(parsed.email).toLowerCase().trim(), role: 'CUSTOMER' };
  } catch {
    return null;
  }
}

export function extractCustomerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.[CUSTOMER_COOKIE_NAME];
}
