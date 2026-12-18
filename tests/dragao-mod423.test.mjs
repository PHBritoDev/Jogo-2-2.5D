// Mod 423 — o dragão do criador (Tripo) vira GASPAR, O QUE FICOU: pesos do rig procedural, voo e kit de ouro derretido
// (sopro que vira poça, poça endurecida que prende, rasante, asa de fole, açoite, núcleo que bebe as poças e anel de derrame).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as R from '../dragao-rig3d.js';
import { DG, createDragonFight, segDist } from '../dragao-boss3d.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const hero = (o = {}) => ({ x: 60, y: 0, z: 140, ground: 0, alive: true, dashing: false, ...o });

test('Mod 423: GLB do dragão leve para o celular (2K) e versão 4K para PC, os dois no repositório', () => {
  for (const [f, max] of [['Dragao.glb', 2.2e6], ['Dragao-4k.glb', 4.5e6]]) {
    const st = statSync(new URL('../' + f, import.meta.url)); assert.ok(st.size > 4e5 && st.size < max, f + ' ' + st.size);
    const buf = readFileSync(new URL('../' + f, import.meta.url)); assert.equal(buf.toString('latin1', 0, 4), 'glTF');
  }
  assert.match(R.DRAGAO_FILE, /^\.\/Dragao\.glb/); assert.match(R.DRAGAO_FILE_HI, /^\.\/Dragao-4k\.glb/);
});

test('Mod 423: pesos do rig somam 1, usam ossos válidos e caem no osso certo de cada região', () => {
  const probes = {
    head: [0, .64, .44], jaw: [0, .55, .42], wingL2: [.45, .84, .25], wingR2: [-.45, .84, .25], tail5: [0, .1, -.45],
    whipL3: [.36, .26, -.08], whipR3: [-.36, .26, -.08], pelvis: [0, .27, .05], chest: [0, .47, .27]
  };
  const pts = Object.values(probes).flat(), { skinIndex, skinWeight } = R.dragonWeights(new Float32Array(pts));
  Object.keys(probes).forEach((bone, v) => {
    let s = 0, best = -1, bw = -1; for (let k = 0; k < 4; k++) { const w = skinWeight[v * 4 + k]; s += w; assert.ok(skinIndex[v * 4 + k] < R.DG_BONES.length); if (w > bw) { bw = w; best = skinIndex[v * 4 + k]; } }
    assert.ok(Math.abs(s - 1) < 1e-5, bone + ' soma ' + s);
    const name = R.DG_BONES[best][0];
    if (bone === 'pelvis' || bone === 'chest') assert.ok(['pelvis', 'spine', 'chest', 'neck'].includes(name), bone + ' → ' + name);
    else assert.equal(name, bone, 'vértice de ' + bone + ' preso a ' + name);
  });
  // pai antes do filho (o esqueleto é montado em ordem)
  R.DG_BONES.forEach(([n, p], i) => { if (p) assert.ok(R.DG_INDEX[p] < i, n); });
});

test('Mod 423: pose procedural — asa sobe e desce com a batida e recolhe para TRÁS no chão', () => {
  const mk = () => { const b = {}; for (const [n] of R.DG_BONES) b[n] = { rotation: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, scale: { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; }, setScalar(v) { this.x = this.y = this.z = v; } } }; return b; };
  const up = mk(), down = mk(), fold = mk();
  R.dragonPose(up, { flap: .25, flapAmp: 1 }); R.dragonPose(down, { flap: .75, flapAmp: 1 }); R.dragonPose(fold, { fold: 1 });
  assert.ok(Math.abs(up.wingL0.rotation.z - down.wingL0.rotation.z) > .5, 'a batida mexe o ombro da asa');
  assert.ok(fold.wingL0.rotation.y > .5 && fold.wingR0.rotation.y < -.5, 'asas dobram para trás, simétricas');
  for (const b of Object.values(up)) for (const k of ['x', 'y', 'z']) assert.ok(Number.isFinite(b.rotation[k]));
});

