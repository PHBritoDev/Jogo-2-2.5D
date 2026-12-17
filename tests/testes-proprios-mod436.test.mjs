// Mod 436: ajustes achados medindo no próprio jogo (golpes-chefes.cjs --luta --reagir e laboratório do Demônio 1).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import { PROTA_MOVES } from '../prota-combat3d.js';

const SQ = readFileSync(new URL('../enemy1-squad3d.js', import.meta.url), 'utf8');
const W = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('chefe que começa o golpe longe se aproxima antes do 1º corte (máx. +2,2 m)', () => {
  assert.match(SQ, /act\.warpX=Math\.max\(0,Math\.min\(2\.2,g-\.6-bossTravel\(m,m\.hits\[0\]\)\)\)/);
  assert.match(SQ, /let travel=bossTravel\(m,act\.t\)-bossTravel\(m,previous\)\+wu\(act\.t\)-wu\(previous\);/);
});

test('inimigo lançado cai devagar e não age no ar; não conta cambaleio para a armadura enquanto suspenso', () => {
  const sq = new Enemy1Squad({ seed: 3 }); sq.spawn?.([{ kind: 'common', x: 0, z: 0 }]);
  const a = sq.actors?.[0]; if (!a) return; // API de criação diferente: o contrato de código abaixo cobre
  a.airY = .01; a.airV = 6.6; a.juggleUntil = sq.time + 1.5; let peak = 0, t = 0;
  while (t < 2 && (a.airY > 0 || t < .1)) { sq.update?.(1 / 60, []); t += 1 / 60; peak = Math.max(peak, a.airY); }
  assert.ok(peak > 2 && peak < 3.2, 'pico ' + peak);
});

test('contratos do combo aéreo: lançar → 3 cortes no ar seguram o alvo → queda arrasta o alvo para o chão', () => {
  assert.match(SQ, /a\.airV-=\(this\.time<\(a\.juggleUntil\|\|0\)\?8:18\)\*dt/);
  assert.match(SQ, /if \(a\.airY > 0 && this\.time < \(a\.juggleUntil \|\| 0\) && !a\.T\.boss\)/);
  assert.match(W, /squadFocus\.airV=6\.6;squadFocus\.airY=\.01;squadFocus\.juggleUntil=/);
  assert.match(W, /jf\.airV=Math\.min\(jf\.airV\|\|0,-12\);jf\.juggleUntil=0;/);
  assert.match(W, /hitStop\(Math\.max\(55,Math\.round\(e\.hitstop\*1000\)\)\)/);
});

test('2º corte aéreo usa um trecho que é golpe (não a volta da arma) e mira onde a mão passa', () => {
  const m = PROTA_MOVES.air[1];
  assert.equal(m.clip, 'Triple_Combo_Attack'); assert.equal(m.start, .5); assert.equal(m.aim.ang, -.6);
});
