// Mod 391 — Demônio 4: esgrima de garras (cadeias nativas), clipes sintetizados e rastro/impacto próprios.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
await import(new URL('enemy4-squad3d.js', R));
const { DEMON4_MOVES, DEMON4_BOSS_MOVES, DEMON4_COMBOS, pickDemon4Combo } = await import(new URL('demonio4-combat3d.js', R));
const { D4_CLIPS, D4_ROLES, D4_POSES } = await import(new URL('demonio4-rig3d.js', R));
const { seqFollowupAllowed } = await import(new URL('veraxion-combo-damage3d.js', R));
const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false, air: 0, ...o });
function world(o = {}) {
  const log = [], dmg = []; let last = null, until = 0, sq;
  sq = new Enemy1Squad({ seed: o.seed || 5, ground: () => 0, blocked: () => false, meleeTrace: () => false,
    damageTarget: (id, n, info) => { const now = sq.time * 1000; let ok = now >= until; if (!ok) ok = seqFollowupAllowed(last, info, { now, until, dash: false, perfectDodge: false });
      dmg.push({ t: sq.time, n, ok, ...info }); if (!ok) return 'iframe'; until = Math.max(until, now + 850); last = { seqKey: info.seqKey, seqN: info.seqN, at: now, until }; return 'hit'; },
    event: (type, d) => log.push({ t: sq.time, type, ...d }) });
  return { sq, log, dmg };
}
const run = (sq, secs, dt = 1 / 60, each) => { for (let i = 0, n = Math.round(secs / dt); i < n; i++) { each && each(i * dt); sq.update(dt); } };

test('cada golpe tem clipe próprio, janela dentro da duração e as cadeias só usam golpes existentes', () => {
  for (const M of [DEMON4_MOVES, DEMON4_BOSS_MOVES]) for (const m of Object.values(M)) {
    assert.ok(D4_ROLES[m.role] && D4_CLIPS[m.role], m.id + ' sem clipe');
    assert.ok(m.hits.every(h => h.t > .1 && h.t < m.dur - .1), m.id);
    for (let i = 1; i < m.hits.length; i++) assert.ok(m.hits[i].t > m.hits[i - 1].t, m.id + ' ordem');
  }
  assert.ok(DEMON4_MOVES.gancho, 'contra-ataque/fallback usam gancho');
  for (const [k, list] of Object.entries(DEMON4_COMBOS)) for (const id of list) assert.ok(DEMON4_MOVES[id], k + ':' + id);
  for (const k of ['rakeR', 'rakeL', 'cross', 'upper', 'frenzy', 'pounce']) for (let u = 0; u <= 1; u += .05) { const o = D4_POSES[k](u); for (const b in o.rot) assert.ok(o.rot[b].every(Number.isFinite), k + b); }
  assert.ok(DEMON4_BOSS_MOVES.cruz.reach > DEMON4_MOVES.cruz.reach && DEMON4_BOSS_MOVES.cruz.hits[0].dmg > DEMON4_MOVES.cruz.hits[0].dmg);
});

test('cadeia contínua do Demônio 4: todos os golpes acertam em ordem, sem pausa artificial', () => {
  const { sq, dmg, log } = world(); const h = hero({ z: 1.9 }); sq.setTargets([h]);
  const [a] = sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e4' }]); a.alert = 0; a.T = { ...a.T, kit: [], pickCombo: () => ({ list: ['gancho', 'reves', 'cruz'], i: 0 }) };
  a.combo = null; sq.startNative(a, h); run(sq, 2.6);
  const chain = dmg.filter(d => d.seqKey && d.seqKey === dmg[0].seqKey);
  assert.ok(chain.length >= 3, 'gancho + revés + cruz; registrados ' + chain.length);
  assert.ok(chain.every(d => d.ok), chain.map(d => d.ok).join(','));
  assert.deepEqual(chain.map(d => d.seqN), chain.map((_, i) => i + 1));
  const starts = log.filter(e => e.type === 'windup' && e.actor === a).map(e => e.t);
  assert.ok(starts[1] - starts[0] < DEMON4_MOVES.gancho.dur + .15 && starts[2] - starts[1] < DEMON4_MOVES.reves.dur + .15);
});

test('no simulador o Demônio 4 usa várias cadeias de garras (não um golpe único)', () => {
  const { sq, log } = world({ seed: 11 }); const h = hero({ z: 2.2 }); sq.setTargets([h]); const [a] = sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e4' }]); a.T = { ...a.T, kit: [] };
  run(sq, 14, 1 / 60, t => { h.x = Math.sin(t * .7) * .8; });
  const moves = new Set(log.filter(e => e.type === 'windup' && e.actor === a && e.move).map(e => e.kind));
  assert.ok(moves.size >= 4, 'golpes vistos: ' + [...moves].join(','));
});

test('escolha de cadeia por contexto e sem repetir as duas últimas', () => {
  const seq = []; let r = 0; const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 12; i++) seq.push(pickDemon4Combo({ gap: .8, recovering: false, blocking: false, blockRate: 0, fleeing: false, low: false }, seq, rand));
  for (let i = 2; i < seq.length; i++) assert.ok(seq[i] !== seq[i - 1] && seq[i] !== seq[i - 2], seq.join(','));
  assert.equal(pickDemon4Combo({ gap: 1, recovering: false, blocking: true, blockRate: .5, fleeing: false, low: false }, [], () => .5), 'quebra');
  assert.equal(pickDemon4Combo({ gap: 1, recovering: true, blocking: false, blockRate: 0, fleeing: false, low: false }, [], () => .5), 'castigo');
  assert.equal(pickDemon4Combo({ gap: 3, recovering: false, blocking: false, blockRate: 0, fleeing: true, low: false }, [], () => .5), 'salto');
});

test('runtime: rastro e impacto próprios nos ossos reais da mão (estilos demonio4/demonio4F)', () => {
  const rt = fs.readFileSync(new URL('enemy1-squad-runtime3d.js', R), 'utf8'), sv = fs.readFileSync(new URL('slash-vfx3d.js', R), 'utf8');
  assert.match(rt, /function d4Slashes/); assert.match(rt, /'_Mid3'/); assert.match(rt, /if \(b\.d4claw\) d4Slashes\(b, a\)/);
  assert.match(rt, /d\.actor\.kind === 'e4' \|\| d\.actor\.kind === 'e4boss'/);
  assert.match(sv, /demonio4: \{/); assert.match(sv, /demonio4F: \{/);
});
