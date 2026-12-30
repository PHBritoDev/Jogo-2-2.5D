// Mod 554 — os quatro Bispos em seguida: 25% de vida entre eles, morreu recomeça do primeiro, prêmio só no fim.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { REVANCHE, vidaAoSeguir, vidaGuardada, aoVencer, aoCair } from '../revanche6.js';
import { REMATCH, act6Presentation } from '../act6-flow.js';
test('Mod 554: entre um Bispo e outro só volta um quarto da vida', () => {
  assert.equal(REMATCH.length, REVANCHE.total); assert.equal(vidaAoSeguir(100, 1000), 350); assert.equal(vidaAoSeguir(900, 1000), 1000); assert.equal(vidaAoSeguir(0, 1000), 251); assert.equal(vidaAoSeguir(NaN, 800), 201);
});
test('Mod 554: vencer segue direto; cair volta ao primeiro; o prêmio sai uma vez só', () => {
  let sub = 0, premios = 0; for (let i = 0; i < 4; i++) { const v = aoVencer(sub); assert.equal(v.segue, i < 3); premios += v.premio; sub = v.sub; } assert.equal(sub, 4); assert.equal(premios, 1);
  for (const s of [0, 1, 2, 3]) assert.equal(aoCair(s), 0); assert.equal(aoCair(4), 4);
});
test('Mod 554: fechar o jogo no meio não cura', () => {
  assert.equal(vidaGuardada('0.3'), .3); assert.equal(vidaGuardada(null), .5); assert.equal(vidaGuardada('99'), 1); assert.equal(vidaGuardada('x'), .5); assert.equal(vidaGuardada('-1'), .05);
});
test('Mod 554: a tela e o objetivo avisam a regra, e o jogo usa as regras daqui', () => {
  assert.match(act6Presentation(28, 1).objective, /recomeça do primeiro/); const html = fs.readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8'), m = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(html, /25% da vida/); assert.match(m, /lutaDaRevanche\(hp,true\)/); assert.match(m, /act1Advance\(ACT6N\.rematch,aoCair\(act1Sub\)\)/);
});
