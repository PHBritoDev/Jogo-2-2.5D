import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTILE_WALL_SAMPLE_STEP } from '../projectile-occlusion3d.js';

const thin = (x) => x > 3 && x < 3.01; // 1 cm wall at x≈3.005
const open = () => false;
const stepUp = (x, z) => (x > 2 ? 2.0 : 0); // >1.4 m rise

/** Cache grosso de 25 cm (mesma ideia da locomoção da esquadra). */
function cachedLike(exact) {
  const cache = new Map();
  return (x, z) => {
    const k = Math.round(x * 4) + ':' + Math.round(z * 4);
    if (cache.has(k)) return cache.get(k);
    const v = exact(x, z);
    cache.set(k, v);
    return v;
  };
}

/** Réplica do rayLen de produção após o patch A7 (wallBlocked fino + degrau). */
function rayLen(sq, x, z, dx, dz, max) {
  const y0 = sq.ground(x, z);
  const wall = sq.wallBlocked || sq.blocked;
  const step = PROJECTILE_WALL_SAMPLE_STEP;
  let lastFree = 0;
  for (let d = step; d <= max; d += step) {
    const px = x + dx * d, pz = z + dz * d;
    if (wall(px, pz) || sq.ground(px, pz) - y0 > 1.4) return Math.max(.5, lastFree);
    lastFree = d;
  }
  return max;
}

/** rayLen legado (passo 0,25 m em blocked) — o bug que a Fauce tinha. */
function rayLenCoarse(sq, x, z, dx, dz, max) {
  const y0 = sq.ground(x, z);
  for (let d = .25; d <= max; d += .25) {
    const px = x + dx * d, pz = z + dz * d;
    if (sq.blocked(px, pz) || sq.ground(px, pz) - y0 > 1.4) return Math.max(.5, d - .25);
  }
  return max;
}

function squad({ blocked = open, wallBlocked = null, ground = () => 0 } = {}) {
  return { blocked, wallBlocked: wallBlocked || blocked, ground };
}

test('A7 Fauce: cache de 25 cm fura parede de 1 cm; wallBlocked de 8 mm para', () => {
  const coarseBlocked = cachedLike(thin);
  assert.equal(coarseBlocked(2.9, 0), false);
  assert.equal(coarseBlocked(3.005, 0), false, 'parede de 1 cm some no cache');
  assert.equal(thin(3.005), true);

  const sqCoarse = squad({ blocked: coarseBlocked, wallBlocked: coarseBlocked });
  const leaked = rayLenCoarse(sqCoarse, 0, 0, 1, 0, 15);
  assert.ok(leaked > 10, `legado atravessa (~${leaked})`);

  const sqExact = squad({ blocked: coarseBlocked, wallBlocked: thin });
  const stopped = rayLen(sqExact, 0, 0, 1, 0, 15);
  assert.ok(stopped < 3.01 && stopped >= 2.9, `para antes da parede (${stopped})`);
  assert.equal(sqExact.blocked(3.005, 0), false);
});

test('A7 Fauce: campo aberto e degrau alto preservados', () => {
  const free = rayLen(squad({ blocked: open }), 0, 0, 1, 0, 15);
  assert.equal(free, 15);

  const rise = rayLen(squad({ blocked: open, ground: stepUp }), 0, 0, 1, 0, 15);
  assert.ok(rise < 3, `degrau corta o raio (${rise})`);
});

test('A7 Fauce: source enemy4-squad3d.js usa PROJECTILE_WALL_SAMPLE_STEP e wallBlocked', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../enemy4-squad3d.js', import.meta.url), 'utf8');
  assert.match(src, /PROJECTILE_WALL_SAMPLE_STEP/);
  assert.match(src, /wallBlocked \|\| sq\.blocked/);
  assert.doesNotMatch(src, /for \(let d = \.25; d <= max; d \+= \.25\)/);
});
