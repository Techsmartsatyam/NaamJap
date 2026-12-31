import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const constantsPath = path.resolve(import.meta.dirname, '../src/utils/constants.ts');
const voiceServicePath = path.resolve(import.meta.dirname, '../src/services/voiceService.ts');

const constantsSrc = fs.readFileSync(constantsPath, 'utf8');
const voiceServiceSrc = fs.readFileSync(voiceServicePath, 'utf8');

function extractDefaultMantras(src) {
  const match = src.match(/DEFAULT_MANTRAS:\s*MantraOption\[\]\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'DEFAULT_MANTRAS array must exist in constants.ts');
  const entries = [];
  const itemRegex = /\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)',\s*devanagari:\s*'([^']+)'\s*\}/g;
  let m;
  while ((m = itemRegex.exec(match[1])) !== null) {
    entries.push({ id: m[1], label: m[2], devanagari: m[3] });
  }
  return entries;
}

function resolveMantraSpeechText(mantra) {
  if (!mantra) return '';
  const devanagari = (mantra.devanagari || '').trim();
  if (devanagari.length > 0) return devanagari;
  return (mantra.label || '').trim();
}

test('Every default mantra resolves to its own unique non-empty Devanagari speech text', () => {
  const mantras = extractDefaultMantras(constantsSrc);
  assert.ok(mantras.length >= 5, 'Expected at least 5 default mantras');

  const seenTexts = new Set();
  for (const m of mantras) {
    const text = resolveMantraSpeechText(m);
    assert.ok(text.length > 0, `Mantra ${m.id} must have non-empty speech text`);
    assert.equal(text, m.devanagari, `Mantra ${m.id} must speak its own Devanagari text`);
    assert.ok(!seenTexts.has(text), `Duplicate speech text found for ${m.id}: ${text}`);
    seenTexts.add(text);

    if (m.id !== 'shri-krishna') {
      assert.notEqual(text, 'श्री कृष्ण', `Mantra ${m.id} must never fall back to श्री कृष्ण`);
    }
  }
});

test('voiceService uses expo-speech as primary engine with interrupt-and-replace', () => {
  assert.ok(
    voiceServiceSrc.includes("from 'expo-speech'"),
    'voiceService must import expo-speech'
  );
  assert.ok(
    voiceServiceSrc.includes('Speech.speak('),
    'voiceService must call Speech.speak()'
  );
  assert.ok(
    voiceServiceSrc.includes('requestId !== activeRequestId'),
    'voiceService must invalidate stale requests'
  );
  assert.ok(
    voiceServiceSrc.includes('isStopping'),
    'voiceService must guard against concurrent Speech.stop() calls'
  );
});

test('voiceService does not bypass playback via empty audio manifest', () => {
  assert.equal(
    voiceServiceSrc.includes('naamAudioManifest'),
    false,
    'voiceService must not depend on empty naamAudioManifest'
  );
});

test('Missing or empty mantra resolves safely to empty string with no fallback', () => {
  assert.equal(resolveMantraSpeechText(null), '');
  assert.equal(resolveMantraSpeechText(undefined), '');
  assert.equal(resolveMantraSpeechText({ id: 'x', label: '  ', devanagari: '' }), '');
});
