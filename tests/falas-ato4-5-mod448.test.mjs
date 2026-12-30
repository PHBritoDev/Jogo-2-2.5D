import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A4 from '../act4-flow.js';
import * as A5 from '../act5-flow.js';
import * as C from '../estrada-cartas3d.js';

const CENAS4 = ['banditScene4', 'rivalReturnScene', 'towerViewScene', 'restScene', 'leaderDefeatScene', 'veraxionIntroScene', 'veraxionDefeatScene', 'towerFallScene', 'angelTruthScene', 'archiveScene'];
const CENAS5 = ['signScene', 'gateScene', 'prizeScene', 'takePrizeScene', 'dropSwordScene'];
const falas = L => L.filter(s => s.text);

test('Mod 448 (N1): as falas dos Atos IV e V cabem na legenda', () => {
  const todas = falas([...CENAS4.flatMap(n => A4[n]()), ...[1, 2, 3, 4, 5, 6, 7].flatMap(n => [...A4.floorIntroScene(n), ...A4.floorClearScene(n), ...A5.roundIntroScene(n), ...A5.roundOutroScene(n)]), ...CENAS5.flatMap(n => A5[n]())]);
  assert.ok(todas.length > 100);
  for (const s of todas) assert.ok(s.text.length <= 170, s.text.length + ': ' + s.text);
  for (const s of falas([...Object.values(C.CELESTE_LINES).flat(), ...C.CAIXA_NOTEBOOK, ...A5.veteranLines(), ...A5.desertorLines(), ...A5.liraWallLines()])) assert.ok(s.text.length <= 200, s.text);
});

test('o jogador sempre sabe por que está indo: selo, torre e a porta que leva até a Ganância', () => {
  assert.match(A4.act4Presentation(21, 0).objective, /último selo/); assert.match(A4.act4Presentation(21, 2).objective, /torre do VÉRAXION/); assert.match(A4.act4Presentation(23, 0).objective, /selo/); assert.match(A4.act4Presentation(24).objective, /Aethraziel/);
  for (const s of [0, 1, 2]) assert.match(A5.act5Presentation(s).objective, /porta do leste/);
});

test('Mod 507: o segredo do anjo tem pistas antes de ser contado, e quem fala na festa volta na luta', () => {
  const t = n => falas(A4[n]()).map(s => s.text).join(' ');
  assert.match(t('archiveScene'), /selo de asa.*marca desenhada/); assert.match(t('leaderDefeatScene'), /Assinaram por você/); assert.match(falas(A4.floorClearScene(4)).map(s => s.text).join(' '), /O que você sabe do Aethraziel/);
  assert.ok(A4.towerFallScene().some(s => s.id === 'mira-rasga')); assert.ok(A4.towerFallScene(true).length > A4.towerFallScene().length, 'a Celeste só entra se o herói falou com ela');
  for (const c of A5.CONTRATADOS) assert.ok(c.feast.length >= 5 && c.feast.some(([q]) => q === 'heroi'), c.id);
});

test('quem continua o jogo salvo vê o adversário antes da luta: o modelo do Enemy1 é esperado', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /f\.rig==='enemy1'\?enemy1Pronto\(\)/);
  assert.match(src, /if\(rigName==='enemy1'&&!o\.mistura&&!rigSource\('enemy1'\)\)completaPack\(pack\);/);
});
