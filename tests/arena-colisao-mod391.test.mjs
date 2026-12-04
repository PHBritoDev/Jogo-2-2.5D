import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTriGrid } from '../arena-collide3d.js';
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
test('Mod 391: grade de colisão da arena = mesmo resultado do Raycaster (lado do material incluso), sem varrer a malha inteira', { skip: !THREE && !process.env.CI && 'three.js indisponível' }, () => {
  const g = new THREE.Group(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mats = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ side: THREE.BackSide })];
  for (let i = 0; i < 40; i++) { const geo = i % 3 ? new THREE.BoxGeometry(1 + rnd() * 4, 1 + rnd() * 4, 1 + rnd() * 4) : new THREE.IcosahedronGeometry(1 + rnd() * 3, 1); const m = new THREE.Mesh(geo, mats[i % 3]); m.position.set((rnd() - .5) * 40, rnd() * 12, (rnd() - .5) * 40); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); g.add(m); }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60, 8, 8).rotateX(-Math.PI / 2), mats[0]); g.add(floor);
  const G = buildTriGrid(g, { cell: 2 }); assert.ok(G.n > 1000 && G.cells > 100);
  const ray = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(); g.updateMatrixWorld(true);
  const first = (ox, oy, oz, dx, dy, dz, far) => { o.set(ox, oy, oz); d.set(dx, dy, dz).normalize(); ray.set(o, d); ray.near = 0; ray.far = far; const h = ray.intersectObject(g, true)[0]; return h ? h.distance : null; };
  let hits = 0;
  for (let k = 0; k < 600; k++) {
    const ox = (rnd() - .5) * 50, oy = rnd() * 14 + .2, oz = (rnd() - .5) * 50, dx = rnd() - .5, dy = rnd() - .5, dz = rnd() - .5, far = 5 + rnd() * 40;
    const a = first(ox, oy, oz, dx, dy, dz, far), b = G.rayFirst(ox, oy, oz, dx, dy, dz, far);
    if (a === null) assert.equal(b, null, 'raio ' + k); else { hits++; assert.ok(b !== null && Math.abs(a - b) < 1e-3, 'raio ' + k + ': ' + a + ' vs ' + b); }
    const L = Math.hypot(dx, dy, dz), bx = ox + dx / L * far, by = oy + dy / L * far, bz = oz + dz / L * far;
    assert.equal(G.segClear(ox, oy, oz, bx, by, bz, 0), a === null, 'segmento ' + k);
  }
  assert.ok(hits > 150, 'amostra com acertos: ' + hits);
  // custo: 2000 segmentos com raio em bem menos tempo que o Raycaster
  const t0 = performance.now(); for (let k = 0; k < 2000; k++) G.segClear((rnd() - .5) * 50, rnd() * 14, (rnd() - .5) * 50, (rnd() - .5) * 50, rnd() * 14, (rnd() - .5) * 50, .6); const tg = performance.now() - t0;
  assert.ok(tg < 400, 'grade rápida: ' + tg.toFixed(0) + ' ms');
});
