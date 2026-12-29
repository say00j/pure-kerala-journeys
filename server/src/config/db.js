import admin from 'firebase-admin';
import { env } from './env.js';

let firestore = null;

export function getDB() {
  if (firestore) return firestore;
  if (!admin.apps.length) {
    const options = {};
    if (env.firebaseServiceAccountJson) {
      options.credential = admin.credential.cert(JSON.parse(env.firebaseServiceAccountJson));
    } else if (env.googleAppCredentials) {
      options.credential = admin.credential.applicationDefault();
    }
    if (env.firebaseProjectId) {
      options.projectId = env.firebaseProjectId;
    }
    admin.initializeApp(options);
  }
  firestore = admin.firestore();
  firestore.settings({ ignoreUndefinedProperties: true });
  return firestore;
}

export const db = () => getDB();

export async function connectDB() {
  const store = getDB();
  console.log(`[db] Firebase Firestore initialized${env.firebaseProjectId ? ` (${env.firebaseProjectId})` : ''}`);
  return store;
}

export async function disconnectDB() {
  // firebase-admin manages connections automatically; keep stub for clean shutdown hooks.
}

/** Convert Firestore Timestamp / Date values to ISO strings for JSON responses. */
export const toISO = (v) => {
  if (!v) return v;
  if (typeof v.toDate === 'function') return v.toDate().toISOString();
  if (v instanceof Date) return v.toISOString();
  return v;
};

export const serializePackage = (id, data = {}) => ({
  id,
  ...data,
  departureDates: Array.isArray(data.departureDates) ? data.departureDates.map(toISO) : [],
  createdAt: toISO(data.createdAt),
  updatedAt: toISO(data.updatedAt),
});
