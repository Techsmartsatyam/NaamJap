import { Router } from 'express';
import { dbRepo } from '../repositories/jsonStore.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const contentRoutes = Router();

contentRoutes.get('/granths', async (_req, res) => {
  const db = await dbRepo.read();
  const granths = db.granths.filter((g) => g.status === 'published');
  return sendSuccess(res, granths);
});

contentRoutes.get('/granths/:id', async (req, res) => {
  const db = await dbRepo.read();
  const granth = db.granths.find((g) => g.id === req.params.id && g.status === 'published');
  if (!granth) throw new AppError('Granth not found', 404, 'NOT_FOUND');
  const chapters = db.chapters.filter((c) => c.granthId === granth.id);
  const verses = db.verses.filter((v) => v.granthId === granth.id && v.status === 'published');
  return sendSuccess(res, { granth, chapters, verses });
});

contentRoutes.get('/daily-shlok', async (_req, res) => {
  const db = await dbRepo.read();
  const published = db.verses.filter((v) => v.status === 'published' && v.verified);
  if (published.length === 0) {
    return sendSuccess(res, null, 'No verified shlok available');
  }
  const dayIndex = Math.floor(Date.now() / 86400000) % published.length;
  const verse = published[dayIndex];
  const granth = db.granths.find((g) => g.id === verse.granthId);
  return sendSuccess(res, { verse, granthTitle: granth?.title || 'Verified Sample' });
});

contentRoutes.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const granthId = String(req.query.granthId || '').trim();
  const db = await dbRepo.read();

  const verses = db.verses.filter((v) => {
    if (v.status !== 'published') return false;
    if (granthId && v.granthId !== granthId) return false;
    if (!q) return true;
    return (
      v.englishMeaning.toLowerCase().includes(q) ||
      v.hindiMeaning.toLowerCase().includes(q) ||
      (v.sanskrit || '').toLowerCase().includes(q) ||
      (v.transliteration || '').toLowerCase().includes(q) ||
      v.verseNumber.toLowerCase().includes(q)
    );
  });

  return sendSuccess(res, {
    query: q,
    mode: 'keyword_deterministic',
    note: 'Keyword search over verified sample collection. Extensible for future multilingual vector embeddings.',
    results: verses,
  });
});

contentRoutes.get('/audio', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.audio.filter((a) => a.status === 'published'));
});

contentRoutes.get('/panchang', async (req, res) => {
  const date = String(req.query.date || '').trim();
  const db = await dbRepo.read();
  if (date) {
    const found = db.panchang.find((p) => p.date === date);
    return sendSuccess(res, {
      selected: found || null,
      allSampleDates: db.panchang,
      isSampleData: true,
    });
  }
  return sendSuccess(res, { allSampleDates: db.panchang, isSampleData: true });
});

contentRoutes.get('/quizzes', async (_req, res) => {
  const db = await dbRepo.read();
  return sendSuccess(res, db.quizzes.filter((q) => q.status === 'published'));
});
