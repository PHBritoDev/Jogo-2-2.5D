// Mod 546 — dois poderes e uma habilidade, bússola e tudo pintado.
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync } from 'node:fs';
import { normalizeLoadout, habilidadeAtual, equipaHabilidade, SLOT_IDS } from '../skills3d.js'; import { desvio, naFaixa, distancia } from '../bussola3d.js';
import { ATOS as ATOS_LUZ } from '../evolucao.js'; import { MAGIAS } from '../maestria.js';
const R = f => new URL('../' + f, import.meta.url), le = f => readFileSync(R(f), 'utf8');
test('A4: dois poderes e uma habilidade; save antigo de três poderes vira dois', () => {
  assert.equal(SLOT_IDS.length, 2); assert.deepEqual(normalizeLoadout(['magic3', 'magic', 'skill_storm_eye']), ['magic3', 'magic', 'espada']); assert.deepEqual(normalizeLoadout(null), ['magic', 'magic2', 'espada']);
  const u = equipaHabilidade(null, 'ultimate'); assert.equal(habilidadeAtual(u, { owned: [] }), 'espada', 'sem comprar, vale a da espada'); assert.equal(habilidadeAtual(u, { owned: ['ultimate'] }), 'ultimate');
  const b = equipaHabilidade(u, 'bispo'); assert.equal(habilidadeAtual(b, { bispos: 0 }), 'espada'); assert.equal(habilidadeAtual(b, { bispos: 1 }), 'bispo'); assert.deepEqual(normalizeLoadout(b), b, 'fica no save');
  assert.doesNotMatch(le('mundo-3d-prototype.html'), /id="magic3"/);
});
test('A5: a bússola aponta para o lado certo', () => {
  assert.ok(Math.abs(desvio(0, -5, 0)) < 1e-6, 'em frente'); assert.ok(Math.abs(desvio(5, 0, 0) - 90) < 1e-6, 'à direita'); assert.ok(Math.abs(desvio(-5, 0, 0) + 90) < 1e-6, 'à esquerda');
  assert.equal(naFaixa(0).fora, 0); assert.equal(naFaixa(120).fora, 1); assert.equal(naFaixa(-120).fora, -1); assert.equal(distancia(3412), '3,4 km'); assert.equal(distancia(41.6), '42 m');
  for (const x of [.3, 2, -4]) for (const yaw of [0, 1, 5]) { const a = desvio(-Math.sin(yaw) * 9, -Math.cos(yaw) * 9, yaw); assert.ok(Math.abs(a) < 1e-6, 'olhando para o alvo dá zero ' + x); }
});
test('A6: dons, caminhos, abas da loja e botões têm pintura', () => {
  for (const d of ATOS_LUZ.flatMap(a => a.dons)) assert.ok(existsSync(R('assets/ui/dons/' + d.id + '.webp')), d.id);
  for (const c of Object.values(MAGIAS).flatMap(m => m.caminhos)) assert.ok(existsSync(R('assets/ui/dons/' + c.id + '.webp')), c.id);
  for (const f of [...le('hud3d.css').matchAll(/assets\/ui\/botoes\/[a-z-]+\.webp/g)].map(m => m[0])) assert.ok(existsSync(R(f)), f);
  assert.doesNotMatch(le('evolucao3d.js'), /data:image\/svg/);
});
