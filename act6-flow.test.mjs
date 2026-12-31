import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from './act6-flow.js';
import { DESERT, DESERT_REGION, inDesert } from './desert3d.js';
const { ACT6N, REMATCH, GREED_FORMS, act6Presentation, isAct6Step, nextRematch, greedReward } = A;
const all = () => ['desertArrivalScene', 'statueScene', 'mysteryPortalScene', 'portaoScene', 'returnStatueScene', 'greedIntroScene', 'greedPhase2Scene', 'greedPhase3Scene', 'greedFallScene', 'epilogueScene']
  .flatMap(n => A[n]()).concat(REMATCH.flatMap(r => A.rematchIntroScene(r.key).concat(A.rematchOutroScene(r.key))));
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ');

test('etapas 27–30, revanche na ordem dos Bispos e três formas da Ganância', () => {
  assert.deepEqual([ACT6N.desert, ACT6N.rematch, ACT6N.greed, ACT6N.done], [27, 28, 34, 30]);
  assert.ok(isAct6Step(27) && isAct6Step(34) && !isAct6Step(26) && !isAct6Step(30) && !isAct6Step(33));
  assert.deepEqual(REMATCH.map(r => r.key), ['bishop1', 'bishop2', 'bishop3', 'bishop4']);
  for (let i = 0; i < 4; i++) assert.equal(nextRematch(i).key, REMATCH[i].key);
  assert.equal(nextRematch(4), null);
  assert.deepEqual(GREED_FORMS.map(f => f.rig), ['greed1', 'greed2', 'greed3']);
  assert.ok(GREED_FORMS[2].hp > GREED_FORMS[1].hp && GREED_FORMS[1].hp > GREED_FORMS[0].hp);
  for (let s = 0; s <= 3; s++) assert.ok(act6Presentation(27, s).objective);
  for (let s = 0; s <= 4; s++) assert.match(act6Presentation(28, s).title, new RegExp('\\(' + s + '/4\\)'));
  assert.ok(act6Presentation(34, 0) && act6Presentation(34, 1) && !act6Presentation(34, 2));
  assert.deepEqual(greedReward(false), { coins: ACT6N.reward, xp: ACT6N.xp });
  assert.deepEqual(greedReward(true), { coins: 0, xp: 0 });
});

test('os lugares do ato ficam dentro do deserto', () => {
  for (const k of ['statue', 'offer', 'mystery', 'angels']) assert.ok(inDesert(DESERT[k].x, DESERT[k].z), k);
  assert.ok(!inDesert(DESERT_REGION.cx + DESERT_REGION.hx + 1, DESERT_REGION.cz));
});

test('Mod 509: a história nova do Ato VI diz o que aconteceu, o que fazer e por quê, sem o roteiro antigo', () => {
  const t = text(), chega = A.desertArrivalScene().map(s => s.text || '').join(' '), porta = A.statueScene().map(s => s.text || '').join(' ');
  // antes de voar: por que a pé não dá, quem é a isca, o que derruba e o que limpa
  for (const re of [/embaixo da estátua/, /Ele come tudo que pisa ali/, /buscar as asas/, /eu sou a isca/, /encher de areia, você cai/, /ar quente/]) assert.match(chega, re);
  // a Ganância traz os quatro de volta e leva a Mira pelo sangue
  for (const re of [/abriu a porta dela/, /Os seus Bispos morreram/, /Os quatro\. Eu estou sentindo/, /pedaço meu/, /O contrato rasgou/, /Passe pelos quatro/]) assert.match(porta, re);
  for (const re of [/Um de sete/, /você morre junto/, /prometi para o Leif/, /mandei o Gaspar para Eldória/, /água está voltando/]) assert.match(t, re);
  for (const re of [/Guardador/, /pacto/i, /página/i, /guard(ei|aram) cem anos/, /ladra/, /Sandra/, /Inveja/, /fragmento/i, /Bia\b/, /garantia/, /Paulo/]) assert.doesNotMatch(t, re);
  for (const s of all()) if (s.text) assert.ok(s.text.length <= 124, s.text.length + ': ' + s.text);
  // os Bispos provocam e nenhum se arrepende
  for (const r of REMATCH) assert.doesNotMatch(A.rematchIntroScene(r.key).concat(A.rematchOutroScene(r.key)).map(s => s.text || '').join(' '), /perd[ãa]o|desculp|obrigad/i);
  assert.ok(!A.epilogueScene().some(s => s.who === 'Mira'));
  const p3 = A.greedPhase3Scene().map(s => s.id || s.text), fall = A.greedFallScene().map(s => s.id || s.text), i = (L, x) => { const k = L.indexOf(x); assert.ok(k >= 0, x); return k; };
  assert.ok(i(p3, 'aliados-chegam') < i(p3, 'mira-vem'));
  assert.ok(i(fall, 'memoria') < i(fall, 'absorver') && i(fall, 'absorver') < i(fall, 'mira-brilha') && i(fall, 'mira-brilha') < i(fall, 'mira-luz'));
});

test('cada cena só usa passos conhecidos do diretor', () => {
  for (const s of all()) assert.ok(['say', 'shot', 'do', 'ask', 'wait'].includes(s.type), JSON.stringify(s));
  const ids = all().filter(s => s.type === 'do').map(s => s.id).concat(all().flatMap(s => (s.with || []).map(w => w.id)));
  for (const id of ['areia-mexe', 'verme-porta', 'mira-chega6', 'bispos-voltam', 'caos', 'puxar-misteriosa', 'puxar-heroi', 'transformar', 'aliados-chegam', 'memoria', 'absorver', 'anjo-ouve', 'agua-volta', 'portal-anjos', 'entrar-portal', 'mira-presa', 'mira-levada', 'mira-vem', 'mira-brilha', 'mira-luz', 'portao-sobe', 'tranca', 'portao-abre', 'portao-anjo', 'escuro6'])
    assert.ok(ids.includes(id), id);
  for (const id of ['roubar-alma', 'sandra-revela', 'inveja-surge', 'ultimate-sandra']) assert.ok(!ids.includes(id), id);
  const world = readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const id of new Set(ids)) assert.ok(world.includes("case '" + id + "'"), 'diretor sem ' + id);
});
