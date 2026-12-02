import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const COOKIE_NAME = 'orelli_admin_token';

function getSigningSecret(): string {
  return (
    process.env.ADMIN_AUTH_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'orelli-paris-dev-signing-secret'
  );
}

export function createAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.toLowerCase().trim(),
      role: 'SUPER_ADMIN',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token?: string): { email: string; role: string } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > Number(parsed.exp)) return null;
    return { email: parsed.email, role: parsed.role || 'SUPER_ADMIN' };
  } catch {
    return null;
  }
}

export function extractAdminToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.[COOKIE_NAME];
}

export function requireAdminIfEnabled(req: Request, res: Response, next: NextFunction) {
  if (process.env.REQUIRE_ADMIN_AUTH !== 'true') {
    return next();
  }
  const token = extractAdminToken(req);
  const verified = verifyAdminToken(token);
  if (!verified) {
    return res.status(401).json({ success: false, error: 'Unauthorized administrative session.' });
  }
  (req as any).admin = verified;
  next();
}

export { COOKIE_NAME };
