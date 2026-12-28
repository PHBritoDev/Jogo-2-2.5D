import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRIDGE } from '../act1-world-layout.js';
const js = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const i = js.indexOf('function pelaPonte('), f = new Function('BRIDGE', js.slice(i, js.indexOf('\nfunction updateAct7(', i)) + ';return pelaPonte;')(BRIDGE);
test('de qualquer lugar da mata, seguir a seta leva à banca atravessando pela ponte', () => {
  for (const [alvo, x0, z0] of [[{ x: -21, z: -46 }, -31, 20], [{ x: -21, z: -46 }, 30, 2], [{ x: 0, z: 60 }, -21, -46], [{ x: 0, z: 60 }, 40, -30]]) {
    const P = { x: x0, z: z0 }; let ok = false;
    for (let n = 0; n < 4000 && !ok; n++) { const m = f(alvo, P), dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz), antes = P.z;
      if (d < .3 && m === alvo) { ok = true; break; } P.x += dx / (d || 1) * .1; P.z += dz / (d || 1) * .1;
      if ((antes - BRIDGE.z) * (P.z - BRIDGE.z) <= 0) assert.ok(Math.abs(P.x - BRIDGE.x) < BRIDGE.halfWidth, `atravessou em x=${P.x}`); }
    assert.ok(ok, `parou em ${P.x.toFixed(1)},${P.z.toFixed(1)}`);
  }
});
test('do mesmo lado do rio a seta aponta direto para o objetivo', () => { const a = { x: -21, z: -46 }; assert.equal(f(a, { x: -15, z: -30 }), a); });
