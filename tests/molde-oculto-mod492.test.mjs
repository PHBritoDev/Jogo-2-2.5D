import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { escondeMoldes } from '../molde-oculto.js';

test('peça sem lugar fica com tamanho zero e volta quando o efeito a usa', () => {
  const m = { instanceMatrix: { array: new Float32Array(32).fill(1), needsUpdate: false } }; escondeMoldes(m, null);
  assert.ok(m.instanceMatrix.array.every(v => v === 0)); assert.equal(m.instanceMatrix.needsUpdate, true);
});
test('os quatro efeitos que deixavam peças no ponto zero escondem as suas', () => {
  for (const f of ['greed-vfx3d.js', 'skill-impact3d.js', 'veraxion-vfx3d.js', 'zarkhael-spiral-vfx3d.js']) {
    const s = readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.match(s, /escondeMoldes\([a-z]/, f);
  }
});
