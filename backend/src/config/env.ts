import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 8001),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5180',
  demoTokenSecret: process.env.DEMO_TOKEN_SECRET || 'demo-local-secret-change-in-production',
  mongoUri: process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGODB_DB_NAME || 'radha_naam',
  msg91AuthKey: process.env.MSG91_AUTH_KEY || '',
  msg91OtpTemplateId: process.env.MSG91_OTP_TEMPLATE_ID || '',
  msg91OtpExpiry: Number(process.env.MSG91_OTP_EXPIRY || 5),
};
