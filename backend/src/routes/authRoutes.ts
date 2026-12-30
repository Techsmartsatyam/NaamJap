import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAuth, signDemoToken } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';

export const authRoutes = Router();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

authRoutes.post('/register', validateBody(registerSchema), async (req, res) => {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };
  const normalizedEmail = email.toLowerCase();

  const db = await dbRepo.read();
  const users = db.users || [];
  if (users.some((u) => u.email === normalizedEmail)) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const newUser = {
    id: `usr-${crypto.randomUUID().slice(0, 12)}`,
    name,
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: 'user' as const,
    createdAt: new Date().toISOString(),
  };

  await dbRepo.write((curr) => {
    curr.users = curr.users || [];
    curr.users.push(newUser);
  });

  const token = signDemoToken({ id: newUser.id, name: newUser.name, role: newUser.role });
  return sendSuccess(
    res,
    {
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      token,
    },
    'Account created successfully',
    201
  );
});

authRoutes.post('/login', validateBody(loginSchema), async (req, res) => {
  const { email, password, name, role, adminPasscode } = req.body as {
    email?: string;
    password?: string;
    name?: string;
    role: 'user' | 'admin';
    adminPasscode?: string;
  };

  // Standard email + password login
  if (email && password) {
    const db = await dbRepo.read();
    const userRecord = (db.users || []).find((u) => u.email === email.toLowerCase());
    if (!userRecord || !verifyPassword(password, userRecord.passwordHash)) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    const token = signDemoToken({
      id: userRecord.id,
      name: userRecord.name,
      role: userRecord.role,
    });
    return sendSuccess(
      res,
      {
        user: {
          id: userRecord.id,
          name: userRecord.name,
          email: userRecord.email,
          role: userRecord.role,
        },
        token,
      },
      'Sign-in successful'
    );
  }

  // Demo web fallback (preserved for existing web demo & tests)
  if (!name) {
    throw new AppError('Email and password are required', 400, 'BAD_REQUEST');
  }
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
  return sendSuccess(res, { user: req.user });
});
