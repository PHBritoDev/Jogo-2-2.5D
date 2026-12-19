// Mod 444 — C2 (combo aéreo e defesa dos Demônios 2–4), B7 (poderes contra quem voa), B3 (corpo no lugar) e C3 (esgrima do Demônio 4).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Enemy1Squad, KINDS } from '../enemy1-squad3d.js';
import '../enemy2-squad3d.js'; import '../enemy3-squad3d.js'; import '../enemy4-squad3d.js';
import { startAerial } from '../demon-aerial3d.js';
import { DEMON4_MOVES, DEMON4_COMBOS } from '../demonio4-combat3d.js';
import { D4_POSES } from '../demonio4-rig3d.js';
import { hipStart, recenterClip, inPlaceClip } from '../vhazrael-rig3d.js';
import { XRupture } from '../skill-x-rupture3d.js'; import { TwinPortals } from '../skill-twin-portals3d.js'; import { JudgmentDragon } from '../skill-judgment-dragon3d.js';
import { CelestialPhoenix } from '../celestial-phoenix3d.js'; import { CelestialStarfall } from '../celestial-starfall3d.js'; import { CelestialSiege } from '../celestial-siege3d.js'; import { CelestialWhiteHole } from '../celestial-whitehole3d.js';

const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true, priority: 1, iframes: false, ...o });
function world(kind, z = 2.2) {
  const n = {}, dmg = [], sq = new Enemy1Squad({ seed: 5, damageTarget: (id, d, i) => { dmg.push({ d, ...i }); return 'hit'; }, event: (k, p) => { (n[k] ||= []).push(p); } }), h = hero();
  sq.setTargets([h]); sq.spawn([{ kind, x: 0, z, yaw: Math.PI }]); const a = sq.actors[0]; a.alert = 0; return { sq, n, dmg, h, a };
}
for (const kind of ['e2', 'e3', 'e4']) {
  test(`C2: ${kind} decola, corta no ar, despenca e volta ao chão com janela de castigo`, () => {
    const { sq, n, dmg, h, a } = world(kind); assert.ok(startAerial(sq, a, h)); const segs = []; let top = 0, landed = 0;
    for (let i = 0; i < 300 && a.act?.aerial; i++) { sq.update(1 / 60); top = Math.max(top, a.airY); if (a.act?.aerial && segs.at(-1) !== a.act.seg) segs.push(a.act.seg); if (a.act?.phase === 'land') landed += 1 / 60; }
    assert.deepEqual(segs, ['up', 'air', 'dive']); assert.ok(top > .9 && top < 3, 'altura ' + top); assert.equal(a.airY, 0); assert.ok(landed > .35, 'recuperação ' + landed);
    assert.ok(dmg.length >= 3, 'acertos ' + dmg.length); assert.equal(n.leapStrike.length, 1); assert.deepEqual(dmg.map(d => d.seqN), dmg.map((_, i) => i + 1), 'a sequência segue a mesma ordem');
  });
  test(`C2: ${kind} apara o golpe e responde com contra-golpe`, () => {
    const { sq, n, h, a } = world(kind, 1.6); a.stamina = 100; sq.startReaction(a, { type: 'block' }, h); assert.equal(a.act.type, 'block'); assert.equal(a.anim.role, a.T.guardPose.role);
    sq.damageActor(a.id, 10, { x: h.x, z: h.z, kind: 'melee', by: 'hero' }); for (let i = 0; i < 40 && !n.counterAttack; i++) sq.update(1 / 60);
    assert.ok(n.blocked?.length === 1 && n.counterAttack?.length === 1); assert.equal(a.act.nm.id, a.T.riposte);
  });
}
test('C2: o salto sobe até o herói no ar; escudo só nos Demônios 2 e 4; mini-chefes ficam como estavam', () => {
  const { sq, h, a } = world('e3'); h.y = 2; startAerial(sq, a, h); let top = 0; for (let i = 0; i < 80; i++) { sq.update(1 / 60); top = Math.max(top, a.airY); } assert.ok(top > 2, 'altura ' + top);
  assert.ok(KINDS.e2.shield && KINDS.e4.shield && !KINDS.e3.shield); for (const k of ['e2boss', 'e3boss', 'e4boss']) assert.ok(!KINDS[k].aerial && !KINDS[k].guardPose && !KINDS[k].riposte, k);
});

