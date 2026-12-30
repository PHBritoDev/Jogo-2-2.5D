import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from './act6-flow.js';
import { DESERT, DESERT_REGION, inDesert, fragmentsHeld } from './desert3d.js';
const { ACT6N, REMATCH, GREED_FORMS, act6Presentation, isAct6Step, nextRematch, greedReward } = A;
const all = () => ['desertArrivalScene', 'statueScene', 'closedPortalScene', 'mysteryPortalScene', 'returnStatueScene', 'greedIntroScene', 'greedPhase2Scene', 'greedPhase3Scene', 'greedFallScene', 'epilogueScene']
  .flatMap(n => A[n]()).concat(REMATCH.flatMap(r => A.rematchIntroScene(r.key).concat(A.rematchOutroScene(r.key))));
const text = () => all().filter(s => s.type === 'say').map(s => s.text).join(' \n ');

test('etapas 27–30, revanche na ordem dos Bispos e três formas da Ganância', () => {
  assert.deepEqual([ACT6N.desert, ACT6N.rematch, ACT6N.greed, ACT6N.done], [27, 28, 29, 30]);
  assert.ok(isAct6Step(27) && isAct6Step(29) && !isAct6Step(26) && !isAct6Step(30));
  assert.deepEqual(REMATCH.map(r => r.key), ['bishop1', 'bishop2', 'bishop3', 'bishop4']);
  for (let i = 0; i < 4; i++) assert.equal(nextRematch(i).key, REMATCH[i].key);
  assert.equal(nextRematch(4), null);
  assert.deepEqual(GREED_FORMS.map(f => f.rig), ['greed1', 'greed2', 'greed3']);
  assert.ok(GREED_FORMS[2].hp > GREED_FORMS[1].hp && GREED_FORMS[1].hp > GREED_FORMS[0].hp);
  for (let s = 0; s <= 3; s++) assert.ok(act6Presentation(27, s).objective);
  for (let s = 0; s <= 4; s++) assert.match(act6Presentation(28, s).title, new RegExp('\\(' + s + '/4\\)'));
  assert.ok(act6Presentation(29, 0) && act6Presentation(29, 1));
  assert.deepEqual(greedReward(false), { coins: ACT6N.reward, xp: ACT6N.xp });
  assert.deepEqual(greedReward(true), { coins: 0, xp: 0 });
});

test('fragmentos: quatro na estátua, zero depois do caos, um por Bispo na revanche', () => {
  assert.equal(fragmentsHeld(26, 0), 4);
  assert.equal(fragmentsHeld(27, 1), 4); assert.equal(fragmentsHeld(27, 2), 0);
  for (let s = 0; s <= 4; s++) assert.equal(fragmentsHeld(28, s), s);
  assert.equal(fragmentsHeld(29, 0), 4); assert.equal(fragmentsHeld(30, 0), 0);
  for (const k of ['statue', 'offer', 'mystery', 'angels']) assert.ok(inDesert(DESERT[k].x, DESERT[k].z), k);
  assert.ok(!inDesert(DESERT_REGION.cx + DESERT_REGION.hx + 1, DESERT_REGION.cz));
});

test('Mod 420: falas do Ato VI pela BIBLIA (pacto, a Mira paga, a memória, o ouro na marca), sem o roteiro antigo', () => {
  const t = text();
  for (const re of [/O Guardador/, /quatro encaixes/, /Quatro pactos/, /Falta uma página/, /Fui eu/, /você não me segura/, /Eu sou ladra faz cem anos/,
    /Caíram\. Não soltaram/, /Foi ela que abriu isso/, /ninguém passa fome/, /Eu deixo ela ir/, /Deixa amanhecer/, /Ela vai te oferecer o que você mais quer/,
    /Cadê a Mira/, /Eu sou esse medo/, /Este fio me amarra nela/, /Já me guardaram cem anos/, /Vai, Mira\. Sem bilhete/, /Me deixa guardar a Lira/, /O golpe veio pelas costas/, /A Lira me viu morrer/, /Foi assim que todos eles começaram/,
    /Um de sete/, /voltou a descer/, /Ela está em Eldória/, /Foi o vento/])
    assert.match(t, re);
  for (const re of [/Sandra/, /Pessoa Misteriosa/, /Inveja/, /fragmento espacial/i, /anjos de baixo escalão/, /humanos imundos/, /Paulo/]) assert.doesNotMatch(t, re);
  const who = new Set(all().filter(s => s.type === 'say').map(s => s.who));
  assert.ok(who.has('Mira') && who.has('Aethraziel') && who.has('A Voz') && !who.has('Anjo-Guia'));
  // Mod 449 (decisão do criador): a Mira volta recrutada, luta na última forma e se vai quando a Ganância cai; no epílogo ela não aparece
  assert.ok(A.greedIntroScene().some(s => s.who === 'Mira') && A.greedPhase3Scene().some(s => s.who === 'Mira') && A.greedFallScene().some(s => s.who === 'Mira'));
  assert.ok(!A.epilogueScene().some(s => s.who === 'Mira'));
  const cai = A.greedFallScene().map(s => s.id || s.text);
  assert.ok(cai.indexOf('absorver') < cai.indexOf('mira-brilha') && cai.indexOf('mira-brilha') < cai.indexOf('mira-luz'));
  // a memória do ato vem antes do anjo chegar; o ouro entra na marca antes de "Um de sete"
  const p3 = A.greedPhase3Scene().map(s => s.id || s.text), fall = A.greedFallScene().map(s => s.id || s.text);
  assert.ok(p3.indexOf('memoria') < p3.indexOf('aliados-chegam'));
  assert.ok(fall.indexOf('absorver') >= 0 && fall.indexOf('absorver') < fall.indexOf('Um de sete.'));
});

test('cada cena só usa passos conhecidos do diretor', () => {
  for (const s of all()) assert.ok(['say', 'shot', 'do', 'ask', 'wait'].includes(s.type), JSON.stringify(s));
  const ids = all().filter(s => s.type === 'do').map(s => s.id).concat(all().flatMap(s => (s.with || []).map(w => w.id)));
  for (const id of ['fragmentos', 'caos', 'puxar-misteriosa', 'puxar-heroi', 'transformar', 'aliados-chegam', 'memoria', 'absorver', 'anjo-ouve', 'agua-volta', 'portal-anjos', 'entrar-portal', 'mira-presa', 'mira-vai-as-meninas', 'mira-vem', 'mira-brilha', 'mira-luz', 'carta-ao-vento'])
    assert.ok(ids.includes(id), id);
  for (const id of ['roubar-alma', 'sandra-revela', 'inveja-surge', 'ultimate-sandra']) assert.ok(!ids.includes(id), id);
  const world = readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const id of new Set(ids)) assert.ok(world.includes("case '" + id + "'"), 'diretor sem ' + id);
});
