import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(100),
});

export const googleAuthSchema = z
  .object({
    idToken: z.string().min(10).optional(),
    code: z.string().min(4).optional(),
    codeVerifier: z.string().min(10).optional(),
    redirectUri: z.string().url().optional(),
  })
  .refine((data) => Boolean(data.idToken || (data.code && data.codeVerifier && data.redirectUri)), {
    message: 'Provide either idToken (native) or code, codeVerifier, and redirectUri (web PKCE)',
  });

export const loginSchema = z.object({
  email: z.string().trim().email().optional(),
  password: z.string().min(1).optional(),
  name: z.string().trim().min(2).max(60).optional(),
  role: z.enum(['user', 'admin']).default('user'),
  adminPasscode: z.string().optional(),
});

export const sendOtpSchema = z.object({
  mobileNumber: z.string().trim().min(10).max(16),
});

export const verifyOtpSchema = z.object({
  mobileNumber: z.string().trim().min(10).max(16),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export const japSyncSchema = z.object({
  events: z
    .array(
      z.object({
        eventId: z.string().min(4).max(120),
        mantraId: z.string().min(1).max(80),
        delta: z.number().int().min(1).max(1080),
        timestamp: z.string().min(4),
      })
    )
    .max(500),
});

export const sankalpCreateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  mantra: z.string().trim().max(80).optional(),
  targetCount: z.number().int().min(1).max(10000000),
  currentCount: z.number().int().min(0).default(0),
  targetDate: z.string().optional(),
});

export const sankalpUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  currentCount: z.number().int().min(0).optional(),
  targetCount: z.number().int().min(1).max(10000000).optional(),
  targetDate: z.string().optional(),
  completed: z.boolean().optional(),
});

export const reminderCreateSchema = z.object({
  title: z.string().trim().min(2).max(100),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM'),
  frequency: z.enum(['daily', 'weekdays', 'weekends', 'custom']).default('daily'),
  enabled: z.boolean().default(true),
});

export const reminderUpdateSchema = z.object({
  title: z.string().trim().min(2).max(100).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  frequency: z.enum(['daily', 'weekdays', 'weekends', 'custom']).optional(),
  enabled: z.boolean().optional(),
});

export const backupSaveSchema = z.object({
  payload: z.record(z.unknown()),
});

export const aiQuerySchema = z.object({
  question: z.string().trim().min(2).max(400),
});

export const aiFeedbackSchema = z.object({
  question: z.string().trim().min(1).max(400),
  helpful: z.boolean(),
  note: z.string().trim().max(300).optional(),
});

export const groupCreateSchema = z.object({
  name: z.string().trim().min(3).max(80),
  mantra: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240).default(''),
});

export const groupIncrementSchema = z.object({
  amount: z.number().int().min(1).max(1080).default(1),
});

export const adminGranthSchema = z.object({
  title: z.string().trim().min(2).max(120),
  titleHindi: z.string().trim().min(1).max(120),
  category: z.enum([
    'Bhagavad Gita',
    'Ramayana',
    'Mahabharata',
    'Vedas',
    'Upanishads',
    'Puranas',
    'Ramcharitmanas',
    'Radha Krishna Literature',
    'Stotra and Mantra',
    'Sant Literature',
  ]),
  description: z.string().trim().min(4).max(500),
  sourceEdition: z.string().trim().min(2).max(160),
  availability: z.enum(['sample_available', 'catalog_only']).default('sample_available'),
  status: z.enum(['published', 'draft']).default('draft'),
});

export const adminVerseSchema = z.object({
  granthId: z.string().min(2),
  chapterNumber: z.number().int().min(1).max(200),
  verseNumber: z.string().trim().min(1).max(30),
  sanskrit: z.string().optional(),
  transliteration: z.string().optional(),
  hindiMeaning: z.string().trim().min(2),
  englishMeaning: z.string().trim().min(2),
  verified: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('draft'),
  sourceEdition: z.string().trim().min(2).max(160),
});

export const adminQuizSchema = z.object({
  category: z.string().trim().min(2).max(80),
  question: z.string().trim().min(5).max(300),
  options: z.array(z.string().trim().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(3).max(400),
  verified: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('draft'),
});
