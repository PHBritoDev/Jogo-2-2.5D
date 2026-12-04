// Mod 390 — Ganância: INVESTIDA DA PAREDE (voa com batida real até a parede, pousa de pés nela, mira e dispara como bala até o
// herói; impacto pequeno com rachadura no chão) + rig novo das asas (feito no Blender) no NewGanancia2.glb.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const G = await import(new URL('greed-boss3d.js', R));

// mundo: chão y = 0, PAREDE sólida em x > 10 (normal −X), teto alto
const solid = (x, y, z) => x > 10 || y > 30;
function segClear(ax, ay, az, bx, by, bz, r = 0) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.ceil(L / .2));
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k; if (solid(x, y, z) || (r && (solid(x + r, y, z) || solid(x - r, y, z) || solid(x, y, z + r) || solid(x, y, z - r)))) return false; } return true; }
const WALL = [{ x: 10 - G.GK.wall.foot, y: 6, z: 2, nx: -1, nz: 0, wx: 10, wz: 2 }];
function sim({ seed = 3, hero = {}, spots = WALL, wall = true } = {}) {
  const ev = [], dmg = []; let sq;
  sq = new Enemy1Squad({ seed, damageTarget: (id, d, info) => { dmg.push({ t: sq.time, d, ...info }); return 'hit'; }, event: (type, d) => ev.push({ t: sq.time, type, phase: d && (d.phase || d.stage), d: d && JSON.parse(JSON.stringify(d, (k, v) => (k === 'actor' || k === 'owner' || v instanceof Set) ? undefined : v)) }), meleeTrace: () => false, blocked: (x, z) => x > 10 });
  sq.ceilingAt = () => 30; sq.segClear = segClear; sq.abyssAnchor = { x: 0, y: 8, z: -25 };
  if (wall) sq.wallSpot = (a, t, ok) => { for (const p of spots) if (!ok || ok(p)) return { ...p }; return null; };
  const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind: 'greedB', hp: 1000 }])[0]; a.alert = 0;
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0, ...hero }; sq.setTargets([h]);
  const boss = () => sq.actors.find(x => x.alive); const run = (secs, each) => { for (let i = 0; i < secs * 60; i++) { each && each(sq.time); sq.update(1 / 60); } };
  return { sq, a, h, ev, dmg, boss, run, of: (type, phase) => ev.filter(e => e.type === type && (!phase || e.phase === phase)) };
}
const force = (S, name) => { for (let i = 0; i < 900; i++) { const b = S.boss(); if (b && G.gkForceTech(S.sq, b, S.h, name)) return true; S.sq.update(1 / 60); } return false; };

