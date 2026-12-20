import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REGIOES, ZOOM, regiaoDe, enquadra, zoomEm, nomesQueCabem, apareceNoZoom, TIPOS } from '../mapa-ui3d.js';
import { MAP_POIS, WAYSTONES, MAP_BOUNDS, V5_MAP_BOUNDS, FOG_CELLS, createMapState, serializeMapState, revealAround, isRevealed, migrateLegacyFog } from '../map3d.js';
import { DEEP_PATH, DEEP_SITES } from '../desert-deep3d.js';
import { DIMENSIONS, BISHOP_KEYS, vsCard } from '../dimensions3d.js';
import { tufoMacio } from '../capim3d.js';

const main = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const dentro = p => p.x >= MAP_BOUNDS.x0 && p.z >= MAP_BOUNDS.z0 && p.x < MAP_BOUNDS.x0 + MAP_BOUNDS.size && p.z < MAP_BOUNDS.z0 + MAP_BOUNDS.size;

test('Mod 453: todo lugar, abrigo e a travessia do deserto cabem no mapa', () => {
  for (const p of [...MAP_POIS, ...WAYSTONES, DEEP_SITES.statue, ...DEEP_PATH.map(([x, z]) => ({ x, z }))]) assert(dentro(p), (p.name || 'deserto') + ' fora do mapa');
  for (const p of MAP_POIS) assert(TIPOS[p.kind], p.kind + ' sem tipo');
});

test('Mod 453: cada região tem lugares e o lugar cai na região certa', () => {
  for (const r of REGIOES) assert(MAP_POIS.some(p => regiaoDe(p.x, p.z) === r), r.nome + ' vazia');
  const onde = id => { const p = MAP_POIS.find(q => q.id === id); return regiaoDe(p.x, p.z).id; };
  for (const [id, reg] of [['vila', 'eldoria'], ['cinzaria', 'vale'], ['dojo-sakura', 'primavera'], ['trono-gelo', 'inverno'], ['serra', 'cartas'], ['coliseu', 'via'], ['rio-kasria', 'rio'], ['guardador', 'deserto']]) assert.equal(onde(id), reg, id);
});

test('Mod 453: a névoa do mapa anterior é convertida sem perder nem inventar terreno', () => {
  const n = V5_MAP_BOUNDS.cells, b = Buffer.alloc(Math.ceil(n * n / 8)), pontos = [[-12, -44], [-1228, -74], [520, 940], [-1040, -1610]];
  for (const [x, z] of pontos) { const k = Math.floor((z - V5_MAP_BOUNDS.z0) / V5_MAP_BOUNDS.size * n) * n + Math.floor((x - V5_MAP_BOUNDS.x0) / V5_MAP_BOUNDS.size * n); b[k >> 3] |= 1 << (k & 7); }
  const s = createMapState(migrateLegacyFog({ cells: b.toString('base64'), pois: ['vila'], waystones: ['abrigo-vila'] }, V5_MAP_BOUNDS));
  for (const [x, z] of pontos) assert(isRevealed(s, x, z), x + ',' + z); assert(s.pois.has('vila') && s.waystones.has('abrigo-vila')); assert(!isRevealed(s, 2000, 600));
  assert(s.cells.reduce((a, v) => a + v, 0) <= pontos.length * 4); assert.match(main, /seven-sins-3d-map-v5/);
  revealAround(s, 3057, 845); assert(isRevealed(createMapState(serializeMapState(s)), 3057, 845)); assert.equal(s.cells.length, FOG_CELLS ** 2);
});

test('Mod 453: zoom segura o ponto debaixo do dedo e respeita os limites', () => {
  const w = 900, h = 600, c = enquadra(REGIOES[1].caixa, w, h), sx = 700, sy = 140, d = zoomEm(c, 1.7, sx, sy, w, h);
  assert(Math.abs((c.x + (sx - w / 2) / c.ppm) - (d.x + (sx - w / 2) / d.ppm)) < 1e-6); assert(Math.abs((c.z + (sy - h / 2) / c.ppm) - (d.z + (sy - h / 2) / d.ppm)) < 1e-6);
  assert.equal(zoomEm(c, 1e6, 0, 0, w, h).ppm, ZOOM.max); assert.equal(zoomEm(c, 1e-6, 0, 0, w, h).ppm, ZOOM.min);
});

test('Mod 453: nenhum nome fica em cima de outro, e o mais importante ganha o lugar', () => {
  const L = Array.from({ length: 40 }, (_, i) => ({ x: (i * 37) % 260, y: (i * 53) % 130, w: 70, h: 15, peso: i % 5, dono: 'p' + i })), ok = nomesQueCabem(L); assert(ok.length > 3 && ok.length < 40);
  for (const a of ok) for (const b of ok) if (a !== b) assert(Math.abs(L[a].x - L[b].x) >= 70 || Math.abs(L[a].y - L[b].y) >= 15);
  assert.deepEqual(nomesQueCabem([{ x: 0, y: 0, w: 50, h: 15, peso: 1 }, { x: 5, y: 2, w: 50, h: 15, peso: 5 }]), [1]);
  assert.deepEqual(nomesQueCabem([{ x: 0, y: 8, w: 50, h: 15, peso: 1, dono: 'a' }], [{ x: 0, y: 0, w: 20, h: 20, dono: 'a' }]), [0], 'o próprio ícone não bloqueia o nome');
  assert(apareceNoZoom('village', .15) && !apareceNoZoom('camp', .15) && apareceNoZoom('camp', 1));
});

test('Mod 453: dentro de uma dimensão o mapa não descobre terreno', () => {
  const f = main.slice(main.indexOf('function updateMapDiscovery')); assert(f.indexOf('if(voidMode)return;') > 0 && f.indexOf('if(voidMode)return;') < f.indexOf('revealAround('));
});

test('Mod 453: o capim da mata não nasce dentro das dimensões', () => { assert.match(main, /grassRefresh=\(px,pz\)=>\{if\(voidMode\)return;/); });

test('Mod 453: os cinco chefes têm retrato novo no cartão', () => {
  const fotos = [...BISHOP_KEYS, 'greed'].map(k => vsCard(k, 'Davi').bishopImage); assert.equal(new Set(fotos).size, 5);
  for (const f of fotos) { assert.match(f, /-vs\.webp$/); assert(existsSync(new URL('../' + f, import.meta.url)), f); }
  for (const k of [...BISHOP_KEYS, 'greed']) assert.match(DIMENSIONS[k].kicker, /^DIMENSÃO [IVX]+/);
});

test('Mod 453: o capim é fino, nasce no chão, não termina em agulha e continua leve', () => {
  const g = tufoMacio(), alt = []; for (let i = 1; i < g.pos.length; i += 3) alt.push(g.pos[i]);
  assert(Math.min(...alt) === 0 && Math.max(...alt) < .45); assert(g.idx.length / 3 <= 100, 'triângulos demais'); assert(Math.max(...g.idx) < alt.length);
  for (let i = 1; i < g.nor.length; i += 3) assert.equal(g.nor[i], 1);
  const larg = k => Math.hypot(g.pos[k * 3] - g.pos[k * 3 + 3], g.pos[k * 3 + 2] - g.pos[k * 3 + 5]); assert(larg(4) > larg(0) * .4, 'a lâmina afina demais antes da ponta');
});
