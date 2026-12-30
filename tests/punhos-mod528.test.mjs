import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PUNHOS, dobraDedo } from '../punho3d.js';
import { DIMENSIONS } from '../dimensions3d.js';

test('cada Bispo com arma fecha os dedos em volta do cabo, sem desmanchar a palma', () => {
  for (const k of ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion']) {
    const C = PUNHOS[k], no = (u, v, e = 0) => [u * C.n[0] + e * C.e[0], v, u * C.n[2] + e * C.e[2]];
    const base = dobraDedo(no(C.d0, C.y0), C), ponta = dobraDedo(no(C.d0, C.y0 + C.L * 2.2), C);
    assert.ok(Math.hypot(...base.map((x, i) => x - no(C.d0, C.y0)[i])) < 1e-6, k + ': o nó dos dedos não sai do lugar');
    const prof = ponta[0] * C.n[0] + ponta[2] * C.n[2];
    assert.ok(prof > C.d0 + C.L * .8, k + ': o dedo passa para o lado da palma'); assert.ok(ponta[1] < C.y0 + C.L * .6, k + ': o dedo desce em volta do cabo');
  }
});
test('a mão esquerda é o espelho da direita', () => {
  const C = PUNHOS.veraxion, a = dobraDedo([-.05, .33, .02], C, 1), b = dobraDedo([.05, .33, .02], C, -1);
  assert.ok(Math.abs(a[0] + b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9 && Math.abs(a[2] - b[2]) < 1e-9);
});
test('a arma sai da palma e a frase de apresentação combina com a história', () => {
  const e3 = fs.readFileSync('enemy3-runtime3d.js', 'utf8'); assert.match(e3, /b\.cabo\) root\.position\.copy\(b\.cabo\)/); assert.match(e3, /-b\.cabo\.x/);
  assert.match(DIMENSIONS.bishop1.line, /celeiro/); assert.match(DIMENSIONS.bishop2.line, /guerra/);
  assert.doesNotMatch(fs.readFileSync('zarkhael-circular-sword3d.js', 'utf8'), /makeSigil/);
});
