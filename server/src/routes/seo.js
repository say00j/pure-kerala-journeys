import { Router } from 'express';
import { db, toISO } from '../config/db.js';
import { env } from '../config/env.js';
import { destinations } from '../seo/meta.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();

router.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${env.siteUrl}/sitemap.xml\n`);
});

router.get('/sitemap.xml', asyncHandler(async (_req, res) => {
  const snap = await db().collection('packages').where('isPublished', '==', true).get();
  const pkgs = snap.docs.map((doc) => ({ slug: doc.id, updatedAt: toISO(doc.data().updatedAt) }));
  const urls = [
    ...['/', '/packages', '/destinations', '/about', '/contact'].map((p) => ({ loc: p })),
    ...destinations.map((d) => ({ loc: `/destinations/${d.slug}` })),
    ...pkgs.map((p) => ({
      loc: `/packages/${p.slug}`,
      lastmod: p.updatedAt ? String(p.updatedAt).slice(0, 10) : undefined,
    })),
  ];
  const body = urls
    .map((u) => `  <url><loc>${env.siteUrl}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
}));

export default router;
