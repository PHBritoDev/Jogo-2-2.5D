// Mod 377 — Ganância: ponto de apoio e trajetória validados na geometria 3D, projéteis com origem no soquete e linha de
// visada (sem explodir na parede de apoio) e o Mergulho Balístico de Ruptura (telegraph, contato real, esquiva, recuperação).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const G = await import(new URL('greed-boss3d.js', R));

// mundo de teste: chão y = 0, teto 14 m, PAREDE sólida em x > 10 e um pilar (cilindro r = 1,2 m) em (−4, −6)
const solid = (x, y, z) => x > 10 || (Math.hypot(x + 4, z + 6) < 1.2 && y < 14) || y > 14;
function segClear(ax, ay, az, bx, by, bz, r = 0) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.ceil(L / .2));
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k; if (solid(x, y, z) || (r && (solid(x + r, y, z) || solid(x - r, y, z) || solid(x, y, z + r) || solid(x, y, z - r)))) return false; } return true; }
function sim({ seed = 3, hero = {}, spots } = {}) {
  const ev = [], dmg = []; let sq;
  sq = new Enemy1Squad({ seed, damageTarget: (id, d, info) => { dmg.push({ t: sq.time, d, ...info }); return 'hit'; }, event: (type, d) => ev.push({ t: sq.time, type, phase: d && (d.phase || d.stage), d: d && JSON.parse(JSON.stringify(d, (k, v) => (k === 'actor' || k === 'owner' || v instanceof Set) ? undefined : v)) }), meleeTrace: () => false, blocked: (x, z) => x > 10 });
  sq.ceilingAt = () => 14; sq.segClear = segClear; sq.abyssAnchor = { x: 0, y: 8, z: -25 };
  const list = spots || [{ x: 10.6, y: 14, z: 2 }, { x: 9.6, y: 14, z: 3 }, { x: 4, y: 14, z: 6 }]; // 1º dentro da parede, 2º encostado (corpo/asas batem), 3º válido
  sq.hangSpot = (a, t, ok) => { for (const p of list) if (!ok || ok(p)) return { ...p }; return null; };
  const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind: 'greedB', hp: 1000 }])[0]; a.alert = 0;
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0, ...hero }; sq.setTargets([h]);
  const boss = () => sq.actors.find(x => x.alive); const run = (secs, each) => { for (let i = 0; i < secs * 60; i++) { each && each(sq.time); sq.update(1 / 60); } };
  return { sq, a, h, ev, dmg, boss, run, of: (type, phase) => ev.filter(e => e.type === type && (!phase || e.phase === phase)) };
}
const force = (S, name) => { for (let i = 0; i < 900; i++) { const b = S.boss(); if (b && G.gkForceTech(S.sq, b, S.h, name)) return true; S.sq.update(1 / 60); } return false; };

test('ponto de apoio: rejeita superfície dentro/encostada na parede; voo e pouso nunca atravessam a geometria', () => {
  const S = sim(); S.run(.5); assert.ok(force(S, 'sois')); let worst = -1e9, inside = 0;
  S.run(14, () => { const b = S.boss(); if (!b) return; worst = Math.max(worst, b.x); if (solid(b.x, b.y + 1, b.z)) inside++; });
  const toCeil = S.of('gkFly', 'toCeil'); assert.ok(toCeil.length >= 1, 'chegou a voar até uma superfície'); for (const e of toCeil) assert.ok(e.d.spot.x < 9, 'apoio válido: ' + e.d.spot.x);
  assert.equal(inside, 0, 'corpo dentro da geometria'); assert.ok(worst < 10, 'atravessou a parede: x=' + worst.toFixed(2));
  const S2 = sim({ spots: [{ x: 10.6, y: 14, z: 2 }] }); S2.run(.5); force(S2, 'sois'); S2.run(8); for (const e of S2.of('gkFly', 'toCeil')) assert.ok(!solid(e.d.spot.x, e.d.spot.y - 1.5, e.d.spot.z) && e.d.spot.x < 9, 'o ponto da parede é descartado; usa o teto livre acima'); assert.ok(S2.of('gkFly', 'takeoff').length >= 1);
  const S3 = sim({ spots: [{ x: 10.6, y: 14, z: 2 }] }); S3.sq.ceilingAt = () => null; S3.run(.5); force(S3, 'sois'); S3.run(8); assert.equal(S3.of('gkFly', 'toCeil').length, 0, 'sem superfície segura: não pendura (voo/mergulho alternativo)');
});

