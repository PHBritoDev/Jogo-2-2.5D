import test from 'node:test';
import assert from 'node:assert/strict';
import { criaMira, passoMira, fereMira, escolheAlvo, danoDaMira, chamadoDoGuardiao, PODERES, MIRA } from '../mira-luta.js';

function luta(n, chefe, seg, { bate = false, semente = 3 } = {}) {
  const M = criaMira(0, 0, { semente }), atos = {}, dano = {}; let max = 0;
  const foes = Array.from({ length: n }, (_, i) => ({ id: 'd' + i, x: Math.cos(i * 2.1) * 7, z: Math.sin(i * 2.1) * 7, raio: .42, hp: 400, max: 400, bate: 0, alcance: 1.8 }));
  if (chefe) foes.push({ id: 'g', boss: true, x: 0, z: 12, raio: .55, hp: 3000, max: 3000, bate: 0, alcance: 2 });
  let t = 0; for (; t < seg; t += 1 / 60) {
    const vivos = foes.filter(f => f.hp > 0); if (!vivos.length) break;
    if (bate) for (const f of vivos) { const d = Math.hypot(f.x - M.x, f.z - M.z) || 1; if (d > (f.id === 'd1' ? 7 : 1.6)) { f.x += (M.x - f.x) / d * .05; f.z += (M.z - f.z) / d * .05; f.bate = 0; } else if (d < 2) { f.r = (f.r ?? 1.5) - 1 / 60; f.bate = f.r < .5 ? f.r : 0; if (f.r <= 0) { f.r = 1.8; f.bate = 0; fereMira(M, 15); } } }
    passoMira(M, { foes: vivos, zonas: [], livre: () => true, golpe(f, p) { const q = danoDaMira(f, p); f.hp -= q; dano[f.id] = (dano[f.id] || 0) + q; return q; }, puxa(f, x, z, k) { f.x += (x - f.x) * k; f.z += (z - f.z) * k; }, ev(k) { atos[k] = (atos[k] || 0) + 1; } }, 1 / 60);
    max = Math.max(max, M.ar); assert.ok(Number.isFinite(M.x + M.z + M.yaw + M.ar));
  }
  return { M, atos, foes, t, dano, max };
}
test('Mod 524: a Mira vence três demônios sozinha, em tempo de luta e não de instante', () => {
  for (const semente of [1, 2, 3, 4, 5]) { const r = luta(3, false, 60, { bate: true, semente }); assert.ok(r.foes.every(f => f.hp <= 0), 'todos caíram'); assert.ok(r.t > 6 && r.t < 40, 'levou ' + r.t.toFixed(1)); }
});
test('Mod 524: usa espada, investida, salto, esquiva, os três poderes e o ultimate', () => {
  const s = {}; for (let i = 1; i <= 8; i++) { const r = luta(4, true, 45, { bate: true, semente: i }); for (const k in r.atos) s[k] = (s[k] || 0) + r.atos[k]; }
  for (const k of ['golpe', 'dash', 'salto', 'esquiva', 'laminas', 'espinhos', 'correntes', 'lua']) assert.ok(s[k] > 0, k + ' apareceu: ' + JSON.stringify(s));
});
test('Mod 524: demônio vem antes do chefe, e no chefe ela só ajuda', () => {
  const M = criaMira(0, 0); assert.equal(escolheAlvo(M, [{ id: 'g', boss: true, x: 1, z: 0, hp: 9, max: 9 }, { id: 'd', x: 14, z: 0, hp: 9, max: 9 }]).id, 'd');
  const r = luta(0, true, 60); assert.ok(r.dano.g > 0 && r.dano.g < 3000 * .3, 'tirou ' + r.dano.g); assert.equal(danoDaMira({ boss: true, hp: 1, max: 3000 }, 1), 0, 'nunca dá o golpe final');
});
test('Mod 524: sem vida ela sai, respira e volta para a luta', () => {
  const M = criaMira(0, 0); assert.equal(fereMira(M, 9999), 'caiu'); assert.equal(fereMira(M, 10), false);
  for (let t = 0; t < MIRA.volta + .1; t += 1 / 60) passoMira(M, { foes: [], zonas: [], livre: () => true, ev() {} }, 1 / 60); assert.ok(M.hp >= M.max * .5 && M.fora === 0);
});
test('Mod 524: o Guardião chama demônios três vezes, sem passar de cinco juntos', () => {
  assert.equal(chamadoDoGuardiao(0, 1, 0), 3); assert.equal(chamadoDoGuardiao(1, .8, 0), 0); assert.equal(chamadoDoGuardiao(1, .6, 3), 2); assert.equal(chamadoDoGuardiao(3, .1, 0), 0);
  assert.equal(new Set(Object.values(PODERES).map(p => p.nome)).size, 4);
});
