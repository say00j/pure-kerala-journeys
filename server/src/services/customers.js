import { db } from '../config/db.js';

export async function upsertCustomer({ name, email, phone }) {
  const normalized = email.trim().toLowerCase();
  const ref = db().collection('customers').doc(normalized);
  const now = new Date().toISOString();
  const snap = await ref.get();
  const data = {
    name,
    email: normalized,
    ...(phone ? { phone } : {}),
    updatedAt: now,
    ...(snap.exists ? {} : { createdAt: now, isSample: false }),
  };
  await ref.set(data, { merge: true });
  return { id: ref.id, ...(snap.exists ? snap.data() : {}), ...data };
}
