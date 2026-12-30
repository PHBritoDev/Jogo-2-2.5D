import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from './act5-flow.js';
import { SWORDS, SHOP_ITEMS } from './progression3d.js';
import { COLOSSEUM, colosseumColliders, inArena, COLOSSEUM_REGION } from './coliseum3d.js';
const { ACT5N, ROUNDS, roundForSub, subForRound, act5Presentation, bestSword } = A;
const CENAS = ['viaStartScene', 'chamadoScene', 'asasVoltamScene', 'muroLines', 'desertorBarkLines', 'desertorLines', 'veteranLines', 'jantarScene', 'gateScene', 'prizeScene', 'takePrizeScene', 'recusaScene'];
const all = () => CENAS.flatMap(n => A[n]()).concat(ROUNDS.flatMap(r => A.roundIntroScene(r.n).concat(A.roundOutroScene(r.n))), Object.values(A.NICO_LINES).flat());
const falas = () => all().filter(s => s.text), text = () => falas().map(s => s.text).join(' \n ');

test('Mod 508: cinco lutas, cada uma com a sua armadilha, e a sombra do herói na última', () => {
  assert.deepEqual(ROUNDS.map(r => r.id), ['jaulas', 'fogo', 'frio', 'escudo', 'eco']);
  assert.deepEqual([...new Set(ROUNDS.flatMap(r => r.especies || []))].sort(), ['common', 'e2', 'e3', 'e4'], 'BIBLIA: os quatro tipos de demônio');
  assert.ok(ROUNDS[4].sombra);
  for (const r of ROUNDS) { assert.equal(roundForSub(subForRound(r.n)).n, r.n); assert.match(act5Presentation(subForRound(r.n)).title, new RegExp('LUTA ' + r.n + ' DE 5')); }
  for (const sub of [ACT5N.via, ACT5N.feast, ACT5N.arena]) assert.ok(act5Presentation(sub).objective);
  assert.equal(A.limitaSub5(9), subForRound(5), 'save de quando eram sete lutas'); assert.equal(A.limitaSub5(4), 4);
});

test('a oferta: pergunta uma vez por cena, aceitar não acaba o jogo e recusar devolve as asas', () => {
  assert.equal(A.prizeScene().at(-1).type, 'ask'); assert.ok(!A.takePrizeScene().some(s => s.type === 'ask'));
  const ids = A.recusaScene().flatMap(s => [s].concat(s.with || [])).filter(s => s.type === 'do').map(s => s.id);
  for (const id of ['quebra-correntes', 'asas-voltam', 'ouro-solta', 'davi', 'mira-desce', 'coliseu-cai', 'ato-6']) assert.ok(ids.includes(id), id);
  assert.ok(ids.indexOf('quebra-correntes') < ids.indexOf('ouro-solta') && ids.indexOf('ouro-solta') < ids.indexOf('coliseu-cai'));
  const main = readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8'); for (const id of ids) assert.ok(main.includes("case '" + id + "'"), id + ' não existe no jogo');
});

test('falas: curtas, sem símbolo nem personagem que saiu da história', () => {
  assert.ok(falas().length > 80);
  for (const f of falas()) assert.ok(f.text.length <= 125, f.text.length + ': ' + f.text);
  for (const re of [/suas asas/, /cinco lutas/, /Eu já vou/, /Cadê o meu filho/]) assert.match(text(), re);
  assert.doesNotMatch(text(), /porta do leste|contrato|bilhete|Editor|Paulo|página/i);
});

test('inventário: "equipar melhor" escolhe a espada de maior dano que o jogador tem', () => {
  assert.equal(bestSword(SWORDS, new Set()), 'prota');
  assert.equal(bestSword(SWORDS, new Set(['aurora'])), 'aurora');
  assert.equal(bestSword(SWORDS, new Set(['aurora', 'vigilia', 'celeste'])), 'celeste');
  const c = SHOP_ITEMS.find(i => i.id === 'celeste');
  assert.ok(c && c.step === ACT5N.next, 'a Espada Celestial só aparece na loja depois do coliseu');
});

test('coliseu: arena livre, muro com colisão e portão aberto a oeste', () => {
  const col = colosseumColliders(), hit = p => col.some(o => Math.hypot(o.x - p.x, o.z - p.z) < o.r);
  for (const p of [COLOSSEUM.spawn, COLOSSEUM.foe, COLOSSEUM.gateInner, COLOSSEUM.gate, ...COLOSSEUM.waiting]) assert.ok(!hit(p), JSON.stringify(p));
  assert.ok(hit({ x: COLOSSEUM.center.x + 17, z: COLOSSEUM.center.z }), 'o muro do pódio a leste bloqueia');
  assert.ok(inArena(COLOSSEUM.foe.x, COLOSSEUM.foe.z) && !inArena(COLOSSEUM.gate.x, COLOSSEUM.gate.z));
  assert.ok(Math.abs(COLOSSEUM.center.x - COLOSSEUM_REGION.cx) < 1);
});
