// Mod 389 — Demônio 4 (Demonio4.glb): IA própria, Açoite/Leque da Cauda, Fauce do Ventre, Mordida Colossal e a Coroa de
// Anéis exclusiva do mini-chefe. Lógica pura: telegraph travado, uma vez por alvo, esquiva real, determinismo e limpeza.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Enemy1Squad, SKILLS } from './enemy1-squad3d.js';
import { BOSS_MOVES } from './boss-choreography3d.js';
import { E4, TAIL, BELLY, BITE, RINGS } from './enemy4-squad3d.js';
import { E3 } from './enemy3-squad3d.js';
import { D4_TAIL, D4_TAIL_BONES, D4_ROLES, D4_CLIPS, D4_POSES } from './demonio4-rig3d.js';

const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false, air: 0, ...o });
function world(o = {}) { const log = [], dmg = []; const sq = new Enemy1Squad({ seed: o.seed || 4, blocked: o.blocked || (() => false), wallBlocked: o.wallBlocked || null, ground: o.ground || (() => 0), damageTarget: (id, n, info) => { dmg.push({ id, n, ...info }); return 'hit'; }, event: (type, d) => log.push({ type, ...d }) }); return { sq, log, dmg }; }
const run = (sq, secs, dt = 1 / 60, each) => { for (let i = 0; i < Math.round(secs / dt); i++) { if (each) each(i * dt); sq.update(dt); } };
const idle = a => { a.alert = 1e9; a.decideT = 1e9; return a; };
const cast = (sq, a, t, id) => { a.cds[id] = 0; sq.startCast(a, t, id); return () => sq.spells.find(s => s.type === id); };
const spawn = (sq, kind, z = 10) => sq.spawn([{ x: 0, z, yaw: Math.PI, kind }]).map(idle)[0];

test('Demônio 4: espécies próprias, kit de 4 técnicas, Anéis SÓ no mini-chefe, sem a antiga Espada-Mandíbula', () => {
  assert.deepEqual(E4.common.kit, ['d4tail', 'd4sweep', 'd4belly', 'd4bite']); assert.deepEqual(E4.boss.kit, ['d4tail', 'd4sweep', 'd4belly', 'd4bite', 'd4rings']);
  for (const k of E4.boss.kit) assert.ok(SKILLS[k], k);
  assert.notEqual(E4.boss, E3.boss); assert.equal(BOSS_MOVES.e4boss, undefined, 'garras nativas, sem a espada');
  assert.ok(E4.boss.hp > E4.common.hp * 2.5 && E4.boss.height / E4.common.height >= 1.3);
  assert.ok(E4.common.d4belly.dmg > E4.common.d4tail.dmg && E4.common.d4bite.dmg > E4.common.d4tail.dmg, 'cauda mais fraca; ventre e mordida mais fortes');
  assert.ok(E4.common.d4bite.cd > E4.common.d4tail.cd && BITE.snap - BITE.lock >= .3, 'mordida = maior risco (recarga e telegraph longos)');
  const { sq } = world(); const h = hero(); sq.setTargets([h]); const c = spawn(sq, 'e4', 6);
  assert.equal(SKILLS.d4rings.score(sq, c, h, { d: 6, see: true }), null); assert.equal(SKILLS.d4rings.spawn(sq, c, h), null, 'o comum não herda os anéis');
  const sig = () => { const w = world({ seed: 17 }); w.sq.setTargets([hero()]); w.sq.spawn([{ x: 6, z: 0, kind: 'e4' }, { x: -6, z: 4, kind: 'e4' }]); run(w.sq, 40); return w.log.filter(e => e.type === 'cast').map(e => e.skill); };
  const casts = sig(); assert.ok(!casts.includes('d4rings'), 'Demônio 4 comum nunca conjura a Coroa'); assert.ok(new Set(casts).size >= 2, 'alterna técnicas: ' + casts);
});

test('IA: não repete a mesma técnica em seguida quando outra serve', () => {
  const w = world({ seed: 9 }); const h = hero({ z: 0 }); w.sq.setTargets([h]); w.sq.spawn([{ x: 0, z: 4, kind: 'e4boss', yaw: Math.PI }]); run(w.sq, 60);
  const casts = w.log.filter(e => e.type === 'cast').map(e => e.skill); let rep = 0; for (let i = 1; i < casts.length; i++) if (casts[i] === casts[i - 1]) rep++;
  assert.ok(casts.length >= 4 && rep <= casts.length * .25, casts.join(','));
});

