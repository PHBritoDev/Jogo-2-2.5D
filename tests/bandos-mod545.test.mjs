// Mod 545 (G4, C1, C2, C3, C8) — bandos do mapa, peças que caem, forja, fusão, treino do cavalo e venda.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import { BANDOS, REGRA, RAIO, VOLTA, criaMapa, etapaDoLugar, postos } from '../bandos-mapa.js'; import { MATERIAIS, SORTE, larga, guarda, vende, leMateriais, valorMedio } from '../materiais.js'; import * as F from '../forja.js';
import { ESPECIES } from '../demonios-estrada.js'; import { SWORDS, SHOP_ITEMS } from '../progression3d.js'; import { COMUM } from '../moedas3d.js'; import { migrateProgress } from '../act1-flow.js'; import { leMaestria, ganhaPontos, tetoDosPontos } from '../maestria.js'; import { forja, FORJA } from '../tools/seguranca/monta-migracao.mjs';
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('há bando no mapa inteiro: toda região tem os seus, separados e com chefe no meio', () => {
  assert.ok(BANDOS.length >= 120); assert.equal(new Set(BANDOS.map(b => b.id)).size, BANDOS.length);
  for (const r of Object.keys(REGRA)) { const L = BANDOS.filter(b => b.regiao === r); assert.ok(L.length >= 5, r); assert.ok(L.some(b => b.chefe) || L.length < 8, r + ' sem chefe'); }
  for (const a of BANDOS) for (const b of BANDOS) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 30, a.id + ' ' + b.id);
  for (const b of BANDOS) { assert.equal(postos(b).length, b.n); if (b.especies) for (const k of b.especies) assert.ok(ESPECIES[k], k); }
});
test('quem cai volta depois de um tempo, mas nunca na frente do jogador', () => {
  const m = criaMapa(), b = BANDOS.find(q => !q.chefe), P = { x: b.x, z: b.z + 20 }, longe = { x: b.x + 5000, z: b.z }, e = REGRA[b.regiao].de; assert.equal(m.perto(P, e, 0)?.id, b.id); m.vence(b, 0);
  assert.notEqual(m.perto(P, e, VOLTA.comum - 5)?.id, b.id); assert.notEqual(m.perto(P, e, VOLTA.comum + 5)?.id, b.id, 'está em cima do lugar'); m.perto(longe, e, VOLTA.comum + 6); assert.equal(m.perto(P, e, VOLTA.comum + 7)?.id, b.id);
  assert.ok(VOLTA.chefe > VOLTA.comum && RAIO.desiste > RAIO.ataca && RAIO.carrega > RAIO.mostra); assert.ok(etapaDoLugar(b, 34) >= e);
});
test('peça: quem não tem sorte recebe de qualquer jeito, e o chefe sempre paga', () => {
  const azar = {}, vistas = { garra: 0, couro: 0, cristal: 0 }; for (let i = 0; i < 36; i++) for (const d of larga({ ato: 1, azar, sorte: () => .999 })) vistas[d.id.slice(0, -1)]++;
  for (const f in SORTE) assert.equal(vistas[f], 36 / SORTE[f].certo, f); const c = larga({ ato: 1, chefe: true, azar: {} }); assert.ok(c.length >= 4 && c.some(d => d.id === 'garra2'));
  for (const m of MATERIAIS) assert.ok(existsSync(new URL('../assets/ui/materiais/' + m.id + '.webp', import.meta.url)), m.id);
});
test('vender peça ajuda, mas não paga mais que o inimigo do mesmo ato', () => {
  for (let a = 1; a <= 7; a++) assert.ok(valorMedio(a) > 0 && valorMedio(a) < COMUM[a - 1] * 1.2, 'ato ' + a); const b = {}; guarda(b, 'garra1', 5); assert.equal(vende(b, 'garra1', 2), 24); assert.equal(b.garra1, 3); assert.equal(vende(b, 'garra1', 99), 36); assert.equal(vende(b, 'garra1', 1), 0); assert.equal(vende(b, 'nada', 1), 0);
  assert.deepEqual(leMateriais({ garra1: 2.9, couro1: -3, cristal1: 'x', roubo: 9, garra2: 1e9 }), { garra1: 2, garra2: 999 });
});
test('espada sobe com peça e moeda; peça melhor vale três e o troco volta', () => {
  const f = F.leForja(null), b = { garra2: 1, garra1: 1 }; assert.equal(F.melhoraEspada(f, 'prota', 59, b), 0); assert.equal(F.melhoraEspada(f, 'prota', 60, b), 60); assert.deepEqual(b, { garra1: 1 }); assert.equal(F.nivelDa(f, 'prota'), 1); assert.equal(F.melhoraEspada(f, 'prota', 1e6, b), 0, 'sem peça não sobe');
  for (const T of [F.CUSTO_ESPADA, F.CUSTO_CAVALO]) { assert.equal(T.length, F.MAX + 1); for (let i = 2; i < T.length; i++) assert.ok(T[i].moedas > T[i - 1].moedas); }
  const muita = { garra3: 900, cristal3: 900 }; f.nivel.prota = 0; for (let i = 0; i < 20; i++) F.melhoraEspada(f, 'prota', 1e9, muita); assert.equal(F.nivelDa(f, 'prota'), F.MAX);
});
test('fusão: a antiga some, o nível passa para a nova e no fim há uma espada só', () => {
  const tem = new Set(['aurora', 'vigilia', 'quantum', 'celeste']), f = F.leForja({ nivel: { prota: 6 } }, { tem }); assert.equal(F.funde(f, 'celeste', 'prota', 1e6, tem), 0, 'a mais nova não vira comida da velha');
  const antes = F.forca(f, 'celeste'); assert.equal(F.funde(f, 'prota', 'celeste', 199, tem), 0); assert.equal(F.funde(f, 'prota', 'celeste', 200, tem), 200); assert.equal(F.nivelDa(f, 'celeste'), 6); assert.ok(!F.usavel(f, 'prota')); assert.ok(F.forca(f, 'celeste') > antes); assert.equal(F.funde(f, 'prota', 'celeste', 1e6, tem), 0, 'uma vez só');
  for (const v of ['aurora', 'vigilia', 'quantum']) assert.ok(F.funde(f, v, 'celeste', 1e6, tem)); assert.ok(F.unica(f)); f.nivel.celeste = F.MAX; assert.ok(F.forca(f, 'celeste') < 3);
  for (let i = 1; i < F.ORDEM.length; i++) { const nova = F.ORDEM[i], velha = F.ORDEM[i - 1], q = F.leForja({ nivel: { [velha]: 5 } }, { tem }), dv = SWORDS[velha].damage * F.forca(q, velha); F.funde(q, velha, nova, 1e6, tem); assert.ok(SWORDS[nova].damage * F.forca(q, nova) > dv, 'trocar para ' + nova + ' nunca enfraquece'); }
});
test('save: nada inventado entra, e a espada fundida não volta', () => {
  assert.deepEqual(F.leForja({ nivel: { prota: 99, celeste: 4 }, fundidas: ['prota', 'celeste'], cavalo: 'x' }), { nivel: { prota: 10 }, fundidas: [], cavalo: 0, marcas: {} });
  const s = migrateProgress({ version: 6, act1Rev: 2, questStep: 20, owned: ['aurora'], sword: 'aurora', forja: { nivel: { aurora: 3 }, fundidas: ['prota'], cavalo: 2 }, materiais: { garra1: 4 }, azar: { garra: 2 } }); assert.deepEqual(s.forja, { nivel: { aurora: 3 }, fundidas: ['prota'], cavalo: 2, marcas: {} }); assert.deepEqual(s.materiais, { garra1: 4 }); assert.equal(s.azar.garra, 2);
  assert.equal(readFileSync(FORJA, 'utf8').replace(/\r\n/g, '\n'), forja()); assert.match(src, /materiais:bolsa,encomendas:pedidos,raros:\[\.\.\.raro\.meus\],azar:azarPeca,forja:/);
});
test('cavalo tem vida: treino e história aumentam, ele cai e volta em um minuto', () => {
  assert.ok(F.vidaDoCavalo(1000, 3, 0) > F.vidaDoCavalo(1000, 1, 0) && F.vidaDoCavalo(1000, 1, 5) > F.vidaDoCavalo(1000, 1, 0)); assert.equal(F.VOLTA_DO_CAVALO, 60); assert.ok(F.passoDoCavalo(10) <= 1.2);
  assert.match(src, /if\(monta\.on\)raw=cavRecebe\(raw\)/); assert.match(src, /cav\.volta=performance\.now\(\)\+\(marcaOn\('coracao'\)\?MARCA\.volta:FORJA\.VOLTA_DO_CAVALO\)\*1000/);
});
test('cristal dá pontos só para poder comprado e respeita o limite da história', () => {
  const m = leMaestria({ magias: { magic: 55 } }, 5, ['magic']); assert.equal(ganhaPontos(m, 'magic2', 8, 60), 0); assert.equal(ganhaPontos(m, 'magic', 8, tetoDosPontos(5)), 5); assert.equal(ganhaPontos(m, 'magic', 8, tetoDosPontos(5)), 0);
});
test('a loja não deixa mais trocar de espada em minutos', () => { const e = ['aurora', 'vigilia', 'quantum', 'celeste'].map(id => SHOP_ITEMS.find(i => i.id === id)); for (let i = 1; i < e.length; i++) assert.ok(e[i].step - e[i - 1].step >= 5 && e[i].cost >= e[i - 1].cost * 2 && e[i].level > e[i - 1].level, e[i].id); });
