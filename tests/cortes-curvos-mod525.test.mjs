import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const dir = process.env.COMBAT_THREE_DIR;

test('Mod 525: um corte em poucas amostras sai em arco, sem quina', { skip: !dir }, async () => {
  const T = await import(dir + '/build/three.module.js'), { createSlashVFX } = await import('../slash-vfx3d.js');
  const v = createSlashVFX(T, new T.Scene()), cam = new T.PerspectiveCamera();
  for (let i = 0; i < 5; i++) { const a = i * .6; v.sample('g', { x: 0, y: 1, z: 0 }, { x: Math.sin(a) * 1.5, y: 1, z: Math.cos(a) * 1.5 }, { style: 'demon', extend: 0, inner: 0 }); v.update(1 / 30, cam); }
  const g = v.root.children.find(o => o.geometry?.attributes?.aBirth).geometry, p = g.attributes.position.array, n = g.drawRange.count / 6 + 1, P = [];
  assert.ok(n > 12, 'pontos a mais entre as amostras: ' + n);
  for (let i = 0; i < n; i++) { P.push([p[i * 6 + 3], p[i * 6 + 5]]); assert.ok(Math.abs(Math.hypot(...P[i]) - 1.5) < .05, 'ponta fora do arco: ' + Math.hypot(...P[i])); }
  for (let i = 1; i < n - 1; i++) { const a = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], b = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b)); assert.ok(c > .94, 'quina no ponto ' + i + ': ' + c); }
  const b = g.attributes.aBirth.array; for (let i = 1; i < n; i++) assert.ok(b[i * 2] >= b[i * 2 - 2] - 1e-6, 'nascimento em ordem');
});

test('Mod 525: Demônio 1 sem garra postiça; raios sem listra; Demônios 2 a 4 com contorno', () => {
  const rt = read('enemy1-squad-runtime3d.js');
  assert.doesNotMatch(rt, /talonFan|talonGeometry|talonMat/);
  for (const k of ['e2', 'e3', 'e4']) assert.match(rt, new RegExp('CONTORNO = \\{[^;]*' + k + ': \\{ cor'));
  assert.doesNotMatch(read('celestial-fxkit3d.js'), /sin\(vUv\.x\*40\./);
});
