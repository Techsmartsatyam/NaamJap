import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/database.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { adminRoutes } from './routes/adminRoutes.js';
import { aiRoutes } from './routes/aiRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { contentRoutes } from './routes/contentRoutes.js';
import { groupRoutes } from './routes/groupRoutes.js';
import { japRoutes } from './routes/japRoutes.js';
import { userFeaturesRoutes } from './routes/userFeaturesRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: false,
    })
  );
  app.use(express.json({ limit: '512kb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get('/api/health', (_req, res) => {
    const database = getDatabaseStatus();
    return res.status(200).json({
      success: true,
      api: 'running',
      database,
      message: 'OK',
      data: {
        status: 'ok',
        service: 'radha-naam-backend',
        version: '0.1.0-demo',
        database,
        uptimeSeconds: Math.floor(process.uptime()),
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/jap', japRoutes);
  app.use('/api/user', userFeaturesRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/groups', groupRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
