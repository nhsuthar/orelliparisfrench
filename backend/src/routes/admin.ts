import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ecommerceStore } from '../lib/ecommerce-store.js';
import { affiliateRepository } from '../lib/affiliate-repository.js';
import {
  clearInstagramFeedCache,
  fetchLiveInstagramPostsWithDiagnostics,
} from '../lib/instagram-feed.js';
import {
  sendOrderStatusEmail,
  sendAffiliateApprovedEmail,
  sendAffiliatePayoutEmail,
  sendAdminResetOtpEmail,
  sendAdminPasswordChangedEmail,
} from '../lib/email.js';
import {
  COOKIE_NAME,
  createAdminToken,
  extractAdminToken,
  requireAdminIfEnabled,
  verifyAdminToken,
} from '../middleware/adminAuth.js';

const router = Router();

// Media upload directory (served statically at /uploads)
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.svg', '.ico', '.gif',
  '.mp4', '.webm', '.mov', '.mkv',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const isVideo = ['.mp4', '.webm', '.mov', '.mkv'].includes(ext);
      const mediaType = String(req.body?.mediaType || (isVideo ? 'vid' : 'img'));
      const baseClean = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      cb(null, `${mediaType}-${Date.now()}-${baseClean}${ext}`);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`Unsupported file extension (${ext}).`));
    }
    cb(null, true);
  },
});

