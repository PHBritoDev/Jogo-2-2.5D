// Mod 380 — NPCs das cidades: cabelo do Mod 553; corpo acompanha o olhar para o herói; vendedor vigiando a estrada sem a pose de luta.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const fac = fs.readFileSync(new URL('eldoria-meshy-npcs.js', R), 'utf8'), life = fs.readFileSync(new URL('eldoria-npc-life.js', R), 'utf8');
const { createVillagerBrain, VILLAGER_PROFILES } = await import(new URL('eldoria-npc-life.js', R));

test('cabelo: vem modelado para o corpo e segue os ossos, sem medir pose em jogo (Mod 553)', () => {
  const hair = fs.readFileSync(new URL('cabelo-aldeao3d.js', R), 'utf8'); assert.match(fac, /vesteCabelo\(THREE,corpo,cena,/); assert.match(hair, /SkinnedMesh/);
  assert.doesNotMatch(fac, /restorePose|F\.head\.attach/);
});

test('olhar: corpo gira junto (limitado) e vigiar a estrada não usa a pose de luta', () => {
  assert.match(life, /const off = it\.look && !it\.turn/); assert.match(life, /-1\.1, 1\.1\)/);
  if (createVillagerBrain && VILLAGER_PROFILES.teo) {
    const b = createVillagerBrain('teo', 3); let seen = new Set();
    for (let i = 0; i < 4000; i++) { const it = b.update(1 / 30, { heroDist: 30, heroAngle: 0 }); if (it.state === 'watchRoad') seen.add(it.clip); }
    assert.ok(seen.size > 0, 'chegou a vigiar a estrada'); assert.ok(!seen.has('alert'), 'vigiar a estrada não usa Alert');
  }
});
