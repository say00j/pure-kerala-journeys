import { Router } from 'express';
import { db, serializePackage } from '../config/db.js';
import { listQuery, slugParam } from '../validators.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();
const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const LIST_OMIT = new Set(['itinerary', 'inclusions', 'exclusions', 'description', 'gallery', 'isPublished']);
const toListItem = (pkg) =>
  Object.fromEntries(Object.entries(pkg).filter(([k]) => !LIST_OMIT.has(k)));

router.get('/', asyncHandler(async (req, res) => {
  const q = listQuery.parse(req.query);
  const snap = await db().collection('packages').where('isPublished', '==', true).get();

  let items = snap.docs.map((doc) => serializePackage(doc.id, doc.data()));

  if (q.destination) items = items.filter((p) => p.destinationSlug === q.destination);
  if (q.region) items = items.filter((p) => p.region === q.region);
  if (q.category) items = items.filter((p) => Array.isArray(p.categories) && p.categories.includes(q.category));
  if (q.featured) items = items.filter((p) => p.featured === true);
  if (q.duration === 'short') items = items.filter((p) => p.durationDays <= 4);
  if (q.duration === 'medium') items = items.filter((p) => p.durationDays >= 5 && p.durationDays <= 7);
  if (q.duration === 'long') items = items.filter((p) => p.durationDays >= 8);
  if (q.q) {
    const rx = new RegExp(escapeRx(q.q), 'i');
    items = items.filter((p) => rx.test(p.title) || rx.test(p.destinationName) || rx.test(p.summary));
  }

  if (q.sort === 'price-asc') items.sort((a, b) => a.priceInr - b.priceInr);
  else if (q.sort === 'price-desc') items.sort((a, b) => b.priceInr - a.priceInr);
  else if (q.sort === 'duration') items.sort((a, b) => a.durationDays - b.durationDays);
  else items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.priceInr - b.priceInr);

  const total = items.length;
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ items: items.slice(0, q.limit).map(toListItem), total });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const slug = slugParam.parse(req.params.slug);
  const doc = await db().collection('packages').doc(slug).get();
  if (!doc.exists || !doc.data().isPublished) throw new AppError('Package not found', 404);
  const pkg = serializePackage(doc.id, doc.data());
  delete pkg.isPublished;
  res.set('Cache-Control', 'public, max-age=60');
  res.json(pkg);
}));

export default router;
