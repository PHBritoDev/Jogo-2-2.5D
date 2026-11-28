import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRASS_WIND, grassTipOffset, grassWindGlsl } from '../jornada-grass-wind3d.js';

const world = readFileSync(new URL('../jornada-world3d.js', import.meta.url), 'utf8');

test('a base da lâmina fica plantada', () => {
  const o = grassTipOffset(12.3, -280, 40, 0);
  assert.equal(o.x, 0);
  assert.equal(o.z, 0);
});

test('o Vale do Entardecer tem vento com direção legível e arco contido', () => {
  let sumX = 0, peak = 0;
  const n = 240;
  for (let i = 0; i < n; i++) {
    const o = grassTipOffset(i * 0.05, -300, 40, 1);
    sumX += o.x;
    peak = Math.max(peak, Math.hypot(o.x, o.z));
  }
  assert.ok(sumX / n > 0.12, 'inclinação média para +X, não só tremor em torno de zero');
  assert.ok(peak > 0.35, 'a ponta percorre o bastante para o vento ser visível');
  assert.ok(peak < 0.95, 'a lâmina não deita no chão em espaço de objeto');
  assert.ok(GRASS_WIND.leanX > 0 && GRASS_WIND.tipX > GRASS_WIND.tipZ);
});

test('tufos vizinhos não oscilam juntos', () => {
  const a = grassTipOffset(3, 0, 0, 1);
  const b = grassTipOffset(3, 18, -12, 1);
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.02);
});

test('o meio da lâmina dobra menos que a ponta', () => {
  const tip = grassTipOffset(4.2, -400, 10, 1);
  const mid = grassTipOffset(4.2, -400, 10, 0.5);
  assert.ok(Math.hypot(mid.x, mid.z) < Math.hypot(tip.x, tip.z) * 0.3);
});

test('o shader da jornada usa o GLSL gerado e o capim do vale fica âmbar, não branco estourado', () => {
  const glsl = grassWindGlsl();
  assert.match(glsl, /sw\*0\.46\+0\.30\*gust/);
  assert.match(glsl, /sw\*0\.22\+0\.14\*gust/);
  assert.match(world, /grassWindGlsl\(\)/);
  assert.match(world, /#5f6e32/);
  assert.match(world, /#ffe0a2/);
  assert.doesNotMatch(world, /#fffbe6/);
  assert.doesNotMatch(world, /transformed\.x\+=sw\*\.24\*uv\.y\*uv\.y/);
});
