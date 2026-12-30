import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ESTOUROS, CORES } from '../energia3d.js';
const T = await import((process.env.COMBAT_THREE_DIR ? process.env.COMBAT_THREE_DIR + '/build/three.module.js' : 'three')).catch(() => null);
test('cada poder do herói tem estouro próprio, com cor que existe', () => {
  for (const id of ['magic', 'magic2', 'magic3', 'skill_x_rupture', 'skill_twin_portals', 'skill_judgment_dragon', 'skill_storm_eye', 'ultimate']) assert.ok(ESTOUROS[id], id);
  for (const [id, e] of Object.entries(ESTOUROS)) { assert.ok(CORES[e.cor], id); if (e.cor2) assert.ok(CORES[e.cor2], id); }
  const d = Object.values(ESTOUROS).map(e => [e.cor, e.cor2, e.pontas, e.gira, e.corpo].join()); assert.equal(new Set(d).size, d.length);
});
test('os poderes pedem a energia e não a nuvem antiga', () => {
  for (const f of ['celestial-phoenix', 'celestial-starfall', 'skill-judgment-dragon', 'skill-storm-eye', 'skill-twin-portals', 'skill-x-rupture', 'prota-blackhole']) for (const l of fs.readFileSync(new URL(`../${f}-vfx3d.js`, import.meta.url), 'utf8').match(/nova\.explode\(\{[^}]*\}/g)) assert.match(l, /energia:/, f);
});
test('estoura, anda e se apaga sem criar peça nova; a bola não engole a câmera', { skip: !T }, async () => {
  const { criaEnergia } = await import('../energia3d.js'), cena = new T.Scene(), E = criaEnergia(T, cena, { vagas: 3 }); let n = 0; cena.traverse(() => n++);
  const camera = { position: new T.Vector3(0, 1, 6) }; for (let i = 0; i < 9; i++) E.estoura(0, 0, { tipo: 'ultimate', raio: 26, y: 1 }); assert.equal(E.vivos, 3);
  for (let i = 0; i < 20; i++) E.tick(1 / 60, 1, camera); cena.traverse(o => { if (o.material?.uniforms?.rasga && o.parent.visible) assert.ok(o.material.uniforms.raio.value < 3.2); });
  for (let i = 0; i < 400; i++) E.tick(1 / 60, 1, camera); assert.equal(E.vivos, 0); let m = 0; cena.traverse(() => m++); assert.equal(m, n); E.estoura(NaN, 0); assert.equal(E.vivos, 0);
});
