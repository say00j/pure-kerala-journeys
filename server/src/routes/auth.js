import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();
const TOKEN_SECRET = process.env.AUTH_SECRET || env.adminToken || `pkj-${env.firebaseProjectId || 'dev'}-secret`;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z.string().min(1, 'Enter your password').max(128),
});

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(key, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!parsed.exp || parsed.exp < Date.now()) return null;
  return parsed;
}

const publicUser = (id, data) => ({
  id,
  name: data.name,
  email: data.email,
  role: data.role === 'admin' ? 'admin' : 'user',
  createdAt: data.createdAt,
});

router.post('/signup', asyncHandler(async (req, res) => {
  const data = signupSchema.parse(req.body);
  const ref = db().collection('users').doc(data.email);
  const existing = await ref.get();
  if (existing.exists) throw new AppError('An account with this email already exists. Try logging in.', 409);

  const now = new Date().toISOString();
  const userDoc = {
    name: data.name,
    email: data.email,
    passwordHash: hashPassword(data.password),
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(userDoc);

  const user = publicUser(ref.id, userDoc);
  res.status(201).json({ token: signToken({ sub: ref.id, email: data.email }), user });
}));

export function requireAdmin(req, _res, next) {
  requireAuth(req, _res, (err) => {
    if (err) return next(err);
    if (req.user?.role !== 'admin') return next(new AppError('Admin access required.', 403));
    next();
  });
}

router.post('/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const ref = db().collection('users').doc(data.email);
  const snap = await ref.get();
  if (!snap.exists || !verifyPassword(data.password, snap.data().passwordHash)) {
    throw new AppError('Invalid email or password.', 401);
  }
  const user = publicUser(snap.id, snap.data());
  res.json({ token: signToken({ sub: snap.id, email: user.email }), user });
}));

export async function requireAuth(req, _res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const payload = verifyToken(token);
    if (!payload?.sub) return next(new AppError('Please log in to continue.', 401));

    const snap = await db().collection('users').doc(payload.sub).get();
    if (!snap.exists) return next(new AppError('Account not found. Please log in again.', 401));
    req.user = publicUser(snap.id, snap.data());
    next();
  } catch (err) {
    next(err);
  }
}

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json({ user: req.user });
}));

export default router;
