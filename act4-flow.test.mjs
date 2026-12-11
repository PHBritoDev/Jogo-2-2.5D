import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from './act4-flow.js';
import { TOWER, TOWER_HALL, towerWalkable, floorTint } from './tower3d.js';
const { ACT4N, FLOORS, act4Presentation, floorFoes, nextFloor, scrollMultiplier, afterVeraxion } = A;
const SCENES = ['banditScene4', 'rivalReturnScene', 'towerViewScene', 'restScene', 'leaderDefeatScene', 'veraxionIntroScene', 'veraxionDefeatScene', 'towerFallScene', 'rivalRevealScene'];
const all = () => SCENES.flatMap(n => A[n]()).concat([1, 2, 3, 4, 5, 6, 7].flatMap(n => A.floorIntroScene(n).concat(A.floorClearScene(n))));
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ');

test('cada passo e piso do Ato IV tem objetivo', () => {
  for (let s = ACT4N.road; s <= ACT4N.after; s++) assert.ok(act4Presentation(s), 'passo ' + s);
  for (let f = 1; f <= 7; f++) assert.match(act4Presentation(ACT4N.tower, f).title, new RegExp(f + 'º PISO'));
  assert.ok(A.isAct4Step(21) && A.isAct4Step(24) && !A.isAct4Step(20) && !A.isAct4Step(25));
});

test('os números do roteiro: 1, 2, 3 e 4 guardiões; descanso no 5º; mini-chefe no 6º; líder + 2 no 7º', () => {
  assert.deepEqual([1, 2, 3, 4].map(n => floorFoes(n).length), [1, 2, 3, 4]);
  assert.equal(floorFoes(5).length, 0); assert.ok(FLOORS[5].rest);
  assert.deepEqual(floorFoes(6).map(f => f.kind), ['miniboss']);
  assert.deepEqual(floorFoes(7).map(f => f.kind), ['enemy4', 'enemy4', 'leader']);
  assert.equal(nextFloor(3), 4); assert.equal(nextFloor(7), 7);
  assert.ok(TOWER_HALL.foes.length >= 4);
});

test('falas essenciais do roteiro estão presentes, sem nome fixo', () => {
  const t = text();
  // Mod 417 — falas reescritas pela BÍBLIA v2 (a Estrada das Cartas, Mira, VÉRAXION carteiro-mor, a carta de Lira).
  for (const re of [/O que vale é o que vem dentro/, /Larga a mala/, /saiu da escada sem falar/, /Escondeu rápido demais/, /é de papel/, /Cada pedra é um envelope/, /A do meu irmão/,
    /Raspei de um contrato da Ganância/, /traz pra mim/, /Sonhei com o sino de Eldória/, /Eram gente/, /Prendi o choro/, /uma carta aqui com o seu nome/, /Eu li todas as cartas desta torre/,
    /carteiro-mor do sul/, /Na peste/, /Era só cuidado/, /traga-o de volta/, /Ele não te salvou, menino\. Ele te buscou/, /deixa as cartas chegarem/, /Guardei a metade maior do pão\. Lira/,
    /Eu contei pra VÉRAXION que você vinha/, /não espera o degelo pra viver/, /alguém mente pra você/, /Antes da Ganância tem o Coliseu/, /Ninguém sobe\. Ninguém lê/, /Aqui ninguém se machuca/,
    /Ainda dá tempo de não saber/])
    assert.match(t, re);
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
