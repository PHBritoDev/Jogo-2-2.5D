// Mod 439 (C8): Gaspar refeito — pesos do Blender no GLB, boca fechada em repouso, pose viva (asas, patas, garra, rugido,
// agarrão), voo alto, sopro de ouro em brasa que acerta onde aparece, põe o herói em chamas e deixa brasas no chão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as R from '../dragao-rig3d.js';
import { DG, createDragonFight } from '../dragao-boss3d.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const hero = (o = {}) => ({ x: 60, y: 0, z: 140, ground: 0, alive: true, dashing: false, ...o });
const mk = () => { const b = {}; for (const [n] of R.DG_BONES) b[n] = { rotation: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } } }; return b; };
const glbJson = f => { const b = readFileSync(new URL('../' + f, import.meta.url)); return JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()); };

test('os dois GLBs trazem os pesos do Blender (JOINTS_0/WEIGHTS_0) e o rig usa o que vem no arquivo', () => {
  for (const f of ['Dragao.glb', 'Dragao-4k.glb']) { const a = glbJson(f).meshes[0].primitives[0].attributes; assert.ok('JOINTS_0' in a && 'WEIGHTS_0' in a, f); }
  assert.match(read('dragao-rig3d.js'), /if \(!g\.attributes\.skinIndex \|\| !g\.attributes\.skinWeight\)/);
  assert.match(R.DRAGAO_FILE, /v=mod439/);
});

test('boca fechada em repouso; abre só no sopro, no rugido e na mordida', () => {
  const rest = mk(), roar = mk(), spit = mk(), bite = mk();
  R.dragonPose(rest, { t: .5, fold: 1 }); R.dragonPose(roar, { roar: 1, fold: 1 }); R.dragonPose(spit, { breath: 1 }); R.dragonPose(bite, { biteU: .5 });
  assert.ok(rest.jaw.rotation.x < R.JAW_REST + .05, 'boca aberta parado: ' + rest.jaw.rotation.x);
  for (const [k, b] of [['rugido', roar], ['sopro', spit], ['mordida', bite]]) assert.ok(b.jaw.rotation.x - R.JAW_REST > .5, k);
});

test('pose viva: passada mexe as quatro patas, garra levanta a pata do lado, agarrar estica as garras, rugido abre as asas no chão', () => {
  const poses = [0, .125, .25, .375, .5, .625, .75, .875].map(g => { const b = mk(); R.dragonPose(b, { fold: 1, walk: 1, gait: g }); return b; });
  for (const n of ['hindL0', 'hindR0', 'foreL0', 'foreR0']) { const xs = poses.map(p => p[n].rotation.x); assert.ok(Math.max(...xs) - Math.min(...xs) > .4, 'pata parada: ' + n); }
  for (const n of ['hindL1', 'foreR1']) { const xs = poses.map(p => p[n].rotation.x); assert.ok(Math.max(...xs) - Math.min(...xs) > .4, 'joelho não dobra no passo: ' + n); }
  const c = mk(); R.dragonPose(c, { fold: 1, clawU: .5, clawSide: 1 }); assert.ok(c.foreR0.rotation.x < -.9 && c.foreR0.rotation.x < c.foreL0.rotation.x - .5, 'garra direita não levantou');
  const g = mk(); R.dragonPose(g, { grab: 1, tuck: 1 }); assert.ok(g.hindL0.rotation.x < -.8 && g.foreR0.rotation.x < -.8, 'garras não foram à frente');
  const f = mk(), r = mk(); R.dragonPose(f, { fold: 1 }); R.dragonPose(r, { fold: 1, roar: 1 }); assert.ok(r.wingL0.rotation.z - f.wingL0.rotation.z > .6, 'rugido não abriu as asas');
});

