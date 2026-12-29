import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
  googleAppCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  siteUrl: (process.env.SITE_URL || 'http://localhost:5000').replace(/\/$/, ''),
  siteName: process.env.SITE_NAME || 'Pure Kerala Journeys',
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  adminToken: process.env.ADMIN_TOKEN || '',
};
export const isProd = env.nodeEnv === 'production';

export function assertEnv() {
  if (!env.firebaseProjectId && !env.firebaseServiceAccountJson && !env.googleAppCredentials) {
    throw new Error(
      'Firebase credentials are not set. Copy server/.env.example to server/.env and set FIREBASE_PROJECT_ID with FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS.'
    );
  }
  if (env.adminToken && env.adminToken.length < 24) throw new Error('ADMIN_TOKEN must be at least 24 characters.');
}
