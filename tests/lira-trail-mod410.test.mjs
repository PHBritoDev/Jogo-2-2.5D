import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIRA_CLUES, liraTrailActive, nearestLiraClue, loadLiraTrail, saveLiraTrail, LIRA_TRAIL_KEY } from '../lira-trail3d.js';

test('cinco rastros distintos, com fala própria e sem texto genérico', () => {
  assert.equal(LIRA_CLUES.length, 5);
  assert.equal(new Set(LIRA_CLUES.map(c => c.id)).size, 5);
  for (const c of LIRA_CLUES) { assert.ok(c.line.length > 30); assert.ok(Number.isFinite(c.x) && Number.isFinite(c.z)); }
  assert.match(LIRA_CLUES.at(-1).line, /caverna da encosta/);
});
test('só aparecem no Ato I a partir do caminho para a vila', () => {
  assert.equal(liraTrailActive(0), false); assert.equal(liraTrailActive(1), true);
  assert.equal(liraTrailActive(8), true); assert.equal(liraTrailActive(9), false);
});
test('pega a pista mais próxima ainda não achada', () => {
  const c = LIRA_CLUES[2], found = new Set();
  assert.equal(nearestLiraClue(c.x + .5, c.z, found).id, c.id);
  found.add(c.id); assert.equal(nearestLiraClue(c.x + .5, c.z, found), null);
});
test('salva e carrega só ids válidos', () => {
  const m = new Map(), st = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  saveLiraTrail(st, new Set(['fita', 'boneca']));
  assert.deepEqual([...loadLiraTrail(st)].sort(), ['boneca', 'fita']);
  m.set(LIRA_TRAIL_KEY, '["xx","fita"]'); assert.deepEqual([...loadLiraTrail(st)], ['fita']);
  m.set(LIRA_TRAIL_KEY, '{quebrado'); assert.equal(loadLiraTrail(st).size, 0);
});
test('o mundo verifica os rastros no laço principal', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /checkVigiaRuin\(now\);checkLiraTrail\(now\);/);
});
