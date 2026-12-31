import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { OAuth2Client } from 'google-auth-library';
import { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';
import { requireAuth, signDemoToken } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { UserModel } from '../models/User.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { msg91Service } from '../services/msg91Service.js';
import { AppError } from '../utils/AppError.js';
import { normalizeIndianMobile } from '../utils/mobile.js';
import { sendSuccess } from '../utils/response.js';
import { googleAuthSchema, loginSchema, registerSchema, sendOtpSchema, verifyOtpSchema } from '../validators/schemas.js';

export const authRoutes = Router();

const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many OTP requests. Please try again later.' },
  },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many verification attempts. Please try again later.' },
  },
});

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

authRoutes.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };
    const normalizedEmail = email.toLowerCase().trim();

    if (getDatabaseStatus() === 'connected') {
      const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
      if (existing) {
        throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
      }

      const created = await UserModel.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: hashPassword(password),
        role: 'user',
      });

      const safeUser = {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        role: created.role,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      };
      const token = signDemoToken({ id: safeUser.id, name: safeUser.name, role: safeUser.role });
      return sendSuccess(res, { user: safeUser, token }, 'Account created successfully', 201);
    }

    // Fallback to local JSON store when MongoDB is not configured (e.g., offline unit tests)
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
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      return next(new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS'));
    }
    return next(err);
  }
});

authRoutes.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password, name, role, adminPasscode } = req.body as {
      email?: string;
      password?: string;
      name?: string;
      role: 'user' | 'admin';
      adminPasscode?: string;
    };

    // Standard email + password login
    if (email && password) {
      const normalizedEmail = email.toLowerCase().trim();

      if (getDatabaseStatus() === 'connected') {
        const userRecord = await UserModel.findOne({ email: normalizedEmail })
          .select('+passwordHash')
          .exec();

        if (!userRecord || !userRecord.passwordHash || !verifyPassword(password, userRecord.passwordHash)) {
          throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
        }

        const safeUser = {
          id: userRecord._id.toString(),
          name: userRecord.name,
          email: userRecord.email,
          role: userRecord.role,
          createdAt: userRecord.createdAt,
          updatedAt: userRecord.updatedAt,
        };
        const token = signDemoToken({ id: safeUser.id, name: safeUser.name, role: safeUser.role });
        return sendSuccess(res, { user: safeUser, token }, 'Sign-in successful');
      }

      const db = await dbRepo.read();
      const userRecord = (db.users || []).find((u) => u.email === normalizedEmail);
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
  } catch (err) {
    return next(err);
  }
});

authRoutes.post(
  '/send-otp',
  otpSendLimiter,
  validateBody(sendOtpSchema),
  async (req, res, next) => {
    try {
      const normalizedMobile = normalizeIndianMobile(req.body.mobileNumber);
      await msg91Service.sendOtp(normalizedMobile);
      return sendSuccess(res, { mobileNumber: normalizedMobile }, 'OTP sent successfully');
    } catch (err) {
      return next(err);
    }
  }
);

authRoutes.post(
  '/resend-otp',
  otpSendLimiter,
  validateBody(sendOtpSchema),
  async (req, res, next) => {
    try {
      const normalizedMobile = normalizeIndianMobile(req.body.mobileNumber);
      await msg91Service.resendOtp(normalizedMobile);
      return sendSuccess(res, { mobileNumber: normalizedMobile }, 'OTP resent successfully');
    } catch (err) {
      return next(err);
    }
  }
);

authRoutes.post(
  '/verify-otp',
  otpVerifyLimiter,
  validateBody(verifyOtpSchema),
  async (req, res, next) => {
    try {
      const normalizedMobile = normalizeIndianMobile(req.body.mobileNumber);
      const { otp } = req.body as { otp: string };

      if (getDatabaseStatus() !== 'connected') {
        throw new AppError('Database connection is required for mobile OTP login', 503, 'DB_UNAVAILABLE');
      }

      // Strictly verify via MSG91 — never bypass or trust client-side verification
      await msg91Service.verifyOtp(normalizedMobile, otp);

      const now = new Date();
      let userRecord = await UserModel.findOne({ mobileNumber: normalizedMobile }).exec();

      if (!userRecord) {
        userRecord = await UserModel.create({
          name: `Devotee ${normalizedMobile.slice(-4)}`,
          mobileNumber: normalizedMobile,
          mobileVerified: true,
          mobileVerifiedAt: now,
          role: 'user',
        });
      } else if (!userRecord.mobileVerified) {
        userRecord.mobileVerified = true;
        userRecord.mobileVerifiedAt = now;
        await userRecord.save();
      }

      const safeUser = {
        id: userRecord._id.toString(),
        name: userRecord.name,
        email: userRecord.email,
        mobileNumber: userRecord.mobileNumber,
        mobileVerified: userRecord.mobileVerified,
        role: userRecord.role,
        createdAt: userRecord.createdAt,
        updatedAt: userRecord.updatedAt,
      };
      const token = signDemoToken({ id: safeUser.id, name: safeUser.name, role: safeUser.role });
      return sendSuccess(res, { user: safeUser, token }, 'Mobile verification successful');
    } catch (err) {
      if ((err as { code?: number })?.code === 11000) {
        return next(new AppError('This mobile number is already registered', 409, 'MOBILE_EXISTS'));
      }
      return next(err);
    }
  }
);

