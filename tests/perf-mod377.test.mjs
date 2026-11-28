// Mod 377 — instrumentação das travadas (≥ 90 %) e preparação em lotes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createLoadPerf, quantiles } from '../loading-perf3d.js';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('quantis e faixas: quadros e long tasks separados em < 90 % e ≥ 90 %, marcas com duração', () => {
  assert.deepEqual(quantiles([1, 2, 3, 4, 100]), [3, 100, 100]); assert.deepEqual(quantiles([]), [0, 0, 0]);
  let t = 0, cb = null; const p = createLoadPerf({ now: () => t, raf: f => (cb = f), PO: null, mem: () => 5 * 1048576 }); p.start();
  for (let i = 0; i < 20; i++) { t += 16; cb(); } p.progress(92); p.begin('shaders'); for (let i = 0; i < 10; i++) { t += i === 5 ? 120 : 16; cb(); } p.end('shaders');
  const r = p.report(); assert.equal(r.pre90.frames, 19, 'o 1º quadro só abre a medição'); assert.equal(r.post90.frames, 10); assert.equal(r.post90.over50, 1); assert.equal(r.post90.worst, 120); assert.equal(r.pre90.p50, 16);
  assert.equal(r.marks[0].name, 'shaders'); assert.equal(r.marks[0].band, 'post90'); assert.equal(r.heapMB, 5); p.stop();
});

test('integração: fluxo informa a faixa; mundo marca texturas/shaders/aquecimento; batalha prepara NPCs em lotes', () => {
  assert.match(rd('game-flow.js'), /if \(this\.perf\) this\.perf\.progress\(v\);/);
  assert.match(rd('mundo-3d-prototype.html'), /import\('\.\/loading-perf3d\.js\?v='\+encodeURIComponent\(meta\.BUILD\)\)/);
  const w = rd('mundo-3d-prototype.js'); for (const k of ["mk('begin','texturas')", "mk('end','shaders')", "mk('end','aquecimento')"]) assert.ok(w.includes(k), k);
  assert.match(rd('loading-battle3d.js'), /if \(i && i % 2 === 0\) await new Promise/, 'lotes de clones');
});
