import dotenv from 'dotenv';
dotenv.config();

const rawCorsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5180,http://localhost:8081';

const rawGoogleClientIds = process.env.GOOGLE_CLIENT_IDS || process.env.GOOGLE_WEB_CLIENT_ID || '';
const rawGoogleRedirectUris = process.env.GOOGLE_REDIRECT_URIS || '';

export const env = {
  port: Number(process.env.PORT || 8001),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: rawCorsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean),
  demoTokenSecret: process.env.DEMO_TOKEN_SECRET || 'demo-local-secret-change-in-production',
  googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID || '',
  googleWebClientSecret: process.env.GOOGLE_WEB_CLIENT_SECRET || '',
  googleClientIds: rawGoogleClientIds.split(',').map((id) => id.trim()).filter(Boolean),
  googleRedirectUris: rawGoogleRedirectUris.split(',').map((uri) => uri.trim()).filter(Boolean),
};
