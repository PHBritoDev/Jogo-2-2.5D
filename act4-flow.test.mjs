import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from './act4-flow.js';
import { TOWER, TOWER_HALL, towerWalkable, floorTint } from './tower3d.js';
const { ACT4N, FLOORS, act4Presentation, floorFoes, nextFloor, scrollMultiplier, afterVeraxion } = A;
const SCENES = ['banditScene4', 'rivalReturnScene', 'towerViewScene', 'restScene', 'leaderDefeatScene', 'veraxionIntroScene', 'veraxionDefeatScene', 'towerFallScene', 'angelTruthScene', 'archiveScene'];
const all = () => SCENES.flatMap(n => A[n]()).concat([1, 2, 3, 4, 5, 6, 7].flatMap(n => A.floorIntroScene(n).concat(A.floorClearScene(n))));
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ');

test('cada passo e piso do Ato IV tem objetivo', () => {
  for (let s = ACT4N.road; s <= ACT4N.after; s++) assert.ok(act4Presentation(s), 'passo ' + s);
  for (let f = 1; f <= 7; f++) assert.match(act4Presentation(ACT4N.tower, f).title, new RegExp(f + 'º PISO'));
  assert.ok(A.isAct4Step(21) && A.isAct4Step(24) && !A.isAct4Step(20) && !A.isAct4Step(25));
});

test('cada piso é uma prova: só o 3º e o 7º têm luta, o 5º é descanso', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(n => floorFoes(n).length), [0, 0, 3, 0, 0, 0]); assert.ok(FLOORS[5].rest);
  assert.deepEqual([1, 2, 3, 4, 6].map(n => FLOORS[n].prova), ['balanca', 'caminho', 'leis', 'depoimento', 'martelo']);
  assert.deepEqual(floorFoes(7).map(f => f.kind), ['enemy4', 'enemy4', 'leader']);
  assert.equal(nextFloor(3), 4); assert.equal(nextFloor(7), 7); assert.ok(TOWER_HALL.foes.length >= 3);
  for (const n of [1, 2, 3, 4, 5, 6]) assert.match(act4Presentation(ACT4N.tower, n, true).objective, new RegExp('portal.*' + (n + 1) + 'º piso'));
});

test('falas essenciais do roteiro estão presentes, sem nome fixo', () => {
  const t = text();
  // Mod 507: o juiz, a lei que vale, os contratos, a ordem escondida e o anjo que responde.
  for (const re of [/O juiz perdoa a minha dívida/, /vendia sentença/, /o que ele fala vira lei/, /Aqui dentro a minha palavra é a lei/, /mentira queima/, /Joaquim, escrivão/, /selo de asa/, /Assinaram por você/,
    /Cada Pecado que ele matar fica preso dentro dele\. No sétimo, ele morre com todos/, /O guia sabe\. O guia não deve contar/, /Desde o dia em que eu fui te buscar/, /Eu tive medo/, /Hoje não\. Sai da minha frente/, /porque eu quero, e não porque mandaram/, /Não assina nada/])
    assert.match(t, re);
  for (const re of [/Lira/, /Firmina/, /mala 1\.204/, /carteiro/, /bilhete/]) assert.doesNotMatch(t, re, 'história antiga');
  assert.doesNotMatch(t, /Paulo/);
});

test('pergaminho (+20%) e recompensa única de VÉRAXION', () => {
  assert.equal(scrollMultiplier(false), 1); assert.equal(scrollMultiplier(true), 1.2);
  assert.equal(afterVeraxion({}).coinsGained, ACT4N.reward); assert.equal(afterVeraxion({ claimed: true }).xpGained, 0);
  assert.equal(afterVeraxion({ bishopsDefeated: 2 }).bishopsDefeated, 4);
});

test('torre: salão com chão onde importa e cores por piso', () => {
  for (const p of [TOWER_HALL.spawn, TOWER_HALL.center, TOWER_HALL.boss, TOWER_HALL.restSpot, ...TOWER_HALL.foes]) assert.ok(towerWalkable(p.x, p.z));
  assert.ok(!towerWalkable(20, 0));
  assert.notDeepEqual(floorTint(1), floorTint(7));
  assert.ok(Math.hypot(TOWER.door.x - TOWER.base.x, TOWER.door.z - TOWER.base.z) > TOWER.radius - .5, 'a porta fica fora do bloqueio da torre');
});
