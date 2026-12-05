import crypto from 'crypto';
import type { Request } from 'express';

export const AFFILIATE_COOKIE_NAME = 'orelli_affiliate_token';

function getAffiliateSigningSecret(): string {
  return (
    process.env.AFFILIATE_AUTH_SECRET ||
    process.env.CUSTOMER_AUTH_SECRET ||
    process.env.ADMIN_AUTH_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'orelli-dev-affiliate-secret'
  );
}

export function createAffiliateToken(affiliateId: number, email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      affiliateId,
      email: email.toLowerCase().trim(),
      role: 'AFFILIATE',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAffiliateSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAffiliateToken(
  token?: string
): { affiliateId: number; email: string; role: string } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAffiliateSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > Number(parsed.exp) || !parsed.email || !parsed.affiliateId) {
      return null;
    }
    return {
      affiliateId: Number(parsed.affiliateId),
      email: String(parsed.email).toLowerCase().trim(),
      role: 'AFFILIATE',
    };
  } catch {
    return null;
  }
}

export function extractAffiliateToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.[AFFILIATE_COOKIE_NAME];
}
