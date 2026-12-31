import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const colorsPath = path.resolve(__dirname, '../src/theme/colors.ts');
const artworkPath = path.resolve(__dirname, '../src/components/jap/ThemeArtworkBackdrop.tsx');

const APPROVED_NAMES = [
  'Vrindavan Ivory',
  'Radha Pink',
  'Krishna Blue',
  'Temple Saffron',
  'Vrindavan Green',
  'Radha Lavender',
  'Sandhya Dark',
  'Golden Sunrise',
  'Lotus White',
  'Rose Garden',
  'Sandalwood',
  'Royal Darshan',
  'Monsoon Vrindavan',
  'Peach Serenity',
  'Shree Dham',
];

const APPROVED_IDS = [
  'vrindavan_ivory',
  'radha_pink',
  'krishna_blue',
  'temple_saffron',
  'vrindavan_green',
  'radha_lavender',
  'sandhya_dark',
  'golden_sunrise',
  'lotus_white',
  'rose_garden',
  'sandalwood',
  'royal_darshan',
  'monsoon_vrindavan',
  'peach_serenity',
  'shree_dham',
];

test('Strict 15-theme lock: exact count, IDs, names, and no duplicates or extras', () => {
  const source = fs.readFileSync(colorsPath, 'utf8');

  const nameMatches = [...source.matchAll(/^\s*name:\s*'([^']+)'/gm)].map((m) => m[1]);
  assert.equal(nameMatches.length, 15, `Expected 15 theme names, found ${nameMatches.length}`);
  assert.deepEqual(nameMatches, APPROVED_NAMES);

  const idsBlockMatch = source.match(/export const THEME_IDS: ThemeId\[\] = \[([\s\S]*?)\];/);
  assert.ok(idsBlockMatch, 'THEME_IDS array must be exported');
  const ids = [...idsBlockMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.equal(ids.length, 15, `Expected 15 THEME_IDS entries, found ${ids.length}`);
  assert.equal(new Set(ids).size, 15, 'THEME_IDS must contain no duplicates');
  assert.deepEqual(ids, APPROVED_IDS);
});

test('All 15 approved themes map directly to valid local JPEG assets with zero SVG fallback', () => {
  const source = fs.readFileSync(artworkPath, 'utf8');

  assert.equal(source.includes('react-native-svg'), false, 'SVG fallback must be removed');

  const imgBlockMatch = source.match(/const THEME_IMAGES[\s\S]*?= \{([\s\S]*?)\};/);
  assert.ok(imgBlockMatch, 'THEME_IMAGES map must exist');
  const entries = [...imgBlockMatch[1].matchAll(/^\s*([a-z_]+):\s*require\('([^']+)'\)/gm)].map(
    (m) => ({ id: m[1], reqPath: m[2] })
  );

  assert.equal(entries.length, 15, `Expected 15 THEME_IMAGES entries, found ${entries.length}`);
  assert.deepEqual(
    entries.map((e) => e.id),
    APPROVED_IDS
  );

  for (const entry of entries) {
    const resolved = path.resolve(path.dirname(artworkPath), entry.reqPath);
    assert.ok(fs.existsSync(resolved), `Missing image asset for ${entry.id}: ${resolved}`);
    const buf = fs.readFileSync(resolved);
    assert.ok(buf.length > 0, `Image asset is zero-byte: ${resolved}`);
    // Verify JPEG magic header FF D8 FF
    assert.equal(buf[0], 0xff, `Invalid JPEG header byte 0 for ${entry.id}`);
    assert.equal(buf[1], 0xd8, `Invalid JPEG header byte 1 for ${entry.id}`);
    assert.equal(buf[2], 0xff, `Invalid JPEG header byte 2 for ${entry.id}`);
  }
});
