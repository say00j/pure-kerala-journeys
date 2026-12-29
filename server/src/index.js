import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { env, isProd, assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';
import packagesRouter from './routes/packages.js';
import enquiriesRouter from './routes/enquiries.js';
import bookingsRouter from './routes/bookings.js';
import authRouter from './routes/auth.js';
import myRouter from './routes/my.js';
import adminRouter from './routes/admin.js';
import seoRouter from './routes/seo.js';
import { metaFor, injectHead } from './seo/meta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../../client/dist');

const limiter = (windowMs, limit) =>
  rateLimit({ windowMs, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many requests. Please wait a moment and try again.' } });

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', env.trustProxy);
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'img-src': ["'self'", 'data:', 'https://images.unsplash.com', 'https://upload.wikimedia.org'],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'https://fonts.gstatic.com'],
      'frame-src': ['https://www.google.com'],
      'upgrade-insecure-requests': null,
    },
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(compression());
app.use(cors({ origin: env.clientOrigins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', limiter(15 * 60 * 1000, 300));
app.use('/api/packages', packagesRouter);
app.use('/api/enquiries', limiter(60 * 60 * 1000, 10), enquiriesRouter);
app.use('/api/bookings', limiter(60 * 60 * 1000, 10), bookingsRouter);
app.use('/api/auth', limiter(15 * 60 * 1000, 30), authRouter);
app.use('/api/my', limiter(15 * 60 * 1000, 120), myRouter);
app.use('/api/admin', limiter(15 * 60 * 1000, 100), adminRouter);
app.use('/api', notFound);
app.use(seoRouter);

// Production: serve the built React app and inject per-page SEO tags into the HTML shell.
if (isProd && fs.existsSync(distDir)) {
  const shell = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.get('*', async (req, res, next) => {
    try {
      if (path.extname(req.path)) return res.status(404).end();
      const meta = await metaFor(req.path);
      res.status(meta ? 200 : 404).type('html').send(meta ? injectHead(shell, meta) : shell);
    } catch (err) { next(err); }
  });
}

app.use(errorHandler);

async function main() {
  assertEnv();
  await connectDB();
  const server = app.listen(env.port, () => console.log(`[server] http://localhost:${env.port} (${env.nodeEnv})`));
  const stop = async () => { server.close(); await disconnectDB(); process.exit(0); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

main().catch((err) => { console.error('[startup]', err.message); process.exit(1); });
