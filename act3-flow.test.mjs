import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from './act3-flow.js';
import { readFileSync } from 'node:fs';
import { PROPOSITOS } from './proposito-flow.js';
import { SNOW_CITY, inSnowCity, INN, innWalkable, ICE_CAVE, iceCaveWalkable, DISTORTED, distortedWalkable, invertAxes, climate } from './snow3d.js';
const { ACT3N, act3Presentation, afterZarkhael } = A;
const SCENES = ['stairsScene', 'snowArrivalScene', 'innScene', 'nightStartScene', 'morningScene', 'hallScene', 'hallClearedScene', 'vaultScene', 'vaultDoneScene', 'zarkhaelIntroScene', 'zarkhaelDefeatScene', 'thawScene'];
const all = () => [...SCENES.flatMap(n => A[n]()), ...A.innScene({ ragna: true, oleo: 6 }), ...A.thawScene(true)];
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ');

test('cada passo e sub-etapa do Ato III tem objetivo', () => {
  for (let s = ACT3N.road; s <= ACT3N.boss; s++) assert.ok(act3Presentation(s), 'passo ' + s);
  for (let k = 0; k <= 3; k++) assert.ok(act3Presentation(ACT3N.road, k).objective.length > 8);
  for (let k = 0; k <= 2; k++) assert.ok(act3Presentation(ACT3N.city, k).objective.length > 8);
  for (let k = 0; k <= 3; k++) assert.match(act3Presentation(ACT3N.trap, k).title, new RegExp('ONDA ' + (k + 1)));
  for (let k = 0; k <= 4; k++) assert.ok(act3Presentation(ACT3N.cave, k).objective.length > 5);
  assert.match(act3Presentation(ACT3N.boss).title, /ZAR'KHAEL/);
  assert.equal(act3Presentation(20), null);
  assert.ok(A.isAct3Step(15) && A.isAct3Step(19) && !A.isAct3Step(14) && !A.isAct3Step(21));
});

test('Mod 500: o roteiro do Ato III (BIBLIA): o carrasco, a noite na estalagem, os anos roubados, o Leif', () => {
  const t = text();
  for (const re of [/Bjørn/, /braseiros/, /tranca a porta/, /carrasco do rei/, /anos/, /Leif/, /Elin/, /Sunniva/, /três invernos/, /terceiro selo/, /VÉRAXION/]) assert.match(t, re);
  for (const re of [/Halvard/, /vigia do sol/, /peste/, /trompa/, /\bsino\b/, /espelho/, /guilhotina/i, /cento e/, /Paulo/, /senhor/]) assert.doesNotMatch(t, re, 'sobrou da história antiga: ' + re);
});

test('Mod 500: quem ajudou no caminho aparece nas cenas', () => {
  const said = l => l.filter(s => s.type === 'say').map(s => s.text).join(' ');
  assert.match(said(A.thawScene(true)), /ponto da minha mãe/); assert.doesNotMatch(said(A.thawScene(false)), /ponto da minha mãe/);
  assert.notEqual(said(A.innScene({ ragna: true })), said(A.innScene({ ragna: false })), 'o Bjørn sabe da Ragna e do Bo');
});

test('cada ação das cenas do ato existe no jogo', () => {
  const src = readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const id of new Set(all().flatMap(s => s.type === 'do' ? [s.id] : (s.with || []).map(x => x.id)))) assert.ok(src.includes("case '" + id + "'"), id);
});

test('falas curtas (cabem em duas linhas de legenda)', () => {
  for (const s of all()) if (s.type === 'say') assert.ok(s.text.length <= 125, s.text);
});

test('Mod 427: sem frio em Invernália; Mod 500: sem venda de casaco (pedido do criador)', () => {
  assert.deepEqual(climate(true, false), { cold: false, speed: 1, mana: 1, dps: 0 });
  assert.equal(A.buyCoat, undefined); assert.ok(inSnowCity(SNOW_CITY.plaza.x, SNOW_CITY.plaza.z));
});

test('recompensa de ZAR\'KHAEL só uma vez', () => {
  assert.equal(afterZarkhael({}).coinsGained, ACT3N.reward);
  assert.equal(afterZarkhael({ claimed: true }).coinsGained, 0);
  assert.equal(afterZarkhael({ bishopsDefeated: 1 }).bishopsDefeated, 3);
});

test('áreas internas: estalagem, caverna e dimensão distorcida têm chão onde importa', () => {
  for (const p of [INN.spawn.hall, INN.spawn.room]) assert.ok(innWalkable(p.x, p.z), JSON.stringify(p));
  assert.ok(!innWalkable(INN.counter.x, INN.counter.z), 'o balcão bloqueia');
  assert.ok(!innWalkable(INN.bed.x, INN.bed.z), 'a cama bloqueia');
  assert.ok(!innWalkable(0, -10), 'entre os cômodos não há chão');
  for (const p of [ICE_CAVE.spawn, ICE_CAVE.portal, ICE_CAVE.end, ...ICE_CAVE.path]) assert.ok(iceCaveWalkable(p.x, p.z), JSON.stringify(p));
  assert.ok(!iceCaveWalkable(20, 0));
  for (const p of [DISTORTED.spawn, DISTORTED.portal, ...PROPOSITOS.anos.itens]) assert.ok(distortedWalkable(p.x, p.z));
  assert.deepEqual(invertAxes(1, -1, true), { x: -1, z: 1 });
  assert.deepEqual(invertAxes(1, -1, false), { x: 1, z: -1 });
});
