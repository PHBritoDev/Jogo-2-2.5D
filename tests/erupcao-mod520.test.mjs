import test from 'node:test';
import assert from 'node:assert/strict';
import { voo } from '../erupcao3d.js';
import { eruptionScene } from '../act2-flow.js';

test('Mod 520: a bomba de lava cai exatamente no alvo', () => {
  const alvo = [240, -180, 30], f = 5.5, [x, y, z] = voo([0, 0, 0], alvo, f);
  assert.ok(Math.abs(x * f - alvo[0]) < 1e-9 && Math.abs(z * f - alvo[2]) < 1e-9);
  assert.ok(Math.abs(y * f - .5 * 13 * f * f - alvo[1]) < 1e-9);
});
test('Mod 520: a cena mostra o vulcão acordar, explodir e bater na cidade, nessa ordem', () => {
  const t = JSON.stringify(eruptionScene()), i = ['vulcao-acorda', 'vulcao-explode', 'bombas-cidade'].map(a => t.lastIndexOf(a));
  assert.ok(i[0] >= 0 && i[0] < i[1] && i[1] < i[2]);
});
