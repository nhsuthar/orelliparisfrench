import { Router } from 'express';
import { affiliateRepository } from '../lib/affiliate-repository.js';
import {
  AFFILIATE_COOKIE_NAME,
  createAffiliateToken,
  extractAffiliateToken,
  verifyAffiliateToken,
} from '../middleware/affiliateAuth.js';
import {
  sendAffiliateOtpEmail,
  sendAdminNewAffiliateEmail,
} from '../lib/email.js';

const router = Router();

// Public: validate referral code (for checkout promo/ref box)
router.get('/validate/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim();
    if (!code) {
      return res.status(400).json({ success: false, error: 'Referral code is required.' });
    }
    const affiliate = await affiliateRepository.getActiveByCode(code);
    if (!affiliate) {
      return res.status(404).json({ success: false, error: 'Referral code is invalid or inactive.' });
    }
    return res.json({
      success: true,
      code: affiliate.code,
      partnerName: affiliate.name,
      customerDiscountRate: affiliate.customerDiscountRate,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Public: track ?ref=CODE click
router.post('/track-click', async (req, res) => {
  try {
    const { code, landingPath, referrer } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, error: 'Code is required.' });
    }
    const result = await affiliateRepository.recordClick({
      code: String(code),
      landingPath: landingPath ? String(landingPath) : '/',
      referrer: referrer ? String(referrer) : undefined,
      ip: req.ip,
    });
    return res.json({ success: true, ...result });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Public: request OTP for either registration email verification OR affiliate login
router.post('/auth/request-otp', async (req, res) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const mode = req.body?.mode === 'apply' ? 'apply' : 'login';
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid email address is required.' });
    }

    const existing = await affiliateRepository.getByEmail(email);
    if (mode === 'login' && !existing) {
      return res.status(404).json({
        success: false,
        error: 'No affiliate account found for this email. Apply below to join.',
      });
    }
    if (mode === 'apply' && existing) {
      return res.status(409).json({
        success: false,
        error: 'An affiliate account with this email already exists. Please sign in instead.',
      });
    }

    const { otpCode, expiresInMinutes } = await affiliateRepository.requestOtp(email);
    await sendAffiliateOtpEmail(email, otpCode);
    return res.json({
      success: true,
      message: `Verification code sent to ${email} (valid for ${expiresInMinutes} minutes).`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Public: verify OTP & sign in existing affiliate
router.post('/auth/verify-otp', async (req, res) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const code = String(req.body?.code || '').trim();
    if (!email || !code) {
      return res.status(400).json({ success: false, error: 'Email and verification code are required.' });
    }

    const valid = await affiliateRepository.verifyOtp(email, code);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Invalid or expired verification code.' });
    }

    const affiliate = await affiliateRepository.getByEmail(email);
    if (!affiliate) {
      return res.status(404).json({ success: false, error: 'Affiliate account not found.' });
    }

    const token = createAffiliateToken(affiliate.id, affiliate.email);
    res.cookie(AFFILIATE_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });

    return res.json({ success: true, affiliate });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Public: apply to become an affiliate (requires email OTP verification)
router.post('/apply', async (req, res) => {
  try {
    const { name, email, phone, code, channelUrl, upiId, otpCode } = req.body || {};
    if (!name || !email || !phone || !otpCode) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, phone, and email verification code are required.',
      });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const valid = await affiliateRepository.verifyOtp(cleanEmail, String(otpCode));
    if (!valid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired email verification code. Please request a new code.',
      });
    }

    const created = await affiliateRepository.createAffiliate({
      name: String(name),
      email: cleanEmail,
      phone: String(phone),
      code: code ? String(code) : undefined,
      status: 'PENDING',
      commissionRate: 10,
      customerDiscountRate: 0,
      channelUrl: channelUrl ? String(channelUrl) : undefined,
      upiId: upiId ? String(upiId) : undefined,
    });

    const token = createAffiliateToken(created.id, created.email);
    res.cookie(AFFILIATE_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });

    sendAdminNewAffiliateEmail({
      name: created.name,
      email: created.email,
      phone: created.phone,
      code: created.code,
      channelUrl: created.channelUrl,
    }).catch((err) => console.warn('Admin new affiliate email warning:', err?.message));

    return res.json({ success: true, affiliate: created });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(AFFILIATE_COOKIE_NAME, { path: '/' });
  return res.json({ success: true });
});

// Authenticated: get affiliate dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const token = extractAffiliateToken(req);
    const verified = verifyAffiliateToken(token);
    if (!verified) {
      return res.status(401).json({ success: false, error: 'Please sign in to view your affiliate dashboard.' });
    }

    const data = await affiliateRepository.getDashboard(verified.affiliateId);
    if (!data) {
      return res.status(404).json({ success: false, error: 'Affiliate account not found.' });
    }
    return res.json({ success: true, ...data });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Authenticated: update UPI / bank payout details
router.put('/payout-settings', async (req, res) => {
  try {
    const token = extractAffiliateToken(req);
    const verified = verifyAffiliateToken(token);
    if (!verified) {
      return res.status(401).json({ success: false, error: 'Unauthorized.' });
    }

    const { upiId, bankDetails, channelUrl, phone } = req.body || {};
    const updated = await affiliateRepository.updateAffiliate(verified.affiliateId, {
      ...(upiId !== undefined ? { upiId: String(upiId) } : {}),
      ...(bankDetails !== undefined ? { bankDetails: String(bankDetails) } : {}),
      ...(channelUrl !== undefined ? { channelUrl: String(channelUrl) } : {}),
      ...(phone !== undefined ? { phone: String(phone) } : {}),
    });

    return res.json({ success: true, affiliate: updated });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
