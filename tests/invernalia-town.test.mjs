// MOD 392 — Invernália Baixa: a vila nórdica que substitui a cidade de casas genéricas de gelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWN, PLAZA, TOWN_HOUSES, TOWN_INN, TOWN_POND, TOWN_CAVE, TOWN_STORY, TOWN_GATES, townSolids, townWeight } from '../invernalia-town3d.js';
import { SNOW_CITY, inSnowCity } from '../snow3d.js';
import { sampleRoad, landscape, routeGround, roadBlocked, nextGuide, CITY_ROAD, THRONE, nearestPath } from '../sakura-route3d.js';
import { ALTAR_VALLEY } from '../acts34-flow.js';

test('a história do Ato III mora na vila nova, ao pé da cidadela', () => {
  assert.ok(Math.hypot(SNOW_CITY.center.x - 150, SNOW_CITY.center.z + 40) > 200, 'a cidade antiga saiu do vale verde');
  assert.equal(SNOW_CITY.houses.length, TOWN_HOUSES.length);
  assert.ok(SNOW_CITY.houses.length >= 6, 'todos-entram usa SC.houses[5]');
  assert.ok(inSnowCity(PLAZA.x, PLAZA.z) && inSnowCity(SNOW_CITY.inn.door.x, SNOW_CITY.inn.door.z));
  assert.equal(ALTAR_VALLEY.tintStrength, 0, 'sem a mancha branca reta no vale antigo');
  const end = SNOW_CITY.anjoPath.at(-1);
  assert.ok(Math.hypot(end[0] - TOWN_CAVE.x, end[1] - TOWN_CAVE.z) < 5);
});

test('o platô da vila é plano e as construções não se sobrepõem nem invadem a rua', () => {
  for (const h of [...TOWN_HOUSES, TOWN_INN]) assert.equal(landscape(h.x, h.z), TOWN.y, h.k || 'estalagem');
  assert.equal(townWeight(PLAZA.x, PLAZA.z), 1);
  const B = [...TOWN_HOUSES, TOWN_INN];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j];
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d) + 1, `casas ${i} e ${j} encostadas`);
  }
  for (const s of townSolids()) assert.ok(sampleRoad(s.x, s.z).d > s.radius + 1.2, 'obstáculo na rua ' + JSON.stringify(s));
  for (const s of townSolids()) assert.ok(Math.hypot(s.x - TOWN_POND.x, s.z - TOWN_POND.z) > TOWN_POND.r + s.radius, 'obstáculo no lago');
  for (const g of TOWN_GATES) assert.ok(!roadBlocked(g.x, g.z));
});

test('a estrada atravessa a vila sem degraus e o guia termina na praça', () => {
  for (let j = 7; j < 10; j++) {
    const a = CITY_ROAD[j], b = CITY_ROAD[j + 1], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z));
    let prev;
    for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, h = routeGround(x, z);
      if (prev !== undefined) assert.ok(Math.abs(h - prev) < 1, 'degrau em ' + [x, z]); prev = h; }
  }
  assert.deepEqual(nextGuide(THRONE.x, THRONE.z, 2), CITY_ROAD[1]);
  const g = nextGuide(CITY_ROAD[8].x, CITY_ROAD[8].z, 2);
  assert.equal(g.x, PLAZA.x); assert.equal(g.z, PLAZA.z);
});

test('marcos da descida ficam na beira da estrada, fora do leito', () => {
  for (const j of TOWN_STORY.journey) { const d = sampleRoad(j.x, j.z).d; assert.ok(d > 4 && d < 9, j.k + ' a ' + d.toFixed(1) + ' m'); }
});

test('o relevo fora da trilha mistura as cotas dos caminhos vizinhos (sem paredão na linha do meio)', () => {
  const p = nearestPath(-400, -1100);
  assert.ok(p.d > 0 && Number.isFinite(p.soft));
  const q = sampleRoad(ROUTE_POINT.x, ROUTE_POINT.z);
  assert.equal(landscape(ROUTE_POINT.x, ROUTE_POINT.z, q), routeGround(ROUTE_POINT.x, ROUTE_POINT.z, q));
});
const ROUTE_POINT = { x: 7, z: -1980 };
