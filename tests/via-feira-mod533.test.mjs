import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MARKET_STALLS } from '../coliseum-build3d.js';
import { TOMBS, TOMB_FILLERS } from '../via-contratados3d.js';
import { geoArvore, TIPOS } from '../arvores-via3d.js';
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE }, le = n => fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const glb = n => { const b = fs.readFileSync(new URL('../' + n, import.meta.url)); const J = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), T = {}; for (const x of J.nodes) if (x.mesh != null) T[x.name] = J.meshes[x.mesh].primitives.reduce((a, p) => a + J.accessors[p.indices].count / 3, 0); return { T, kb: b.length / 1024 }; };

test('Mod 533: cada barraca tem a mercadoria do seu dono e a feira inteira cabe no celular', () => {
  const { T, kb } = glb('FeiraKit.glb'); let t = 0; for (const s of MARKET_STALLS) { assert.ok(T[s.goods] > 3000, s.goods); t += T.Barraca + T[s.goods]; } assert.ok(t < 200000, 'feira ' + t); assert.ok(kb < 3600, 'arquivo ' + kb);
});
test('Mod 533: a Via usa as peças modeladas e nenhum lugar ficou sem peça', () => {
  const { T, kb } = glb('ViaKit.glb'), s = le('via-contratados3d.js'); for (const n of ['Edito', 'Escola', 'Muro', 'Carroca', 'Mesa', 'Poste', 'MesaEditor', ...[...TOMBS, ...TOMB_FILLERS].map(t => t.kind)]) assert.ok(T[n] > 300, n); assert.ok(kb < 4400, 'arquivo ' + kb);
  assert.doesNotMatch(s, /tombGeo|IcosahedronGeometry\(1\.5|ConeGeometry\(\.85/, 'blocos lisos antigos saíram'); assert.match(le('mundo-3d-prototype.js'), /ViaKit\.glb[^\n]{0,60}w\.vesteKit/);
});
test('Mod 533: árvores com folha solta, mais leves no celular', pula, () => {
  for (const k of Object.keys(TIPOS).filter(k => k !== 'acacia')) { const g = geoArvore(THREE, k), l = geoArvore(THREE, k, true); assert.ok(l.index.count < g.index.count, k); assert.ok(g.index.count / 3 < 900, k + ' ' + g.index.count / 3); for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y < .1, k + ' toca o chão'); }
});
