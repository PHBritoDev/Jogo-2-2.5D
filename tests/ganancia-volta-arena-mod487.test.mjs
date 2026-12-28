import test from 'node:test';
import assert from 'node:assert/strict';
import { gkVoltaArena } from '../greed-boss3d.js';
const sq = { blocked: (x, z) => Math.hypot(x, z) > 40, ground: () => 0 };
test('pousou do lado de fora da arena: volta para onde o herói alcança', () => {
  const a = { x: 15, y: 0, z: 36, airY: 0, act: null }; gkVoltaArena(sq, a, .016); a.x = 20.3; a.z = 49.9;
  for (let i = 0; i < 90; i++) gkVoltaArena(sq, a, .016);
  assert.ok(!sq.blocked(a.x, a.z), `${a.x},${a.z}`);
});
test('sem ponto guardado, volta na direção do herói', () => {
  const a = { x: 20.3, y: 0, z: 49.9, airY: 0, act: null };
  for (let i = 0; i < 120; i++) gkVoltaArena(sq, a, .016, { x: 15, z: 36 });
  assert.ok(!sq.blocked(a.x, a.z));
});
test('pendurada no teto ou indo para a parede ela continua podendo estar fora', () => {
  for (const stage of ['toCeil', 'hang', 'rupBrace', 'rupDive', 'toWall', 'wallPerch', 'drop']) {
    const a = { x: 20, y: 9, z: 49, airY: 9, act: { type: 'gkFly', stage }, gkDentro: { x: 10, z: 10 } };
    assert.equal(gkVoltaArena(sq, a, .016), false); assert.equal(a.x, 20); assert.equal(a.z, 49);
  }
});
test('dentro da arena nada muda', () => { const a = { x: 3, y: 0, z: 4, airY: 0, act: null }; assert.equal(gkVoltaArena(sq, a, .016), false); assert.equal(a.x, 3); });
