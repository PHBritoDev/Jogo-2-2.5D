import test from 'node:test';
import assert from 'node:assert/strict';
import { FESTA, CONTRATADOS_SEATS, festaProximo, festaCaminho } from '../via-contratados3d.js';

// anda em linha reta até a seta, como quem joga; as mesas (26 m, em ±3,1) não se atravessam
function anda(de, faltam) {
  let p = { ...de }, m = 0; const L = FESTA.local, o = L(0, 0), u = { x: L(1, 0).x - o.x, z: L(1, 0).z - o.z }, n = { x: L(0, 1).x - o.x, z: L(0, 1).z - o.z };
  const loc = q => [(q.x - o.x) * u.x + (q.z - o.z) * u.z, (q.x - o.x) * n.x + (q.z - o.z) * n.z];
  while (true) {
    const alvo = faltam.length > 3 ? CONTRATADOS_SEATS[festaProximo(p, faltam)].talk : FESTA.table, s = festaCaminho(p, alvo), d = Math.hypot(s.x - p.x, s.z - p.z);
    if (Math.hypot(alvo.x - p.x, alvo.z - p.z) < 1) { if (alvo === FESTA.table) return m; faltam = faltam.filter(i => CONTRATADOS_SEATS[i].talk !== alvo); continue; }
    const k = Math.min(.3, d), q = { x: p.x + (s.x - p.x) / d * k, z: p.z + (s.z - p.z) / d * k }, [ua, va] = loc(p), [ub, vb] = loc(q);
    for (const r of FESTA.rows) assert.ok(!((va - r) * (vb - r) < 0 && Math.abs((ua + ub) / 2) < 13), 'a seta mandou atravessar a mesa');
    p = q; m += k; assert.ok(m < 160, 'andou demais');
  }
}
test('na festa a seta leva a três convidados e ao Editor sem cruzar as mesas', () => {
  for (const [a, b] of [[-20, 0], [0, 0], [-5, 9], [8, -9], [18, 6], [0, 20]]) assert.ok(anda(FESTA.local(a, b), [0, 1, 2, 3, 4, 5]) < 90, [a, b].join());
});
