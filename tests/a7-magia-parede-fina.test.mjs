import test from 'node:test';
import assert from 'node:assert/strict';
import { Enemy1Squad, SKILLS } from '../enemy1-squad3d.js';
import '../enemy2-squad3d.js';
import '../enemy3-squad3d.js';

const hero = { id: 'hero', team: 'hero', x: 3.4, y: 1, z: 0, radius: .2, height: 1.8, alive: true };
const thin = (x) => x > 3 && x < 3.01;

function cachedLikeSquad(exact) {
  const cache = new Map();
  return (x, z) => {
    const k = Math.round(x * 4) + ':' + Math.round(z * 4);
    if (cache.has(k)) return cache.get(k);
    const v = exact(x, z);
    cache.set(k, v);
    return v;
  };
}

function squad(hits, wallBlocked, blocked = wallBlocked) {
  const sq = new Enemy1Squad({
    blocked,
    wallBlocked,
    ground: () => 0,
    damageTarget: (id, damage) => { hits.push({ id, damage }); return 'hit'; }
  });
  sq.setTargets([{ ...hero }]);
  return sq;
}

test('A7: espada da barragem para na parede de 1 cm e ainda acerta quem está na frente', () => {
  const behind = [];
  const sq = squad(behind, thin);
  const sword = { id: 1, x: 2.95, y: 1.2, z: 0, dx: 1, dy: 0, dz: 0, t: 0, phase: 'fly', hit: false, why: null };
  const spell = { id: 9, type: 'barrage', T: { speed: 21, r: .24, dmg: 7, life: 2, stick: 1 }, phase: 'hold', swords: [sword], portals: [] };
  SKILLS.barrage.step(sq, spell, 1 / 30);
  assert.deepEqual(behind, []);
  assert.equal(sword.phase, 'stuck');
  assert.equal(sword.why, 'wall');
  assert.ok(sword.x < 3 && sword.x > 2.9, 'cravada no último ponto livre');

  const frontHits = [];
  const front = squad(frontHits, thin);
  front.setTargets([{ ...hero, x: 2.85 }]);
  const near = { id: 2, x: 2.5, y: 1.2, z: 0, dx: 1, dy: 0, dz: 0, t: 0, phase: 'fly', hit: false, why: null };
  SKILLS.barrage.step(front, { id: 8, type: 'barrage', T: spell.T, phase: 'hold', swords: [near], portals: [] }, 1 / 30);
  assert.deepEqual(frontHits.map(h => h.id), ['hero']);
  assert.equal(near.phase, 'hit');
});

test('A7: vórtice e singularidade não herdam o cache de 25 cm', () => {
  const coarse = cachedLikeSquad(thin);
  assert.equal(coarse(2.9, 0), false);
  assert.equal(coarse(3.005, 0), false);

  const leaked = [];
  const poisoned = squad(leaked, coarse, coarse);
  const chain = { id: 1, x: 2.95, y: 1.2, z: 0, dx: 1, dy: 0, dz: 0, speed: 15, t: 0, phase: 'fly', missed: true, path: [], hits: 0, lunge: 0, px: 0, py: 2, pz: 0 };
  SKILLS.vortex.step(poisoned, { id: 3, type: 'vortex', T: { dmg: 13, lungeMax: 2, lunges: 3, burst: .4, speed: 15 }, phase: 'fly', ...chain }, 1 / 30);
  assert.deepEqual(leaked.map(h => h.id), ['hero']);

  const stopped = [];
  const exact = squad(stopped, thin, coarse);
  const chain2 = { id: 2, x: 2.95, y: 1.2, z: 0, dx: 1, dy: 0, dz: 0, speed: 15, t: 0, phase: 'fly', missed: true, path: [], hits: 0, lunge: 0, px: 0, py: 2, pz: 0 };
  const spell = { id: 4, type: 'vortex', T: { dmg: 13, lungeMax: 2, lunges: 3, burst: .4, speed: 15 }, phase: 'fly', ...chain2 };
  SKILLS.vortex.step(exact, spell, 1 / 30);
  assert.deepEqual(stopped, []);
  assert.equal(spell.why, 'wall');
  assert.equal(spell.phase, 'burst');
  assert.ok(spell.x < 3);

  const orbHits = [];
  const orbSq = squad(orbHits, thin, coarse);
  const orb = {
    id: 5, type: 'singularity', phase: 'fly', passed: true, t: 0, speed: 12, traveled: 0,
    x: 2.95, y: 1.2, z: 0, dx: 1, dy: 0, dz: 0, r: .5, hit: new Set(),
    T: { speed: 12, turn: 1, life: 3, r: .5, dmgCore: 24, knock: 1 }
  };
  SKILLS.singularity.step(orbSq, orb, 1 / 30);
  assert.deepEqual(orbHits, []);
  assert.equal(orb.why, 'wall');
  assert.equal(orb.phase, 'implode');
  assert.ok(orb.x < 3);
});

test('A7: fissura do rift para antes da parede de 1 cm, não na amostra de 50 cm', () => {
  const sq = new Enemy1Squad({ blocked: () => false, wallBlocked: (x, z) => z > 1.9 && z < 1.91, ground: () => 0 });
  const actor = { id: 'boss', x: 0, z: 0, y: 0, yaw: 0, alive: true };
  const rift = SKILLS.rift.spawn(sq, actor, null);
  assert.ok(rift.stop < 0.4, 'para junto da parede, não atravessa os 6 m');
  assert.ok(rift.stop > 0.2);
});
