import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONJUNTOS, CORES, CORTES, COR_DO_ROSTO, conjuntoDe, corteDe, bracoEm, aVista, enxugaCorpo, vesteHomem } from '../roupa-aldeao3d.js';
import { ELDORIA_NPC_VARIANTS, ELDORIA_HAIR_COLORS } from '../eldoria-meshy-npcs.js';
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE };
const glb = n => { const b = fs.readFileSync(new URL('../' + n, import.meta.url)); return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); };
const tris = (J, n) => J.accessors[J.meshes[J.nodes.find(x => x.name === n).mesh].primitives[0].indices].count / 3;

test('Mod 532: toda peça e todo corte pedidos existem no arquivo, e a pessoa vestida continua leve', () => {
  const R = glb('RoupaHomem.glb'), M = glb('SapatoMenino.glb'), C = glb('Cabelos.glb');
  // o corpo coberto (cerca de 7 mil triângulos) sai do desenho: a pessoa inteira fica abaixo de 14,5 mil
  for (const [n, k] of Object.entries(CONJUNTOS)) { const J = n === 'menino' ? M : R; let t = 0; for (const p of [...k.pecas, ...(k.chapeu ? [k.chapeu] : [])]) t += tris(J, p); assert.ok(t < 10300, n + ' ' + t); }
  for (const [k, L] of Object.entries(CORTES)) for (const c of L) assert.ok(tris(C, `${{ idosa: 'woman', idoso: 'man' }[k] || k}-${c}`) <= 7001, c);
  for (const v of Object.keys(ELDORIA_NPC_VARIANTS)) assert.ok(ELDORIA_HAIR_COLORS[COR_DO_ROSTO[v]], v);
});
test('Mod 532: ninguém vizinho sai igual e quem senta usa barra curta', () => {
  for (const s of ['woman', 'girl', 'man', 'boy']) for (let i = 0; i < 12; i++) assert.notEqual(corteDe(s, 'adult', i), corteDe(s, 'adult', i + 1));
  for (const p of ['sit', 'down']) for (const v of [null, 'Homem-Idoso', 'Homem-Ferreiro']) assert.equal(conjuntoDe(v, false, 3, p), 'sentado'); assert.equal(conjuntoDe('Homem-Idoso', true, 0, 'walk'), 'robe'); assert.equal(CORES.length, 8);
});
test('Mod 532: o corpo coberto sai do desenho; cabeça e mãos ficam', pula, () => {
  assert.ok(aVista(0, 1.6, .1, 1.8) && aVista(.56, 1, 0, 1.8) && !aVista(.1, 1.1, .1, 1.8) && !aVista(.13, .4, 0, 1.8)); assert.ok(bracoEm(.36, 1.187, -.045) >= .99 && bracoEm(-.531, 1.03, 0) > 1.9 && bracoEm(.13, .4, 0) === 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.6, .1, .02, 1.6, .1, 0, 1.62, .1, 0, 1, .1, .02, 1, .1, 0, 1.02, .1], 3)); g.setIndex([0, 1, 2, 3, 4, 5]); assert.equal(enxugaCorpo(THREE, g, { manga: 1.8 }).index.count, 3); assert.equal(g.index.count, 6, 'o corpo guardado não muda');
  assert.equal(vesteHomem(THREE, { skeleton: { bones: [] } }, new Map()), null, 'sem a peça, fica como estava');
});
