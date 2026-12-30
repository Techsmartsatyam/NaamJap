import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { sendSuccess } from '../utils/response.js';
import { japSyncSchema } from '../validators/schemas.js';

export const japRoutes = Router();

japRoutes.post('/sync', requireAuth, validateBody(japSyncSchema), async (req, res) => {
  const userId = req.user!.id;
  const { events } = req.body as {
    events: Array<{ eventId: string; mantraId: string; delta: number; timestamp: string }>;
  };

  let addedCount = 0;
  let duplicateCount = 0;

  await dbRepo.write((db) => {
    const existingIds = new Set(db.japEvents.map((e) => e.eventId));
    for (const ev of events) {
      if (existingIds.has(ev.eventId)) {
        duplicateCount += 1;
        continue;
      }
      existingIds.add(ev.eventId);
      db.japEvents.push({
        ...ev,
        userId,
      });
      addedCount += 1;
    }
  });

  return sendSuccess(res, { addedCount, duplicateCount }, 'Jap events synchronized');
});

japRoutes.get('/analytics', requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const db = await dbRepo.read();
  const userEvents = db.japEvents.filter((e) => e.userId === userId);
  const totalCount = userEvents.reduce((sum, e) => sum + e.delta, 0);

  return sendSuccess(res, {
    totalSyncedCount: totalCount,
    completedMalas: Math.floor(totalCount / 108),
    eventCount: userEvents.length,
  });
});
