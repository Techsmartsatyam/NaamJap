import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export interface DemoUser {
  id: string;
  name: string;
  role: 'user' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: DemoUser;
    }
  }
}

export function signDemoToken(user: DemoUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
  const sig = crypto.createHmac('sha256', env.demoTokenSecret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string): DemoUser {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new AppError('Invalid demo token format', 401, 'UNAUTHORIZED');
  }
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', env.demoTokenSecret)
    .update(payload)
    .digest('base64url');

  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    throw new AppError('Invalid or expired demo token', 401, 'UNAUTHORIZED');
  }

  const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as DemoUser;
  if (!parsed?.id || !parsed?.role) {
    throw new AppError('Malformed demo token payload', 401, 'UNAUTHORIZED');
  }
  return parsed;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED');
  }
  const token = authHeader.slice(7).trim();
  req.user = verifyDemoToken(token);
  next();
}

export function requireRole(role: 'admin' | 'user') {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }
    if (role === 'admin' && req.user.role !== 'admin') {
      throw new AppError('Administrator role required for this action', 403, 'FORBIDDEN');
    }
    next();
  };
}