// ---------------- AUTH ----------------
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Administrative email and password are required.',
      });
    }

    const isValid = await ecommerceStore.verifyAdminCredentials(email, password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid administrative email or security key.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const token = createAdminToken(normalizedEmail);
    const isHttps = req.secure || req.header('x-forwarded-proto') === 'https';

    res.cookie(COOKIE_NAME, token, {
      path: '/',
      httpOnly: true,
      secure: isHttps,
      sameSite: process.env.CROSS_SITE_COOKIES === 'true' ? 'none' : 'lax',
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

    return res.json({
      success: true,
      message: 'Maison Admin authentication successful.',
      token,
      admin: { email: normalizedEmail },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Authentication failed.' });
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  return res.json({
    success: true,
    message: 'Logged out from Maison Admin successfully.',
  });
});

router.get('/auth/me', (req, res) => {
  const token = extractAdminToken(req);
  const verified = verifyAdminToken(token);
  const authRequired = process.env.REQUIRE_ADMIN_AUTH === 'true';
  if (verified) {
    return res.json({
      authenticated: true,
      email: verified.email,
      role: verified.role,
      authRequired,
    });
  }
  return res.json({ authenticated: false, authRequired });
});

router.get('/auth/security', requireAdminIfEnabled, async (_req, res) => {
  try {
    const info = await ecommerceStore.getEffectiveAdminInfo();
    return res.json({
      success: true,
      dbConnected: ecommerceStore.isDatabaseConfigured(),
      ...info,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/auth/change-password', requireAdminIfEnabled, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    const updated = await ecommerceStore.changeAdminPassword({
      currentPassword: String(currentPassword || ''),
      newPassword: String(newPassword || ''),
    });

    sendAdminPasswordChangedEmail(updated.email).catch((err) => {
      console.warn('Admin password change notification failed:', err?.message || err);
    });

    const token = createAdminToken(updated.email);
    const isHttps = req.secure || req.header('x-forwarded-proto') === 'https';
    res.cookie(COOKIE_NAME, token, {
      path: '/',
      httpOnly: true,
      secure: isHttps,
      sameSite: process.env.CROSS_SITE_COOKIES === 'true' ? 'none' : 'lax',
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

    return res.json({
      success: true,
      message: 'Admin password updated successfully.',
      email: updated.email,
    });
  } catch (error: any) {
    const msg = error?.message || 'Unable to change admin password.';
    const status = msg.includes('incorrect') || msg.includes('least 8') || msg.includes('required') ? 400 : 500;
    return res.status(status).json({ success: false, error: msg });
  }
});

router.post('/auth/request-reset', async (req, res) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid admin email is required.' });
    }

    const result = await ecommerceStore.requestAdminPasswordReset(email);
    if (result.cooldownSecondsRemaining) {
      return res.status(429).json({
        success: false,
        error: `Please wait ${result.cooldownSecondsRemaining} seconds before requesting another reset code.`,
      });
    }

    let simulated = false;
    if (result.matched && result.email && result.otpCode) {
      const dispatchResult = await sendAdminResetOtpEmail(result.email, result.otpCode);
      simulated = Boolean((dispatchResult as any)?.simulated);
      if (dispatchResult && (dispatchResult as any).success === false) {
        return res.status(502).json({
          success: false,
          error: (dispatchResult as any).error || 'Failed to send reset verification email.',
        });
      }
    }

    return res.json({
      success: true,
      simulated,
      message:
        'If this email matches the registered Maison Admin account, a 6-digit reset code has been sent (valid for 10 minutes).',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Unable to process reset request.' });
  }
});

router.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body || {};
    const updated = await ecommerceStore.resetAdminPasswordWithOtp({
      email: String(email || ''),
      code: String(code || ''),
      newPassword: String(newPassword || ''),
    });

    sendAdminPasswordChangedEmail(updated.email).catch((err) => {
      console.warn('Admin password reset notification failed:', err?.message || err);
    });

    return res.json({
      success: true,
      message: 'Admin password has been reset. You can now sign in with your new password.',
      email: updated.email,
    });
  } catch (error: any) {
    const msg = error?.message || 'Unable to reset admin password.';
    const status =
      msg.includes('invalid') ||
      msg.includes('Invalid') ||
      msg.includes('expired') ||
      msg.includes('attempts') ||
      msg.includes('least 8') ||
      msg.includes('required')
        ? 400
        : 500;
    return res.status(status).json({ success: false, error: msg });
  }
});

// ---------------- PRODUCTS ----------------
router.get('/products', async (_req, res) => {
  try {
    const products = await ecommerceStore.getProducts();
    return res.json({ success: true, products });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/products', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name || body.basePrice === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Product name and regular selling price are required.',
      });
    }
    const saved = await ecommerceStore.saveProduct(body);
    return res.json({ success: true, product: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/products', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Product ID or slug is required.' });
    }
    const updated = await ecommerceStore.saveProduct(body);
    return res.json({ success: true, product: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/products', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Product ID is required.' });
    }
    const deleted = await ecommerceStore.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Product not found.' });
    }
    return res.json({ success: true, message: 'Product formulation removed.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- CATEGORIES ----------------
router.get('/categories', async (_req, res) => {
  try {
    const categories = await ecommerceStore.getCategories();
    return res.json({ success: true, categories });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/categories', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name) {
      return res.status(400).json({ success: false, error: 'Category name is required.' });
    }
    const saved = await ecommerceStore.saveCategory(body);
    return res.json({ success: true, category: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/categories', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Category ID or slug is required.' });
    }
    const updated = await ecommerceStore.saveCategory(body);
    return res.json({ success: true, category: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/categories', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Category ID is required.' });
    }
    const deleted = await ecommerceStore.deleteCategory(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Category not found or could not be deleted.' });
    }
    return res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- CMS ----------------
router.get('/cms', async (_req, res) => {
  try {
    const pages = await ecommerceStore.getCmsPages();
    return res.json({ success: true, pages });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/cms', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title) {
      return res.status(400).json({ success: false, error: 'Page title is required.' });
    }
    const saved = await ecommerceStore.saveCmsPage(body);
    return res.json({ success: true, page: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/cms', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Page ID or slug is required.' });
    }
    const updated = await ecommerceStore.saveCmsPage(body);
    return res.json({ success: true, page: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/cms', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Page ID is required.' });
    }
    const deleted = await ecommerceStore.deleteCmsPage(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'CMS page not found.' });
    }
    return res.json({ success: true, message: 'CMS page removed successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/blogs', async (_req, res) => {
  try {
    const posts = await ecommerceStore.getBlogPosts(true);
    return res.json({ success: true, posts });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/blogs', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title) {
      return res.status(400).json({ success: false, error: 'Article title is required.' });
    }
    const post = await ecommerceStore.saveBlogPost(body);
    return res.json({ success: true, post });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/blogs', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Article ID or slug is required.' });
    }
    const post = await ecommerceStore.saveBlogPost(body);
    return res.json({ success: true, post });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/blogs', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Article ID is required.' });
    }
    const deleted = await ecommerceStore.deleteBlogPost(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Article not found.' });
    }
    return res.json({ success: true, message: 'Blog article removed successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- FAQS ----------------
router.get('/faqs', async (_req, res) => {
  try {
    const faqs = await ecommerceStore.getFaqs();
    return res.json({ success: true, faqs });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/faqs', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.question || !body.answer) {
      return res.status(400).json({ success: false, error: 'FAQ question and answer are required.' });
    }
    const faq = await ecommerceStore.saveFaq(body);
    return res.json({ success: true, faq });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/faqs', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id) {
      return res.status(400).json({ success: false, error: 'FAQ ID is required.' });
    }
    const faq = await ecommerceStore.saveFaq(body);
    return res.json({ success: true, faq });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/faqs', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'FAQ ID is required.' });
    }
    const deleted = await ecommerceStore.deleteFaq(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'FAQ not found.' });
    }
    return res.json({ success: true, message: 'FAQ deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- RITUALS ----------------
router.get('/rituals', async (_req, res) => {
  try {
    const [rituals, pageConfig] = await Promise.all([
      ecommerceStore.getRituals(true),
      ecommerceStore.getRitualsPageSettings(),
    ]);
    return res.json({ success: true, rituals, pageConfig });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/rituals', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name) {
      return res.status(400).json({ success: false, error: 'Ritual name is required.' });
    }
    const ritual = await ecommerceStore.saveRitual(body);
    return res.json({ success: true, ritual });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/rituals', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Ritual ID or slug is required.' });
    }
    const ritual = await ecommerceStore.saveRitual(body);
    return res.json({ success: true, ritual });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/rituals', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Ritual ID is required.' });
    }
    const deleted = await ecommerceStore.deleteRitual(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Ritual not found.' });
    }
    return res.json({ success: true, message: 'Ritual removed successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- INGREDIENTS ----------------
router.get('/ingredients', async (_req, res) => {
  try {
    const [ingredients, pageConfig] = await Promise.all([
      ecommerceStore.getIngredients(true),
      ecommerceStore.getIngredientsPageSettings(),
    ]);
    return res.json({ success: true, ingredients, pageConfig });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/ingredients', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name) {
      return res.status(400).json({ success: false, error: 'Ingredient name is required.' });
    }
    const ingredient = await ecommerceStore.saveIngredient(body);
    return res.json({ success: true, ingredient });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/ingredients', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Ingredient ID or slug is required.' });
    }
    const ingredient = await ecommerceStore.saveIngredient(body);
    return res.json({ success: true, ingredient });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/ingredients', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Ingredient ID is required.' });
    }
    const deleted = await ecommerceStore.deleteIngredient(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Ingredient not found.' });
    }
    return res.json({ success: true, message: 'Ingredient deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- CONCERNS ----------------
router.get('/concerns', async (_req, res) => {
  try {
    const [concerns, pageConfig, products] = await Promise.all([
      ecommerceStore.getConcerns(true),
      ecommerceStore.getConcernsPageSettings(),
      ecommerceStore.getProducts(),
    ]);
    return res.json({ success: true, concerns, pageConfig, products });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/concerns', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title) {
      return res.status(400).json({ success: false, error: 'Concern title is required.' });
    }
    const concern = await ecommerceStore.saveConcern(body);
    return res.json({ success: true, concern });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/concerns', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.slug) {
      return res.status(400).json({ success: false, error: 'Concern ID or slug is required.' });
    }
    const concern = await ecommerceStore.saveConcern(body);
    return res.json({ success: true, concern });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/concerns', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Concern ID is required.' });
    }
    const deleted = await ecommerceStore.deleteConcern(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Concern not found.' });
    }
    return res.json({ success: true, message: 'Concern deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- REVIEWS & INQUIRIES ----------------
router.get('/reviews', requireAdminIfEnabled, async (_req, res) => {
  try {
    const reviews = await ecommerceStore.getAllReviews();
    return res.json({ success: true, reviews });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/reviews', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.productId || !body.reviewerName || !body.comment) {
      return res.status(400).json({
        success: false,
        error: 'Product, reviewer name, and comment are required.',
      });
    }
    const review = await ecommerceStore.submitProductReview({
      productIdOrSlug: String(body.productId),
      reviewerName: String(body.reviewerName),
      reviewerEmail: body.reviewerEmail ? String(body.reviewerEmail) : undefined,
      rating: Number(body.rating || 5),
      title: body.title ? String(body.title) : undefined,
      comment: String(body.comment),
      status: body.status || 'APPROVED',
    });
    return res.json({ success: true, review });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/reviews', requireAdminIfEnabled, async (req, res) => {
  try {
    const { id, ...updates } = req.body || {};
    if (!id) {
      return res.status(400).json({ success: false, error: 'Review ID is required.' });
    }
    const review = await ecommerceStore.updateReview(String(id), updates);
    if (!review) {
      return res.status(404).json({ success: false, error: 'Review not found.' });
    }
    return res.json({ success: true, review });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/reviews', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Review ID is required.' });
    }
    const deleted = await ecommerceStore.deleteReview(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Review not found.' });
    }
    return res.json({ success: true, message: 'Review deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/inquiries', requireAdminIfEnabled, async (_req, res) => {
  try {
    const inquiries = await ecommerceStore.getContactInquiries();
    return res.json({ success: true, inquiries });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/inquiries', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Inquiry ID is required.' });
    }
    const deleted = await ecommerceStore.deleteContactInquiry(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    return res.json({ success: true, message: 'Inquiry deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- NEWSLETTER ----------------
router.get('/newsletter', requireAdminIfEnabled, async (_req, res) => {
  try {
    const subscribers = await ecommerceStore.getNewsletterSubscribers();
    return res.json({ success: true, subscribers });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/newsletter', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = String(req.query.id || '');
    if (!id) {
      return res.status(400).json({ success: false, error: 'Subscriber ID is required.' });
    }
    const deleted = await ecommerceStore.deleteNewsletterSubscriber(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Subscriber not found.' });
    }
    return res.json({ success: true, message: 'Subscriber removed successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- CUSTOMERS ----------------
router.get('/customers', requireAdminIfEnabled, async (_req, res) => {
  try {
    const customers = await ecommerceStore.getCustomers();
    return res.json({ success: true, customers });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/customers', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.fullName || !body.email || !body.phone) {
      return res.status(400).json({
        success: false,
        error: 'Full name, email address, and phone number are required.',
      });
    }
    const saved = await ecommerceStore.saveCustomer(body);
    return res.json({ success: true, customer: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/customers', requireAdminIfEnabled, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.id && !body.email) {
      return res.status(400).json({ success: false, error: 'Customer ID or email is required.' });
    }
    const updated = await ecommerceStore.saveCustomer(body);
    return res.json({ success: true, customer: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- ORDERS ----------------
router.get('/orders', requireAdminIfEnabled, async (_req, res) => {
  try {
    const orders = await ecommerceStore.getOrders();
    return res.json({ success: true, orders });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/orders', requireAdminIfEnabled, async (req, res) => {
  try {
    const { orderNumber, ...updates } = req.body || {};
    if (!orderNumber) {
      return res.status(400).json({ success: false, error: 'Order reference is required.' });
    }
    const existing = await ecommerceStore.getOrderByNumber(orderNumber);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Order not found.' });
    }
    const updated = await ecommerceStore.updateOrderStatus(orderNumber, updates);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Order not found.' });
    }

    const nextStatus = updated.orderStatus;
    const isRefunded = updates.paymentStatus === 'REFUNDED' && existing.paymentStatus !== 'REFUNDED';
    const statusToNotify = isRefunded
      ? 'REFUNDED'
      : updates.orderStatus &&
          nextStatus !== existing.orderStatus &&
          (nextStatus === 'SHIPPED' || nextStatus === 'DELIVERED' || nextStatus === 'CANCELLED')
        ? nextStatus
        : null;

    if (statusToNotify) {
      if (statusToNotify === 'DELIVERED') {
        try {
          await affiliateRepository.syncCommissionStatusForOrder(updated.orderNumber, 'APPROVED');
        } catch (affErr: any) {
          console.warn('Affiliate commission approval warning:', affErr.message);
        }
      } else if (statusToNotify === 'CANCELLED' || statusToNotify === 'REFUNDED') {
        try {
          await affiliateRepository.syncCommissionStatusForOrder(updated.orderNumber, 'CANCELLED');
        } catch (affErr: any) {
          console.warn('Affiliate commission cancellation warning:', affErr.message);
        }
      }
      try {
        await sendOrderStatusEmail({
          toEmail: updated.customerEmail,
          customerName: updated.customerName,
          orderNumber: updated.orderNumber,
          status: statusToNotify,
          awbCode: updated.shiprocketAwb,
          courierName: updated.shiprocketCourier,
          trackingStatus: updated.trackingStatus,
        });
      } catch (emailErr: any) {
        console.warn('Admin order status email warning:', emailErr.message);
      }
    }

    return res.json({ success: true, order: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- SETTINGS ----------------
router.get('/settings', async (req, res) => {
  try {
    const dbConnected = ecommerceStore.isDatabaseConfigured();
    const warning = dbConnected
      ? undefined
      : 'DATABASE_URL environment variable is not configured. Serving default settings.';
    const type = String(req.query.type || '');
    if (type === 'navigation') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getNavigation() });
    }
    if (type === 'branding') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getBrandingSettings() });
    }
    if (type === 'pdp_copy') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getPdpCopySettings() });
    }
    if (type === 'ingredients_page') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getIngredientsPageSettings() });
    }
    if (type === 'rituals_page') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getRitualsPageSettings() });
    }
    if (type === 'concerns_page') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getConcernsPageSettings() });
    }
    if (type === 'shop_page') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getShopPageSettings() });
    }
    if (type === 'home_page') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getHomePageSettings() });
    }
    if (type === 'payments') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getPaymentSettings() });
    }
    if (type === 'shiprocket') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getShiprocketSettings() });
    }

    const [payments, shiprocket, navigation, branding, pdpCopy] = await Promise.all([
      ecommerceStore.getPaymentSettings(),
      ecommerceStore.getShiprocketSettings(),
      ecommerceStore.getNavigation(),
      ecommerceStore.getBrandingSettings(),
      ecommerceStore.getPdpCopySettings(),
    ]);

    return res.json({ success: true, dbConnected, warning, payments, shiprocket, navigation, branding, pdpCopy });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/settings', requireAdminIfEnabled, async (req, res) => {
  try {
    const { type, ...updates } = req.body || {};
    if (type === 'payments') {
      return res.json({ success: true, settings: await ecommerceStore.updatePaymentSettings(updates) });
    }
    if (type === 'shiprocket') {
      return res.json({ success: true, settings: await ecommerceStore.updateShiprocketSettings(updates) });
    }
    if (type === 'navigation') {
      return res.json({ success: true, settings: await ecommerceStore.updateNavigation(updates) });
    }
    if (type === 'branding') {
      return res.json({ success: true, settings: await ecommerceStore.updateBrandingSettings(updates) });
    }
    if (type === 'pdp_copy') {
      return res.json({ success: true, settings: await ecommerceStore.updatePdpCopySettings(updates) });
    }
    if (type === 'ingredients_page') {
      return res.json({ success: true, settings: await ecommerceStore.updateIngredientsPageSettings(updates) });
    }
    if (type === 'rituals_page') {
      return res.json({ success: true, settings: await ecommerceStore.updateRitualsPageSettings(updates) });
    }
    if (type === 'concerns_page') {
      return res.json({ success: true, settings: await ecommerceStore.updateConcernsPageSettings(updates) });
    }
    if (type === 'shop_page') {
      return res.json({ success: true, settings: await ecommerceStore.updateShopPageSettings(updates) });
    }
    if (type === 'home_page') {
      const updated = await ecommerceStore.updateHomePageSettings(updates);
      clearInstagramFeedCache();
      return res.json({ success: true, settings: updated });
    }
    return res.status(400).json({ success: false, error: 'Valid settings type required.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/instagram/test', requireAdminIfEnabled, async (req, res) => {
  try {
    const saved = await ecommerceStore.getHomePageSettings();
    const feedJsonUrl =
      req.body?.instagramFeedJsonUrl !== undefined
        ? String(req.body.instagramFeedJsonUrl || '')
        : saved.instagramFeedJsonUrl;
    const accountId =
      req.body?.instagramAccountId !== undefined
        ? String(req.body.instagramAccountId || '')
        : saved.instagramAccountId;
    const accessToken =
      req.body?.instagramAccessToken !== undefined
        ? String(req.body.instagramAccessToken || '')
        : saved.instagramAccessToken;

    const result = await fetchLiveInstagramPostsWithDiagnostics(
      feedJsonUrl,
      accessToken,
      accountId,
      { bypassCache: true }
    );

    return res.json({
      success: result.posts.length > 0,
      count: result.posts.length,
      source: result.source,
      status: result.status,
      error: result.error,
      posts: result.posts.slice(0, 4),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------- UPLOAD ----------------
router.post('/upload', requireAdminIfEnabled, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No media file provided for upload.' });
  }
  const ext = path.extname(req.file.filename).toLowerCase();
  const isVideo = ['.mp4', '.webm', '.mov', '.mkv'].includes(ext);
  const baseUrl = process.env.BACKEND_PUBLIC_URL?.replace(/\/$/, '') || '';
  const publicUrl = `${baseUrl}/uploads/${req.file.filename}`;

  return res.json({
    success: true,
    url: publicUrl,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
    isVideo,
    mimeType: req.file.mimetype,
  });
});

// ---------------- AFFILIATES ----------------
router.get('/affiliates', requireAdminIfEnabled, async (_req, res) => {
  try {
    const affiliates = await affiliateRepository.listAdminAffiliates();
    return res.json({ success: true, affiliates });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/affiliates/:id', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid affiliate ID.' });
    const detail = await affiliateRepository.getDashboard(id);
    if (!detail) return res.status(404).json({ success: false, error: 'Affiliate not found.' });
    return res.json({ success: true, ...detail });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/affiliates', requireAdminIfEnabled, async (req, res) => {
  try {
    const { name, email, phone, code, commissionRate, customerDiscountRate, channelUrl, upiId, notes } =
      req.body || {};
    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, error: 'Name, email, and phone are required.' });
    }
    const created = await affiliateRepository.createAffiliate({
      name: String(name),
      email: String(email),
      phone: String(phone),
      code: code ? String(code) : undefined,
      status: 'ACTIVE',
      commissionRate: commissionRate !== undefined ? Number(commissionRate) : 10,
      customerDiscountRate: customerDiscountRate !== undefined ? Number(customerDiscountRate) : 0,
      channelUrl: channelUrl ? String(channelUrl) : undefined,
      upiId: upiId ? String(upiId) : undefined,
      notes: notes ? String(notes) : undefined,
    });

    sendAffiliateApprovedEmail({
      toEmail: created.email,
      name: created.name,
      code: created.code,
      commissionRate: created.commissionRate,
      customerDiscountRate: created.customerDiscountRate,
    }).catch((err) => console.warn('Affiliate welcome email warning:', err?.message));

    return res.json({ success: true, affiliate: created });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/affiliates/:id', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid affiliate ID.' });
    const existing = await affiliateRepository.getById(id);
    if (!existing) return res.status(404).json({ success: false, error: 'Affiliate not found.' });

    const updated = await affiliateRepository.updateAffiliate(id, req.body || {});
    if (updated && existing.status !== 'ACTIVE' && updated.status === 'ACTIVE') {
      sendAffiliateApprovedEmail({
        toEmail: updated.email,
        name: updated.name,
        code: updated.code,
        commissionRate: updated.commissionRate,
        customerDiscountRate: updated.customerDiscountRate,
      }).catch((err) => console.warn('Affiliate approval email warning:', err?.message));
    }

    return res.json({ success: true, affiliate: updated });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/affiliates/:id/payout', requireAdminIfEnabled, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { paymentMethod, referenceId, notes } = req.body || {};
    if (!id || !referenceId) {
      return res.status(400).json({
        success: false,
        error: 'Affiliate ID and transaction reference ID are required.',
      });
    }
    const result = await affiliateRepository.recordPayout({
      affiliateId: id,
      paymentMethod: paymentMethod ? String(paymentMethod) : 'UPI',
      referenceId: String(referenceId),
      notes: notes ? String(notes) : undefined,
    });

    sendAffiliatePayoutEmail({
      toEmail: result.affiliate.email,
      name: result.affiliate.name,
      amount: result.payout.amount,
      paymentMethod: result.payout.paymentMethod,
      referenceId: result.payout.referenceId,
    }).catch((err) => console.warn('Affiliate payout email warning:', err?.message));

    return res.json({ success: true, ...result });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
