import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from './act3-flow.js';
import { SNOW_CITY, inSnowCity, INN, innWalkable, ICE_CAVE, iceCaveWalkable, DISTORTED, distortedWalkable, invertAxes, climate, COAT, COLD } from './snow3d.js';
const { ACT3N, act3Presentation, buyCoat, afterZarkhael } = A;
const SCENES = ['coatOfferScene', 'coatAcceptScene', 'coatRefuseScene', 'coatNoMoneyScene', 'stairsScene', 'snowArrivalScene', 'fisherScene', 'villagerScene', 'innScene', 'bedScene', 'cellarScene', 'cellarDefeatScene', 'raidScene',
  'angelReturnScene', 'caveArrivalScene', 'caveEndScene', 'distortedScene', 'distortedDefeatScene', 'zarkhaelIntroScene', 'zarkhaelDefeatScene', 'dawnScene'];
const all = () => [...SCENES.flatMap(n => A[n]()), ...A.dawnScene(true)];
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ') + ' \n ' + A.COLD_LINE;

test('cada passo e sub-etapa do Ato III tem objetivo', () => {
  for (let s = ACT3N.road; s <= ACT3N.boss; s++) assert.ok(act3Presentation(s), 'passo ' + s);
  for (let k = 0; k <= 3; k++) assert.ok(act3Presentation(ACT3N.road, k).objective.length > 8);
  for (let k = 0; k <= 4; k++) assert.ok(act3Presentation(ACT3N.city, k).objective.length > 8);
  for (let k = 0; k <= 3; k++) assert.ok(act3Presentation(ACT3N.trap, k).objective.length > 5);
  for (let k = 0; k <= 3; k++) assert.ok(act3Presentation(ACT3N.cave, k).objective.length > 5);
  assert.match(act3Presentation(ACT3N.boss).title, /ZAR'KHAEL/);
  assert.match(act3Presentation(ACT3N.boss, 1).title, /AMANHECER/);
  assert.match(act3Presentation(ACT3N.road, 2).title, /ESCADA DO SOL/);
  assert.equal(act3Presentation(20), null);
  assert.ok(A.isAct3Step(15) && A.isAct3Step(19) && !A.isAct3Step(14) && !A.isAct3Step(21));
});

test('Mod 422: o roteiro novo do Ato III (BIBLIA): a noite mais feliz, a escada, o Leif, a carta', () => {
  const t = text();
  for (const re of [/noite mais feliz/, /Escada|escada/, /Leif/, /trompa/, /Você está igual/, /Ficaram\. Comigo\./, /Você recebeu a minha carta\?/, /Que carta\?/,
    /Halvard/, /peste/, /estrada do sul/, /Vira o espelho/, /Guardião das Promessas/, /O sol! O sol voltou!/, /Sunniva/, /cento e três anos/,
    /Gero/, /senhor/, /Elin/, /mão acesa/, /Quem te trouxe de volta/, /primeira coisa que caiu em Invernália/, /estrada das cartas/, /casaco pequeno/, /menina de trança/])
    assert.match(t, re);
  for (const re of [/guilhotina/i, /Ganância está fazendo aqui/, /cinco por cento/, /Anjoooo/, /fingi a minha própria morte/, /Experimentos/])
    assert.doesNotMatch(t, re, 'o roteiro antigo saiu: ' + re);
  assert.doesNotMatch(t, /Paulo/);
});

test('Mod 422: as luvas da Sunniva mudam o fim (o Arne reconhece o ponto da filha)', () => {
  const said = l => l.filter(s => s.type === 'say').map(s => s.text).join(' ');
  assert.match(said(A.dawnScene(true)), /ponto da minha mulher/);
  assert.doesNotMatch(said(A.dawnScene(false)), /ponto da minha mulher/);
  assert.match(said(A.dawnScene(false)), /Ela te espera/);
  const ids = A.dawnScene(true).flatMap(s => s.type === 'do' ? [s.id] : (s.with || []).map(x => x.id));
  for (const id of ['amanhecer', 'virar-espelho', 'degelo', 'arne-levanta', 'arne-desce', 'leif-envelhece', 'leif-parte', 'mira-parte', 'petala-cai', 'anjo-escada', 'ato-4'])
    assert.ok(ids.includes(id), id);
});

test('falas curtas (cabem em duas linhas de legenda)', () => {
  for (const s of all()) if (s.type === 'say') assert.ok(s.text.length <= 170, s.text);
});

test('os números de inimigos do roteiro (3 no porão, 4 na cidade, guardião + 2) estão nos dados', () => {
  assert.equal(INN.cellarFoes.length, ACT3N.cellarFoes);
  assert.equal(SNOW_CITY.raid.length, ACT3N.raidFoes);
  assert.equal(DISTORTED.foes.length, ACT3N.dimFoes);
});

test('o casaco: compra só com moedas e uma vez; efeitos e frio', () => {
  assert.deepEqual(buyCoat(10, false, COAT.price), { ok: false, coins: 10, owned: false, reason: 'coins' });
  assert.deepEqual(buyCoat(40, false, COAT.price), { ok: true, coins: 40 - COAT.price, owned: true });
  assert.equal(buyCoat(40, true, COAT.price).ok, false);
  assert.deepEqual(climate(true, false), { cold: true, speed: COLD.speed, mana: COLD.mana, dps: COLD.dps });
  assert.equal(climate(true, true).cold, false);
  assert.equal(climate(true, true).mana, COAT.mana);
  assert.equal(climate(false, false).cold, false, 'o frio só vale dentro da cidade');
  assert.ok(inSnowCity(SNOW_CITY.plaza.x, SNOW_CITY.plaza.z));
  assert.ok(!inSnowCity(SNOW_CITY.seller.x, SNOW_CITY.seller.z), 'o vendedor fica na estrada, fora do frio');
});

test('recompensa de ZAR\'KHAEL só uma vez', () => {
  assert.equal(afterZarkhael({}).coinsGained, ACT3N.reward);
  assert.equal(afterZarkhael({ claimed: true }).coinsGained, 0);
  assert.equal(afterZarkhael({ bishopsDefeated: 1 }).bishopsDefeated, 3);
});

test('áreas internas: estalagem, caverna e dimensão distorcida têm chão onde importa', () => {
  for (const p of [INN.spawn.hall, INN.spawn.room, INN.spawn.cellar, INN.keeperCellar, ...INN.cellarFoes]) assert.ok(innWalkable(p.x, p.z), JSON.stringify(p));
  assert.ok(!innWalkable(INN.counter.x, INN.counter.z), 'o balcão bloqueia');
  assert.ok(!innWalkable(INN.bed.x, INN.bed.z), 'a cama bloqueia');
  assert.ok(!innWalkable(0, -10), 'entre os cômodos não há chão');
  for (const p of [ICE_CAVE.spawn, ICE_CAVE.portal, ICE_CAVE.end, ...ICE_CAVE.path]) assert.ok(iceCaveWalkable(p.x, p.z), JSON.stringify(p));
  assert.ok(!iceCaveWalkable(20, 0));
  for (const p of [DISTORTED.spawn, DISTORTED.miniboss, DISTORTED.portal, ...DISTORTED.foes]) assert.ok(distortedWalkable(p.x, p.z));
  assert.deepEqual(invertAxes(1, -1, true), { x: -1, z: 1 });
  assert.deepEqual(invertAxes(1, -1, false), { x: 1, z: -1 });
});
