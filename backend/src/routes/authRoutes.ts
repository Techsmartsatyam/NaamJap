import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAuth, signDemoToken } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { loginSchema } from '../validators/schemas.js';

export const authRoutes = Router();

authRoutes.post('/login', validateBody(loginSchema), (req, res) => {
  const { name, role, adminPasscode } = req.body as {
    name: string;
    role: 'user' | 'admin';
    adminPasscode?: string;
  };

  // Demo-only role gate: admin requires demo passcode 'RADHA-ADMIN-DEMO'
  if (role === 'admin' && adminPasscode !== 'RADHA-ADMIN-DEMO') {
    throw new AppError('Invalid demo admin passcode', 403, 'FORBIDDEN');
  }

  const user = {
    id: `demo-${crypto.createHash('sha1').update(name.toLowerCase()).digest('hex').slice(0, 10)}`,
    name,
    role,
  };

  const token = signDemoToken(user);
  return sendSuccess(res, { user, token, isDemoAuth: true }, 'Demo sign-in successful');
});

authRoutes.get('/me', requireAuth, (req, res) => {
  return sendSuccess(res, { user: req.user, isDemoAuth: true });
});
