import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ecommerceStore } from '../lib/ecommerce-store.js';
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
    const updated = await ecommerceStore.updateOrderStatus(orderNumber, updates);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Order not found.' });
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
    if (type === 'payments') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getPaymentSettings() });
    }
    if (type === 'shiprocket') {
      return res.json({ success: true, dbConnected, warning, settings: await ecommerceStore.getShiprocketSettings() });
    }

    const [payments, shiprocket, navigation, branding] = await Promise.all([
      ecommerceStore.getPaymentSettings(),
      ecommerceStore.getShiprocketSettings(),
      ecommerceStore.getNavigation(),
      ecommerceStore.getBrandingSettings(),
    ]);

    return res.json({ success: true, dbConnected, warning, payments, shiprocket, navigation, branding });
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
    return res.status(400).json({ success: false, error: 'Valid settings type required.' });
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

export default router;
