import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import adminRoutes from './routes/admin.js';
import affiliateRoutes from './routes/affiliate.js';
import checkoutRoutes from './routes/checkout.js';
import ordersRoutes from './routes/orders.js';
import shiprocketRoutes from './routes/shiprocket.js';
import storefrontRoutes from './routes/storefront.js';
import webhookRoutes from './routes/webhooks.js';
import { getPool } from './lib/db/index.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Allow proxy / same-origin forwarded calls
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(
  express.json({
    limit: '10mb',
    verify: (req, _res, buf) => {
      (req as any).rawBody = buf.toString('utf8');
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Static uploads directory
const uploadsDir = path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/health', async (_req, res) => {
  const pool = getPool();
  if (!pool) {
    return res.status(200).json({ ok: true, database: 'not_configured' });
  }
  try {
    await pool.query('SELECT 1');
    return res.json({ ok: true, database: 'connected' });
  } catch (err: any) {
    return res.status(500).json({ ok: false, database: 'error', error: err.message });
  }
});

// API Routes
app.use('/api/admin', adminRoutes);
app.use('/api/affiliate', affiliateRoutes);
app.use('/api/storefront', storefrontRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/shiprocket', shiprocketRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api', ordersRoutes);

// Multer & global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Backend unhandled error:', err);
  return res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`ORELLI PARIS Node.js API listening on http://localhost:${PORT}`);
});
