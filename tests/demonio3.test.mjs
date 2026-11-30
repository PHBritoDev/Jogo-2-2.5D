// Demonio3 — garras em cadeia, dano do 2º/3º golpe através da graça pós-acerto, perseguição/flanco por dash com critério.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const { E3 } = await import(new URL('enemy3-squad3d.js', R));
const { DEMON3_MOVES, DEMON3_COMBOS, pickDemon3Combo, demon3Tactics } = await import(new URL('demonio3-combat3d.js', R));
const { seqFollowupAllowed } = await import(new URL('veraxion-combo-damage3d.js', R));

const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false, air: 0, ...o });
/** Mundo com a REGRA REAL de graça do herói: 850 ms após um acerto; só uma sequência declarada continua o dano. */
function world(o = {}) {
  const log = [], dmg = []; let last = null, until = 0, sq;
  sq = new Enemy1Squad({ seed: o.seed || 5, ground: () => 0, blocked: () => false, meleeTrace: () => false,
    damageTarget: (id, n, info) => { const now = sq.time * 1000; let ok = now >= until;
      if (!ok) ok = seqFollowupAllowed(last, info, { now, until, dash: false, perfectDodge: false });
      dmg.push({ t: sq.time, n, ok, ...info }); if (!ok) return 'iframe';
      until = Math.max(until, now + 850); last = { seqKey: info.seqKey, seqN: info.seqN, at: now, until }; return 'hit'; },
    event: (type, d) => log.push({ t: sq.time, type, ...d }) });
  return { sq, log, dmg };
}
const run = (sq, secs, dt = 1 / 60, each) => { for (let i = 0, n = Math.round(secs / dt); i < n; i++) { each && each(i * dt); sq.update(dt); } };

test('janelas de dano dentro da duração e golpes com alcance/arco próprios', () => {
  for (const m of Object.values(DEMON3_MOVES)) { assert.ok(m.hits.every(h => h.t > .1 && h.t < m.dur - .1), m.id); assert.ok(m.reach >= 2.2 && m.lunge > 0, m.id); }
  for (const [k, list] of Object.entries(DEMON3_COMBOS)) for (const id of list) assert.ok(DEMON3_MOVES[id], k + ':' + id);
});

test('cadeia contínua: cada golpe da cadeia causa dano mesmo dentro da graça de 850 ms do primeiro', () => {
  const { sq, dmg, log } = world(); const h = hero({ z: 1.9 }); sq.setTargets([h]);
  const [a] = sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e3' }]); a.alert = 0;
  a.combo = { list: ['gancho', 'corte', 'duplo'], i: 0 }; // força a cadeia de pressão
  a.combo = null; a.T = { ...a.T, pickCombo: () => ({ list: ['gancho', 'corte', 'duplo'], i: 0 }) };
  sq.startNative(a, h); run(sq, 3.2);
  const chain = dmg.filter(d => d.seqKey && d.seqKey === dmg[0].seqKey);
  assert.ok(chain.length >= 4, 'gancho + corte + duplo(2) = 4 golpes; registrados ' + chain.length);
  assert.ok(chain.every(d => d.ok), 'nenhum golpe da cadeia some na graça: ' + chain.map(d => d.ok).join(','));
  assert.deepEqual(chain.map(d => d.seqN), chain.map((_, i) => i + 1), 'ordem da sequência');
  const starts = log.filter(e => e.type === 'windup' && e.actor === a).map(e => e.t);
  for (let i = 1; i < 3; i++) assert.ok(starts[i] - starts[i - 1] < DEMON3_MOVES[['gancho', 'corte'][i - 1]].dur + .12, 'sem pausa artificial entre golpes da cadeia');
});

test('dano duplicado bloqueado: cada janela acerta uma vez; fora do alcance não há dano', () => {
  const { sq, dmg } = world(); const h = hero({ z: 1.9 }); sq.setTargets([h]); const [a] = sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e3' }]); a.alert = 0;
  a.T = { ...a.T, pickCombo: () => ({ list: ['duplo'], i: 0 }) }; sq.startNative(a, h); run(sq, 1.1);
  assert.equal(dmg.length, 2, 'duas janelas, dois danos');
  const w = world(); const far = hero({ z: 9 }); w.sq.setTargets([far]); const [b] = w.sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e3' }]); b.alert = 0;
  b.T = { ...b.T, pickCombo: () => ({ list: ['corte'], i: 0 }) }; w.sq.startNative(b, far); run(w.sq, .7); assert.equal(w.dmg.length, 0);
});

