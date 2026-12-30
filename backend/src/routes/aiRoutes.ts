import crypto from 'node:crypto';
import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { dbRepo } from '../repositories/jsonStore.js';
import { sendSuccess } from '../utils/response.js';
import { aiFeedbackSchema, aiQuerySchema } from '../validators/schemas.js';

export const aiRoutes = Router();

aiRoutes.post('/ask', validateBody(aiQuerySchema), async (req, res) => {
  const { question } = req.body as { question: string };
  const qLower = question.toLowerCase();
  const tokens = qLower.split(/\s+/).filter((t) => t.length > 2);

  const db = await dbRepo.read();
  const publishedVerses = db.verses.filter((v) => v.status === 'published' && v.verified);

  const scored = publishedVerses
    .map((v) => {
      const hay = `${v.englishMeaning} ${v.hindiMeaning} ${v.transliteration || ''} ${v.sourceEdition}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
      }
      if (qLower.includes('karma') || qLower.includes('duty') || qLower.includes('action')) {
        if (v.id === 'gita-2-47') score += 3;
      }
      if (qLower.includes('surrender') || qLower.includes('sharan') || qLower.includes('fear')) {
        if (v.id === 'gita-18-66') score += 3;
      }
      if (qLower.includes('peace') || qLower.includes('shanti')) {
        if (v.id === 'stotra-1-1') score += 3;
      }
      if (qLower.includes('guru') || qLower.includes('ram')) {
        if (v.id === 'rcm-1-1') score += 3;
      }
      return { verse: v, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (scored.length === 0) {
    return sendSuccess(res, {
      mode: 'deterministic_demo',
      disclaimer:
        'Demo Notice: This is a deterministic keyword retrieval demo over the verified sample collection, not a live LLM or full RAG system.',
      answer:
        'I could not find a verified passage in the current sample collection that directly answers your question. Please try asking about Nishkama Karma (duty), surrender, peace (Shanti), or Isha Upanishad.',
      references: [],
      found: false,
    });
  }

  const top = scored[0].verse;
  return sendSuccess(res, {
    mode: 'deterministic_demo',
    disclaimer:
      'Demo Notice: This is a deterministic keyword retrieval demo over the verified sample collection, not a live LLM or full RAG system.',
    answer: `Based on ${top.sourceEdition}: "${top.englishMeaning}"`,
    references: scored.map((s) => ({
      verseId: s.verse.id,
      sourceEdition: s.verse.sourceEdition,
      sanskrit: s.verse.sanskrit,
      hindiMeaning: s.verse.hindiMeaning,
      englishMeaning: s.verse.englishMeaning,
    })),
    found: true,
  });
});

aiRoutes.post('/feedback', validateBody(aiFeedbackSchema), async (req, res) => {
  const entry = {
    id: crypto.randomUUID(),
    ...req.body,
    timestamp: new Date().toISOString(),
  };
  await dbRepo.write((db) => {
    db.aiFeedback.push(entry);
  });
  return sendSuccess(res, entry, 'Feedback recorded', 201);
});
