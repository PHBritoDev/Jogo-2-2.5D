import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { temSaida, saidaPerto, criaVigia, PRESO } from '../solta-preso.js';

const anel = (x, z) => { const d = Math.hypot(x, z); return d < 1 || d > 2; }; // buraco de 1 m cercado por pedra

test('buraco fechado é reconhecido e a saída é o chão aberto mais perto', () => {
  assert.equal(temSaida(0, 0, anel), false);
  const s = saidaPerto(0, 0, anel, () => 0); assert.ok(s && Math.hypot(s.x, s.z) > 2 && Math.hypot(s.x, s.z) < 2.6);
  assert.equal(saidaPerto(0, 0, anel, (x, z) => Math.hypot(x, z) > 2 ? 20 : 0), null, 'nunca para o alto de um paredão');
});
test('parede, canto e corredor não contam como prisão', () => {
  assert.equal(temSaida(0, 0, (x) => x < .3), true);
  assert.equal(temSaida(0, 0, (x, z) => x < .3 && z < .3), true);
  assert.equal(temSaida(0, 0, (x) => Math.abs(x) < .3), true);
});
test('só confere quem insiste em andar sem sair do lugar', () => {
  const v = criaVigia(); let n = 0;
  for (let i = 0; i < 100; i++) n += v(0, 0, false, .1); assert.equal(n, 0, 'parado');
  for (let i = 0; i < 100; i++) n += v(i * .5, 0, true, .1); assert.equal(n, 0, 'andando');
  for (let i = 0; i < (PRESO.espera + 1) * 10; i++) n += v(60, 0, true, .1); assert.equal(n, 1, 'preso');
});
test('ligado no mundo, fora das cenas, dos sonhos e do voo', () => {
  const w = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(w, /soltaSePreso\(dt,Math\.hypot\(worldX,worldZ\)>\.2\);/);
  assert.match(w, /&&!\(walkRailingsOn&&eldoriaWalk\.blocked\(x,z,Math\.max\(P\.y,groundHeightAt\(x,z\)\),groundHeightAt\)\);\n if\(temSaida\(/, 'muro e ruína também contam');
  assert.match(w, /if\(voidMode\|\|voo\.on\|\|trav\.swimming\|\|!grounded\|\|cineActive\|\|act1Lock\|\|playerHP<=0\)return;/);
});
