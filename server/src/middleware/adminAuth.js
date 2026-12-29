import crypto from 'node:crypto';
import { env } from '../config/env.js';

const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();

export function adminAuth(req, res, next) {
  if (!env.adminToken) return res.status(503).json({ message: 'Admin API is disabled. Set ADMIN_TOKEN to enable it.' });
  const supplied = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!crypto.timingSafeEqual(digest(supplied), digest(env.adminToken))) {
    return res.status(401).json({ message: 'Unauthorised' });
  }
  next();
}
