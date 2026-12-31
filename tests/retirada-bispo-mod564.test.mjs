import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTAL, leRetirada, emAberto, conselhos, criaConta, REGIAO_NOME } from '../retirada-bispo.js';
import { BANDOS, vale } from '../bandos-mapa.js';
import { canFastTravel } from '../map3d.js';
import { readFileSync } from 'node:fs';

test('o portal guardado só vale enquanto aquele Bispo está em aberto', () => {
  assert.deepEqual(leRetirada('{"key":"bishop2","quedas":2}', 13), { key: 'bishop2', quedas: 2 });
  assert.equal(leRetirada('{"key":"bishop2","quedas":2}', 14), null); assert.equal(leRetirada('{"key":"greed"}', 13), null);
  assert.equal(leRetirada('{"key":"__proto__"}', 13), null); assert.equal(leRetirada('lixo', 13), null); assert.equal(leRetirada(null, 13), null);
  assert.equal(emAberto(null, 13), false); assert.equal(leRetirada({ key: 'bishop4', quedas: 1e9 }, 23).quedas, 99);
});
test('na etapa de cada Bispo há bandos por perto para lutar e melhorar', () => {
  for (const [k, P] of Object.entries(PORTAL)) { const n = BANDOS.filter(b => b.regiao === P.regiao && vale(b, P.etapas[1])).length; assert.ok(n >= 10, k + ' tem ' + n); assert.ok(REGIAO_NOME[P.regiao]); }
});
test('os conselhos dizem só o que é verdade', () => {
  const custo = { moedas: 300, falta: true, pecas: [{ nome: 'Garra', n: 5, tem: 2, img: 'x' }], pode: false }, base = { espada: { nome: 'A', nivel: 3, max: 10, custo }, moedas: 100, caminhos: 0, golpe: null, bandos: 12, onde: 'aqui' };
  let L = conselhos(base); assert.equal(L[0].texto, 'Falta: 3× Garra, 200 moedas.'); assert.equal(L.length, 2);
  L = conselhos({ ...base, espada: { ...base.espada, custo: { ...custo, falta: false, pode: true } } }); assert.equal(L[0].acao, 'inventario');
  L = conselhos({ ...base, espada: { nome: 'A', nivel: 10, max: 10, custo: null }, golpe: { nome: 'X', parte: .1 } }); assert.deepEqual(L.map(x => x.id), ['bandos']);
  assert.equal(conselhos({ ...base, caminhos: 2, golpe: { nome: 'X', parte: .5 } }).length, 3);
});
test('a conta do dano aponta o golpe que mais machucou', () => {
  const c = criaConta(); assert.equal(c.pior(), null); c.soma('A', 10); c.soma('B', 30); c.soma('', 60); assert.deepEqual(c.pior(), { nome: 'B', parte: .3 }); c.limpa(); assert.equal(c.pior(), null);
});
test('perder para um Bispo expulsa, guarda o portal e libera a viagem; a Ganância não muda', () => {
  const s = readFileSync('mundo-3d-prototype.js', 'utf8'); assert.ok(s.includes("if(b.key!=='greed'){")); assert.ok(s.includes('if(b.expulso&&!b.test)guardaRetirada(b)')); assert.ok(s.includes('!!voidMode&&!podeSairDaZona()'));
  assert.equal(canFastTravel({ inCombat: true }).ok, false);
});
