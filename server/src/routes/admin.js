import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db, serializePackage, toISO } from '../config/db.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { requireAdmin } from './auth.js';
import { slugParam, statusBody } from '../validators.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();
// Allow either the logged-in admin account OR the legacy ADMIN_TOKEN header.
router.use((req, res, next) => {
  requireAdmin(req, res, (err) => {
    if (!err) return next();
    return adminAuth(req, res, next);
  });
});

const ALLOWED_FIELDS = [
  'slug', 'title', 'destinationSlug', 'destinationName', 'country', 'region',
  'categories', 'priceInr', 'durationDays', 'durationNights', 'summary', 'description',
  'highlights', 'itinerary', 'inclusions', 'exclusions', 'heroImage', 'gallery',
  'departureDates', 'groupSize', 'difficulty', 'featured', 'isPublished', 'isSample',
];

const pick = (body = {}) => {
  const out = {};
  for (const k of ALLOWED_FIELDS) {
    if (body[k] !== undefined) out[k] = body[k];
  }
  if (Array.isArray(out.departureDates)) {
    out.departureDates = out.departureDates.map(toISO);
  }
  return out;
};

router.get('/packages', asyncHandler(async (_req, res) => {
  const snap = await db().collection('packages').limit(200).get();
  const items = snap.docs
    .map((doc) => serializePackage(doc.id, doc.data()))
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  res.json(items);
}));

router.post('/packages', asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const slug = slugParam.parse(data.slug);
  const now = new Date().toISOString();
  const doc = { ...data, slug, isPublished: data.isPublished ?? true, createdAt: now, updatedAt: now };
  await db().collection('packages').doc(slug).set(doc);
  res.status(201).json(serializePackage(slug, doc));
}));

router.put('/packages/:slug', asyncHandler(async (req, res) => {
  const slug = slugParam.parse(req.params.slug);
  const ref = db().collection('packages').doc(slug);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError('Package not found', 404);
  const updates = { ...pick(req.body), updatedAt: new Date().toISOString() };
  await ref.set(updates, { merge: true });
  const updated = await ref.get();
  res.json(serializePackage(updated.id, updated.data()));
}));

router.delete('/packages/:slug', asyncHandler(async (req, res) => {
  const slug = slugParam.parse(req.params.slug);
  const ref = db().collection('packages').doc(slug);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError('Package not found', 404);
  await ref.delete();
  res.status(204).end();
}));

router.get('/enquiries', asyncHandler(async (_req, res) => {
  const snap = await db().collection('enquiries').limit(100).get();
  const items = snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  res.json(items);
}));

router.patch('/enquiries/:id', asyncHandler(async (req, res) => {
  const { status } = statusBody(['new', 'contacted', 'closed']).parse(req.body);
  const ref = db().collection('enquiries').doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError('Enquiry not found', 404);
  const now = new Date().toISOString();
  const updates = { status, updatedAt: now };
  if (typeof req.body.adminReply === 'string') {
    updates.adminReply = req.body.adminReply.trim().slice(0, 2000);
    if (updates.adminReply) updates.repliedAt = now;
  }
  await ref.update(updates);
  res.json({ id: ref.id, ...snap.data(), ...updates });
}));

router.get('/bookings', asyncHandler(async (_req, res) => {
  const snap = await db().collection('bookings').limit(100).get();
  const items = snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  res.json(items);
}));

router.patch('/bookings/:id', asyncHandler(async (req, res) => {
  const { status } = statusBody(['pending', 'confirmed', 'cancelled']).parse(req.body);
  const ref = db().collection('bookings').doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError('Booking not found', 404);
  const updates = { status, isActive: status !== 'cancelled', updatedAt: new Date().toISOString() };
  if (typeof req.body.adminNote === 'string') {
    updates.adminNote = req.body.adminNote.trim().slice(0, 1000);
  }
  await ref.update(updates);
  res.json({ id: ref.id, ...snap.data(), ...updates });
}));

const createAdminSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

router.get('/admins', asyncHandler(async (_req, res) => {
  const snap = await db().collection('users').where('role', '==', 'admin').get();
  const items = snap.docs
    .map((doc) => {
      const d = doc.data();
      return { id: doc.id, name: d.name, email: d.email, createdAt: d.createdAt };
    })
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  res.json(items);
}));

router.post('/admins', asyncHandler(async (req, res) => {
  const data = createAdminSchema.parse(req.body);
  const ref = db().collection('users').doc(data.email);
  const existing = await ref.get();
  if (existing.exists && existing.data().role === 'admin') {
    throw new AppError('An admin account with this email already exists.', 409);
  }
  const now = new Date().toISOString();
  const doc = {
    name: data.name,
    email: data.email,
    role: 'admin',
    passwordHash: hashPassword(data.password),
    createdAt: existing.exists ? existing.data().createdAt || now : now,
    updatedAt: now,
  };
  await ref.set(doc, { merge: true });
  res.status(201).json({ id: ref.id, name: doc.name, email: doc.email, createdAt: doc.createdAt });
}));

router.delete('/admins/:email', asyncHandler(async (req, res) => {
  const targetEmail = decodeURIComponent(req.params.email).trim().toLowerCase();
  if (req.user?.email === targetEmail) {
    throw new AppError('You cannot delete the admin account you are currently logged in with.', 400);
  }
  const adminsSnap = await db().collection('users').where('role', '==', 'admin').get();
  if (adminsSnap.size <= 1) {
    throw new AppError('At least one admin account must remain.', 400);
  }
  const ref = db().collection('users').doc(targetEmail);
  const snap = await ref.get();
  if (!snap.exists || snap.data().role !== 'admin') {
    throw new AppError('Admin account not found.', 404);
  }
  await ref.delete();
  res.status(204).end();
}));

export default router;
