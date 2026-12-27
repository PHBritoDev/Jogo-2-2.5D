import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { deslize, BORDA_VALE } from '../passo-heroi.js';
import * as J from '../jornada3d.js';
import * as C from '../estrada-cartas3d.js';
import * as V from '../via-contratados3d.js';
import * as R from '../rio-vendido3d.js';
const graus = (dh, d) => Math.atan2(dh, d) * 180 / Math.PI;

/** Anda da estrada para os dois lados até ser parado e mede a subida nos 6 m seguintes. */
function bordas(rota, preso, alt, max = 140) {
  const out = []; for (let i = 1; i < rota.length; i++) { const a = rota[i - 1], b = rota[i], d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d;
    for (let s = 0; s < d; s += 14) for (const l of [-1, 1]) { const P = r => [a.x + ux * s - uz * l * r, a.z + uz * s + ux * l * r]; let r = 0; while (r < max && !preso(...P(r))) r += .5; if (r >= max || r < 2 || !Number.isFinite(alt(...P(r + 5)))) continue; out.push(graus(alt(...P(r + 5)) - alt(...P(r - 1)), 6)); } }
  return out; }
const suaves = v => v.filter(g => g < 32).length / v.length;

test('onde o herói para, existe uma encosta que dá para ver (nada de parede no plano)', () => {
  const vale = q => (x, z) => { const p = q(x, z); return !p || p.d >= p.hw + BORDA_VALE; };
  const casos = { jornada: bordas(J.ROUTE.map(([x, z]) => ({ x, z })), (x, z) => J.journeyBlocked(x, z, J.journeyHeight(x, z) || 0), (x, z) => J.journeyHeight(x, z) ?? 0),
    cartas: bordas(C.CARTAS_ROUTE, vale(C.cartasQuery), (x, z) => C.cartasGround(x, z)), via: bordas(V.VIA_ROUTE, vale(V.viaQuery), (x, z) => V.viaGround(x, z) ?? 0), rio: bordas(R.RIO_ROUTE, vale(R.rioQuery), (x, z) => R.rioQuery(x, z) ? R.rioGround(x, z) : NaN) }; // NaN: já é o deserto profundo (outra área)
  for (const [k, v] of Object.entries(casos)) { assert.ok(v.length > 80, k); assert.ok(suaves(v) < .06, k + ': ' + (100 * suaves(v)).toFixed(0) + '% da borda é suave'); }
});
test('jogo e módulos usam o mesmo limite', () => {
  const m = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'); assert.ok(!/\.hw\+2\b/.test(m)); assert.ok(m.split('hw+BORDA_VALE').length - 1 >= 7); assert.match(m, /deslize\(nextX-px0,nextZ-pz0/);
});
test('desliza rente à borda na diagonal e para quando empurra de frente', () => {
  const muro = n => (x, z) => x * n[0] + z * n[1] < .001, k = Math.SQRT1_2; // parede com normal n: só passa quem não avança contra ela
  const d = deslize(1, 0, muro([k, k])); assert.ok(d && Math.hypot(d.x, d.z) > .5, 'parede a 45°'); assert.ok(d.x * k + d.z * k < .01);
  assert.equal(deslize(1, 0, muro([1, 0])), null, 'de frente'); assert.equal(deslize(1, 0, () => false), null, 'encurralado');
  const r = deslize(1, 0, muro([.3, .954])); assert.ok(r && Math.hypot(r.x, r.z) > .85, 'quase paralelo: quase não perde velocidade');
});
test('nenhuma partícula do cenário é um quadrado chapado', () => {
  for (const f of ['rio-vendido3d.js', 'desert-deep3d.js', 'dimension-arenas3d.js', 'hero-traversal3d.js', 'cinzas3d.js', 'greed-abyss3d.js', 'mundo-3d-prototype.js']) { const s = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    for (const m of s.matchAll(/new (?:THREE|T)\.PointsMaterial\(\{([^}]*)/g)) { const t = Number((m[1].match(/[ ,{]size: ?(?:blending \? )?([\d.]+)/) || [])[1] || 0); if (/sizeAttenuation: ?false/.test(m[1]) || t < .06) continue; assert.ok(/map/.test(m[1]), f + ': ' + m[1].slice(0, 90)); } }
});
let THREE = null; for (const d of [process.env.COMBAT_THREE_DIR, new URL('../node_modules/three', import.meta.url).href]) { if (THREE || !d) continue; try { THREE = await import((/^file:/.test(d) ? d : 'file://' + d) + '/build/three.module.js'); } catch (e) {} }
test('pedra na encosta deita no chão, sem beira no ar', { skip: !THREE && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, async () => {
  const { assentaPedra } = await import('../assenta-pedra.js'), d = new THREE.Object3D(), v = new THREE.Vector3(), h = (x, z) => R.rioQuery(x, z) ? R.rioGround(x, z) : NaN; let n = 0, soltas = 0;
  for (let s = 40; s < R.RIO_TOTAL - 40; s += 9) for (const l of [-1, 1]) for (const k of [2, 8, 16]) { const p = R.rioPoint(s, l * (R.rioHalfWidth(s) + k)), r = 1.6; if (!Number.isFinite(h(p.x, p.z))) continue;
    assentaPedra(THREE, d, h, p.x, p.z, r, s, r * .25); d.scale.set(r * 1.3, r * .7, r); d.updateMatrix(); n++; let g = -9; for (let a = 0; a < 8; a++) { v.set(Math.cos(a * .785) * .9, -.3, Math.sin(a * .785) * .9).applyMatrix4(d.matrix); g = Math.max(g, v.y - h(v.x, v.z)); } if (g > .25) soltas++; }
  assert.ok(n > 300); assert.ok(soltas / n < .03, soltas + ' de ' + n); // antes: 264 de 408
});

test('o chão da estrada não deixa ver o céu na borda: toda beira livre ganha uma saia', async () => {
  const { saiaDoChao } = await import('../saia-chao.js');
  const w = 4, h = 4, P = new Float32Array(w * h * 3), N = new Float32Array(w * h * 3), C = new Float32Array(w * h * 3).fill(.5), UV = new Float32Array(w * h * 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { P[(j * w + i) * 3] = i; P[(j * w + i) * 3 + 2] = j; N[(j * w + i) * 3 + 1] = 1; }
  const cheias = [0, 1, 4], I = [], S = saiaDoChao(cheias, w, h, { P, N, C, UV }, I, 4); // um L de três células: 8 beiras
  assert.equal(I.length, 8 * 12);
  assert.ok(Math.max(...I) < S.P.length / 3, 'nenhum índice aponta para fora');
  for (const v of I) assert.ok(S.P[v * 3 + 1] === 0 || S.P[v * 3 + 1] === -4);
  assert.deepEqual([S.N.length, S.C.length, S.UV.length / 2 * 3], [S.P.length, S.P.length, S.P.length]);
  assert.ok(S.C.every(c => c === .5), 'a saia copia a cor da beira');
});

test('as três estradas usam a saia, e o chão do Ato III também desce em toda borda cortada', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['estrada-cartas3d.js', 'via-contratados3d.js', 'rio-vendido3d.js']) assert.match(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /const S = saiaDoChao\(keep, w, h/, f);
  assert.match(readFileSync(new URL('../sakura-world3d.js', import.meta.url), 'utf8'), /if\(vazia\(i,j-1\)\)saia\(v,v\+1\)/);
});

test('o horizonte da estrada das cartas abre espaço para o vale do Rio Vendido', async () => {
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), /pesoVizinho:\(x,z\)=>Math\.max\(viaQuery\(x,z\)\?\.W\|\|0,rioQuery\(x,z\)\?\.W\|\|0\)/);
});
