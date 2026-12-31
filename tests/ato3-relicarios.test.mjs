// MOD 394 — relicários do fim dos desvios do Ato III.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAKURA_RELICS, nearestRelic, RELIC_OPEN_R } from '../sakura-relics3d.js';
import { DETOURS, TRAIL_SITES, sampleRoad, roadBlocked } from '../sakura-route3d.js';

test('um relicário por desvio, com moedas e fragmento de história', () => {
  assert.equal(SAKURA_RELICS.length, DETOURS.length);
  for (const r of SAKURA_RELICS) {
    assert.ok(r.coins >= 160 && r.coins <= 240, r.name);
    assert.ok(r.line.length > 40, r.name);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.z));
  }
  assert.equal(new Set(SAKURA_RELICS.map(r => r.id)).size, SAKURA_RELICS.length);
});

test('relicário fica na clareira do marco, fora do marco e alcançável', () => {
  SAKURA_RELICS.forEach((r, i) => {
    const s = TRAIL_SITES[i], d = Math.hypot(r.x - s.x, r.z - s.z);
    assert.ok(d >= 4.4 && d <= 6.6, `${r.name}: ${d.toFixed(2)} m do marco`);
    assert.equal(roadBlocked(r.x, r.z, sampleRoad(r.x, r.z)), false, `${r.name}: chão livre`);
  });
});

test('abre só encostando', () => {
  const r = SAKURA_RELICS[0];
  assert.ok(nearestRelic(r.x + .5, r.z).d < RELIC_OPEN_R);
  assert.ok(nearestRelic(r.x + 5, r.z).d > RELIC_OPEN_R);
});

test('integração: recompensa única gravada por aparelho', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(world, /localStorage\.setItem\(RELIC_STORE\+r\.id,'1'\)/);
  assert.match(world, /if\(sakuraWorld\)updateSakuraRelics\(dt,now,P\);/);
});
