// Mod 419 — Ato VI · o Rio Vendido: a travessia a pé do Coliseu caído até o deserto profundo (sem viagem rápida).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as R from '../rio-vendido3d.js';
import { COLOSSEUM } from '../coliseum3d.js';
import { viaPoint, VIA_TOTAL } from '../via-contratados3d.js';
import { DEEP, DEEP_ARRIVAL, DEEP_GASSI, deepHeight, deepBoundary, gassiQuery, GASSI_HW, inDeep } from '../desert-deep3d.js';
import { WAYSTONES, MAP_POIS as POIS } from '../map3d.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const inside = (p, m = 1) => { const q = R.rioQuery(p.x, p.z); return !!q && q.W >= 1 && q.d < q.hw - m; };

test('o vale sai do portão leste do Coliseu e o gassi chega à borda do deserto profundo', () => {
  const a = R.RIO_ROUTE[0], e = viaPoint(VIA_TOTAL);
  assert.ok(Math.hypot(a.x - e.x, a.z - e.z) < 6, 'começa onde a Via dos Contratados termina');
  assert.ok(Math.hypot(a.x - COLOSSEUM.eastGate.x, a.z - COLOSSEUM.eastGate.z) < 60, 'perto do portão leste');
  const end = R.RIO_WALK[R.RIO_WALK.length - 1];
  assert.equal(end.x, DEEP_ARRIVAL.x); assert.equal(end.z, DEEP_ARRIVAL.z);
  let walk = 0; for (let i = 1; i < R.RIO_WALK.length; i++) walk += Math.hypot(R.RIO_WALK[i].x - R.RIO_WALK[i - 1].x, R.RIO_WALK[i].z - R.RIO_WALK[i - 1].z);
  assert.ok(walk > 900, 'travessia de ~1 km a pé: ' + Math.round(walk));
  for (let i = 1; i < R.RIO_LENGTHS.length; i++) assert.ok(R.RIO_LENGTHS[i] - R.RIO_LENGTHS[i - 1] < 190, 'sem reta vazia');
});

test('leito contínuo do Coliseu até a chegada, costura sem degrau com o deserto', () => {
  let prev = null;
  for (const p0 of (() => { const pts = []; for (let i = 1; i < R.RIO_WALK.length; i++) { const a = R.RIO_WALK[i - 1], b = R.RIO_WALK[i], L = Math.hypot(b.x - a.x, b.z - a.z); for (let k = 0; k < L; k += 2) pts.push({ x: a.x + (b.x - a.x) * k / L, z: a.z + (b.z - a.z) * k / L }); } return pts; })()) {
    let y;
    if (inDeep(p0.x, p0.z)) { assert.ok(deepBoundary(p0.x, p0.z) <= 45, 'gassi livre em ' + JSON.stringify(p0)); y = deepHeight(p0.x, p0.z); }
    else { const q = R.rioQuery(p0.x, p0.z); assert.ok(R.rioFree(q), 'leito livre em ' + JSON.stringify(p0)); y = R.rioGround(p0.x, p0.z, q); }
    if (prev !== null) assert.ok(Math.abs(y - prev) < 1.6, 'degrau em ' + JSON.stringify(p0) + ' ' + y + ' vs ' + prev);
    prev = y;
  }
  for (const z of [500, 540, 600, 700, 800]) { const q = R.rioQuery(DEEP.x0, z); assert.ok(q, 'vale cobre a borda em z=' + z); assert.ok(Math.abs(R.rioGround(DEEP.x0, z, q) - deepHeight(DEEP.x0, z)) < .2, 'costura em z=' + z); }
  assert.ok(gassiQuery(DEEP_GASSI[1][0] + 1, DEEP_GASSI[1][1]).d < GASSI_HW && deepBoundary(DEEP.x0 + 2, DEEP_GASSI[1][1]) <= 45, 'o gassi abre o paredão');
});

test('cada lugar fica no chão andável e não é genérico (pesquisa no cabeçalho)', () => {
  const places = [R.GRADE, R.ACUDE, R.ACUDE.plaque, R.KASRIA, R.KASRIA.abel, R.KASRIA.zemmam, R.ARVORE, R.ARVORE.well, R.ARVORE.post, R.ARVORE.mira, R.BARCOS.center, R.BARCOS.marks, R.BARCOS.cistern, ...R.BARCOS.guards, ...R.RIO_CHECKPOINTS];
  for (const p of places) assert.ok(inside(p), JSON.stringify(p));
  for (const h of R.BARCOS.hulls) assert.ok(inside(h, -6), h.id);
  assert.ok(R.RIO_EVENTS.length >= 6 && new Set(R.RIO_EVENTS.map(e => e.id)).size === R.RIO_EVENTS.length);
  assert.ok(R.RIO_READABLES.length >= 5);
  const src = read('rio-vendido3d.js');
  for (const re of [/Aral/, /Moynaq/, /Aralkum/, /foggara/i, /kasria/i, /louh/i, /zemmam/i, /kial el ma/i, /Ténéré/, /35 m/, /gassi/i, /Igharghar/]) assert.match(src, re);
  // Abel quer uma coisa pequena e concreta, e a resposta é a Ganância (ela comprou a água, e ouro não mata a sede)
  assert.match(R.ABEL_LINES.ask.map(l => l.text).join(' '), /Zaira/);
  assert.match(R.ABEL_LINES.ask.map(l => l.text).join(' '), /Ouro não mata a sede/);
  assert.match(R.miraTreeLines().map(l => l.text).join(' '), /um pedaço dela no meu sangue/);
});

test('mapa e abrigos: lugares do rio e um abrigo no chão do vale', () => {
  for (const id of ['rio-acude', 'rio-kasria', 'rio-arvore', 'rio-barcos', 'rio-gassi']) assert.ok(POIS.some(p => p.id === id), id);
  for (const id of ['abrigo-rio-kasria']) { const w = WAYSTONES.find(x => x.id === id); assert.ok(w && inside(w), id); }
});

test('o jogo anda até o deserto: sem viagem rápida, Mira corre pelo vale e pelo gassi', () => {
  const src = read('mundo-3d-prototype.js');
  for (const re of [/createRioWorld\(THREE/, /function updateRio\(/, /function rioLabel\(/, /rioInteract\(\)\)return;/, /act6Label\(\)\|\|rioLabel\(\)/, /RIO_WALK\.map/, /rioWorld\.gradeBlocks\(x,z\)/, /skipHorizon:\(x,z\)=>/, /function cutOldTerrainForRio\(/])
    assert.match(src, re);
  assert.doesNotMatch(src, /function travelToDeepDesert\(|travelToDeepDesert\(\)/);
});
