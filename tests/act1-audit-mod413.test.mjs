import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildForestPlaces } from '../eldoria-forest-places3d.js';
import { FOREST_TRAILS, FOREST_CLEARINGS } from '../act1-world-layout.js';
import { FORD_TRAIL } from '../eldoria-river-banks.js';
import { LOOKOUT, LOOKOUT_LINES, lookoutActive, nearLookout, loadLookout, saveLookout } from '../act1-lookout3d.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const segDist = (x, z, pts) => { let best = Infinity; for (let k = 0; k < pts.length - 1; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return best; };

test('Mod 413: a mureta do Mirante não fecha a Subida nem a Borda', { skip: !THREE && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  const obstacles = []; buildForestPlaces(THREE, { ground: () => 0, obstacles });
  const mir = FOREST_CLEARINGS.find(c => c.id === 'mirante');
  const wall = obstacles.filter(o => Math.hypot(o.x - mir.x, o.z - mir.z) < 5);
  assert.ok(wall.length >= 4, 'mureta continua lá');
  for (const id of ['mirante', 'borda']) {
    const pts = FOREST_TRAILS.find(t => t.id === id).points;
    for (const o of wall) assert.ok(segDist(o.x, o.z, pts) >= 1.3, id + ' passa livre');
  }
});

test('Mod 413: o Caminho do Vau termina fora da casa da beira da vila', () => {
  const end = FORD_TRAIL.points.at(-1);
  assert.deepEqual(end, [14, -32.5]);
  assert.ok(segDist(16.4, -28.8, FORD_TRAIL.points) > 1.5, 'não cruza a casa');
});

test('Mod 413: Posto dos Cobradores no Mirante dá objetivo à área', () => {
  const mir = FOREST_CLEARINGS.find(c => c.id === 'mirante');
  assert.ok(Math.hypot(LOOKOUT.x - mir.x, LOOKOUT.z - mir.z) < mir.r);
  assert.ok(nearLookout(LOOKOUT.x + 1, LOOKOUT.z) && !nearLookout(LOOKOUT.x + 5, LOOKOUT.z));
  assert.equal(lookoutActive(0), false); assert.equal(lookoutActive(3), true);
  assert.match(LOOKOUT_LINES.join(' '), /Chaminé acesa é pão assando/);
  const mem = new Map(), st = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(loadLookout(st), false); saveLookout(st); assert.equal(loadLookout(st), true);
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /checkLiraTrail\(now\);checkLookout\(now\);/);
});