test('bolas de fogo: nascem no soquete fora da parede, com linha de visada; nunca explodem no ponto de origem', () => {
  for (const seed of [3, 4, 5]) { const S = sim({ seed }); S.sq.socketOf = a => ({ x: a.x, y: a.y - .9, z: a.z }); S.run(.5); force(S, 'sois'); S.run(14);
    const summon = S.of('gkSuns', 'summon'); assert.ok(summon.length >= 1, 'conjurou'); for (const s of summon[0].d.suns) assert.ok(!solid(s.x, s.y, s.z), 'sol dentro da geometria');
    const launches = S.of('gkSuns', 'launch'), booms = S.of('gkSuns', 'boom'); assert.ok(launches.length >= 1, 'disparou');
    for (const b of booms) { const l = launches.find(x => x.d.sun.id === b.d.sun.id); assert.ok(!(b.d.where === 'wall' && l && b.t - l.t < .25), 'explodiu na saída (parede de apoio)'); } }
});

test('Mergulho Balístico de Ruptura: apoio válido → telegraph curto → impulso muito rápido → impacto no chão → recuperação', () => {
  const S = sim(); S.run(.5); assert.ok(force(S, 'ruptura')); S.run(16);
  const br = S.of('gkRupture', 'brace'), la = S.of('gkRupture', 'launch'), im = S.of('gkRupture', 'impact'), rc = S.of('gkRupture', 'recovered');
  assert.equal(br.length, 1); assert.equal(la.length, 1); assert.equal(im.length, 1); assert.equal(rc.length, 1);
  const tel = la[0].t - br[0].t; assert.ok(tel >= G.GK.rupture.brace - .02 && tel < 1, 'telegraph curto e legível: ' + tel.toFixed(2));
  const travel = im[0].t - la[0].t, dist = Math.hypot(la[0].d.to.x - la[0].d.from.x, la[0].d.to.y - la[0].d.from.y, la[0].d.to.z - la[0].d.from.z); assert.ok(dist / Math.max(travel, 1e-3) > 20, 'muito rápido: ' + (dist / travel).toFixed(1) + ' m/s');
  assert.ok(!solid(la[0].d.from.x, la[0].d.from.y, la[0].d.from.z), 'parte de ponto livre'); assert.ok(rc[0].t - im[0].t >= G.GK.rupture.recover - .05, 'recuperação no chão');
  assert.equal(S.dmg.filter(d => /ruptura/.test(d.gkSrc || '')).length, 1, 'parado no alvo: um acerto, por contato'); assert.ok(S.boss().cds.gkRupture > 0, 'recarga (não encadeia)');
});

test('esquiva justa: dash com i-frames na janela do mergulho evita o dano; sair da linha evita sem i-frames', () => {
  const S = sim(); S.run(.5); force(S, 'ruptura'); let dashed = false; S.run(16, () => { if (!dashed && S.of('gkRupture', 'launch').length) { dashed = true; S.h.iframes = true; S.h.evading = true; } });
  assert.equal(S.dmg.filter(d => /ruptura/.test(d.gkSrc || '')).length, 0, 'i-frames do dash respeitados'); assert.ok(S.of('evaded').some(e => e.d.spell.type === 'gkRupture'));
  const S2 = sim(); S2.run(.5); force(S2, 'ruptura'); let moved = false; S2.run(16, () => { if (!moved && S2.of('gkRupture', 'launch').length) { moved = true; S2.h.x += 3.2; } });
  assert.equal(S2.dmg.filter(d => /ruptura/.test(d.gkSrc || '')).length, 0, 'dano só se a trajetória alcançar o herói');
});

test('integração: mundo fornece segClear/hangSpot validado; runtime dá o soquete real, fratura/mira/impacto e corpo alinhado', () => {
  const m = fs.readFileSync(new URL('mundo-3d-prototype.js', R), 'utf8'), rt = fs.readFileSync(new URL('enemy1-squad-runtime3d.js', R), 'utf8'), vfx = fs.readFileSync(new URL('greed-vfx3d.js', R), 'utf8'), gr = fs.readFileSync(new URL('greed-runtime3d.js', R), 'utf8');
  assert.match(m, /function greedSegClear\(ax,ay,az,bx,by,bz,r=0\)/); assert.match(m, /hangSpot:greedHangSpot,segClear:greedSegClear,/); assert.match(m, /function greedHangSpot\(a,t,ok\)/);
  assert.match(rt, /squad\.segClear = ctx\.segClear/); assert.match(rt, /squad\.socketOf = \(a, name\) =>/);
  assert.match(vfx, /if \(type === 'gkRupture'\)/); assert.match(vfx, /solarBoom\(d\.x, d\.y \+ \.35, d\.z, d\.y, \.5\)/, 'impacto pequeno e concentrado'); assert.match(gr, /CABEÇA À FRENTE/);
});
