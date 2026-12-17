// Mod 431 (B1): na planície de cinza em volta de Cinzária o limite do corredor (journeyBlocked) era chão plano —
// parede invisível. Agora onde o herói para existe um barranco visível subindo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { journeyBlocked, journeyHeight, CITY2 } from '../jornada3d.js';

test('em volta de Cinzária, onde o corredor bloqueia o chão já subiu pelo menos 2,5 m', () => {
  const flat = [];
  for (let k = 0; k < 48; k++) {
    const a = k / 48 * Math.PI * 2; let prev = null;
    for (let r = CITY2.r - 10; r < CITY2.r + 140; r += .5) {
      const x = CITY2.x + Math.cos(a) * r, z = CITY2.z + Math.sin(a) * r;
      if (journeyBlocked(x, z, 0)) { if (prev) { const rise = journeyHeight(x, z) - journeyHeight(prev.x, prev.z); if (rise < 2.5) flat.push([Math.round(x), Math.round(z), +rise.toFixed(2)]); } break; }
      if (!prev || r < CITY2.r) prev = { x, z }; // referência: chão da borda da cidade
    }
  }
  assert.deepEqual(flat, [], 'limites sem barranco (x, z, subida): ' + JSON.stringify(flat.slice(0, 8)));
});
