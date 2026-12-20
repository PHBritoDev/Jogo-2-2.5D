import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { buildTerrainArrays, buildTerrainPatch } from '../world3d-terrain.js';
import { cartasQuery } from '../estrada-cartas3d.js';
import { vestirMontanha } from '../montanha-viva3d.js';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const relevo = { height: (x, z) => Math.sin(x * .11) * 6 + Math.cos(z * .17) * 9 + x * .05 };
const RET = { x0: 20, x1: 60, z0: 40, z1: 130 }, CEL = 2;
const nos = (() => { const n = Math.ceil((RET.z1 - RET.z0) / CEL), d = (RET.z1 - RET.z0) / n, k = []; for (let i = 0; i < n; i += 3) k.push(RET.z0 + i * d); k.push(RET.z1); return k; })();
/** Maior distância vertical entre a borda do retalho e a reta da malha vizinha entre duas linhas comuns. */
function fresta(snapZ) {
  const p = buildTerrainPatch(relevo, { ...RET, cell: CEL, skirt: 4, snapZ }).positions; let pior = 0;
  for (let i = 0; i < p.length; i += 3) {
    if (Math.abs(p[i] - RET.x0) > 1e-4 && Math.abs(p[i] - RET.x1) > 1e-4) continue;
    const z = p[i + 2]; let q = 0; while (q < nos.length - 2 && nos[q + 1] < z) q++;
    const t = (z - nos[q]) / (nos[q + 1] - nos[q]), a = relevo.height(p[i], nos[q]), b = relevo.height(p[i], nos[q + 1]), reta = a + (b - a) * t;
    const d = Math.abs(p[i + 1] - reta); if (d < 3) pior = Math.max(pior, d); // a saia desce 4 m e não conta
  }
  return pior;
}

test('Mod 461 (B12): a borda do prado encosta na malha vizinha sem fresta', () => {
  assert.ok(fresta(null) > .05, 'sem o ajuste a fresta existe (é o defeito antigo)');
  assert.ok(fresta(nos) < 1e-3, 'com o ajuste a borda segue a mesma reta');
});

test('a malha grossa ganha as mesmas linhas do retalho', () => {
  const m = buildTerrainArrays(relevo, { cx: 0, cz: 0, fineHalf: 40, fineHalfZ: 40, fineCell: 2, outerSteps: 20, zKnots: nos }), zs = new Set();
  for (let i = 2; i < m.positions.length; i += 3) zs.add(+m.positions[i].toFixed(3));
  for (const z of nos) assert.ok(zs.has(+z.toFixed(3)), 'linha ' + z);
  assert.ok([...m.positions].every(Number.isFinite));
  const mundo = ler('mundo-3d-prototype.js'); assert.match(mundo, /zKnots:terrainPatchKnots/); assert.match(mundo, /snapZ:terrainPatchKnots/);
});

test('a serra da Estrada das Cartas não fecha o vale do Teren', () => {
  for (const [x, z] of [[60, 220], [60, 260], [0, 290], [140, 240]]) { const q = cartasQuery(x, z); assert.ok(!q || q.W < .02, x + ',' + z + ' W=' + (q && q.W)); }
});

test('grama e rocha entram no material sem perder o que já estava nele', () => {
  class Tex { constructor() { this.wrapS = 0; } } const T = { DataTexture: Tex, TextureLoader: class { load() {} }, RepeatWrapping: 1, NoColorSpace: '' };
  let antes = 0; const m = { userData: {}, onBeforeCompile() { antes++; }, customProgramCacheKey: () => 'base' };
  vestirMontanha(T, m, { low: false });
  const sh = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <worldpos_vertex>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <map_fragment>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>' };
  m.onBeforeCompile(sh, {});
  assert.equal(antes, 1, 'o ajuste anterior do material continua valendo'); assert.ok(sh.uniforms.uMvMapa && sh.uniforms.uMvMusgo && sh.uniforms.uMvPropria);
  assert.match(sh.fragmentShader, /uMvMapa/); assert.match(sh.vertexShader, /vMvP/); assert.notEqual(m.customProgramCacheKey(), 'base');
  const arq = new URL('../assets/montanha-viva.webp', import.meta.url); assert.ok(existsSync(arq)); assert.ok(statSync(arq).size < 120000);
});

test('nada do Ato I fica no ar: tronco, sebes e pedras do oratório', () => {
  assert.match(ler('mundo-3d-prototype.js'), /fallenLog\.position\.set\(-2\.5,\.14,/);
  assert.match(ler('eldoria-city-dressing.js'), /groundHeightAt\(h\.x, h\.z\) - h\.s \* \.16/);
  assert.match(ler('hill-oratory3d.js'), /groundHeightAt\(ORATORY\.x \+ px \* co/);
});
