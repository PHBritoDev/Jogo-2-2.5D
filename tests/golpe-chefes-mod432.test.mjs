// Mod 432 (B3): golpe de chefe que encosta e não dá dano. Três causas medidas com o herói parado
// (tools/qa/golpes-chefes.cjs --luta): janela de dano fixa (±0,1 s) fora do arco visível, graça de 850 ms que engolia
// cortes novos e lâmina que passa por trás do herói quando o chefe está colado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { traceWindows, bossTraceContact } from '../boss-choreography3d.js';
import { swingFollowupAllowed } from '../veraxion-combo-damage3d.js';

// traço sintético: 120 Hz, 1 s; a ponta varre rápido entre .30 e .50 s (o "golpe" nominal está em .55)
function trace(fn, duration = 1) { const N = 120, frames = []; for (let i = 0; i <= N; i++) frames.push(fn(i / N * duration)); return { duration, frames }; }
const sweep = t => { const a = t < .3 ? -1.2 : t > .5 ? 1.2 : -1.2 + (t - .3) / .2 * 2.4; return [[[Math.sin(a) * .5, 1.2, Math.cos(a) * .5], [Math.sin(a) * 1.9, 1.0, Math.cos(a) * 1.9]]]; };

test('a janela de dano cobre o trecho em que a lâmina corre, não só ±0,1 s do tempo nominal', () => {
  const [w] = traceWindows(trace(sweep), [.55]);
  assert.ok(w[0] <= .31 && w[1] >= .66, JSON.stringify(w));
});

test('janelas de golpes vizinhos não se sobrepõem e nunca ficam menores que a antiga', () => {
  const tr = trace(t => sweep((t * 3) % 1)), hits = [.18, .51, .85], W = traceWindows(tr, hits);
  for (let n = 0; n < hits.length; n++) { assert.ok(W[n][0] <= hits[n] - .1 + 1e-9 && W[n][1] >= hits[n] + .11 - 1e-9 || W[n][1] - W[n][0] >= .2); if (n) assert.ok(W[n][0] >= W[n - 1][1] - 1e-9, JSON.stringify(W)); }
});

test('chefe colado: o braço que leva a arma acerta mesmo com a lâmina passando por trás do herói', () => {
  // lâmina de 1,0 a 2,2 m na frente varrendo da esquerda para a direita; herói a 0,7 m
  const tr = trace(t => { const a = -1.2 + t * 2.4; return [[[Math.sin(a) * 1.0, 1.2, Math.cos(a) * 1.0], [Math.sin(a) * 2.2, 1.1, Math.cos(a) * 2.2]]]; });
  const actor = { x: 0, y: 0, z: 0, yaw: 0 }, hero = { x: 0, y: 0, z: .7, radius: .35, height: 1.8 };
  let hit = false; for (let t = 0; t < 1; t += 1 / 60) hit ||= bossTraceContact(tr, t, t + 1 / 60, actor, hero);
  assert.ok(hit);
  const behind = { x: 0, y: 0, z: -.9, radius: .35, height: 1.8 }; let back = false;
  for (let t = 0; t < 1; t += 1 / 60) back ||= bossTraceContact(tr, t, t + 1 / 60, actor, behind);
  assert.equal(back, false, 'nas costas do chefe continua sem dano');
});

test('corte novo fere dentro da graça de 850 ms; o mesmo corte, dash e cedo demais não', () => {
  const tokA = {}, tokB = {}, now = 10000, base = { now, until: now + 500, hurtAt: now - 400, dash: false, perfectDodge: false };
  const last = { attackToken: tokA, combo: 1 };
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokB, combo: 1 }, base), true, 'outro golpe');
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokA, combo: 2 }, base), true, 'outra janela do mesmo combo');
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokA, combo: 1 }, base), false, 'mesmo corte não fere duas vezes');
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokB, combo: 1 }, { ...base, hurtAt: now - 120 }), false, 'menos de 300 ms do último dano');
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokB, combo: 1 }, { ...base, dash: true }), false, 'dash protege');
  assert.equal(swingFollowupAllowed(last, { kind: 'melee', attackToken: tokB, combo: 1 }, { ...base, perfectDodge: true }), false, 'esquiva perfeita protege');
  assert.equal(swingFollowupAllowed(last, { kind: 'vortex', attackToken: tokB, combo: 1 }, base), false, 'só corpo a corpo');
});

test('Mod 436: chefe com o corpo dentro da célula bloqueada (encostado na borda) ainda acerta o herói colado', () => {
  const tr = trace(t => { const a = -1.2 + t * 2.4; return [[[Math.sin(a) * .4, 1.2, Math.cos(a) * .4], [Math.sin(a) * 1.6, 1.1, Math.cos(a) * 1.6]]]; });
  const actor = { x: 0, y: 0, z: 0, yaw: 0 }, hero = { x: 0, y: 0, z: 1.05, radius: .42, height: 1.9 };
  const wallAtBoss = p => Math.hypot(p.x, p.z) < .45; // parede só onde o chefe está
  let hit = false; for (let t = 0; t < 1; t += 1 / 60) hit ||= bossTraceContact(tr, t, t + 1 / 60, actor, hero, wallAtBoss);
  assert.ok(hit);
  const wallBetween = p => p.z > .62 && p.z < .66; // parede de verdade entre os dois
  let through = false; for (let t = 0; t < 1; t += 1 / 60) through ||= bossTraceContact(tr, t, t + 1 / 60, actor, hero, wallBetween);
  assert.equal(through, false, 'parede entre os dois continua bloqueando');
});
