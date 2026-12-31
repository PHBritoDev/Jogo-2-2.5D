// Mods 567 e 568 — marcas da espada e do cavalo, e a chance das peças na barra do alvo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MARCAS, FORCA, leMarcas, marcaLigada, poeMarca, vagas, porEscolher, quantasIrmas, criaFerida } from '../marcas.js';
import { leForja } from '../forja.js';
import { chances, larga, SORTE } from '../materiais.js';
import { texto } from '../chance-peca3d.js';

test('cada vaga tem duas escolhas, com texto curto e pintura', () => {
  assert.equal(MARCAS.length, 6);
  for (const x of MARCAS) { assert.equal(x.ops.length, 2); for (const o of x.ops) { assert.ok(o.texto.length < 125 && !/—/.test(o.texto), o.id); assert.ok(fs.existsSync('assets/ui/marcas/' + o.id + '.webp'), o.id); } }
});
test('a marca só entra com o nível e só no lugar dela', () => {
  const m = {}; assert.equal(poeMarca(m, 'e6', 'ferida', 5), false); assert.equal(poeMarca(m, 'e6', 'eco', 9), false); assert.ok(poeMarca(m, 'e6', 'ferida', 6)); assert.ok(poeMarca(m, 'e6', 'contra', 6)); assert.equal(m.e6, 'contra');
  assert.ok(marcaLigada(m, 'contra', 6)); assert.equal(marcaLigada(m, 'contra', 5), false); assert.equal(marcaLigada(m, 'ferida', 9), false);
  assert.equal(porEscolher(m, 'espada', 9), 2); assert.deepEqual(vagas(m, 'espada', 6).map(v => v.aberta), [true, true, false]);
});
test('o save só guarda escolha que o nível abriu', () => {
  assert.deepEqual(leMarcas({ e3: 'eco', e9: 'irmas', c3: 'couro', c6: 'x' }, 6, 3), { e3: 'eco', c3: 'couro' }); assert.deepEqual(leMarcas(['eco'], 10, 10), {}); assert.deepEqual(leMarcas(null, 10, 10), {});
  assert.deepEqual(leForja({ nivel: { prota: 3 }, cavalo: 2, marcas: { e3: 'passo', c3: 'couro' } }).marcas, { e3: 'passo' });
});
test('cinco golpes no mesmo alvo abrem a ferida, que dói cinco vezes', () => {
  const f = criaFerida(); for (let i = 0; i < 4; i++) assert.equal(f.acerta('a', i * .5), false); assert.equal(f.acerta('b', 2), false); for (let i = 0; i < 4; i++) f.acerta('a', 2.1 + i * .1); assert.equal(f.acerta('a', 2.6), true);
  let n = 0; for (let t = 2.6; t < 12; t += 1 / 60) n += f.quadro(t).length; assert.equal(n, FORCA.segundosDaFerida); assert.equal(f.abertas, 0);
});
test('espada fundida traz mais uma lâmina, até seis', () => { assert.equal(quantasIrmas(0), 2); assert.equal(quantasIrmas(3), 5); assert.equal(quantasIrmas(9), 6); });
test('a chance mostrada é a mesma de quem larga', () => {
  const azar = {}, N = 60000, foi = {}; let s = 7; const sorte = () => (s = s * 16807 % 2147483647) / 2147483647; const prev = {};
  for (let i = 0; i < N; i++) { for (const x of chances({ ato: 1, azar })) prev[x.id] = (prev[x.id] || 0) + x.chance; for (const d of larga({ ato: 1, azar, sorte })) foi[d.id] = (foi[d.id] || 0) + 1; }
  for (const id in prev) assert.ok(Math.abs(foi[id] / prev[id] - 1) < .03, id);
  assert.ok(chances({ ato: 1, azar: { garra: SORTE.garra.certo - 1 } }).find(x => x.id === 'garra1').chance === 1); assert.deepEqual(chances({ ato: 1, chefe: true }).map(x => [x.id, x.n]), larga({ ato: 1, chefe: true }).map(x => [x.id, x.n]));
  assert.equal(texto(.42), '42%'); assert.equal(texto(1), 'certo');
});
