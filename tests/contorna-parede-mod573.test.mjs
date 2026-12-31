import test from 'node:test'; import assert from 'node:assert/strict';
import { achaRota, retaLivre, guia } from '../contorna-parede3d.js';
import { Enemy1Squad } from '../enemy1-squad3d.js';
const caixa = (x0, x1, z0, z1) => (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
const U = (x, z) => caixa(-6, 6, 4, 5)(x, z) || caixa(-6, -5, -3, 5)(x, z) || caixa(5, 6, -3, 5)(x, z);
test('com a reta livre não há volta', () => { assert.ok(retaLivre(() => false, 0, 0, 0, 10)); assert.equal(guia({ x: 0, z: 0 }, 0, 10, 1, .02, () => false, { livre: 1 }, true), null); });
test('acha a saída de um beco em U e nenhum trecho cruza a parede', () => {
  const R = achaRota(U, 0, 0, 0, 10); assert.ok(R.chegou); let p = { x: 0, z: 0 };
  for (const q of R) { assert.ok(retaLivre(U, p.x, p.z, q.x, q.z)); p = q; } assert.ok(Math.hypot(p.x, p.z - 10) < 1.2);
});
test('alvo trancado: chega o mais perto que dá, sem travar', () => { const R = achaRota((x, z) => Math.abs(Math.hypot(x, z - 8) - 3) < .6, 0, 0, 0, 8, { nos: 600 }); assert.ok(R === null || !R.chegou); });
for (const [nome, parede, tempo] of [['casa comprida', caixa(-7, 7, 4, 7), 14], ['beco em U', U, 16], ['cerca fina', caixa(-9, 9, 5, 5.3), 14]]) test('o bandido dá a volta: ' + nome, () => {
  const s = new Enemy1Squad({ blocked: parede, los: (a, b, c, d) => retaLivre(parede, a, b, c, d), seed: 5 }); s.spawn([{ x: 0, z: 1, kind: 'common' }, { x: 1.5, z: 0, kind: 'common' }]);
  const alvo = { id: 'hero', x: 0, z: 11, y: 0, radius: .4, alive: true, priority: 1 }; s.setTargets([alvo]);
  let chegou = false; for (let i = 0; i < tempo * 60 && !chegou; i++) { s.update(1 / 60); for (const a of s.actors) assert.ok(!parede(a.x, a.z)); chegou = s.actors.some(a => retaLivre(parede, a.x, a.z, alvo.x, alvo.z) && Math.hypot(a.x - alvo.x, a.z - alvo.z) < 7); }
  assert.ok(chegou, JSON.stringify(s.actors.map(a => [a.x, a.z, a.intent.mode])));
});
test('empurrado para dentro de uma casa: sai dela', () => {
  const casa = caixa(-3, 3, -3, 3), s = new Enemy1Squad({ blocked: casa, los: () => true, seed: 3 }); s.spawn([{ x: 1, z: .5, kind: 'common' }]); s.setTargets([{ id: 'hero', x: 0, z: 12, y: 0, radius: .4, alive: true, priority: 1 }]);
  for (let i = 0; i < 240; i++) s.update(1 / 60); assert.ok(!casa(s.actors[0].x, s.actors[0].z));
});
