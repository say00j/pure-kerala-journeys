import crypto from 'node:crypto';
import { Router } from 'express';
import { db, toISO } from '../config/db.js';
import { bookingSchema } from '../validators.js';
import { upsertCustomer } from '../services/customers.js';
import { requireAuth } from './auth.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();
const day = (d) => String(toISO(d)).slice(0, 10);
const newReference = () => 'PKJ-' + crypto.randomBytes(5).toString('hex').toUpperCase();

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const data = bookingSchema.parse(req.body);
  if (data.website) return res.status(201).json({ ok: true });

  const pkgDoc = await db().collection('packages').doc(data.packageSlug).get();
  if (!pkgDoc.exists || !pkgDoc.data().isPublished) {
    throw new AppError('That package is no longer available.', 404);
  }
  const pkg = pkgDoc.data();

  const wanted = data.departureDate.slice(0, 10);
  const departure = (pkg.departureDates || []).find((d) => day(d) === wanted);
  if (!departure || new Date(toISO(departure)) < new Date()) {
    throw new AppError('That departure date is not available.', 400);
  }

  const customer = await upsertCustomer(data);
  const depIso = toISO(departure);

  const existingSnap = await db()
    .collection('bookings')
    .where('customerId', '==', customer.id)
    .where('packageSlug', '==', pkg.slug)
    .get();

  const hasActive = existingSnap.docs.some((doc) => {
    const b = doc.data();
    return b.isActive !== false && day(b.departureDate) === wanted;
  });
  if (hasActive) throw new AppError('You already have a booking request for this departure.', 409);

  // Price is always taken from the database, never from the browser.
  const now = new Date().toISOString();
  const booking = {
    reference: newReference(),
    customerId: customer.id,
    customer: { name: customer.name, email: customer.email, phone: customer.phone || '', isSample: false },
    packageSlug: pkg.slug,
    packageTitle: pkg.title,
    departureDate: depIso,
    travelers: data.travelers,
    pricePerPersonInr: pkg.priceInr,
    totalInr: pkg.priceInr * data.travelers,
    notes: data.notes || '',
    status: 'pending',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  await db().collection('bookings').add(booking);
  res.status(201).json({
    reference: booking.reference,
    packageTitle: pkg.title,
    departureDate: booking.departureDate,
    travelers: booking.travelers,
    totalInr: booking.totalInr,
    status: booking.status,
  });
}));

export default router;
