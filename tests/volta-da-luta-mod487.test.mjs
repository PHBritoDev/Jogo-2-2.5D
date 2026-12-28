import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const js = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const i = js.indexOf('function voltaDaLuta('), corpo = js.slice(i, js.indexOf('\nfunction revealEncounter(', i));
/** Roda a conta de verdade: de onde o herói estava → para onde ele volta se cair. */
function volta(P, spot, { chao = true, parede = false } = {}) {
  return new Function('player', 'grounded', 'voo', 'playerBlockedAt', 'voidMode', 'voidSpec', `${corpo};return voltaDaLuta;`)({ position: P }, chao, { on: false }, () => parede, false, null)(spot);
}
const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
test('na arena do Ato V o herói volta para a arena, não para o outro lado do mapa', () => {
  const foe = { x: 526, z: 940 }, v = volta({ x: 520.5, y: 40, z: 940 }, foe);
  assert.ok(longe(v, foe) < 10, JSON.stringify(v));
});
test('em qualquer canto do mapa a volta fica perto do inimigo e a uns passos dele', () => {
  for (const [x, z] of [[0, -60], [-1228, -74], [566, -359], [3091, 863], [2500, 718]]) for (let a = 0; a < 6; a++) {
    const foe = { x, z }, v = volta({ x: x + Math.sin(a) * 3, y: 0, z: z + Math.cos(a) * 3 }, foe), d = longe(v, foe);
    assert.ok(d >= 6 && d < 10, `${x},${z}: ${d}`);
  }
});
test('com parede atrás, volta onde estava; longe ou no ar, volta perto do inimigo', () => {
  assert.deepEqual(volta({ x: 3, y: 0, z: 0 }, { x: 0, z: 0 }, { parede: true }), { x: 3, z: 0 });
  assert.deepEqual(volta({ x: 300, y: 0, z: 0 }, { x: 0, z: 900 }), { x: 0, z: 907.5 });
  assert.deepEqual(volta({ x: 3, y: 9, z: 0 }, { x: 0, z: 900 }, { chao: false }), { x: 0, z: 907.5 });
});
test('a conta antiga, que prendia o z em 12, não volta', () => { assert.ok(!js.includes('Math.min(12,spot.z+7.5)')); });
