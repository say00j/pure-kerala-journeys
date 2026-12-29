import { Router } from 'express';
import { db } from '../config/db.js';
import { enquirySchema } from '../validators.js';
import { upsertCustomer } from '../services/customers.js';
import { requireAuth } from './auth.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const data = enquirySchema.parse(req.body);
  if (data.website) return res.status(201).json({ ok: true }); // honeypot hit: pretend success, store nothing

  const packageSlug = data.packageSlug || null;
  if (packageSlug) {
    const pkgDoc = await db().collection('packages').doc(packageSlug).get();
    if (!pkgDoc.exists || !pkgDoc.data().isPublished) {
      throw new AppError('That package is no longer available.', 404);
    }
  }

  const customer = await upsertCustomer(data);
  const since = new Date(Date.now() - 864e5).toISOString();
  const recentSnap = await db()
    .collection('enquiries')
    .where('customerId', '==', customer.id)
    .get();

  const duplicate = recentSnap.docs.some((doc) => {
    const d = doc.data();
    return d.packageSlug === packageSlug && d.message === data.message && d.createdAt > since;
  });
  if (duplicate) throw new AppError('We already have this enquiry and will reply soon.', 409);

  const now = new Date().toISOString();
  await db().collection('enquiries').add({
    customerId: customer.id,
    customer: { name: customer.name, email: customer.email, phone: customer.phone || '', isSample: false },
    packageSlug,
    travelers: data.travelers,
    message: data.message,
    status: 'new',
    isSample: false,
    createdAt: now,
    updatedAt: now,
  });

  res.status(201).json({ ok: true, message: 'Thanks. Our team will reply within one working day.' });
}));

export default router;
