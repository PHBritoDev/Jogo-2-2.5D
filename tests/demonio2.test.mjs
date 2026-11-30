// Demonio2 (ex-Enemy2) — dança de redemoinho própria, giro procedural, cadeias com dano em sequência, fumaça intencional,
// e independência total do Demonio3 (golpes, cadeias, estilos de VFX e módulos).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const { E2 } = await import(new URL('enemy2-squad3d.js', R));
const { E3 } = await import(new URL('enemy3-squad3d.js', R));
const { DEMON2_MOVES, DEMON2_COMBOS, pickDemon2Combo, spinAngle } = await import(new URL('demonio2-combat3d.js', R));
const { DEMON3_MOVES } = await import(new URL('demonio3-combat3d.js', R));
const { seqFollowupAllowed } = await import(new URL('veraxion-combo-damage3d.js', R));

const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false, air: 0, ...o });
function world(o = {}) {
  const log = [], dmg = []; let last = null, until = 0, sq;
  sq = new Enemy1Squad({ seed: o.seed || 3, ground: () => 0, blocked: () => false, meleeTrace: () => false,
    damageTarget: (id, n, info) => { const now = sq.time * 1000; let ok = now >= until || seqFollowupAllowed(last, info, { now, until, dash: false, perfectDodge: false });
      dmg.push({ t: sq.time, n, ok, ...info }); if (!ok) return 'iframe'; until = Math.max(until, now + 850); last = { seqKey: info.seqKey, seqN: info.seqN, at: now, until }; return 'hit'; },
    event: (type, d) => log.push({ t: sq.time, type, ...d }) });
  return { sq, log, dmg };
}
const run = (sq, secs, dt = 1 / 60) => { for (let i = 0, n = Math.round(secs / dt); i < n; i++) sq.update(dt); };

test('moveset próprio: janelas dentro da duração, giros com arco total e nenhum golpe igual ao do Demonio3', () => {
  for (const m of Object.values(DEMON2_MOVES)) { assert.ok(m.hits.every(h => h.t > .1 && h.t < m.dur - .05), m.id); if (m.spin) { assert.ok(m.spin.to > m.spin.from && m.spin.to < m.dur, m.id); } }
  assert.ok(DEMON2_MOVES.redemoinho.hits.every(h => h.arc === -1), 'giro acerta em 360°');
  const ids2 = new Set(Object.keys(DEMON2_MOVES)), ids3 = new Set(Object.keys(DEMON3_MOVES)); for (const id of ids2) assert.ok(!ids3.has(id), 'golpe compartilhado: ' + id);
  for (const list of Object.values(DEMON2_COMBOS)) for (const id of list) assert.ok(DEMON2_MOVES[id], id);
  assert.notEqual(E2.common.native, E3.common.native); assert.notEqual(E2.common.pickCombo, E3.common.pickCombo);
  assert.ok(!E2.boss.native, 'mini-chefe da foice mantém o próprio combate');
});

test('giro procedural: contra-giro curto, aceleração e freio suaves, total correto', () => {
  const m = DEMON2_MOVES.redemoinho, s = m.spin;
  assert.ok(spinAngle(m, s.from * .5) < 0, 'antecipação (contra-giro)');
  assert.ok(Math.abs(spinAngle(m, m.dur) - s.turns * Math.PI * 2) < 1e-6, 'volta completa ao fim');
  let maxStep = 0; for (let t = 0; t < m.dur; t += 1 / 120) maxStep = Math.max(maxStep, Math.abs(spinAngle(m, t + 1 / 120) - spinAngle(m, t)));
  assert.ok(maxStep < .2, 'sem salto de ângulo entre quadros: ' + maxStep.toFixed(3));
});

test('cadeia com dano em ordem dentro da graça; cada janela uma vez', () => {
  const { sq, dmg } = world(); const h = hero({ z: 1.9 }); sq.setTargets([h]); const [a] = sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e2' }]); a.alert = 0;
  a.T = { ...a.T, pickCombo: () => ({ list: ['redemoinho', 'tripla'], i: 0 }) }; sq.startNative(a, h); run(sq, 2.8);
  const chain = dmg.filter(d => d.seqKey && d.seqKey === dmg[0].seqKey);
  assert.equal(chain.length, 6, '3 do giro + 3 do ciclo'); assert.ok(chain.every(d => d.ok), chain.map(d => d.ok).join(','));
});

test('IA: escolha por contexto, sem repetir as duas últimas cadeias; usa os três poderes de tempestade', () => {
  const seq = []; let r = 1; const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 12; i++) seq.push(pickDemon2Combo({ gap: .8, recovering: false, blocking: false, blockRate: 0, far: false }, seq, rand));
  for (let i = 2; i < seq.length; i++) assert.ok(seq[i] !== seq[i - 1] && seq[i] !== seq[i - 2], seq.join(','));
  assert.equal(pickDemon2Combo({ gap: 3, recovering: false, blocking: false, blockRate: 0, far: true }, [], () => .5), 'tempestade');
});

test('VFX: sem fumaça genérica (espiral de sucção e brasas), estilos próprios distintos do Demonio3; runtime com giro e asset Demonio2.glb', () => {
  const vfx = fs.readFileSync(new URL('enemy2-chaos-vfx3d.js', R), 'utf8'), sl = fs.readFileSync(new URL('slash-vfx3d.js', R), 'utf8'), rt = fs.readFileSync(new URL('enemy1-squad-runtime3d.js', R), 'utf8'), m = fs.readFileSync(new URL('mundo-3d-prototype.js', R), 'utf8');
  assert.doesNotMatch(vfx, /smoke/); assert.match(vfx, /braços de espiral/);
  assert.match(sl, /demonio2: \{/); assert.match(sl, /demonio2G: \{/); assert.match(sl, /demonio3: \{/);
  assert.match(rt, /spinAngle\(m, act\.t\)/); assert.match(rt, /style: spinning \|\| heavy \? 'demonio2G' : 'demonio2'/);
  assert.match(m, /RIG_DEFS\.demonio2=\{file:'\.\/Demonio2\.glb\?v=/); assert.doesNotMatch(m, /Enemy2-rig\.glb|'enemy2'/);
  for (const role of new Set(Object.values(DEMON2_MOVES).map(x => x.role))) assert.match(m, new RegExp(role + ":'"));
  assert.ok(!fs.existsSync(new URL('Enemy2-rig.glb', R)) && fs.existsSync(new URL('Demonio2.glb', R)));
});
