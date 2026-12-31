// Mod 561: a vida volta sozinha só fora da luta, depois de 5 s de paz, e nunca passa do máximo.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { folegoFora, FOLEGO } from '../equilibrio3d.js';
test('fôlego: espera a paz, enche em menos de meio minuto e não passa do teto', () => {
  assert.equal(folegoFora(100, 1000, FOLEGO.espera - .1, .016), 0); assert.equal(folegoFora(0, 1000, 99, .016), 0, 'morto não recupera'); assert.equal(folegoFora(1000, 1000, 99, .016), 0);
  let hp = 88, t = 0; while (hp < 1600 && t < 60) { hp += folegoFora(hp, 1600, 10, .016); t += .016; } assert.ok(t > 18 && t < 30, 't=' + t); assert.ok(hp <= 1600);
  assert.ok(folegoFora(10, 1000, 10, 5) <= 10, 'travada de tela não enche a vida de uma vez');
});
test('no jogo: luta, dimensão, fuga e dano zeram a espera', () => {
  const s = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(s, /perigo=emLuta\|\|dimBattle\|\|nightFight\|\|voidMode\|\|fuga\|\|playerHP<folego\.hp/);
  assert.match(s, /case 'desmaiar':[^\n]*if\(!cineSkipping\)setTimeout/, 'PULAR não deixa a tela preta (Mod 560)');
});
test('a noite na estalagem alivia quem perde a mesma onda', async () => {
  const { criaCerco, CERCO } = await import('../cerco3.js'), c = criaCerco({}); c.comeca(3); c.bate(); assert.equal(c.porta, 100 - CERCO.golpe);
  c.recomeca(); assert.equal(c.porta, 100); c.comeca(3); c.bate(); assert.equal(c.porta, 100 - CERCO.golpe * .75);
  for (let i = 0; i < 5; i++) { c.recomeca(); c.comeca(3); } c.bate(); assert.equal(c.porta, 100 - CERCO.golpe * .5); c.vence(); assert.equal(c.falhas, 0);
});
