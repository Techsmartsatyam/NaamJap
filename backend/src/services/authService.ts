import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRES_IN = '15m';

export interface AccessTokenPayload {
  sub: string;
  name: string;
  role: 'user' | 'admin';
}

export async function hashPasswordBcrypt(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verifies a password against either bcrypt ($2a$/$2b$) or legacy scrypt (salt:keyHex).
 * Returns `needsRehash: true` when a legacy scrypt hash succeeds so callers can
 * transparently upgrade it to bcrypt without forcing a password reset.
 */
export async function verifyPasswordCompat(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$')) {
    const valid = await bcrypt.compare(password, storedHash);
    return { valid, needsRehash: false };
  }

  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) {
    return { valid: false, needsRehash: false };
  }

  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) {
    return { valid: false, needsRehash: false };
  }

  const valid = crypto.timingSafeEqual(derived, keyBuf);
  return { valid, needsRehash: valid };
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.demoTokenSecret, {
    algorithm: 'HS256',
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.demoTokenSecret, {
    algorithms: ['HS256'],
  }) as AccessTokenPayload;
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString('hex');
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