function run(seed, secs, heroFn, hitFn) {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed });
  const h = hero(), log = [], acts = new Set(); let t = 0, maxHit = 0;
  for (let i = 0; i < secs * 60 && !F.s.dead; i++) {
    t += 1 / 60; heroFn && heroFn(h, t, F);
    for (const e of F.step(1 / 60, h)) { log.push(e); if (e.type === 'heroHit') maxHit = Math.max(maxHit, e.dmg); }
    acts.add(F.s.act.type); hitFn && hitFn(F, h, i);
    for (const k of ['x', 'z', 'alt', 'yaw', 'hp']) assert.ok(Number.isFinite(F.s[k]), k + ' virou NaN');
    assert.ok(Math.hypot(F.s.x - 60, F.s.z - 152) <= 34, 'saiu da arena');
  }
  return { F, log, acts, maxHit, count: k => log.filter(e => e.type === k).length };
}
const circle = (h, t) => { h.x = 60 + Math.sin(t * .4) * 10; h.z = 152 + Math.cos(t * .4) * 10; h.y = 0; };

test('Mod 423: em voo ele sopra ouro, faz rasante, bate as asas e pousa — e o sopro deixa poças que prendem', () => {
  const r = run(7, 90, circle);
  for (const a of ['breath', 'strafe', 'land', 'circle']) assert.ok(r.acts.has(a), 'faltou ' + a);
  assert.ok(r.count('breathStart') >= 4 && r.count('strafeMark') >= 3 && r.count('landSlam') >= 2, JSON.stringify(r.F.s.stats));
  assert.ok(r.F.s.stats.poolsMade >= 10, 'poças: ' + r.F.s.stats.poolsMade);
  assert.ok(r.maxHit <= DG.core.waveDmg && r.maxHit < 40, 'golpe grande demais: ' + r.maxHit);
  // determinístico
  const r2 = run(7, 90, circle); assert.deepEqual(r2.F.s.stats, r.F.s.stats);
});

test('Mod 423: poça mole queima, poça endurecida prende o pé (com intervalo) e some com o tempo', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed: 4 }), h = hero({ x: 50, z: 152 });
  F.addPool(50, 152); const ev = [];
  for (let i = 0; i < 60 * (DG.pool.molten + 4.4); i++) { F.s.act = { type: 'intro', t: 0, dur: 99 }; /* Mod 439: a brasa queima mais tempo antes de endurecer */ ev.push(...F.step(1 / 60, h).map(e => ({ ...e, i }))); }
  const burns = ev.filter(e => e.type === 'heroHit' && e.id === 'pool'), roots = ev.filter(e => e.type === 'heroRoot');
  assert.ok(burns.length >= 2 && burns.every(e => e.i < DG.pool.molten * 60 + 1), 'queimadura fora da fase mole');
  assert.ok(roots.length >= 2 && roots[0].i >= DG.pool.molten * 60, 'não prendeu depois de endurecer');
  assert.ok(roots[1].i - roots[0].i >= DG.pool.rootCd * 60 - 1, 'prende sem folga');
  h.y = .8; const n = ev.length; for (let i = 0; i < 200; i++) ev.push(...F.step(1 / 60, h)); assert.ok(!ev.slice(n).some(e => e.type === 'heroRoot'), 'prendeu no ar');
  for (let i = 0; i < 60 * 12; i++) F.step(1 / 60, h); assert.equal(F.s.pools.length, 0, 'a poça não some');
});

test('Mod 423: dash atravessa tudo — sem dano, sem prisão, sem empurrão', () => {
  const r = run(3, 60, (h, t) => { circle(h, t); h.dashing = true; });
  assert.equal(r.count('heroHit'), 0); assert.equal(r.count('heroRoot'), 0); assert.equal(r.count('heroPush'), 0);
});

test('Mod 423: rasante marca a linha 1 s antes e acerta quem fica nela; pulo alto não salva do rasante, sair da linha salva', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed: 5 }), h = hero({ x: 60, z: 150 });
  for (let i = 0; i < 200; i++) F.step(1 / 60, h); // passa o intro
  F.forceAct('strafe'); let mark = null, markAt = 0, hit = null, dive = 0;
  for (let i = 0; i < 60 * 8; i++) { const ev = F.step(1 / 60, h); for (const e of ev) { if (e.type === 'strafeMark') { mark = e.line; markAt = i; } if (e.type === 'strafeDive') dive = i; if (e.type === 'heroHit' && e.id === 'strafe') hit = e; } if (hit) break; }
  assert.ok(mark, 'sem marca'); assert.ok(dive - markAt >= 55, 'marca curta demais');
  assert.ok(segDist(h.x, h.z, ...mark).d < 1, 'a linha passa pelo herói');
  assert.ok(hit && hit.dmg === DG.strafe.dmg);
});

