// Mod 473 — a conta rápida de distância até trilhas e rios tem de dar o mesmo resultado da conta completa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { preparaLinha, linhaDe } from '../polilinha3d.js';
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
function completa(x, z, P, cum) {
  let best = Infinity, bi = 0, bs = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = L > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)) : 0, ox = x - (a[0] + dx * t), oz = z - (a[1] + dz * t), d = ox * ox + oz * oz; if (d < best) { best = d; bi = i; bs = cum[i] + Math.sqrt(L) * t; } }
  return { d: Math.sqrt(best), s: bs, i: bi };
}
test('mesmo resultado da conta completa em 40 mil pontos, inclusive com pontos repetidos e trechos retos', () => {
  for (let k = 0; k < 40; k++) {
    const P = [[rnd() * 100, rnd() * 100]]; for (let i = 0; i < 2 + rnd() * 40; i++) { const u = P[P.length - 1]; P.push(i % 9 === 4 ? [...u] : [u[0] + (rnd() - .4) * 30, i % 5 ? u[1] + (rnd() - .5) * 30 : u[1]]); }
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = preparaLinha(P);
    for (let q = 0; q < 1000; q++) {
      const x = rnd() * 700 - 200, z = rnd() * 500 - 200, c = completa(x, z, P, cum), ate = rnd() * 60;
      assert.equal(L.distancia(x, z), c.d); assert.deepEqual(L.projeta(x, z, cum), c);
      const p = L.distancia(x, z, ate); assert.ok(p === c.d || (p === Infinity && c.d > ate)); assert.equal(p < ate, c.d < ate);
    }
  }
});
test('linha vazia ou de um ponto só não quebra; a preparada é reaproveitada', () => {
  assert.equal(preparaLinha([]).distancia(0, 0, 5), Infinity); assert.equal(preparaLinha([[1, 1]]).distancia(1, 1), Infinity); const P = [[0, 0], [1, 0]]; assert.equal(linhaDe(P), linhaDe(P));
});
