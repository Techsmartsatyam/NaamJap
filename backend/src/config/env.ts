import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 8001),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5180',
  demoTokenSecret: process.env.DEMO_TOKEN_SECRET || 'demo-local-secret-change-in-production',
};