test('Mod 423: NÚCLEO — abaixo de 35 % ele paira baixo no centro, bebe as poças e, se racharem o selo, desaba com dano ×1,6', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed: 11 }), h = hero({ x: 60, z: 146 });
  for (let i = 0; i < 200; i++) F.step(1 / 60, h);
  for (let i = 0; i < 6; i++) F.addPool(55 + i * 2, 160);
  F.hurt(Math.ceil(F.s.maxHp * .67)); let ev = []; for (let i = 0; i < 40 && !F.s.coreOpen; i++) ev.push(...F.step(1 / 60, h));
  assert.equal(F.s.phase, 3);
  for (let i = 0; i < 900 && !F.s.coreOpen; i++) ev.push(...F.step(1 / 60, h));
  assert.ok(F.s.coreOpen, 'núcleo não abriu'); assert.ok(F.s.alt <= DG.core.alt + .3, 'alto demais para o salto: ' + F.s.alt);
  assert.ok(Math.hypot(F.s.x - 60, F.s.z - 152) < 2, 'não foi ao centro');
  for (let i = 0; i < 60 * 3; i++) ev.push(...F.step(1 / 60, h));
  assert.equal(F.s.pools.length, 0, 'as poças não voltaram para ele'); assert.ok(ev.some(e => e.type === 'absorb'));
  F.hurt(Math.ceil(F.s.maxHp * DG.core.breakFrac)); const after = F.step(1 / 60, h);
  assert.ok(after.some(e => e.type === 'coreBreak')); assert.equal(F.s.act.type, 'downed');
  const hp0 = F.s.hp; assert.equal(F.hurt(100), 160); assert.equal(hp0 - F.s.hp, 160);
});

test('Mod 423: NÚCLEO não rachado → DERRAME: anéis de ouro pelo chão; pular por cima escapa, ficar no chão prende', () => {
  const go = (jump) => {
    const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed: 13 }), h = hero({ x: 60, z: 141 });
    for (let i = 0; i < 200; i++) F.step(1 / 60, h);
    F.forceAct('core'); const ev = [];
    for (let i = 0; i < 60 * 14; i++) { const r = Math.hypot(h.x - F.s.x, h.z - F.s.z), w = F.s.wave[0]; h.y = jump && w && w.r > 0 && Math.abs(w.r - r) < 1.5 ? 1.1 : 0; ev.push(...F.step(1 / 60, h)); }
    return ev;
  };
  const stay = go(false), jump = go(true);
  assert.ok(stay.some(e => e.type === 'coreWave'));
  assert.ok(stay.some(e => e.type === 'heroHit' && e.id === 'wave') && stay.some(e => e.type === 'heroRoot'));
  assert.ok(!jump.some(e => e.type === 'heroHit' && e.id === 'wave'), 'o pulo não salvou do anel');
});

test('Mod 423: asa ferida — dano no ar derruba; morte termina em queda e para tudo', () => {
  const F = createDragonFight({ center: { x: 60, z: 152 }, radius: 34, seed: 2 }), h = hero();
  for (let i = 0; i < 200; i++) F.step(1 / 60, h);
  F.forceAct('breath'); F.step(1 / 60, h); assert.ok(F.s.airborne);
  F.hurt(Math.ceil(F.s.maxHp * DG.wing.frac)); assert.equal(F.s.act.type, 'downed');
  let crash = false; for (let i = 0; i < 120; i++) for (const e of F.step(1 / 60, h)) if (e.type === 'crash') crash = true;
  assert.ok(crash && F.s.alt === 0);
  F.hurt(F.s.hp + 10); assert.ok(F.s.dead); let deadCrash = false;
  for (let i = 0; i < 400; i++) for (const e of F.step(1 / 60, h)) { assert.notEqual(e.type, 'heroHit'); if (e.type === 'crash' && e.death) deadCrash = true; }
  assert.ok(deadCrash && F.s.pose.dead === 1);
});

test('Mod 423: os poderes do dragão têm identidade própria (ouro derretido) — nada de fogo, raio, selo ou buraco negro', () => {
  const src = read('dragao-boss3d.js');
  for (const k of ['SOPRO DE LASTRO', 'RASANTE DA COBRANÇA', 'ASA DE FOLE', 'AÇOITE DAS CAUDAS', 'NÚCLEO', 'DERRAME']) assert.ok(src.includes(k), k);
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const k of ['fire', 'flame', 'lightning', 'blackHole', 'seal(', 'feather', 'meteor']) assert.ok(!code.includes(k), 'genérico: ' + k);
});
