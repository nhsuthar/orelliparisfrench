import { Router } from 'express';
import { ecommerceStore } from '../lib/ecommerce-store.js';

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
    return res.json({
      success: true,
      products,
      categories,
      concerns,
      ingredients,
      journalPosts,
      branding,
      pageConfig,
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

router.get('/account', async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) {
      return res.json({ success: true, customer: null, addresses: [], orders: [] });
    }
    const result = await ecommerceStore.getCustomerAccountLookup(query);
    return res.json({ success: true, ...result });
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
    return res.json({ success: true, inquiry: saved });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
