/**
 * A7 — A trilha oficial da jornada (ROUTE) não pode atravessar a fonte da praça de Cinzária
 * nem casas/bancas/torre. Antes o waypoint [CITY2.x, CITY2.z] caía no centro da fonte (r=3.2)
 * e o herói ficava preso no meio da cidade.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTE, CITY2, CITY_PROPS, cinzariaLayout, journeyBlocked, polyProject
} from '../jornada3d.js';

const along = (pts, step = 0.5) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az) || 1;
    for (let s = 0; s <= L; s += step) {
      const t = s / L;
      out.push([ax + (bx - ax) * t, az + (bz - az) * t]);
    }
  }
  return out;
};

const inHouse = (x, z, h, margin = 0.85) => {
  const c = Math.cos(-h[5]), s = Math.sin(-h[5]);
  const lx = (x - h[0]) * c - (z - h[1]) * s;
  const lz = (x - h[0]) * s + (z - h[1]) * c;
  return Math.abs(lx) < h[2] / 2 + margin && Math.abs(lz) < h[3] / 2 + margin;
};

test('ROUTE contorna a fonte de Cinzária e permanece livre de sólidos da praça', () => {
  const fountain = CITY_PROPS.fountain;
  assert.ok(fountain && fountain.r > 0, 'fonte definida');
  // O centro da cidade NÃO pode ser um waypoint da trilha (era o bug).
  for (const [x, z] of ROUTE) {
    assert.ok(Math.hypot(x - fountain.x, z - fountain.z) > fountain.r + 0.5,
      `waypoint da ROUTE dentro/na borda da fonte: (${x},${z})`);
  }

  const houses = cinzariaLayout();
  const stalls = CITY_PROPS.stalls;
  const tower = CITY_PROPS.tower;
  const clearance = fountain.r + 0.9; // raio da fonte + margem do herói

  for (const [x, z] of along(ROUTE, 0.5)) {
    assert.ok(Math.hypot(x - fountain.x, z - fountain.z) >= clearance,
      `trilha atravessa a fonte em (${x.toFixed(1)},${z.toFixed(1)})`);
    assert.ok(!journeyBlocked(x, z, 99), `journeyBlocked na trilha (${x.toFixed(1)},${z.toFixed(1)})`);
    for (const h of houses) {
      assert.ok(!inHouse(x, z, h), `casa sobre a trilha em (${x.toFixed(1)},${z.toFixed(1)})`);
    }
    for (const st of stalls) {
      assert.ok(Math.hypot(x - st[0], z - st[1]) >= 1.4,
        `banca sobre a trilha em (${x.toFixed(1)},${z.toFixed(1)})`);
    }
    if (tower) {
      assert.ok(!(Math.abs(x - tower.x) < tower.w / 2 + 0.8 && Math.abs(z - tower.z) < tower.w / 2 + 0.8),
        `torre sobre a trilha em (${x.toFixed(1)},${z.toFixed(1)})`);
    }
  }

  // Ainda passa pela cidade (não desvia para fora do anel).
  const nearPlaza = ROUTE.some(([x, z]) => Math.hypot(x - CITY2.x, z - CITY2.z) < 18);
  assert.ok(nearPlaza, 'a trilha ainda atravessa a praça de Cinzária (só contorna a fonte)');
});
