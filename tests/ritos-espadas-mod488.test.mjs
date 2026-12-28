/** Mod 488 — habilidades das espadas: toda espada tem cena própria, o final visual cai junto com o dano e o estrago pega o grupo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CENAS, FINAL, OLHAR, canto } from '../ritos-espadas3d.js';
import { SwordRites, SWORD_RITES } from '../sword-rites3d.js';
import { SWORDS } from '../progression3d.js';
const ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('toda espada do jogo tem habilidade, cena e câmera próprias', () => {
  for (const id of Object.keys(SWORDS)) { assert.ok(SWORD_RITES[id], id + ' sem habilidade'); assert.ok(CENAS[id] > 2.5, id + ' sem cena'); assert.equal(OLHAR[id]?.length, 3, id + ' sem câmera'); }
});
test('o golpe final desenhado acontece no mesmo instante do dano mais forte', () => {
  for (const id of ['vigilia', 'quantum', 'celeste']) { const b = SWORD_RITES[id].beats, f = b.reduce((a, x) => x.k > a.k ? x : a); assert.equal(f.t, FINAL[id], id); assert.ok(f.r >= 6.5, id + ' final pequeno'); }
});
test('a espada do Chamado que cai também fere quem está em volta do alvo, e só quem está perto', () => {
  const hits = [], from = { x: 0, y: 0, z: 0 }, alvo = { id: 1, x: 0, y: 1, z: 3, alive: true, radius: .5, height: 1.8 };
  const others = [{ ...alvo, id: 2, x: 3 }, { ...alvo, id: 3, x: 14 }, { ...alvo, id: 4, x: -2, alive: false }];
  const r = new SwordRites({ hit: (d, id, tipo, meta) => { hits.push({ d, id, by: meta?.by, t: r.time }); return true; }, move: p => Object.assign(from, p), event: () => {}, pose: () => null });
  assert.ok(r.cast('prota', { mana: 999, yaw: 0, from, target: alvo }).ok);
  for (let i = 0; i < 240; i++) r.update(1 / 60, { from, target: alvo, others, sword: 'prota', yaw: 0 });
  const queda = hits.filter(h => h.by === 'rito'); assert.deepEqual(queda.map(h => h.id), [2]); assert.ok(queda[0].d > 0);
  assert.equal(hits.filter(h => h.id === 1).length, 16, 'os dezesseis cortes continuam no alvo');
});
test('as quatro espadas da dívida nascem em cantos diferentes, à mesma distância', () => {
  const p = [0, 1, 2, 3].map(n => canto(n, .7, 3.6)); for (const a of p) assert.ok(Math.abs(Math.hypot(a.x, a.z) - 3.6) < 1e-9);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z) > 5);
});
test('as cenas não criam luz nova, e o desenho antigo saiu', () => {
  assert.doesNotMatch(ler('ritos-espadas3d.js'), /new T\.(PointLight|SpotLight|DirectionalLight)/);
  assert.doesNotMatch(ler('mundo-3d-prototype.js'), /espadasFX\(\)\.rito\(/);
});
