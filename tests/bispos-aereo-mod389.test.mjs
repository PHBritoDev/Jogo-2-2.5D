// Mod 389 — Bispos: investida aérea (decola em arco, passadas em curva que cruzam o herói, curva, retirada, pouso) e dash novo.
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../', import.meta.url);
const { Enemy1Squad, NEW_DASH } = await import(new URL('enemy1-squad3d.js', R));
const AIR = await import(new URL('bishop-aerial3d.js', R));
for (const f of ['vhazrael3d.js', 'vorgazhek3d.js', 'zarkhael-squad3d.js', 'veraxion-squad3d.js']) await import(new URL(f, R));
function sim(kind, { seed = 4, hp, wall } = {}) { const ev = [], dmg = []; let sq;
  sq = new Enemy1Squad({ seed, damageTarget: (id, d, info) => { dmg.push({ t: sq.time, d, ...info }); return 'hit'; }, event: (type, d) => ev.push({ t: sq.time, type, phase: d && d.phase }) });
  if (wall) sq.blocked = (x, z) => z < -6;
  const a = sq.spawn([{ x: 0, z: 9, yaw: Math.PI, kind }])[0]; a.alert = 0; if (hp) a.hp = a.maxHp * hp;
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0 }; sq.setTargets([h]);
  return { sq, a, h, ev, dmg, run: (s, each) => { for (let i = 0; i < s * 60; i++) { each && each(); sq.update(1 / 60); } } }; }
test('investida aérea dos 4 bispos: passadas = vida, um acerto por passada, alto = fora de alcance, pousa', () => {
  for (const kind of ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion']) for (const [hp, n] of [[1, 1], [.5, 2], [.2, 3]]) {
    const S = sim(kind, { hp }); S.run(.2); S.a.act = null; S.a.react = null; AIR.bpAirStart(S.sq, S.a, S.h); let maxY = 0, highHit = 0;
    S.run(8, () => { if (S.a.act && S.a.act.type === 'bpAir') { maxY = Math.max(maxY, S.a.airY); if (S.a.airY > AIR.BP_AIR.high + .05 && !S.a.act.iframes) highHit++; } });
    assert.equal(S.ev.filter(e => e.type === 'bpAir' && e.phase === 'pass').length, n, kind + ' passadas'); assert.equal(S.ev.filter(e => e.type === 'bpAir' && e.phase === 'turn').length, n - 1);
    assert.ok(S.ev.filter(e => e.type === 'bpAir' && e.phase === 'hit').length <= n, 'no máximo 1 acerto por passada');
    assert.ok(maxY > 3.5, 'ganhou altura'); assert.equal(highHit, 0, 'alto sem i-frames'); assert.ok(S.ev.some(e => e.type === 'bpAir' && e.phase === 'land'), kind + ' pousou'); }
});
test('investida: herói parado leva o golpe; esquiva (i-frames) evita; parede aborta sem atravessar', () => {
  const S = sim('vhazrael'); S.run(.2); S.a.act = null; AIR.bpAirStart(S.sq, S.a, S.h); S.run(6); assert.ok(S.ev.some(e => e.phase === 'hit'), 'acertou o herói parado');
  const E = sim('vhazrael'); E.run(.2); E.a.act = null; E.h.iframes = true; AIR.bpAirStart(E.sq, E.a, E.h); E.run(6); assert.ok(!E.ev.some(e => e.type === 'bpAir' && e.phase === 'hit'));
  const W = sim('vorgazhek', { wall: true }); W.run(.2); W.a.act = null; AIR.bpAirStart(W.sq, W.a, W.h); let bad = 0; W.run(6, () => { if (W.a.z < -6) bad++; }); assert.equal(bad, 0);
});
test('dash novo: só bispos e Ganância; demônios mantêm o antigo', () => {
  for (const k of ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'greedA', 'greedB']) assert.ok(NEW_DASH[k]); for (const k of ['common', 'e2', 'e3', 'e4', 'e4boss', 'warden']) assert.ok(!NEW_DASH[k]);
});
