import { Router } from 'express';
import { db } from '../config/db.js';
import { requireAuth } from './auth.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();
router.use(requireAuth);

router.get('/activity', asyncHandler(async (req, res) => {
  const email = req.user.email;
  const [enqSnap, bookSnap] = await Promise.all([
    db().collection('enquiries').where('customerId', '==', email).get(),
    db().collection('bookings').where('customerId', '==', email).get(),
  ]);

  const enquiries = enqSnap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  const bookings = bookSnap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  res.json({ enquiries, bookings });
}));

export default router;
