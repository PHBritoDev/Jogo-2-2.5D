import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A4 from '../act4-flow.js';
import * as A5 from '../act5-flow.js';
import * as C from '../estrada-cartas3d.js';

const CENAS4 = ['banditScene4', 'rivalReturnScene', 'towerViewScene', 'restScene', 'leaderDefeatScene', 'veraxionIntroScene', 'veraxionDefeatScene', 'towerFallScene', 'rivalRevealScene'];
const CENAS5 = ['signScene', 'gateScene', 'prizeScene', 'takePrizeScene', 'dropSwordScene'];
const falas = L => L.filter(s => s.text);

test('Mod 448 (N1): as falas dos Atos IV e V cabem na legenda', () => {
  const todas = falas([...CENAS4.flatMap(n => A4[n]()), ...[1, 2, 3, 4, 5, 6, 7].flatMap(n => [...A4.floorIntroScene(n), ...A4.floorClearScene(n), ...A5.roundIntroScene(n), ...A5.roundOutroScene(n)]), ...CENAS5.flatMap(n => A5[n]())]);
  assert.ok(todas.length > 120);
  for (const s of todas) assert.ok(s.text.length <= 170, s.text.length + ': ' + s.text);
  for (const s of falas([...Object.values(C.CELESTE_LINES).flat(), ...C.CAIXA_NOTEBOOK, ...A5.veteranLines(), ...A5.desertorLines(), ...A5.liraWallLines()])) assert.ok(s.text.length <= 200, s.text);
});

test('Mod 448: o jogador sempre sabe por que está indo: os objetivos falam da Lira ou da porta por onde ela passou', () => {
  for (const [q, s] of [[21, 0], [21, 1], [21, 2], [22, 1], [23, 0]]) assert.match(A4.act4Presentation(q, s).objective, /Lira/);
  assert.match(A5.act5Presentation(0).objective, /Lira/);
  for (const s of [0, 1, 2]) assert.match(A5.act5Presentation(s).objective, /porta do leste/);
});

test('Mod 448: a traição da Mira tem pistas antes da confissão, e quem fala na festa volta na luta', () => {
  const t = n => falas(A4[n]()).map(s => s.text).join(' ');
  assert.match(t('rivalReturnScene'), /bilhete/); assert.match(t('towerViewScene'), /presta atenção em tudo/); assert.match(t('leaderDefeatScene'), /Quem avisou/);
  assert.ok(A4.towerFallScene().some(s => s.id === 'cartas-voltam'));
  const livro = C.CARTAS_EVENTS.find(e => e.id === 'livro').line;
  assert.match(livro, /Joaquim/); assert.match(livro, /menina de trança/);
  for (const c of A5.CONTRATADOS) assert.ok(c.feast.length >= 5 && c.feast.some(([q]) => q === 'heroi'), c.id);
});

test('quem continua o jogo salvo vê o adversário antes da luta: o modelo do Enemy1 é esperado', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /f\.rig==='enemy1'\?enemy1Pronto\(\)/);
  assert.match(src, /if\(rigName==='enemy1'&&!o\.mistura&&!rigSource\('enemy1'\)\)completaPack\(pack\);/);
});
