import { Router } from 'express';
import { ecommerceStore } from '../lib/ecommerce-store.js';
import { fetchLiveInstagramPosts } from '../lib/instagram-feed.js';
import { sendCustomerOtpEmail, sendAdminInquiryEmail } from '../lib/email.js';
import {
  createCustomerToken,
  CUSTOMER_COOKIE_NAME,
  extractCustomerToken,
  verifyCustomerToken,
} from '../middleware/customerAuth.js';

const router = Router();

router.get('/products', async (_req, res) => {
  try {
    const products = await ecommerceStore.getActiveProducts();
    return res.json({ success: true, products });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/products/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const product = await ecommerceStore.getActiveProductBySlug(slug);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found.' });
    }
    const [allProducts, allRituals, reviews] = await Promise.all([
      ecommerceStore.getActiveProducts(),
      ecommerceStore.getRituals(),
      ecommerceStore.getProductReviews(product.id, false),
    ]);
    const matchingRitual = allRituals.find((r) =>
      r.items.some((item) => item.slug === product.slug)
    );
    const relatedProducts = allProducts.filter((p) => p.slug !== product.slug).slice(0, 3);
    return res.json({
      success: true,
      product,
      ritual: matchingRitual || allRituals[0] || null,
      relatedProducts,
      reviews,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/products/:slug/reviews', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const { reviewerName, reviewerEmail, rating, title, comment } = req.body || {};
    if (!reviewerName || !comment) {
      return res.status(400).json({
        success: false,
        error: 'Your name and review comment are required.',
      });
    }
    const review = await ecommerceStore.submitProductReview({
      productIdOrSlug: slug,
      reviewerName: String(reviewerName),
      reviewerEmail: reviewerEmail ? String(reviewerEmail) : undefined,
      rating: Number(rating || 5),
      title: title ? String(title) : undefined,
      comment: String(comment),
      status: 'APPROVED',
    });
    return res.json({ success: true, review });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    const categories = await ecommerceStore.getActiveCategories();
    return res.json({ success: true, categories });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/rituals', async (_req, res) => {
  try {
    const [rituals, pageConfig] = await Promise.all([
      ecommerceStore.getRituals(),
      ecommerceStore.getRitualsPageSettings(),
    ]);
    return res.json({ success: true, rituals, pageConfig });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/ingredients', async (_req, res) => {
  try {
    const [ingredients, pageConfig] = await Promise.all([
      ecommerceStore.getIngredients(false),
      ecommerceStore.getIngredientsPageSettings(),
    ]);
    return res.json({ success: true, ingredients, pageConfig });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/concerns', async (_req, res) => {
  try {
    const [concerns, pageConfig] = await Promise.all([
      ecommerceStore.getConcerns(false),
      ecommerceStore.getConcernsPageSettings(),
    ]);
    return res.json({ success: true, concerns, pageConfig });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/shop', async (_req, res) => {
  try {
    const [products, categories, concerns, ingredients, pageConfig] = await Promise.all([
      ecommerceStore.getActiveProducts(),
      ecommerceStore.getActiveCategories(),
      ecommerceStore.getConcerns(false),
      ecommerceStore.getIngredients(false),
      ecommerceStore.getShopPageSettings(),
    ]);
    return res.json({
      success: true,
      products,
      categories,
      concerns,
      ingredients,
      pageConfig,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/home', async (_req, res) => {
  try {
    const [products, categories, concerns, ingredients, journalPosts, branding, pageConfig, pdpCopy] =
      await Promise.all([
        ecommerceStore.getActiveProducts(),
        ecommerceStore.getActiveCategories(),
        ecommerceStore.getConcerns(false),
        ecommerceStore.getIngredients(false),
        ecommerceStore.getBlogPosts(false),
        ecommerceStore.getBrandingSettings(),
        ecommerceStore.getHomePageSettings(),
        ecommerceStore.getPdpCopySettings(),
      ]);
    const liveIgPosts =
      pageConfig.instagramEnabled !== false
        ? await fetchLiveInstagramPosts(
            pageConfig.instagramFeedJsonUrl,
            pageConfig.instagramAccessToken,
            pageConfig.instagramAccountId
          )
        : [];
    const {
      instagramAccessToken: _hiddenToken,
      instagramAccountId: _hiddenAccountId,
      ...safePageConfig
    } = pageConfig;
    const finalPageConfig =
      liveIgPosts.length > 0
        ? { ...safePageConfig, instagramPosts: liveIgPosts }
        : safePageConfig;
    return res.json({
      success: true,
      products,
      categories,
      concerns,
      ingredients,
      journalPosts,
      branding,
      pageConfig: finalPageConfig,
      pdpCopy,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/newsletter', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid email address is required.' });
    }
    const subscriber = await ecommerceStore.saveNewsletterSubscriber(email);
    return res.json({ success: true, subscriber });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/blogs', async (req, res) => {
  try {
    const includeDrafts = req.query.all === '1';
    const posts = await ecommerceStore.getBlogPosts(includeDrafts);
    return res.json({ success: true, posts });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/blogs/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const post = await ecommerceStore.getBlogPostBySlug(slug);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Blog post not found.' });
    }
    const allPosts = await ecommerceStore.getBlogPosts(false);
    const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
    return res.json({ success: true, post, relatedPosts });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/faqs', async (_req, res) => {
  try {
    const faqs = await ecommerceStore.getFaqs();
    return res.json({ success: true, faqs });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/pages', async (_req, res) => {
  try {
    const pages = await ecommerceStore.getPublishedCmsPages();
    return res.json({ success: true, pages });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/pages/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const page = await ecommerceStore.getCmsPageBySlug(slug);
    if (!page) {
      return res.status(404).json({ success: false, error: 'CMS page not found.' });
    }
    return res.json({ success: true, page });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/settings', async (_req, res) => {
  try {
    const [branding, navigation, payments, shiprocket, pdpCopy] = await Promise.all([
      ecommerceStore.getBrandingSettings(),
      ecommerceStore.getNavigation(),
      ecommerceStore.getPaymentSettings(),
      ecommerceStore.getShiprocketSettings(),
      ecommerceStore.getPdpCopySettings(),
    ]);
    return res.json({
      success: true,
      branding,
      navigation,
      pdpCopy,
      checkoutConfig: {
        freeShippingThreshold: shiprocket.freeShippingThreshold,
        standardShippingFee: shiprocket.standardShippingFee,
        codEnabled: payments.codEnabled,
        razorpayEnabled: payments.razorpayEnabled,
        razorpayKeyId: payments.razorpayKeyId,
        currency: payments.currency,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/auth/request-otp', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }
    const { code } = await ecommerceStore.createCustomerOtp(email);
    const emailRes = await sendCustomerOtpEmail(email, code);
    if (!emailRes.success && process.env.NODE_ENV === 'production') {
      return res.status(500).json({
        success: false,
        error: 'Unable to send verification email right now. Please try again.',
      });
    }
    const isDevSimulated = !process.env.RESEND_API_KEY && process.env.NODE_ENV !== 'production';
    return res.json({
      success: true,
      message: 'A 6-digit verification code has been sent to your email.',
      ...(isDevSimulated ? { devCode: code } : {}),
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/auth/verify-otp', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    if (!email || !code) {
      return res.status(400).json({ success: false, error: 'Email and 6-digit code are required.' });
    }

    await ecommerceStore.verifyCustomerOtp(email, code);
    const token = createCustomerToken(email);
    const isHttps = req.secure || req.header('x-forwarded-proto') === 'https';

    res.cookie(CUSTOMER_COOKIE_NAME, token, {
      path: '/',
      httpOnly: true,
      secure: isHttps,
      sameSite: process.env.CROSS_SITE_COOKIES === 'true' ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });

    const account = await ecommerceStore.getCustomerAccountLookup(email);
    return res.json({
      success: true,
      authenticated: true,
      email,
      ...account,
    });
  } catch (error: any) {
    return res.status(401).json({ success: false, error: error.message });
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(CUSTOMER_COOKIE_NAME, { path: '/' });
  return res.json({ success: true });
});

router.get('/auth/me', async (req, res) => {
  try {
    const token = extractCustomerToken(req);
    const verified = verifyCustomerToken(token);
    if (!verified) {
      return res.json({ success: true, authenticated: false, email: null, customer: null, addresses: [], orders: [] });
    }
    const account = await ecommerceStore.getCustomerAccountLookup(verified.email);
    return res.json({
      success: true,
      authenticated: true,
      email: verified.email,
      ...account,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/account/profile', async (req, res) => {
  try {
    const token = extractCustomerToken(req);
    const verified = verifyCustomerToken(token);
    if (!verified) {
      return res.status(401).json({ success: false, error: 'Please sign in to update your profile.' });
    }
    const { fullName, phone, skinConcern } = req.body || {};
    if (!fullName || !phone) {
      return res.status(400).json({ success: false, error: 'Full name and phone number are required.' });
    }
    const customer = await ecommerceStore.updateCustomerProfile(verified.email, {
      fullName: String(fullName),
      phone: String(phone),
      skinConcern: skinConcern ? String(skinConcern) : '',
    });
    return res.json({ success: true, customer });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/account/addresses', async (req, res) => {
  try {
    const verified = verifyCustomerToken(extractCustomerToken(req));
    if (!verified) return res.status(401).json({ success: false, error: 'Please sign in.' });
    const addresses = await ecommerceStore.listCustomerAddresses(verified.email);
    return res.json({ success: true, addresses });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/account/addresses', async (req, res) => {
  try {
    const verified = verifyCustomerToken(extractCustomerToken(req));
    if (!verified) return res.status(401).json({ success: false, error: 'Please sign in.' });
    const { addressType, recipientName, phone, line1, line2, city, state, pincode, isDefault } =
      req.body || {};
    if (!recipientName || !phone || !line1 || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        error: 'Recipient name, phone, address line 1, city, state, and pincode are required.',
      });
    }
    const addresses = await ecommerceStore.addCustomerAddress(verified.email, {
      addressType,
      recipientName: String(recipientName),
      phone: String(phone),
      line1: String(line1),
      line2: line2 ? String(line2) : undefined,
      city: String(city),
      state: String(state),
      pincode: String(pincode),
      isDefault: Boolean(isDefault),
    });
    return res.json({ success: true, addresses });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/account/addresses/:id', async (req, res) => {
  try {
    const verified = verifyCustomerToken(extractCustomerToken(req));
    if (!verified) return res.status(401).json({ success: false, error: 'Please sign in.' });
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid address ID.' });
    const { addressType, recipientName, phone, line1, line2, city, state, pincode, isDefault } =
      req.body || {};
    if (!recipientName || !phone || !line1 || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        error: 'Recipient name, phone, address line 1, city, state, and pincode are required.',
      });
    }
    const addresses = await ecommerceStore.updateCustomerAddress(verified.email, id, {
      addressType,
      recipientName: String(recipientName),
      phone: String(phone),
      line1: String(line1),
      line2: line2 ? String(line2) : undefined,
      city: String(city),
      state: String(state),
      pincode: String(pincode),
      isDefault,
    });
    return res.json({ success: true, addresses });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/account/addresses/:id/default', async (req, res) => {
  try {
    const verified = verifyCustomerToken(extractCustomerToken(req));
    if (!verified) return res.status(401).json({ success: false, error: 'Please sign in.' });
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid address ID.' });
    const addresses = await ecommerceStore.setDefaultCustomerAddress(verified.email, id);
    return res.json({ success: true, addresses });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/account/addresses/:id', async (req, res) => {
  try {
    const verified = verifyCustomerToken(extractCustomerToken(req));
    if (!verified) return res.status(401).json({ success: false, error: 'Please sign in.' });
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid address ID.' });
    const addresses = await ecommerceStore.deleteCustomerAddress(verified.email, id);
    return res.json({ success: true, addresses });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.get('/track-order', async (req, res) => {
  try {
    const orderNumber = String(req.query.orderNumber || '').trim();
    const contact = String(req.query.contact || '').trim();
    if (!orderNumber || !contact) {
      return res.status(400).json({
        success: false,
        error: 'Both Order Number and Email or Phone are required to track an order.',
      });
    }
    const order = await ecommerceStore.trackGuestOrder(orderNumber, contact);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'No matching order found for that Order Number and Email/Phone.',
      });
    }
    return res.json({ success: true, order });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/account', async (req, res) => {
  try {
    const token = extractCustomerToken(req);
    const verified = verifyCustomerToken(token);
    if (verified) {
      const result = await ecommerceStore.getCustomerAccountLookup(verified.email);
      return res.json({ success: true, authenticated: true, email: verified.email, ...result });
    }
    const orderNumber = String(req.query.orderNumber || '').trim();
    const contact = String(req.query.contact || '').trim();
    if (orderNumber && contact) {
      const order = await ecommerceStore.trackGuestOrder(orderNumber, contact);
      return res.json({
        success: true,
        authenticated: false,
        customer: null,
        addresses: [],
        orders: order ? [order] : [],
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Please sign in with your email verification code to view your account.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/contact', async (req, res) => {
  try {
    const { fullName, email, orderNumber, subject, message } = req.body || {};
    if (!fullName || !email || !message) {
      return res.status(400).json({
        success: false,
        error: 'Full name, email, and message are required.',
      });
    }
    const saved = await ecommerceStore.saveContactInquiry({
      fullName: String(fullName),
      email: String(email),
      orderNumber: orderNumber ? String(orderNumber) : undefined,
      subject: String(subject || 'General enquiry'),
      message: String(message),
    });
    try {
      await sendAdminInquiryEmail({
        fullName: String(fullName),
        email: String(email),
        orderNumber: orderNumber ? String(orderNumber) : undefined,
        subject: String(subject || 'General enquiry'),
        message: String(message),
      });
    } catch (emailErr: any) {
      console.warn('Admin inquiry email warning:', emailErr.message);
    }
    return res.json({ success: true, inquiry: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
