// Mod 431 (W1): a água de Eldória tinha cor do raso e opacidade fixa — parecia uma placa. Agora a cor e a opacidade
// vêm da profundidade (perfil do leito + absorção), com o leito e cáusticas aparecendo só no raso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../eldoria-water.js', import.meta.url), 'utf8');
const flu = readFileSync(new URL('../fluidos3d.js', import.meta.url), 'utf8');

test('rio e lago recebem a profundidade real e o shader absorve a luz por ela', () => {
  assert.match(src, /uDepth: \{ value: o\.depth \?\? 1\.25 \}/);
  assert.match(src, /export function buildLakeMesh\(THREE, \{ x, z, r, level, depth = 2 \}\)/);
  assert.match(src, /float absorb = 1\.0 - exp\(-depthM \* 3\.0\);/);
  assert.match(src, /mix\(\.34, max\(uAlpha, \.95\), absorb\)/, 'raso translúcido, canal quase opaco');
  assert.match(src, /caus/, 'cáusticas no leito raso');
});

test('água da jornada escurece no canal (absorção mais forte que a antiga .85)', () => {
  assert.match(flu, /1\.-exp\(-dep\*2\.1\)/);
  assert.doesNotMatch(flu, /1\.-exp\(-dep\*\.85\)/);
});
