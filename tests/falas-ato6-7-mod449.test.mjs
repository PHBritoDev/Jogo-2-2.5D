import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A6 from '../act6-flow.js';
import * as A7 from '../act7-flow.js';
import * as R from '../rio-vendido3d.js';
import { BOSS_TALK, MIRA_BARKS } from '../boss-taunts3d.js';

const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const CENAS6 = ['desertArrivalScene', 'statueScene', 'closedPortalScene', 'mysteryPortalScene', 'returnStatueScene', 'greedIntroScene', 'greedPhase2Scene', 'greedPhase3Scene', 'greedFallScene', 'epilogueScene'];
const CENAS7 = ['homecomingScene', 'reunionScene', 'gasparScene', 'gasparFallScene', 'halfScene'];
const REV = A6.REMATCH.map(r => r.key);
const falas = L => L.filter(s => s.text);

test('Mod 449 (N1): as falas dos Atos VI e VII cabem na legenda', () => {
  const todas = falas([...CENAS6.flatMap(n => A6[n]()), ...REV.flatMap(k => [...A6.rematchIntroScene(k), ...A6.rematchOutroScene(k)]), ...CENAS7.flatMap(n => A7[n]())]);
  assert.ok(todas.length > 120, String(todas.length));
  for (const s of todas) assert.ok(s.text.length <= 170, s.text.length + ': ' + s.text);
  for (const s of falas([...Object.values(R.ABEL_LINES).flat(), ...R.miraTreeLines(), ...R.aguaBarkLines(), ...A7.NYRA7])) assert.ok(s.text.length <= 200, s.text);
});

test('Mod 449 (N3): a Ganância fala na luta nas duas formas, sem repetir, e a Mira também', () => {
  for (const k of ['greedA', 'greedB']) for (const [sit, L] of Object.entries(BOSS_TALK[k].lines)) {
    assert.ok(L.length >= 2, k + ' ' + sit); assert.equal(new Set(L).size, L.length);
    for (const t of L) assert.ok(t.length <= 60, t);
  }
  assert.equal(MIRA_BARKS.length, 3);
});

test('Mod 449: a Mira volta, presa pelo fio, e vai embora quando a Ganância cai (decisão do criador)', () => {
  const ids = n => A6[n]().flatMap(s => [s.id, ...(s.with || []).map(w => w.id)]);
  assert.ok(ids('greedIntroScene').includes('mira-presa')); assert.ok(ids('greedPhase3Scene').includes('mira-vem'));
  assert.ok(ids('greedFallScene').includes('mira-luz')); assert.ok(ids('epilogueScene').includes('carta-ao-vento'));
  assert.ok(falas(A6.desertArrivalScene()).some(s => /você não me segura/.test(s.text)), 'a promessa vem antes');
});

test('Mod 449: a promessa ao Caetano é cumprida: a Bia está em Eldória e o herói conta a verdade', () => {
  const t = falas(A7.halfScene()).map(s => s.text).join(' ');
  assert.match(t, /Caetano/); assert.match(t, /porta fica aberta/); assert.match(t, /Ele morreu, Bia/);
});

test('Mod 449: a última fala dos quatro Bispos na revanche toca, e o corpo da Ganância fica no chão enquanto ela fala', () => {
  for (const k of ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion']) assert.match(src, new RegExp("revancheCai\\('" + k + "'\\)"));
  assert.match(src, /quedaDoBispo\('greedB','ganancia-cai'/);
  const limpa = src.slice(src.indexOf('function clearFallenSquad()'), src.indexOf('function clearFallenSquad()') + 160);
  assert.doesNotMatch(limpa, /'greed'/);
});

test('Mod 449: quem fala sem corpo no lugar usa a tomada anterior; a câmera não vai atrás de um inimigo em outro canto do mapa', () => {
  for (const s of falas([...A6.statueScene(), ...A6.closedPortalScene()])) if (/Ganância/.test(s.who)) assert.equal(s.actor, 'plano', s.text);
  const queda = falas(A6.greedFallScene()).find(s => s.who === 'A Voz'); assert.equal(queda.actor, 'plano');
});

test('Mod 449: a cena do Gaspar espera o modelo dele chegar', () => { assert.match(src, /gasparFalhou/); });
