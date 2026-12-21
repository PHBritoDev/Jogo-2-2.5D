import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASTLE, FLANK_TOWERS, landscape, roadBlocked, sampleRoad } from '../sakura-route3d.js';
import { TOWN_CAVE } from '../invernalia-town3d.js';
import { VOLCANO, volcanoWalkable } from '../volcano3d.js';
import { nodes, safePathGraph, resetStructures, caveBlocked, solids, fixedRocks } from '../volcano-cave-layout.js';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const dir = process.env.COMBAT_THREE_DIR;
const THREE = dir ? await import(dir + '/build/three.module.js').catch(() => null) : null;

test('B10: a muralha, a mureta da escada e as torres do castelo barram o herói', () => {
  const barra = (X, Z) => roadBlocked(CASTLE.x + X, CASTLE.z + Z);
  for (const s of [-1, 1]) {
    for (const z of [-50, -20, 10, 40, 66]) assert.ok(barra(s * 45, z), 'muralha em z ' + z);
    for (const z of [-95, -70, -45]) assert.ok(barra(s * 19.7, z), 'mureta em z ' + z);
    for (const [x, z, r] of FLANK_TOWERS) assert.ok(barra(s * (x + r * .7), z), 'torre em ' + x + '/' + z);
  }
  for (const z of [-95, -70, -45]) assert.ok(!barra(0, z), 'o meio da escada fica livre');
});

test('B10: nenhum morro sobe por cima da muralha e a gruta da vila continua na encosta', () => {
  for (let z = 0; z <= 64; z += 8) for (let x = -74; x <= -48; x += 4) {
    const y = landscape(CASTLE.x + x, CASTLE.z + z);
    assert.ok(y < CASTLE.y + 1, 'relevo em ' + x + '/' + z + ': ' + y.toFixed(1));
  }
  assert.ok(sampleRoad(TOWN_CAVE.x, TOWN_CAVE.z) !== undefined && landscape(TOWN_CAVE.x + 14, TOWN_CAVE.z) > landscape(TOWN_CAVE.x, TOWN_CAVE.z) + 1);
});

test('B11: com o cenário montado, troncos e pedras barram e toda trilha continua livre', { skip: !THREE && 'three ausente' }, async () => {
  const antes = globalThis.document, ctx = new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} }), set: () => true });
  const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, addEventListener() {}, removeEventListener() {} });
  globalThis.document = { createElement: el, createElementNS: el };
  try {
    const { masonry } = await import('../volcano-cave-masonry.js'), { grove } = await import('../volcano-cave-grove.js'), { crowns } = await import('../volcano-cave-crowns.js');
    resetStructures(); solids.splice(0, solids.length, ...fixedRocks);
    const relogio = { value: 0 }, mapa = new THREE.Texture(), calha = { strip() {}, finish() {} };
    const bosque = new THREE.Group(), abismo = new THREE.Group();
    const b1 = masonry(THREE, bosque, 863, { stoneMap: mapa, clock: relogio }), b2 = masonry(THREE, abismo, 864, { stoneMap: mapa, clock: relogio });
    grove(THREE, b1, calha, bosque, [], relogio); crowns(THREE, b2, abismo, relogio); b1.finish(); b2.finish();
    for (const [x, z] of [[-9, 70], [6, 62], [14, 33.5], [-14, 23.3]]) assert.ok(caveBlocked(x + .9, z, true), 'árvore em ' + x + '/' + z);
    for (const [a, c] of safePathGraph) {
      const [x, z] = nodes[a], [u, v] = nodes[c], l = Math.hypot(u - x, v - z);
      for (const o of [-.7, 0, .7]) for (let t = 0; t <= l; t += .3) {
        const px = x + (u - x) * t / l + (v - z) / l * o, pz = z + (v - z) * t / l - (u - x) / l * o;
        assert.ok(volcanoWalkable(px, pz, { doorOpen: true }), a + ' → ' + c + ' preso em ' + px.toFixed(1) + '/' + pz.toFixed(1));
      }
    }
    for (const p of [...VOLCANO.labSpots, ...VOLCANO.hallSpots, ...VOLCANO.victims, VOLCANO.miniboss]) assert.ok(volcanoWalkable(p.x, p.z, { doorOpen: true }), 'ponto ocupado ' + p.x + '/' + p.z);
    assert.ok(!abismo.children.some(o => o.name === 'Lascas suspensas do abismo'), 'nada solto no ar no abismo');
  } finally { resetStructures(); solids.splice(0, solids.length, ...fixedRocks); if (antes === undefined) delete globalThis.document; else globalThis.document = antes; }
});

test('B11: a cela do ouro tem parede onde a porta fechada barra', () => {
  const cena = ler('volcano-cave-scene.js');
  assert.match(cena, /A cela do ouro é fechada de verdade/);
  for (const z of [-8, -5, 5, 8]) assert.ok(!volcanoWalkable(-24, z, { doorOpen: false }));
});