function luta(seed, secs, mover) {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 30, seed }), h = hero(), ev = {}; let alt = 0;
  for (let i = 0; i < secs * 60; i++) { const t = i / 60; mover(h, t, i); if (i % 600 === 0 && i) F.hurt(F.s.maxHp * .06);
    for (const e of F.step(1 / 60, h)) ev[e.type] = (ev[e.type] || 0) + 1; if (F.s.airborne) alt = Math.max(alt, F.s.alt);
    for (const k of ['x', 'z', 'alt', 'yaw']) assert.ok(Number.isFinite(F.s[k]), k + ' NaN'); }
  return { F, ev, alt };
}
const circ = (h, t, i) => { h.x = 60 + Math.sin(t * .35) * 9; h.z = 152 + Math.cos(t * .35) * 9; h.dashing = i % 240 < 14; };

test('voa de verdade (sobe a 12 m+), ruge, combo de garras e põe o herói em chamas', () => {
  let roars = 0, soars = 0, ign = 0, claws = 0, maxAlt = 0;
  for (const seed of [423, 424, 425]) { const r = luta(seed, 150, circ); const S = r.F.s.stats; roars += S.roars; soars += S.soars; ign += S.ignites; claws += r.ev.clawSwipe || 0; maxAlt = Math.max(maxAlt, r.alt); }
  assert.ok(maxAlt >= 12, 'altura máxima ' + maxAlt); assert.ok(roars >= 6 && soars >= 5, `rugidos ${roars} · voos altos ${soars}`);
  assert.ok(ign >= 6, 'em chamas: ' + ign); assert.ok(claws >= 4, 'garras: ' + claws);
});

test('sopro acerta onde o fogo aparece (cone que abre + respingo) e o herói em chamas perde vida até rolar', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 30, seed: 9 }), h = hero({ x: 60, z: 150 });
  for (let i = 0; i < 200; i++) F.step(1 / 60, h);
  F.forceAct('breath'); const ev = []; for (let i = 0; i < 60 * 4; i++) ev.push(...F.step(1 / 60, h));
  assert.ok(ev.some(e => e.type === 'heroHit' && e.id === 'breath'), 'o sopro não acertou quem estava na mira');
  assert.ok(ev.some(e => e.type === 'heroBurn') && ev.some(e => e.type === 'heroHit' && e.id === 'burn'), 'não pegou fogo');
  assert.ok(F.s.beam === null || Number.isFinite(F.s.beam.width), 'largura do jato precisa ser número (o efeito usa)');
  h.dashing = true; const out = F.step(1 / 60, h); assert.equal(F.s.burn, 0); assert.ok(out.some(e => e.type === 'heroBurnOut'), 'o dash não apagou');
});

test('agarrão: o rasante que acerta CARREGA o herói e arremessa para dentro da arena; trava contra NaN', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 30, seed: 5 }), h = hero({ x: 60, z: 150 });
  for (let i = 0; i < 200; i++) F.step(1 / 60, h);
  F.forceAct('grab'); const ev = []; for (let i = 0; i < 60 * 3; i++) ev.push(...F.step(1 / 60, h));
  const g = ev.find(e => e.type === 'heroGrab'), th = ev.find(e => e.type === 'heroThrow');
  assert.ok(g && th, 'sem agarrão/arremesso'); assert.ok(Number.isFinite(th.kx) && Math.hypot(th.kx, th.kz) > .9);
  assert.ok(ev.some(e => e.type === 'heroHit' && e.id === 'throw' && e.dmg === DG.strafe.throwDmg));
  // herói resgatado pelo jogo para longe: o dragão não persegue o nada nem vira NaN
  const far = hero({ x: -1235, z: -75 }); for (let i = 0; i < 60 * 20; i++) F.step(1 / 60, far);
  assert.ok(Number.isFinite(F.s.x) && Math.hypot(F.s.x - 60, F.s.z - 152) <= 30);
});

test('jogo: sprite antigo do Enemy1 some na luta, agarrão/arremesso/brado/queimadura ligados', () => {
  const src = read('mundo-3d-prototype.js');
  assert.match(src, /encounterProfile='dragao';hideSquadProxy\(\);/);
  for (const k of ["case 'heroGrab'", "case 'heroThrow'", "case 'roar'", "case 'heroBurn'", 'D.fling', 'BRADO DA COBRANÇA']) assert.ok(src.includes(k), k);
  assert.match(src, /dragao-boss3d\.js\?v=mod439/);
});
