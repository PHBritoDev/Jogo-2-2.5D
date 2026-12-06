// MOD 394 — Ato IV (clima da torre), Ato V (coliseu novo + feira) e Ato VI (deserto profundo).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEEP, DEEP_ARRIVAL, DEEP_PATH, DEEP_SITES, DEEP_EVENTS, inDeep, deepHeight, deepBoundary } from '../desert-deep3d.js';
import { DESERT_GATE, DESERT_GATE_REGION, DESERT_PASS, inDesert } from '../desert3d.js';
import { MARKET_STALLS, stallPlace } from '../coliseum-build3d.js';
import { COLOSSEUM } from '../coliseum3d.js';
import { MEMORIAL, FLOOR_ECHOES, towerProximity } from '../act4-approach3d.js';
import { TOWER } from '../tower3d.js';

const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('deserto profundo: chegada, rota e cenas ficam dentro, andáveis e com chão finito', () => {
  assert.ok(inDeep(DEEP_ARRIVAL.x, DEEP_ARRIVAL.z));
  for (const [x, z] of DEEP_PATH) { assert.ok(inDeep(x, z), `${x},${z}`); assert.ok(deepBoundary(x, z) <= 45, `rota livre em ${x},${z}`); assert.ok(Number.isFinite(deepHeight(x, z))); }
  for (const k of ['statue']) assert.ok(inDeep(DEEP_SITES[k].x, DEEP_SITES[k].z));
  assert.ok(DEEP_EVENTS.length >= 5 && new Set(DEEP_EVENTS.map(e => e.id)).size === DEEP_EVENTS.length);
  assert.ok(deepBoundary(DEEP.x0 + 2, (DEEP.z0 + DEEP.z1) / 2) > 45, 'borda bloqueia');
  assert.equal(inDesert(DEEP_ARRIVAL.x, DEEP_ARRIVAL.z), true);
  assert.ok(Math.abs(DESERT_GATE.x - DESERT_GATE_REGION.cx) < DESERT_GATE_REGION.hx && Math.abs(DESERT_GATE.z - DESERT_GATE_REGION.cz) < DESERT_GATE_REGION.hz + 6, 'portão no vale');
  assert.ok(DESERT_PASS.length >= 3);
});

test('feira do coliseu: barracas fora da estrada, sem sobrepor umas às outras nem o coliseu', () => {
  const P = MARKET_STALLS.map(s => ({ s, p: stallPlace(s) }));
  for (const { s, p } of P) {
    assert.ok(Math.hypot(p.x - COLOSSEUM.center.x, p.z - COLOSSEUM.center.z) > COLOSSEUM.wall + 4, s.id);
    assert.ok(Math.hypot(p.talkX - p.x, p.talkZ - p.z) > 2.5, `${s.id}: ponto de conversa fora da barraca`);
    assert.ok(s.line.length > 30 && s.vendor);
  }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) assert.ok(Math.hypot(P[i].p.x - P[j].p.x, P[i].p.z - P[j].p.z) > 4.6, `${P[i].s.id}×${P[j].s.id}`);
  assert.match(world, /function talkToStall\(st\)[^\n]*openShop\(\)/);
});

test('Ato IV: memorial fora do topo da torre, um eco por piso, clima cresce perto da torre', () => {
  assert.ok(Math.hypot(MEMORIAL.x - TOWER.base.x, MEMORIAL.z - TOWER.base.z) > TOWER.radius + 10);
  for (let n = 1; n <= 7; n++) assert.ok(FLOOR_ECHOES[n] && FLOOR_ECHOES[n].text.length > 30, `piso ${n}`);
  assert.equal(towerProximity(TOWER.base.x, TOWER.base.z), 1);
  assert.equal(towerProximity(TOWER.base.x + 400, TOWER.base.z), 0);
  assert.match(world, /regionTarget\.torre=typeof towerMood==='function'\?towerMood\(\):0/);
  assert.match(world, /function towerMood\(\)\{if\(questStep<ACT4N\.road\|\|questStep>ACT4N\.boss/);
});
