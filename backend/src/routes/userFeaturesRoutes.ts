import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import {
  backupSaveSchema,
  reminderCreateSchema,
  reminderUpdateSchema,
  sankalpCreateSchema,
  sankalpUpdateSchema,
} from '../validators/schemas.js';

export const userFeaturesRoutes = Router();

// Sankalp
userFeaturesRoutes.get('/sankalp', requireAuth, async (req, res) => {
  const db = await dbRepo.read();
  const items = db.sankalps.filter((s) => s.userId === req.user!.id);
  return sendSuccess(res, items);
});

userFeaturesRoutes.post('/sankalp', requireAuth, validateBody(sankalpCreateSchema), async (req, res) => {
  const item = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    ...req.body,
    completed: req.body.currentCount >= req.body.targetCount,
    createdAt: new Date().toISOString(),
  };
  await dbRepo.write((db) => {
    db.sankalps.push(item);
  });
  return sendSuccess(res, item, 'Sankalp created', 201);
});

userFeaturesRoutes.patch('/sankalp/:id', requireAuth, validateBody(sankalpUpdateSchema), async (req, res) => {
  let updated: unknown = null;
  await dbRepo.write((db) => {
    const idx = db.sankalps.findIndex((s) => s.id === req.params.id && s.userId === req.user!.id);
    if (idx === -1) throw new AppError('Sankalp not found', 404, 'NOT_FOUND');
    db.sankalps[idx] = { ...db.sankalps[idx], ...req.body };
    updated = db.sankalps[idx];
  });
  return sendSuccess(res, updated, 'Sankalp updated');
});

userFeaturesRoutes.delete('/sankalp/:id', requireAuth, async (req, res) => {
  await dbRepo.write((db) => {
    const idx = db.sankalps.findIndex((s) => s.id === req.params.id && s.userId === req.user!.id);
    if (idx === -1) throw new AppError('Sankalp not found', 404, 'NOT_FOUND');
    db.sankalps.splice(idx, 1);
  });
  return sendSuccess(res, { deleted: true }, 'Sankalp deleted');
});

// Reminders
userFeaturesRoutes.get('/reminders', requireAuth, async (req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.reminders.filter((r) => r.userId === req.user!.id));
});

userFeaturesRoutes.post('/reminders', requireAuth, validateBody(reminderCreateSchema), async (req, res) => {
  const item = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    ...req.body,
    createdAt: new Date().toISOString(),
  };
  await dbRepo.write((db) => {
    db.reminders.push(item);
  });
  return sendSuccess(res, item, 'Reminder created', 201);
});

userFeaturesRoutes.patch('/reminders/:id', requireAuth, validateBody(reminderUpdateSchema), async (req, res) => {
  let updated: unknown = null;
  await dbRepo.write((db) => {
    const idx = db.reminders.findIndex((r) => r.id === req.params.id && r.userId === req.user!.id);
    if (idx === -1) throw new AppError('Reminder not found', 404, 'NOT_FOUND');
    db.reminders[idx] = { ...db.reminders[idx], ...req.body };
    updated = db.reminders[idx];
  });
  return sendSuccess(res, updated, 'Reminder updated');
});

userFeaturesRoutes.delete('/reminders/:id', requireAuth, async (req, res) => {
  await dbRepo.write((db) => {
    const idx = db.reminders.findIndex((r) => r.id === req.params.id && r.userId === req.user!.id);
    if (idx === -1) throw new AppError('Reminder not found', 404, 'NOT_FOUND');
    db.reminders.splice(idx, 1);
  });
  return sendSuccess(res, { deleted: true }, 'Reminder deleted');
});

// Private Backup & Restore (authenticated user only)
userFeaturesRoutes.post('/backup', requireAuth, validateBody(backupSaveSchema), async (req, res) => {
  const record = {
    userId: req.user!.id,
    updatedAt: new Date().toISOString(),
    payload: req.body.payload,
  };
  await dbRepo.write((db) => {
    const idx = db.backups.findIndex((b) => b.userId === req.user!.id);
    if (idx >= 0) {
      db.backups[idx] = record;
    } else {
      db.backups.push(record);
    }
  });
  return sendSuccess(res, { updatedAt: record.updatedAt }, 'Backup saved securely');
});

userFeaturesRoutes.get('/backup', requireAuth, async (req, res) => {
  const db = await dbRepo.read();
  const record = db.backups.find((b) => b.userId === req.user!.id);
  if (!record) {
    return sendSuccess(res, null, 'No backup found for this account');
  }
  return sendSuccess(res, record);
});
