import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from './act5-flow.js';
import { SWORDS, SHOP_ITEMS } from './progression3d.js';
import { COLOSSEUM, colosseumColliders, inArena, COLOSSEUM_REGION } from './coliseum3d.js';
const { ACT5N, ROUNDS, roundForSub, subForRound, act5Presentation, bestSword } = A;
const all = () => ['signScene', 'gateScene', 'prizeScene', 'takePrizeScene', 'dropSwordScene', 'viaStartLines', 'liraWallLines', 'desertorBarkLines', 'desertorLines', 'veteranLines', 'questionLines'].flatMap(n => A[n]())
  .concat([1, 2, 3, 4, 5, 6, 7].flatMap(n => A.roundIntroScene(n).concat(A.roundOutroScene(n))), Object.values(A.NICO_LINES).flat(), A.CONTRATADOS.flatMap(c => c.feast.map(([who, text]) => ({ type: 'say', who, text }))));
const text = () => all().filter(s => s.type === 'say' || (s.who && s.text)).map(s => s.text).join(' \n ');

test('Mod 418: seis contratados com nome e pedido, e a sombra do herói na sétima luta', () => {
  assert.equal(ROUNDS.length, 7);
  assert.deepEqual(A.CONTRATADOS.map(c => c.id), ['ivo', 'marta', 'anselmo', 'gero', 'dalva', 'caetano']);
  for (const c of A.CONTRATADOS) { assert.ok(c.wants && c.feast.length >= 3 && c.intro.length && c.outro.length, c.id); assert.ok(c.hp >= 200); }
  assert.equal(ROUNDS[6].id, 'sombra'); assert.equal(ROUNDS[6].foes[0].rig, 'sombra'); assert.equal(ROUNDS[6].foes[0].hp, 'hero');
  for (let n = 1; n <= 7; n++) { assert.equal(roundForSub(subForRound(n)).n, n); assert.match(act5Presentation(subForRound(n)).title, new RegExp('LUTA ' + n + ' DE 7')); }
  for (const sub of [ACT5N.via, ACT5N.feast, ACT5N.arena]) assert.ok(act5Presentation(sub).objective);
  // o cartão de escolha: a cena do prêmio pergunta; a de pegar não pergunta de novo (o laço do jogo pergunta)
  assert.equal(A.prizeScene().at(-1).type, 'ask'); assert.ok(!A.takePrizeScene().some(s => s.type === 'ask'));
  const drop = A.dropSwordScene().flatMap(s => [s].concat(s.with || [])).filter(s => s.type === 'do').map(s => s.id);
  for (const id of ['largar-espada', 'contratos-caem', 'mira-desce', 'pagina', 'coliseu-cai', 'ato-6']) assert.ok(drop.includes(id), id);
});

test('falas da BIBLIA no Ato V: a pergunta, a memória da Lira, stans missus e a página da Mira', () => {
  const t = text();
  for (const re of [/Eu faria o mesmo que eles\?/, /Eu não quero um herói\. Quero meu irmão\./, /Stans missus/, /Ela vai saber que fui eu/, /Procurando isto\?/, /contrato só paga vencedor/, /uma metade maior que a outra/, /sem bilhete/,
    /queimado, amarrado, ferido e morto pelo ferro/, /A porta do leste/, /A Nina tem quatro anos/, /Caio/, /Cinzária/, /Invernália/, /figueira/, /Bia/])
    assert.match(t, re);
  assert.doesNotMatch(t, /Paulo|pessoa misteriosa|demônios de baixo escalão/);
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
