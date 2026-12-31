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
  mongoUri: process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGODB_DB_NAME || 'radha_naam',
  msg91AuthKey: process.env.MSG91_AUTH_KEY || '',
  msg91OtpTemplateId: process.env.MSG91_OTP_TEMPLATE_ID || '',
  msg91OtpExpiry: Number(process.env.MSG91_OTP_EXPIRY || 5),
  googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID || '',
  googleWebClientSecret: process.env.GOOGLE_WEB_CLIENT_SECRET || '',
  googleClientIds: rawGoogleClientIds.split(',').map((id) => id.trim()).filter(Boolean),
  googleRedirectUris: rawGoogleRedirectUris.split(',').map((uri) => uri.trim()).filter(Boolean),
};
