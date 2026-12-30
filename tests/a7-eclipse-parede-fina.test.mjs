import test from 'node:test';
import assert from 'node:assert/strict';
import { createEclipseSword } from '../vorgazhek-eclipse-sword3d.js';

const ground = () => 0;
/** Parede de 1 cm. O passo de 30 m/s a 30 fps (1 m) não cai em cima dela. */
const thin = (_x, z) => z > 4 && z < 4.01;

function fly(blocked, dt, heroZ) {
  const es = createEclipseSword({ ground, blocked }).start();
  const hero = { x: 0, y: 0, z: heroZ, vx: 0, vz: 0, iframes: false };
  const ctx = { from: { x: 0, y: 1.2, z: 0 }, boss: { x: 0, y: 0, z: 0 } };
  const ev = [];
  for (let i = 0; i < 800 && !es.st.impact && !es.done; i++) ev.push(...es.step(dt, hero, ctx));
  return ev;
}

test('A7: Eclipse da Dívida para na parede de 1 cm e não fere quem está atrás', () => {
  for (const dt of [1 / 60, 1 / 30, 1 / 10]) {
    const behind = fly(thin, dt, 6);
    assert.equal(behind.filter(e => e.type === 'hit').length, 0, 'dt ' + dt + ' feriu atrás da parede');
    const imp = behind.find(e => e.type === 'impact');
    assert.equal(imp && imp.kind, 'wall', 'dt ' + dt);
    assert.ok(imp.z > 3.5 && imp.z <= 4, 'impacto do lado de cá, z=' + imp.z + ' dt=' + dt);
  }
});

test('A7: Eclipse da Dívida ainda acerta quem está na frente, sem parede', () => {
  const open = fly(() => false, 1 / 30, 6);
  assert.equal(open.filter(e => e.type === 'hit').length, 1);
  assert.equal(open.find(e => e.type === 'impact').kind, 'hero');
});

test('A7: Eclipse da Dívida ainda acerta quem está antes da parede', () => {
  const front = fly(thin, 1 / 30, 2.2);
  assert.equal(front.filter(e => e.type === 'hit').length, 1);
  assert.equal(front.find(e => e.type === 'impact').kind, 'hero');
});
