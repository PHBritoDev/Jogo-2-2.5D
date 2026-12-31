import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as R from '../cavalos-raros.js'; import { PELAGENS } from '../montaria.js'; import { bonusDosCavalos, criaSolto, SOLTO } from '../missoes-cavalo.js'; import { EFEITOS } from '../missoes-cavalo3d.js'; import { forja } from '../tools/seguranca/monta-migracao.mjs';
const W = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), dt = 1 / 60, rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/** Domador com atraso de reação, em segundos. */
function doma(D, aperto, atraso, n = 120) { let ok = 0; for (let s = 1; s <= n; s++) { const L = R.criaDoma(D, aperto, rnd(s * 7919)), h = []; while (!L.fim) { h.push(L.eq + L.v * .35); const v = h[Math.max(0, h.length - 1 - Math.round(atraso / dt))]; L.tick(dt, atraso > 5 || Math.abs(v) < .06 ? 0 : -Math.sign(v)); } if (L.fim === 'manso') ok++; } return ok / n; }
test('cada cavalo raro tem pelagem, retrato, brilho, texto curto e bônus próprio', () => {
  assert.equal(R.RAROS.length, 3); const base = JSON.stringify(bonusDosCavalos([])); for (const r of R.RAROS) { const p = PELAGENS.find(q => q.id === r.id); assert.ok(p && p.raro && EFEITOS[r.id]); assert.ok(fs.existsSync(new URL('../assets/ui/cavalos/' + r.id + '.webp', import.meta.url))); assert.notEqual(JSON.stringify(bonusDosCavalos([r.id])), base); for (const t of [r.como, r.efeito]) assert.ok(t.length < 125 && !t.includes('—'), t); }
});
test('a doma é muito difícil, piora a cada cavalo, e quem reage rápido consegue', () => {
  let antes = 1.01; for (const r of R.RAROS) { const bom = doma(r.doma, r.aperto, .22), lento = doma(r.doma, r.aperto, .5), nada = doma(r.doma, r.aperto, 9); assert.ok(bom < antes && bom > .3, r.id + ' ' + bom); assert.ok(lento < .2, r.id + ' ' + lento); assert.equal(nada, 0); antes = bom; }
  assert.ok(doma(9, .8, .35) > .7, 'o da história é mais fácil'); assert.equal(doma(9, .8, 9), 0);
});
test('a corrida: ele corre mais que o galope, cansa com alguém perto, e foge de quem fica para trás', () => {
  const r = R.RAROS[1], L = R.criaCorrida(r, r.x, r.z, rnd(77)), H = { x: r.x + 20, z: r.z, montado: true }; let t = 0, ev = '';
  while (t < 200 && ev !== 'pegou') { t += dt; const a = Math.atan2(L.x - H.x, L.z - H.z), d = Math.hypot(L.x - H.x, L.z - H.z), v = Math.min(13.6, d / dt); H.x += Math.sin(a) * v * dt; H.z += Math.cos(a) * v * dt; ev = L.tick(dt, H, () => true); } assert.equal(ev, 'pegou'); assert.ok(t > r.folego * .9, 't ' + t); assert.ok(r.corre > 13.6);
  const M = R.criaCorrida(r, r.x, r.z, rnd(5)); let e = ''; for (let i = 0; i < 6000 && e !== 'sumiu'; i++) e = M.tick(dt, { x: r.x + 20, z: r.z, montado: false }, () => true); assert.equal(e, 'sumiu');
  const Q = R.criaCorrida(r, 0, 0, rnd(9)); Q.d = 4; Q.escapa(7, 0, 1); for (let i = 0; i < 60 * 12; i++) Q.tick(dt, { x: 0, z: 0, montado: false }, () => true); assert.equal(Q.fase, 'corre'); assert.ok(Q.d < 45, 'depois da queda ele espera: ' + Q.d);
});
test('o cavalo da história também exige domar, e cair não apaga tudo', () => {
  const L = criaSolto(); L.fase = 'manso'; L.caiu(); assert.equal(L.fase, 'pasta'); assert.equal(L.toques, SOLTO.acalma - 1); assert.match(W, /m\.fase='doma'/);
});
test('o save só aceita cavalo raro conhecido e da etapa certa, no jogo e no servidor', () => {
  assert.deepEqual(R.leRaros(['fantasma', 'x', 'rubi', 'rubi']), ['rubi', 'fantasma']); assert.deepEqual(R.leRaros('rubi'), []); const f = forja(); for (const r of R.RAROS) assert.ok(f.includes(`('${r.id}', ${r.de})`)); assert.match(f, /questStep'\)::int >= r\.de/);
});
