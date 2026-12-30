import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../cacada.js'; import { ESPECIES } from '../demonios-estrada.js'; import { CAVALO } from '../montaria.js';
const W = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), dt = 1 / 60;
/** Corre `seg` segundos; piloto(H, eventos, c) muda o herói. */
function corre(seg, { vel = 13.6, livre = () => true, piloto = () => {}, n = 2 } = {}) {
  const H = { x: 0, z: 0, yaw: 0, vel, ar: false }, c = C.criaCacada(Array.from({ length: n }, (_, i) => ({ x: i * 3 - 2, z: -C.CACADA.nasce - i * 2, yaw: 0 })), { vida: 500, sorte: () => .9 }), ev = [];
  for (let t = 0; t < seg && !c.fim; t += dt) { H.x += Math.sin(H.yaw) * H.vel * dt; H.z += Math.cos(H.yaw) * H.vel * dt; const e = c.tick(dt, H, livre); ev.push(...e); piloto(H, e, c, t); } return { c, H, ev };
}
test('no mato eles alcançam; na estrada batida o herói abre distância até sumir', () => {
  assert.ok(C.CACADA.longe > CAVALO.galope && C.CACADA.longe < CAVALO.estrada); const a = corre(14); assert.ok(a.c.perto < 5, 'perto ' + a.c.perto); assert.ok(a.ev.some(e => e.tipo === 'golpe' && e.acertou));
  const b = corre(60, { vel: CAVALO.estrada + .9 }); assert.equal(b.c.fim, 'escapou');
});
test('um golpe de cada vez, sempre com aviso, e quem abre para o lado ou salta escapa', () => {
  const { ev } = corre(40); let aberto = 0; for (const e of ev) { if (e.tipo === 'avisa') { aberto++; assert.equal(aberto, 1); } if (e.tipo === 'golpe') aberto--; } assert.ok(ev.filter(e => e.tipo === 'golpe').length >= 8);
  const s = corre(40, { piloto: (H, e, c) => { H.ar = c.r.some(r => r.fase === 'avisa' && r.t > .5); } }); assert.equal(s.ev.filter(e => e.acertou).length, 0);
  let base = 0; const d = corre(40, { piloto: (H, e, c) => { const r = c.r.find(q => q.fase === 'avisa'); if (r && r.t < .02) base = H.yaw; if (r) H.yaw += (r.lado > 0 ? -1 : 1) * 1.7 * dt * (Math.abs(H.yaw - base) < 1 ? 1 : 0); } }), g = d.ev.filter(e => e.tipo === 'golpe'); assert.ok(g.length >= 5); assert.ok(g.filter(e => e.acertou).length <= g.length * .35, g.filter(e => e.acertou).length + ' de ' + g.length);
});
test('parar vira luta, vencer acaba, e ninguém fica preso em parede', () => {
  assert.equal(corre(20, { piloto: (H, e, c, t) => { if (t > 6) H.vel = 0; } }).c.fim, 'desceu'); const v = corre(20, { piloto: (H, e, c, t) => { if (t > 8) for (const r of c.vivos()) c.fere(r.id, 99); } }); assert.equal(v.c.fim, 'venceu');
  const muro = (x, z) => !(Math.abs(x) > 1.6 && (Math.abs(z) % 40) < 6), p = corre(45, { livre: muro }); assert.ok(p.c.vivos().every(r => r.d < 45), p.c.r.map(r => r.d)); assert.ok(p.c.vivos().every(r => muro(r.x, r.z) || Math.abs(r.x) < 3));
});
test('a caçada só começa em galope longo, a partir do Ato II, e descansa depois', () => {
  const g = C.criaGatilho(5); let n = 0; for (let t = 0; t < 4; t += dt) if (g.tick(dt, { pode: true, vel: 13.6 })) n++; assert.equal(n, 0); for (let t = 0; t < 14; t += dt) if (g.tick(dt, { pode: true, vel: 13.6 })) { n++; g.descansa(); } assert.equal(n, 1); for (let t = 0; t < 200; t += dt) if (g.tick(dt, { pode: true, vel: 13.6 })) n++; assert.equal(n, 1);
  const p = C.criaGatilho(0); for (let t = 0; t < 60; t += dt) assert.ok(!p.tick(dt, { pode: true, vel: 6 }));
  for (let a = 2; a <= 7; a++) { assert.ok(C.QUEM[a].every(k => ESPECIES[k])); assert.ok(C.VIDA[a] > (C.VIDA[a - 1] || 0)); } assert.deepEqual([...new Set(C.QUEM[2])], ['e2']); assert.equal(C.CACADA.de, 9);
  assert.match(W, /updatePack\(dt\);tickCaca\(dt\);tickRaro\(dt\);tickSelva\(dt\)/); assert.match(W, /selvaLivre\(\)\{return !caca\.C&&/); assert.match(W, /cacaVila\(P\)/);
});
