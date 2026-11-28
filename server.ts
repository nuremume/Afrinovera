import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { getDb } from './server/store.ts';
import { isPostPubliclyVisible } from './server/shared.ts';
import { createPublicRouter } from './server/routes/publicRoutes.ts';
import { createAuthRouter } from './server/routes/authRoutes.ts';
import { createClientRouter } from './server/routes/clientRoutes.ts';
import { createAdminRouter } from './server/routes/adminRoutes.ts';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers compatible with AI Studio preview iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'afrinovera-platform', version: 'v1' });
  });

  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok', service: 'afrinovera-platform', version: 'v1' });
  });

  // Mount modular routers (both /api/* and versioned /api/v1/*)
  const publicRouter = createPublicRouter();
  const authRouter = createAuthRouter();
  const clientRouter = createClientRouter();
  const adminRouter = createAdminRouter();

  app.use('/api/public', publicRouter);
  app.use('/api/v1', publicRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/portal', clientRouter);
  app.use('/api/v1/client', clientRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/v1/admin', adminRouter);

  // SEO: robots.txt & dynamic XML sitemap
  app.get('/robots.txt', (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /client\nDisallow: /portal\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = getDb();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/company',
      '/about',
      '/services',
      '/industries',
      '/portfolio',
      '/process',
      '/resources',
      '/insights',
      '/business',
      '/partnerships',
      '/careers',
      '/contact',
      '/quote',
      '/consultation',
      '/privacy-policy',
      '/terms-of-service',
      '/privacy-requests',
    ];
    const dynamicPaths = [
      ...db.services.filter((s) => s.isPublished).map((s) => `/services/${s.slug}`),
      ...db.industries.filter((i) => i.isPublished).map((i) => `/industries/${i.slug}`),
      ...db.blogPosts.filter(isPostPubliclyVisible).map((b) => `/resources/${b.slug}`),
    ];
    const allPaths = [...staticPaths, ...dynamicPaths];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths
      .map((p) => `  <url><loc>${baseUrl}${p}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Return JSON 404 for unknown /api routes instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Global JSON error handler
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request payload' });
    }
    if (req.path.startsWith('/api')) {
      console.error('Unhandled API error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    next(err);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`AFRINOVERA platform running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
