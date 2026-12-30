import test from 'node:test';
import assert from 'node:assert/strict';
import { PROSAS } from '../viagem3d.js';
import { SIDE_QUESTS, falaDoPedido, linhaDoPedido } from '../sidequests3d.js';
import { talkPhase, openConversation, answerTopic, TALK_IDS } from '../eldoria-village-talk.js';
import { BOSS_TALK, falasDaHora } from '../boss-taunts3d.js';
import { readFileSync } from 'node:fs';
import { COBRADORES } from '../cobradores3d.js';
import { ROUNDS, roundIntroScene, prizeScene, recusaScene } from '../act5-flow.js';
import { SEQUENCIAS, GOLPES } from '../bandit-squad3d.js';
import { vidaDoInimigo } from '../equilibrio3d.js';
import { guardaFirme } from '../parado-calmo3d.js';

const textos = L => L.map(p => p.text).join(' ');
test('Mod 558: ninguém diz que não há pássaros onde eles aparecem', () => {
  for (const p of PROSAS) assert.doesNotMatch(p.falas.join(' '), /p[áa]ssar/i);
});
test('Mod 558: pedido pego depois da vitória não fala como se a vila ainda estivesse presa', () => {
  for (const q of SIDE_QUESTS) {
    assert.equal(falaDoPedido(q, 'offer', 4), q.offer);
    for (const qual of ['offer', 'turnIn']) { const L = falaDoPedido(q, qual, 12); assert.notEqual(L, q[qual], q.id); assert.equal(L[0].who, q[qual][0].who);
      for (const p of L) assert.ok(p.text.length < 125, p.text);
      assert.doesNotMatch(textos(L), /quando elas voltarem|traz elas de volta|querendo fugir|Se você matar o Bispo|acabar com aquele Bispo/); }
    assert.ok(linhaDoPedido(q, 12));
  }
});
test('Mod 558: a vila acompanha a história depois do primeiro Bispo', () => {
  assert.deepEqual([8, 14, 15, 30, 35].map(talkPhase), ['depois', 'depois', 'longe', 'longe', 'fim']);
  for (const id of TALK_IDS) for (const questStep of [16, 24, 35]) {
    const mem = { v: 1, npc: {} }, o = openConversation(id, { questStep, hour: 22 }, mem);
    const t = textos(o.opening) + o.options.filter(x => x.id !== 'tchau').map(x => textos(answerTopic(id, x.id, { questStep }, mem).pages)).join(' ');
    assert.doesNotMatch(t, /Cinzária|vira ouro se|O Bento sumiu/, id + ' ' + questStep);
  }
});
test('Mod 558: com as asas de volta, ninguém provoca pela falta delas', () => {
  for (const { lines } of Object.values(BOSS_TALK)) { const d = falasDaHora(lines, true);
    for (const [k, L] of Object.entries(d)) { assert.ok(L.length, k); assert.doesNotMatch(L.join(' '), /sem asas/i); }
    assert.equal(falasDaHora(lines, false), lines); }
});
test('Mod 558: nenhum inimigo usa o corpo do herói; o campeão de ouro é o pai do Nico', () => {
  const jogo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.doesNotMatch(jogo, /rigs\.\w+=\{model:m,mixer|buildShadowRig|makeFoeClone\('sombra'/);
  assert.equal(jogo.match(/cloneSkinned\(model\)/g).length, 1, 'só o retrato do herói copia o corpo dele');
  for (const C of Object.values(COBRADORES)) assert.doesNotMatch(C.corpo, /Prota/);
  assert.ok(ROUNDS.at(-1).campeao); const t = JSON.stringify([roundIntroScene(5), prizeScene(), recusaScene()]);
  assert.match(t, /Amaro/); assert.doesNotMatch(t, /sombra|Davi/, 'Davi é nome comum de herói: o pai do Nico não pode ter o mesmo');
  for (const [nome, L] of Object.entries(SEQUENCIAS.campeao)) for (const g of L) assert.ok(GOLPES.campeao[g], nome + ' ' + g);
  assert.ok(vidaDoInimigo('campeao', 0, 1, 25) > 10 * vidaDoInimigo('e4', 0, 1, 25) / 2);
});
const dir = process.env.COMBAT_THREE_DIR;
test('Mod 558: a guarda do herói balança um terço e olha para a frente', { skip: !dir }, async () => {
  const T = await import(dir + '/build/three.module.js'), raiz = new T.Group(), pescoco = new T.Bone(), cabeca = new T.Bone(); pescoco.name = 'Neck'; cabeca.name = 'Head'; raiz.add(pescoco); pescoco.add(cabeca);
  const q = g => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), g * Math.PI / 180).toArray();
  const c = guardaFirme(T, raiz, new T.AnimationClip('Idle', 1, [new T.QuaternionKeyframeTrack('Neck.quaternion', [0, 1], [...q(-26), ...q(4)]), new T.QuaternionKeyframeTrack('Head.quaternion', [0, 1], [...q(0), ...q(0)])]), { sobra: .34, lado: 26, cima: 0 });
  const v = c.tracks[0].values, h = c.tracks[1].values, giro = (a, i) => 2 * Math.atan2(a[i + 1], a[i + 3]) * 180 / Math.PI;
  assert.ok(Math.abs(giro(v, 0) + giro(h, 0)) < 1); assert.ok(Math.abs(giro(v, 4) - giro(v, 0) - 30 * .34) < 1);
});
