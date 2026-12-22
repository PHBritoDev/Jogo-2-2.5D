// Mod 464 (C7): o Monstro de Areia é uma luta — boca que fecha sem rasgar, golpes que dá para esquivar, vida, bando e prêmio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { WORM, WEAK_MODES, wormPackSize, wormReward, leapHeight } from '../sandworm3d.js';
import { closeWeight, sampleCurve, VERME } from '../verme-rig3d.js';
import { ACHIEVEMENTS, BESTIARY } from '../progression3d.js';
import { BESTIARY_IDS } from '../act1-flow.js';
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('a boca fecha como um anel: a beirada anda toda, a nuca não', () => {
  assert.equal(closeWeight(-VERME.depth), 0); assert.equal(closeWeight(0), 1);
  let last = 0; for (let h = -.36; h <= .05; h += .01) { const w = closeWeight(h); assert.ok(w >= last - 1e-9); assert.ok(w - last < .08, 'sem degrau que rasgue a pele'); last = w; }
});

test('o corpo segue a curva pela distância real, sem esticar', () => {
  const P = () => ({ set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }, normalize() { const l = Math.hypot(this.x, this.y, this.z); this.x /= l; this.y /= l; this.z /= l; return this; } });
  const pts = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -3 }, { x: 0, y: -4, z: -3 }], o = P(), d = P();
  sampleCurve(pts, 5, o, d); assert.deepEqual([o.x, o.y, o.z], [0, -2, -3]); assert.deepEqual([d.x, d.y, d.z].map(Math.abs), [0, 1, 0]);
  sampleCurve(pts, 9, o, d); assert.equal(o.y, -6); // a cauda continua reto depois do último ponto
});

test('salto: passa na altura do herói, voa alto e mergulha do outro lado', () => {
  const S = WORM.scale; assert.ok(leapHeight(0) * S < VERME.ring * S * .6, 'a boca alcança quem está no chão');
  assert.ok(leapHeight(WORM.leapHalf) * S > 20); assert.ok(leapHeight(-.4) < -.3); assert.ok(leapHeight(1.2) < -.25);
});

test('todo golpe avisa com tempo de sair correndo', () => {
  const v = 4.2; // passo do herói na areia, sem correr nem dash
  assert.ok(WORM.warnTime * v > WORM.underR); assert.ok(WORM.leapRun * v > WORM.leapLane * WORM.scale);
  assert.ok((WORM.aimTime * (1 - WORM.aimLock) + WORM.strikeTime) * v * 1.05 > WORM.catchR);
  assert.ok(WORM.pitPull[0] < v && WORM.pitPull[1] > v, 'na borda dá para sair andando; perto da boca, só correndo ou com dash');
  assert.deepEqual([...WEAK_MODES], ['stuck', 'tired', 'stun']); assert.ok(WORM.stuckTime >= 4 && WORM.weak > 1);
});

test('vêm 1, depois 2, depois 3; o prêmio cresce e a primeira vitória vale o dobro', () => {
  assert.deepEqual([0, 1, 2, 9].map(w => wormPackSize(w)), [1, 2, 3, 3]); assert.equal(wormPackSize(9, true), 2);
  assert.equal(WORM.scales.length, 3); assert.equal(WORM.hp.length, 3);
  assert.ok(wormReward(3).coins > wormReward(2).coins && wormReward(2).coins > wormReward(1).coins);
  assert.equal(wormReward(1, true).coins, wormReward(1).coins * 2);
});

test('o jogo liga a luta: alvo, barra, solidez, registro e conquista', () => {
  assert.match(src, /wormHud&&encounterProfile==='verme'\)\|\|/); assert.match(src, /encounterProfile==='verme'\)\{el\.textContent=wormLabel\(\)/);
  assert.match(src, /real=sandworm\.hurt\(lost,ctx\)/); assert.match(src, /if\(wormFall\)\{const q=wormFall;wormFall=null;return q;\}/);
  const b = BESTIARY.find(e => e.id === 'verme'); assert.ok(b && BESTIARY_IDS.has('verme')); assert.ok(existsSync(new URL('../' + b.img, import.meta.url)));
  assert.ok(ACHIEVEMENTS.some(a => a.stat === 'worms' && a.goal === 3));
});