authRoutes.get('/me', requireAuth, async (req, res, next) => {
  try {
    if (getDatabaseStatus() === 'connected' && req.user && !req.user.id.startsWith('demo-')) {
      const userRecord = await UserModel.findById(req.user.id).lean();
      if (!userRecord) {
        throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
      }
      return sendSuccess(res, {
        user: {
          id: userRecord._id.toString(),
          name: userRecord.name,
          email: userRecord.email,
          mobileNumber: userRecord.mobileNumber,
          mobileVerified: userRecord.mobileVerified,
          role: userRecord.role,
          createdAt: userRecord.createdAt,
          updatedAt: userRecord.updatedAt,
        },
      });
    }
    return sendSuccess(res, { user: req.user });
  } catch (err) {
    return next(err);
  }
});

authRoutes.post('/google', validateBody(googleAuthSchema), async (req, res, next) => {
  try {
  const { idToken, code, codeVerifier, redirectUri } = req.body as {
    idToken?: string;
    code?: string;
    codeVerifier?: string;
    redirectUri?: string;
  };

  if (env.googleClientIds.length === 0) {
    throw new AppError('Google Sign-In is not configured on the server', 503, 'GOOGLE_NOT_CONFIGURED');
  }

  let verifiedIdToken = idToken;

  if (!verifiedIdToken && code && codeVerifier && redirectUri) {
    if (!env.googleWebClientId || !env.googleWebClientSecret) {
      throw new AppError('Google Web OAuth is not configured on the server', 503, 'GOOGLE_NOT_CONFIGURED');
    }
    if (env.googleRedirectUris.length === 0 || !env.googleRedirectUris.includes(redirectUri)) {
      throw new AppError('Unapproved Google redirect URI', 400, 'INVALID_REDIRECT_URI');
    }
    const oauthClient = new OAuth2Client(
      env.googleWebClientId,
      env.googleWebClientSecret,
      redirectUri
    );
    try {
      const { tokens } = await oauthClient.getToken({
        code,
        codeVerifier,
        redirect_uri: redirectUri,
      });
      verifiedIdToken = tokens.id_token ?? undefined;
    } catch (err) {
      const status = typeof err === 'object' && err !== null && 'status' in err ? (err as { status?: number }).status : undefined;
      console.warn('[auth/google] Google authorization code exchange failed', { status });
      throw new AppError('Invalid or expired Google authorization code', 401, 'INVALID_GOOGLE_CODE');
    }
  }

  if (!verifiedIdToken) {
    throw new AppError('Failed to obtain Google ID token', 401, 'INVALID_GOOGLE_TOKEN');
  }

  const verifyClient = new OAuth2Client();
  let ticket;
  try {
    ticket = await verifyClient.verifyIdToken({
      idToken: verifiedIdToken,
      audience: env.googleClientIds,
    });
  } catch {
    throw new AppError('Invalid or expired Google ID token', 401, 'INVALID_GOOGLE_TOKEN');
  }

  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || !payload.email_verified) {
    throw new AppError('Google account email is missing or unverified', 401, 'UNVERIFIED_GOOGLE_EMAIL');
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const displayName = (payload.name || normalizedEmail.split('@')[0] || 'Devotee').trim();

  const db = await dbRepo.read();
  const users = db.users || [];

  let user = users.find((u) => u.googleId === payload.sub);

  if (!user) {
    const emailMatch = users.find((u) => u.email === normalizedEmail);
    if (emailMatch) {
      // Never auto-link an existing email/password account without ownership verification
      throw new AppError(
        'An account with this email already exists. Please sign in with your password.',
        409,
        'ACCOUNT_EXISTS_USE_PASSWORD'
      );
    }

    user = {
      id: `usr-${crypto.randomUUID().slice(0, 12)}`,
      name: displayName,
      email: normalizedEmail,
      passwordHash: '',
      googleId: payload.sub,
      role: 'user' as const,
      createdAt: new Date().toISOString(),
    };

    await dbRepo.write((curr) => {
      curr.users = curr.users || [];
      curr.users.push(user!);
    });
  }

  const token = signDemoToken({ id: user.id, name: user.name, role: user.role });
  return sendSuccess(
    res,
    {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    },
    'Google sign-in successful'
  );
  } catch (err) {
    next(err);
  }
});
