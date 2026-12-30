import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ETAPAS, etapaDoCavalo, etapa, GOLPES, aguenta, maisRapido, VOO_CAVALO, planaCavalo, naPassada, BARRICADA, PAREDE_FOGO } from '../evolucao-cavalo.js';
import { velNuvem, velNuvemCavalo } from '../comboio2.js';
const mundo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('a etapa sai da história e nunca volta para trás', () => {
  let antes = 0; const vistas = new Set();
  for (let p = 0; p <= 35; p++) for (let s = 0; s <= 9; s++) { const n = etapaDoCavalo(p, s, p >= 25); assert.ok(n >= antes || s === 0 && n >= 1, p + '.' + s); vistas.add(n); if (s === 9) antes = n; }
  assert.deepEqual([...vistas].sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(etapaDoCavalo(9, 0), 1); assert.equal(etapaDoCavalo(9, 1), 2); assert.equal(etapaDoCavalo(14, 2), 2); assert.equal(etapaDoCavalo(14, 3), 3);
  assert.equal(etapaDoCavalo(16, 1), 3); assert.equal(etapaDoCavalo(16, 2), 4); assert.equal(etapaDoCavalo(21, 1), 5); assert.equal(etapaDoCavalo(25, 0, false), 5); assert.equal(etapaDoCavalo(25, 0, true), 6);
});
test('cada etapa deixa o cavalo maior e mais forte, com um poder novo', () => {
  for (let i = 1; i < ETAPAS.length; i++) { const a = ETAPAS[i - 1], b = ETAPAS[i]; assert.ok(b.altura > a.altura && b.forca > a.forca, b.id); assert.ok(b.poder && b.texto && b.como, b.id); assert.ok(aguenta(b.n) >= aguenta(a.n) && maisRapido(b.n) >= maisRapido(a.n)); }
  assert.equal(new Set(ETAPAS.slice(1).map(e => e.poder)).size, 7); assert.equal(etapa(99).n, 8); assert.equal(etapa(0).n, 1);
  for (const g of Object.values(GOLPES)) assert.ok(g.dano(8) > g.dano(2));
});
test('a passada acerta quem está na frente uma vez só', () => {
  const L = [{ id: 'a', x: 0, z: 2, radius: .4 }, { id: 'b', x: 0, z: -4, radius: .4 }, { id: 'c', x: 6, z: 2, radius: .4 }], ja = new Set();
  const q = naPassada(L, 0, 0, 0, GOLPES.investida, ja); assert.deepEqual(q.map(a => a.id), ['a']); ja.add('a'); assert.equal(naPassada(L, 0, 0, 0, GOLPES.investida, ja).length, 0);
});
test('o voo sobe com a batida, tem teto, plana devagar e o mergulho cai de verdade', () => {
  assert.equal(VOO_CAVALO.folego(5), 0); assert.equal(VOO_CAVALO.folego(6), 3); assert.equal(VOO_CAVALO.folego(7), 4);
  const v = { fol: 1, merg: false }; let vy = VOO_CAVALO.batida, y = 0; for (let i = 0; i < 240; i++) { vy = planaCavalo(v, vy, 1 / 60, y); y += vy / 60; } assert.ok(vy < -1 && vy > -3, String(vy));
  assert.ok(planaCavalo(v, 8, 1 / 60, VOO_CAVALO.teto + 1) <= 0); v.merg = true; vy = 0; for (let i = 0; i < 60; i++) vy = planaCavalo(v, vy, 1 / 60, 20); assert.ok(vy < -25);
});
test('a barreira de fogo vem depois de buscar o herói e a nuvem aperta quem vai a cavalo', () => {
  assert.ok(PAREDE_FOGO.s > PAREDE_FOGO.busca + 15); assert.ok(BARRICADA.larga > 12);
  for (const f of [15, 25, 40, 60]) assert.ok(velNuvemCavalo(f) >= velNuvem(f) - .01, String(f)); assert.ok(velNuvemCavalo(12) < 5);
});
test('as missões do cavalo estão na história e não podem ser puladas', () => {
  assert.match(mundo, /if\(act1Sub<VIAGEM\.c1\|\|!carrocasFab\)return;.*if\(barricadaFecha\(\)\|\|soltoPendente\(\)\)return;/); assert.match(mundo, /function comboioSolido\(x,z\)\{if\(barricadaSolida\(x,z\)\)return true;/);
  assert.match(mundo, /cavFuga\(dt,corre\)/); assert.match(mundo, /BRASEIRO ACESO/); assert.match(mundo, /playStory\('bandidos4'[^\n]*cavLanca\(1\)/); assert.match(mundo, /unlockCalm\(\)\{return questStep>0&&!fuga&&/);
});
test('a etapa não vai para o save: não há campo para forjar', () => { assert.doesNotMatch(mundo, /cavaloEtapa\s*:\s*cav\.et/); });
