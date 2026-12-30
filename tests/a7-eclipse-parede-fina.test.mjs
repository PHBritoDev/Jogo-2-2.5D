import test from 'node:test';
import assert from 'node:assert/strict';
import { createEclipseSword, ECLIPSE } from '../vorgazhek-eclipse-sword3d.js';
import { PROJECTILE_WALL_SAMPLE_STEP } from '../projectile-occlusion3d.js';

const thin = (x) => x > 3 && x < 3.01;

test('A7 Eclipse: corte a 30 m/s para na parede de 1 cm e não fere quem está atrás', () => {
  const hits = [];
  const sword = createEclipseSword({
    ground: () => 0,
    blocked: thin,
    wallBlocked: thin,
    dmg: 22
  });
  sword.start();
  const st = sword.st;
  st.phase = 'release';
  st.pt = ECLIPSE.windup;
  st.t = ECLIPSE.windup;
  const heroBehind = { x: 3.4, y: 0, z: 0, vx: 0, vz: 0, iframes: 0 };
  const boss = { x: 0, y: 0, z: 0 };
  const from = { x: 2.5, y: 1.2, z: 0 };
  let wall = false;
  for (let i = 0; i < 30; i++) {
    const ev = sword.step(1 / 60, heroBehind, { from, boss });
    for (const e of ev) {
      if (e.type === 'hit') hits.push(e);
      if (e.type === 'impact' && e.kind === 'wall') wall = true;
    }
    if (sword.st.impact) break;
  }
  assert.equal(hits.length, 0, 'não fere atrás da parede');
  assert.ok(wall, 'impact kind=wall');
  assert.ok(sword.st.impact.x < 3.01 && sword.st.impact.x >= 2.9, `impacto em ${sword.st.impact.x}`);
});

test('A7 Eclipse: sem parede o herói na frente ainda leva o corte', () => {
  const hits = [];
  const sword = createEclipseSword({
    ground: () => 0,
    blocked: () => false,
    dmg: 22
  });
  sword.start();
  sword.st.phase = 'release';
  sword.st.pt = ECLIPSE.windup;
  sword.st.t = ECLIPSE.windup;
  const hero = { x: 2.7, y: 0, z: 0, vx: 0, vz: 0, iframes: 0 };
  for (let i = 0; i < 20; i++) {
    const ev = sword.step(1 / 60, hero, { from: { x: 2.0, y: 1.2, z: 0 }, boss: { x: 0, y: 0, z: 0 } });
    for (const e of ev) if (e.type === 'hit') hits.push(e);
    if (sword.st.impact) break;
  }
  assert.equal(hits.length, 1);
  assert.equal(hits[0].dmg, 22);
});

test('A7 Eclipse: source usa PROJECTILE_WALL_SAMPLE_STEP', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../vorgazhek-eclipse-sword3d.js', import.meta.url), 'utf8');
  assert.match(src, /PROJECTILE_WALL_SAMPLE_STEP/);
  assert.match(src, /wallBlocked \|\| blocked/);
});
