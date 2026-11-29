// Mod 380 — voo da Ganância: pouso só com vão lateral (não afunda em parede), voo com inércia, pouso com flare e
// asas com chicote/inclinação do corpo no runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const G = await import(new URL('greed-boss3d.js', R));

// chão y = 0, teto 14 m, parede sólida em x > 10
const solid = (x, y, z) => x > 10 || y > 14;
function segClear(ax, ay, az, bx, by, bz, r = 0) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.ceil(L / .1));
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k; if (solid(x, y, z) || (r && (solid(x + r, y, z) || solid(x - r, y, z) || solid(x, y, z + r) || solid(x, y, z - r)))) return false; } return true; }
function sim(spots) {
  const ev = []; let sq;
  sq = new Enemy1Squad({ seed: 5, damageTarget: () => 'hit', event: (type, d) => ev.push({ t: sq.time, type, phase: d && (d.phase || d.stage), spot: d && d.spot && { ...d.spot } }), meleeTrace: () => false, blocked: x => x > 10 });
  sq.ceilingAt = () => 14; sq.segClear = segClear; sq.abyssAnchor = { x: 0, y: 8, z: -25 };
  sq.hangSpot = (a, t, ok) => { for (const p of spots) if (!ok || ok(p)) return { ...p }; return null; };
  const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind: 'greedB', hp: 1000 }])[0]; a.alert = 0;
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0 }; sq.setTargets([h]);
  const boss = () => sq.actors.find(x => x.alive);
  return { sq, h, ev, boss, run: (secs, each) => { for (let i = 0; i < secs * 60; i++) { each && each(); sq.update(1 / 60); } } };
}
const force = (S, name) => { for (let i = 0; i < 900; i++) { const b = S.boss(); if (b && G.gkForceTech(S.sq, b, S.h, name)) return true; S.sq.update(1 / 60); } return false; };

test('teto colado na parede (asas bateriam na rocha) é recusado; teto com vão lateral é aceito', () => {
  // x = 9,0: o corpo cabe por baixo (raio 0,85) mas as asas/ombros (1,15 m para o lado) entram na parede em x > 10
  const S = sim([{ x: 9.0, y: 14, z: 2 }, { x: 4, y: 14, z: 6 }]); S.run(.5); assert.ok(force(S, 'sois')); S.run(10);
  const spots = S.ev.filter(e => e.type === 'gkFly' && e.phase === 'toCeil').map(e => e.spot);
  assert.ok(spots.length >= 1, 'pendurou em algum ponto'); for (const p of spots) assert.ok(p.x + 1.15 < 10, 'pousou encostado na parede: x=' + p.x);
});

test('cruzeiro com inércia: sem giros secos de velocidade entre quadros', () => {
  const S = sim([{ x: 4, y: 14, z: 6 }]); S.run(.5); assert.ok(force(S, 'voo-dive'));
  let prev = null, worst = 0, n = 0; S.run(6, () => { const b = S.boss(); if (!b || !b.act || b.act.type !== 'gkFly' || b.act.stage !== 'cruise') { prev = null; return; }
    if (prev) { const vx = (b.x - prev.x) * 60, vz = (b.z - prev.z) * 60; if (prev.vx !== undefined) { worst = Math.max(worst, Math.hypot(vx - prev.vx, vz - prev.vz) * 60); n++; } prev = { x: b.x, z: b.z, vx, vz }; } else prev = { x: b.x, z: b.z }; });
  assert.ok(n > 30, 'houve cruzeiro'); assert.ok(worst < 40, 'aceleração máxima no cruzeiro ' + worst.toFixed(1) + ' m/s² (giro seco)');
});

test('runtime: chicote nas penas, batida assimétrica, corpo inclina/rola no voo e pouso com flare', () => {
  const rt = fs.readFileSync(new URL('greed-runtime3d.js', R), 'utf8'), lg = fs.readFileSync(new URL('greed-boss3d.js', R), 'utf8');
  assert.match(rt, /G\.wingChain = \[/); assert.match(rt, /lag = G\.flapPh - c\.d \* \.6/); assert.match(rt, /Math\.sin\(G\.flapPh \+ \.45 \* Math\.sin\(G\.flapPh\)\)/);
  assert.match(rt, /b\.model\.rotation\.z = G\.roll/); assert.match(lg, /a\.airY \* 4\.5/); assert.match(lg, /a\.gkV \|\| \(a\.gkV = /);
  const m = fs.readFileSync(new URL('mundo-3d-prototype.js', R), 'utf8'); assert.match(m, /p\.ny<-\.72/);
});