test('investida da parede: voa até a parede → pousa de pés → mira → bala até o herói → impacto no chão → arrasto → recupera', () => {
  const S = sim(); S.run(.5); assert.ok(force(S, 'parede')); let inside = 0, maxV = 0, prev = null, modes = new Set(), perchTilt = 0;
  S.run(14, () => { const b = S.boss(); if (!b) return; if (solid(b.x, b.y + .5, b.z)) inside++; const st = b.act && b.act.type === 'gkFly' ? b.act.stage : '';
    if (st === 'toWall') { if (prev) maxV = Math.max(maxV, Math.hypot(b.x - prev.x, b.y - prev.y, b.z - prev.z) * 60); prev = { x: b.x, y: b.y, z: b.z }; modes.add(b.gk.wing.mode); } else prev = null;
    if (st === 'wallPerch' && b.gkDive) perchTilt++; });
  const tw = S.of('gkFly', 'toWall'), br = S.of('gkRupture', 'brace'), la = S.of('gkRupture', 'launch'), im = S.of('gkRupture', 'impact'), rc = S.of('gkRupture', 'recovered');
  assert.ok(tw.length && br.length && la.length && im.length && rc.length, 'sequência completa');
  assert.ok(br[0].d.surface.wall && br[0].d.surface.nx === -1, 'o apoio é a PAREDE (normal para fora)');
  assert.ok(br[0].t - tw[0].t < 4.5, 'voo até a parede sem enrolar: ' + (br[0].t - tw[0].t).toFixed(2));
  assert.ok(maxV <= G.GK.wall.approach + .6, 'voo com velocidade de asa, não teleporte: ' + maxV.toFixed(1)); assert.ok(modes.has('flap') && modes.has('brake'), 'bate as asas e faz flare ao chegar');
  const tel = la[0].t - br[0].t; assert.ok(Math.abs(tel - G.GK.wall.perch) < .05, 'mira legível na parede: ' + tel.toFixed(2)); assert.ok(perchTilt > 10, 'corpo deitado: pés na parede, cabeça no herói');
  assert.ok(Math.abs(la[0].d.from.x - (10 - G.GK.wall.foot)) < .05, 'dispara DA parede'); assert.ok(Math.hypot(im[0].d.x - S.h.x, im[0].d.z - S.h.z) < 1.2 && Math.abs(im[0].d.y) < .01, 'impacto no chão, no herói');
  const flight = im[0].t - la[0].t, dist = Math.hypot(la[0].d.to.x - la[0].d.from.x, la[0].d.to.y - la[0].d.from.y, la[0].d.to.z - la[0].d.from.z); assert.ok(dist / flight > 25, 'velocidade de bala: ' + (dist / flight).toFixed(1) + ' m/s');
  assert.equal(inside, 0, 'nunca dentro da parede'); assert.equal(S.dmg.filter(d => /ruptura/.test(d.gkSrc || '')).length, 1, 'um acerto por contato');
  assert.ok(!S.boss().gkDive && !S.boss().gkV3, 'corpo volta ereto');
});
test('esquiva: i-frames na janela da bala evitam; sem parede válida não decola (cai para o apoio antigo só na ruptura)', () => {
  const S = sim(); S.run(.5); force(S, 'parede'); let dashed = false; S.run(14, () => { if (!dashed && S.of('gkRupture', 'launch').length) { dashed = true; S.h.iframes = true; S.h.evading = true; } });
  assert.equal(S.dmg.filter(d => /ruptura/.test(d.gkSrc || '')).length, 0); assert.ok(S.of('evaded').some(e => e.d.spell.type === 'gkRupture'));
  const N = sim({ spots: [{ x: 10.4, y: 6, z: 2, nx: -1, nz: 0, wx: 10, wz: 2 }, { x: 9.8, y: 1, z: 2, nx: -1, nz: 0, wx: 10, wz: 2 }] }); N.run(.5); const b = N.boss();
  assert.equal(G.gkForceTech(N.sq, b, N.h, 'parede'), false, 'ponto dentro da parede / baixo demais é rejeitado');
});
test('interrompida (reação) no meio: corpo nunca fica deitado; IA escolhe a investida sozinha com parede disponível', () => {
  const S = sim(); S.run(.5); force(S, 'parede'); S.run(14, () => { const b = S.boss(); if (b && b.act && b.act.stage === 'wallPerch' && !S.cut) { S.cut = true; b.act = null; } });
  S.run(.2); assert.ok(!S.boss().gkDive, 'gkDive limpo');
  let picks = 0; for (const seed of [1, 2, 3, 4, 5, 6]) { const A = sim({ seed }); A.run(70, () => { const b = A.boss(); if (b && b.gk && b.gk.phase < 2) b.gk.phase = 2; }); picks += A.of('gkTactic').filter(e => e.d.goal === 'parede').length; }
  assert.ok(picks >= 2, 'a IA usa a investida da parede: ' + picks);
});
test('asas: rig novo (Blender) — 8 ossos por lado, filhos do tronco; malha da asa só nesses ossos; runtime anima por eles', () => {
  const b = fs.readFileSync(new URL('NewGanancia2.glb', R)), L = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + L).toString());
  const names = j.nodes.map(n => n.name), parentOf = {}; j.nodes.forEach((n, i) => (n.children || []).forEach(c => { parentOf[c] = i; }));
  for (const sd of ['R', 'L']) for (const n of G.GK_BONES.wingParts) { const i = names.indexOf('Wing' + sd + '_' + n); assert.ok(i >= 0 && j.skins[0].joints.includes(i), sd + n); }
  const root = names.indexOf('WingR_Root'); assert.equal(names[parentOf[root]], 'UpperChest', 'asa presa ao tronco (não à cabeça)');
  const rt = fs.readFileSync(new URL('greed-runtime3d.js', R), 'utf8'); assert.match(rt, /GK_BONES\.wingParts/); assert.match(rt, /w\.Fore\.bn\.quaternion/); assert.match(fs.readFileSync(new URL('greed-boss3d.js', R), 'utf8'), /NewGanancia2\.glb\?v=mod390/);
});
test('integração: mundo varre paredes REAIS da arena e entrega wallSpot ao motor; ADM inclui a investida', () => {
  const m = fs.readFileSync(new URL('mundo-3d-prototype.js', R), 'utf8'), rt = fs.readFileSync(new URL('enemy1-squad-runtime3d.js', R), 'utf8');
  assert.match(m, /function greedWallSpot\(a,t,ok\)/); assert.match(m, /wallSpot:greedWallSpot/); assert.match(m, /'ruptura','parede'/);
  assert.match(rt, /squad\.wallSpot = ctx\.wallSpot \|\| null/);
});
