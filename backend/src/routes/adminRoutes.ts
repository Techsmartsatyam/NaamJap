import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { adminGranthSchema, adminQuizSchema, adminVerseSchema } from '../validators/schemas.js';

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireRole('admin'));

adminRoutes.get('/overview', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, {
    granthCount: db.granths.length,
    verseCount: db.verses.length,
    audioCount: db.audio.length,
    quizCount: db.quizzes.length,
    panchangCount: db.panchang.length,
    aiFeedbackCount: db.aiFeedback.length,
    auditLogs: db.auditLogs.slice(-20).reverse(),
  });
});

adminRoutes.get('/granths', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.granths);
});

adminRoutes.post('/granths', validateBody(adminGranthSchema), async (req, res) => {
  const item = { id: `granth-${crypto.randomUUID().slice(0, 8)}`, ...req.body };
  await dbRepo.write((db) => {
    db.granths.push(item);
    db.auditLogs.push({
      id: crypto.randomUUID(),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'CREATE_GRANTH',
      target: item.id,
      timestamp: new Date().toISOString(),
    });
  });
  return sendSuccess(res, item, 'Granth created', 201);
});

adminRoutes.patch('/granths/:id/status', async (req, res) => {
  const status = req.body?.status === 'published' ? 'published' : 'draft';
  await dbRepo.write((db) => {
    const g = db.granths.find((item) => item.id === req.params.id);
    if (!g) throw new AppError('Granth not found', 404, 'NOT_FOUND');
    g.status = status;
    db.auditLogs.push({
      id: crypto.randomUUID(),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: `SET_GRANTH_STATUS_${status.toUpperCase()}`,
      target: g.id,
      timestamp: new Date().toISOString(),
    });
  });
  return sendSuccess(res, { id: req.params.id, status });
});

adminRoutes.get('/verses', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.verses);
});

adminRoutes.post('/verses', validateBody(adminVerseSchema), async (req, res) => {
  const item = { id: `verse-${crypto.randomUUID().slice(0, 8)}`, ...req.body };
  await dbRepo.write((db) => {
    db.verses.push(item);
    db.auditLogs.push({
      id: crypto.randomUUID(),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'CREATE_VERSE',
      target: item.id,
      timestamp: new Date().toISOString(),
    });
  });
  return sendSuccess(res, item, 'Verse created', 201);
});

adminRoutes.get('/quizzes', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.quizzes);
});

adminRoutes.post('/quizzes', validateBody(adminQuizSchema), async (req, res) => {
  const item = { id: `quiz-${crypto.randomUUID().slice(0, 8)}`, ...req.body };
  await dbRepo.write((db) => {
    db.quizzes.push(item);
    db.auditLogs.push({
      id: crypto.randomUUID(),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'CREATE_QUIZ',
      target: item.id,
      timestamp: new Date().toISOString(),
    });
  });
  return sendSuccess(res, item, 'Quiz created', 201);
});

adminRoutes.get('/ai-feedback', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.aiFeedback.slice().reverse());
});