test('IA: persegue com dash quem foge, flanqueia quem defende; não usa dash à toa', () => {
  const base = { see: true, cds: {}, reach: 2.4, recovering: false };
  assert.ok(demon3Tactics({ ...base, gap: 6, closing: -4, blocking: false }).some(o => o[0] === 'dashPursue'), 'fuga → perseguição');
  assert.ok(!demon3Tactics({ ...base, gap: 3.5, closing: 0, blocking: false }).length, 'parado a média distância → sem dash');
  assert.ok(!demon3Tactics({ ...base, gap: 6, closing: -4, blocking: false, cds: { pursue: 1 } }).some(o => o[0] === 'dashPursue'), 'respeita recarga');
  assert.ok(demon3Tactics({ ...base, gap: 1.2, closing: 0, blocking: true }).some(o => o[0] === 'dashFlank'), 'defesa → flanco');
  // no simulador: herói correndo para longe → o Demonio3 dá dash de perseguição e emenda a cadeia
  const { sq, log } = world({ seed: 9 }); const h = hero({ z: 7, vz: 4.5 }); sq.setTargets([h]); sq.spawn([{ x: 0, z: 0, yaw: 0, kind: 'e3' }]);
  run(sq, 4, 1 / 60, () => { h.z += 4.5 / 60; if (h.z > 30) h.z = 30; });
  assert.ok(log.some(e => e.type === 'dashStart' && e.tactic === 'pursue'), 'perseguiu com dash');
});

test('escolha de cadeia: contexto e sem repetir as duas últimas', () => {
  const seq = []; let r = 0; const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 12; i++) seq.push(pickDemon3Combo({ gap: .8, recovering: false, blocking: false, blockRate: 0, fleeing: false, low: false }, seq, rand));
  for (let i = 2; i < seq.length; i++) assert.ok(seq[i] !== seq[i - 1] && seq[i] !== seq[i - 2], 'repetiu: ' + seq.join(','));
  assert.equal(pickDemon3Combo({ gap: 1, recovering: false, blocking: true, blockRate: .5, fleeing: false, low: false }, [], () => .5), 'quebra');
  assert.equal(pickDemon3Combo({ gap: 1, recovering: true, blocking: false, blockRate: 0, fleeing: false, low: false }, [], () => .5), 'castigo');
});

test('determinismo: mesmo combate a 30/60/144 FPS (sequência de golpes)', () => {
  const sig = fps => { const { sq, log } = world({ seed: 13 }); sq.setTargets([hero({ z: 5 })]); sq.spawn([{ x: 0, z: 0, kind: 'e3' }]); for (let i = 0; i < 10 * fps; i++) sq.update(1 / fps);
    return log.filter(e => e.type === 'windup').map(e => e.kind).join(','); };
  const a = sig(60); assert.ok(a.length > 0); assert.equal(sig(30), a); assert.equal(sig(144), a);
});

test('runtime: Demonio3.glb no rig, sem respiração, clipes de garra mapeados; Enemy3.glb fora do jogo', () => {
  const m = fs.readFileSync(new URL('mundo-3d-prototype.js', R), 'utf8');
  assert.match(m, /demonio3:\{file:'\.\/Demonio3\.glb\?v=/); assert.doesNotMatch(m, /Enemy3\.glb/);
  assert.ok(!fs.existsSync(new URL('Enemy3.glb', R)), 'asset antigo removido');
  for (const role of new Set(Object.values(DEMON3_MOVES).map(x => x.role))) assert.match(m, new RegExp(role + ":'"), 'papel ' + role);
});

test('máscara das garras roda no Three.js 0.160 do jogo (sem APIs mais novas)', async () => {
  const T = await import(new URL('tools/glb/node_modules/three/build/three.module.js', R)).catch(() => null);
  const src = fs.readFileSync(new URL('demonio3-vfx3d.js', R), 'utf8'); assert.doesNotMatch(src, /getComponent\(/, 'BufferAttribute.getComponent não existe na r160');
  if (!T) return; const { clawMask } = await import(new URL('demonio3-vfx3d.js', R));
  const g = new T.BufferGeometry(), P = new Float32Array([0, 0, 0, .5, 0, 0, .1, 0, 0]); g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const root = new T.Bone(), lh = new T.Bone(), rh = new T.Bone(), tip = new T.Bone(); root.name = 'Hips'; lh.name = 'LeftHand'; rh.name = 'RightHand'; lh.position.set(.1, 0, 0); tip.position.set(.2, 0, 0); lh.add(tip); root.add(lh, rh); rh.position.set(-.1, 0, 0);
  const mesh = new T.SkinnedMesh(g, new T.MeshStandardMaterial()); mesh.add(root); mesh.bind(new T.Skeleton([root, lh, rh, tip])); mesh.updateMatrixWorld(true);
  assert.equal(clawMask(T, mesh).ok, true); const m = g.attributes.aClaw.array; assert.ok(m[1] > .9 && m[0] === 0 && m[2] === 0, Array.from(m).join(','));
});