const P = {
  'Ruptura em X': o => new XRupture(o), Portais: o => new TwinPortals(o), Dragão: o => new JudgmentDragon(o), Fênix: o => new CelestialPhoenix(o), Estrelas: o => new CelestialStarfall(o), Cerco: o => new CelestialSiege(o),
  Juízo: o => new CelestialWhiteHole({ ...o, solid: p => p.y <= .16 })
};
for (const [nome, make] of Object.entries(P)) test(`B7: ${nome} alcança alvo voando a 6,4 m, parado e em movimento`, () => {
  for (const v of [0, 5]) {
    let hits = 0, a = 0; const s = make({ hit: () => hits++, ground: () => 0, blocked: () => false, event() {} }), T = { id: 1, alive: true, radius: 2, height: 3 }, feet = /Estrelas|Cerco/.test(nome) ? 1.15 : 0;
    const place = () => { T.x = Math.sin(a) * (v ? 4 : 0); T.z = 12 + (v ? Math.cos(a) * 2 : 0); T.y = 6.4 + feet; }; place();
    if (nome === 'Cerco') s.start(T, 14); else if (nome === 'Estrelas') s.start({ x: 0, y: 1.7, z: 0 }, T, 6); else if (nome === 'Juízo') s.start({ x: 0, y: 0, z: 0 }, T, 1); else s.start({ x: 0, y: nome === 'Ruptura em X' ? 1.3 : 0, z: 0 }, T, 0, 1);
    for (let i = 0; i < 60 * 18 && s.active; i++) { a += v / 4 / 60; place(); if (nome === 'Cerco') s.fire(T); s.update(1 / 60, T, { valid: true }); }
    assert.ok(hits > 0, nome + ' a ' + v + ' m/s');
  }
});
test('B7: a Fênix não puxa para o chão quem está voando', () => {
  const s = new CelestialPhoenix({ ground: () => 0, blocked: () => false, hit() {}, event() {} }), T = { id: 1, alive: true, x: 0, y: 5, z: 8, radius: 1, height: 2 }; s.start({ x: 0, y: 0, z: 0 }, T, 0, 1); let cap = false;
  for (let i = 0; i < 600 && s.active; i++) { s.update(1 / 60, T, { valid: true }); if (s.phase === 'capture') { cap = true; assert.equal(s.hold.active, false); assert.ok(s.p.y > 3); } } assert.ok(cap);
});

test('B3: clipe que começa longe do centro volta para cima da pose de guarda; os demais ficam iguais', () => {
  const clip = (...v) => ({ tracks: [{ name: 'Hips.position', values: new Float32Array(v) }], clone() { return clip(...this.tracks[0].values); } });
  const guard = hipStart(clip(0, 1, 0)), longe = clip(.6, 1, -1.1, .8, 1, -1), fixo = inPlaceClip(recenterClip(longe, guard)).tracks[0].values;
  for (const i of [0, 3]) assert.ok(Math.hypot(fixo[i], fixo[i + 2]) < 1e-6); const perto = clip(.05, 1, .05); assert.equal(recenterClip(perto, guard), perto);
  assert.match(fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), /inPlace\(role==='death'\?c:recenterClip\(c,hipRef\)\)/);
});

test('C3: o Demônio 4 pisa a cada garra e tem golpes só dele (cauda e mordida)', () => {
  for (const [k, perna] of [['rakeR', 'L'], ['rakeL', 'R'], ['cross', 'R'], ['snap', 'R']]) {
    let max = -999, min = 999; for (let u = 0; u <= 1; u += .02) { const v = D4_POSES[k](u).rot[perna + '_Thigh'][0]; max = Math.max(max, v); min = Math.min(min, v); } assert.ok(max - min > 30, k + ' passo ' + (max - min).toFixed(0) + '°');
  }
  for (const id of ['rabada', 'ferrao', 'mordida']) { assert.ok(DEMON4_MOVES[id]); assert.ok(Object.values(DEMON4_COMBOS).some(l => l.includes(id)), id); }
  assert.equal(DEMON4_MOVES.rabada.hits[0].arc, -1); assert.equal(DEMON4_MOVES.rabada.spin.turns, 1);
});