test('Açoite da Cauda: mira persegue com giro limitado, trava, acerta uma vez quem está na faixa; quem sai depois do travamento escapa', () => {
  { const { sq, dmg, log } = world(); const h = hero({ x: 0, z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 3.2); const get = cast(sq, a, h, 'd4tail'); run(sq, 1.6);
    assert.equal(dmg.filter(d => d.kind === 'd4tail').length, 1, 'uma vez'); assert.ok(log.some(e => e.type === 'd4tailLock') && log.some(e => e.type === 'd4tailStrike')); void get; }
  { const { sq, dmg } = world(); const h = hero({ x: 0, z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 3.2); const get = cast(sq, a, h, 'd4tail');
    run(sq, TAIL.lock + .06); const s = get(); const dir = [s.dx, s.dz]; h.x = 2.4; run(sq, 1); assert.deepEqual([s.dx, s.dz], dir, 'direção travada'); assert.equal(dmg.length, 0, 'saiu da faixa: escapou'); }
  { const { sq } = world(); const h = hero({ x: 3, z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 3.2); a.yaw = Math.PI; const y0 = a.yaw; cast(sq, a, h, 'd4tail'); run(sq, .1);
    assert.ok(Math.abs(a.yaw - y0) <= TAIL.turn * .1 + .12, 'giro limitado em rad/s: ' + Math.abs(a.yaw - y0)); }
  { const wall = (x, z) => z < 2.6; const { sq } = world({ blocked: wall }); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 3.6); cast(sq, a, h, 'd4tail'); run(sq, 1.6);
    assert.ok(a.z >= 2.6, 'o avanço não atravessa obstáculo'); }
});

test('Leque da Cauda: anel telegrafado, dano uma vez dentro do raio; fora do raio nada', () => {
  { const { sq, dmg } = world(); const h = hero({ x: 0, z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 1.8); cast(sq, a, h, 'd4sweep'); run(sq, 1.5); assert.equal(dmg.filter(d => d.kind === 'd4sweep').length, 1); }
  { const { sq, dmg } = world(); const h = hero({ x: 0, z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 1.8); cast(sq, a, h, 'd4sweep'); run(sq, .2); h.z = -2.5; run(sq, 1.3); assert.equal(dmg.length, 0, 'saiu do anel no aviso'); }
});

test('Fauce do Ventre: trava, dispara em linha, para no primeiro obstáculo, explode no fim; esquiva após o travamento funciona', () => {
  { const { sq, dmg, log } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 8); cast(sq, a, h, 'd4belly'); run(sq, 2.6);
    assert.equal(dmg.filter(d => d.kind === 'd4belly').length, 1, 'uma vez'); assert.ok(log.some(e => e.type === 'd4bellyBlast')); }
  { const { sq } = world(); const h = hero({ z: 4 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 8); const get = cast(sq, a, h, 'd4belly'); run(sq, 2.6); const s = get();
    assert.ok(s.boomed && Math.hypot(s.bx - h.x, s.bz - h.z) < 1.2, 'a descarga para no corpo atingido (não segue além): ' + (s.bz != null && s.bz.toFixed(2))); }
  { const { sq, dmg } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 8); const get = cast(sq, a, h, 'd4belly'); run(sq, BELLY.lock + .05); h.x = 2.5; run(sq, 2);
    assert.equal(dmg.filter(d => d.kind === 'd4belly').length, 0, 'saiu da faixa travada'); void get; }
  { const { sq, dmg } = world({ blocked: (x, z) => z < 4 && z > 3.4 }); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 8); const get = cast(sq, a, h, 'd4belly'); run(sq, 1.5);
    const s = get(); assert.ok(s.len < 5, 'descarga para no obstáculo: ' + s.len); run(sq, 1); assert.equal(dmg.filter(d => d.kind === 'd4belly').length, 0, 'não atravessa a parede'); }
});

test('Fauce do Ventre: parede de 1 cm, invisível no passo e no cache de 25 cm, não fere quem está atrás', () => {
  // Boca em z≈7,39 (ator z=8, raio 0,46 + 0,15). Amostras de 25 cm caem em 6,14 e 5,89 — a laje fica no vão.
  const slab = (x, z) => Math.abs(x) < 2 && z < 6.01 && z > 6.00;
  const mouth = 8 - (0.46 + 0.15);
  for (let d = 0.25; d <= 15; d += 0.25) assert.equal(slab(0, mouth - d), false, 'passo de 25 cm não pisa na parede: ' + d);
  const cache = new Map();
  const coarse = (x, z) => { const k = Math.round(x * 4) + ':' + Math.round(z * 4); let v = cache.get(k); if (v === undefined) { v = slab(x, z); cache.set(k, v); } return v; };
  const heroZ = 5.70; // 30 cm atrás da laje: a cápsula de 0,55 m e a explosão (raio 2,1) alcançariam sem o corte
  const { sq, dmg } = world({ blocked: coarse, wallBlocked: slab });
  const h = hero({ z: heroZ }); sq.setTargets([h]); const a = spawn(sq, 'e4', 8); const get = cast(sq, a, h, 'd4belly');
  run(sq, 2.0); const s = get();
  assert.ok(s && s.len > 1 && s.len < mouth - 6.01 + 0.05, 'a linha trava na laje, não no herói: ' + (s && s.len));
  assert.equal(dmg.length, 0, 'feixe e explosão não atravessam 1 cm: ' + dmg.map(d => d.kind).join(','));
  assert.equal(coarse(0, 6.005), true, 'a consulta exata vê a laje que o cache grosso não amostrou');
});

test('Mordida Colossal: ponto travado, quem fica é mordido, quem sai escapa; erro morde o chão (evento de impacto)', () => {
  { const { sq, dmg } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 5); cast(sq, a, h, 'd4bite'); run(sq, 2.2); assert.equal(dmg.filter(d => d.kind === 'd4bite').length, 1); }
  { const { sq, dmg, log } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 5); const get = cast(sq, a, h, 'd4bite'); run(sq, BITE.lock + .1); const s = get(), p = [s.px, s.pz];
    h.x = 3.2; run(sq, 2); assert.deepEqual([s.px, s.pz], p, 'ponto travado'); assert.equal(dmg.length, 0); assert.ok(log.find(e => e.type === 'd4biteSnap').miss, 'mordeu o chão'); }
  { const { sq, dmg } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4', 5); cast(sq, a, h, 'd4bite'); run(sq, .4); sq.stagger(a, .6); run(sq, 2); assert.equal(dmg.length, 0, 'interrompida no preparo: cancela'); }
});

test('Coroa de Anéis (mini-chefe): anéis se fecham, o raio final define o dano; quem sai da coluna escapa', () => {
  { const { sq, dmg } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4boss', 6); cast(sq, a, h, 'd4rings'); run(sq, 3.4); assert.equal(dmg.filter(d => d.kind === 'd4rings').length, 1); }
  { const { sq, dmg } = world(); const h = hero({ z: 0 }); sq.setTargets([h]); const a = spawn(sq, 'e4boss', 6); const get = cast(sq, a, h, 'd4rings'); run(sq, 1); const s = get();
    h.x = RINGS.R1 + 1; run(sq, 2.5); assert.equal(dmg.length, 0, 'fora da coluna no instante final'); assert.ok(s.R <= RINGS.R1 + 1e-6); }
});

test('Determinismo e limpeza: mesmo combate a 30/60/144 qps, nada preso depois de ciclos', () => {
  const sig = fps => { const { sq, log } = world({ seed: 31 }); sq.setTargets([hero()]); sq.spawn([{ x: 6, z: 0, kind: 'e4' }, { x: -6, z: 5, kind: 'e4boss' }]); for (let i = 0; i < 20 * fps; i++) sq.update(1 / fps); return log.filter(e => e.type === 'cast').map(e => e.skill).join(','); };
  assert.equal(sig(30), sig(60)); assert.equal(sig(60), sig(144));
  const { sq } = world(); const h = hero({ vz: -2 }); sq.setTargets([h]); const b = spawn(sq, 'e4boss', 5);
  for (const id of ['d4tail', 'd4sweep', 'd4belly', 'd4bite', 'd4rings', 'd4tail']) { b.act = null; cast(sq, b, h, id); run(sq, 5); } assert.equal(sq.spells.length, 0);
});

test('Rig do Demônio 4: cadeia da cauda contínua (10 ossos, comprimento fixo) e clipes finitos para todos os papéis', () => {
  assert.equal(D4_TAIL_BONES.length, 10); assert.equal(D4_TAIL.length, 11);
  for (let i = 1; i < D4_TAIL.length; i++) { const l = Math.hypot(...D4_TAIL[i].map((v, k) => v - D4_TAIL[i - 1][k])); assert.ok(l > .03 && l < .12, 'segmento ' + i + ': ' + l); }
  for (const role of ['idle', 'walk', 'run', 'attack', 'dash', 'hit', 'cast', 'death', 'tail', 'tailspin', 'belly', 'bite', 'rings']) { assert.ok(D4_ROLES[role] === 'D4_' + role && D4_CLIPS[role] > 0, role);
    for (const u of [0, .25, .5, .75, 1]) { const o = D4_POSES[role](u); for (const v of Object.values(o.rot).concat(Object.values(o.pos)).flat()) assert.ok(Number.isFinite(v), role + ' ' + u); } }
  for (const s of ['tail', 'belly', 'bite']) assert.ok(D4_CLIPS[s] >= E4.common['d4' + s].cast - .01, 'clipe cobre a técnica: ' + s);
});
