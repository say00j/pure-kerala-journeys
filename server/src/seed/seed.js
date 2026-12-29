import { assertEnv } from '../config/env.js';
import { connectDB, db, disconnectDB, toISO } from '../config/db.js';
import { samplePackages, sampleEnquiries } from './sampleData.js';

// Only ever touches records flagged isSample: true. Real customer data is left alone.
async function deleteSampleDocs(collectionName) {
  const snap = await db().collection(collectionName).where('isSample', '==', true).get();
  if (snap.empty) return;
  const batch = db().batch();
  snap.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}

async function run() {
  assertEnv();
  await connectDB();

  await deleteSampleDocs('packages');
  const now = new Date().toISOString();
  const pkgBatch = db().batch();
  for (const pkg of samplePackages) {
    const ref = db().collection('packages').doc(pkg.slug);
    pkgBatch.set(ref, {
      ...pkg,
      departureDates: pkg.departureDates.map(toISO),
      createdAt: now,
      updatedAt: now,
    });
  }
  await pkgBatch.commit();

  await deleteSampleDocs('enquiries');
  await deleteSampleDocs('customers');
  for (const e of sampleEnquiries) {
    const custRef = db().collection('customers').doc(e.email);
    await custRef.set({
      name: e.name,
      email: e.email,
      isSample: true,
      createdAt: now,
      updatedAt: now,
    });
    await db().collection('enquiries').add({
      customerId: custRef.id,
      customer: { name: e.name, email: e.email, isSample: true },
      packageSlug: e.packageSlug,
      travelers: e.travelers,
      message: e.message,
      status: 'new',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  console.log(`[seed] ${samplePackages.length} sample packages and ${sampleEnquiries.length} sample enquiries written to Firestore.`);
  await disconnectDB();
}

run().catch(async (e) => {
  console.error('[seed] failed:', e.message);
  await disconnectDB();
  process.exit(1);
});
