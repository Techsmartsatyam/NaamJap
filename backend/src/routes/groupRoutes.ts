import crypto from 'node:crypto';
import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { groupCreateSchema, groupIncrementSchema } from '../validators/schemas.js';

export const groupRoutes = Router();

groupRoutes.get('/', async (_req, res) => {
  const db = await dbRepo.read();
  const safeGroups = db.groups.map((g) => ({
    id: g.id,
    name: g.name,
    mantra: g.mantra,
    description: g.description,
    totalCount: g.totalCount,
    memberCount: g.memberIds.length,
    createdAt: g.createdAt,
  }));
  return sendSuccess(res, safeGroups);
});

groupRoutes.post('/', validateBody(groupCreateSchema), async (req, res) => {
  const group = {
    id: `grp-${crypto.randomUUID().slice(0, 8)}`,
    ...req.body,
    totalCount: 0,
    memberIds: [],
    createdAt: new Date().toISOString(),
  };
  await dbRepo.write((db) => {
    db.groups.push(group);
  });
  return sendSuccess(res, group, 'Collective group created', 201);
});

groupRoutes.post('/:id/join', async (req, res) => {
  const memberId = String(req.body?.memberId || 'guest-member');
  let memberCount = 0;
  await dbRepo.write((db) => {
    const grp = db.groups.find((g) => g.id === req.params.id);
    if (!grp) throw new AppError('Group not found', 404, 'NOT_FOUND');
    if (!grp.memberIds.includes(memberId)) {
      grp.memberIds.push(memberId);
    }
    memberCount = grp.memberIds.length;
  });
  return sendSuccess(res, { joined: true, memberCount });
});

groupRoutes.post('/:id/leave', async (req, res) => {
  const memberId = String(req.body?.memberId || 'guest-member');
  let memberCount = 0;
  await dbRepo.write((db) => {
    const grp = db.groups.find((g) => g.id === req.params.id);
    if (!grp) throw new AppError('Group not found', 404, 'NOT_FOUND');
    grp.memberIds = grp.memberIds.filter((m) => m !== memberId);
    memberCount = grp.memberIds.length;
  });
  return sendSuccess(res, { left: true, memberCount });
});

groupRoutes.post('/:id/increment', validateBody(groupIncrementSchema), async (req, res) => {
  let totalCount = 0;
  await dbRepo.write((db) => {
    const grp = db.groups.find((g) => g.id === req.params.id);
    if (!grp) throw new AppError('Group not found', 404, 'NOT_FOUND');
    grp.totalCount += req.body.amount;
    totalCount = grp.totalCount;
  });
  return sendSuccess(res, { totalCount });
});
