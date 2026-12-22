import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WAYSTONES, WAYSTONE_ALIASES, MAP_POIS, createMapState, serializeMapState } from '../map3d.js';
import { SNOW_CITY } from '../snow3d.js';
const mundo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const poi = id => MAP_POIS.find(p => p.id === id);

test('Mod 460 (B13): cada cidade tem um ponto de renascer, e só um', () => {
  const cidades = { vila: poi('vila'), cinzaria: poi('cinzaria'), dojo: poi('dojo-sakura'), invernalia: SNOW_CITY.plaza, coliseu: poi('via-festa'), kasria: poi('rio-kasria'), engolida: poi('deserto-cidade') };
  for (const [nome, c] of Object.entries(cidades)) assert.equal(WAYSTONES.filter(w => Math.hypot(w.x - c.x, w.z - c.z) < 75).length, 1, nome);
  assert.ok(WAYSTONES.length <= 13);
  for (const a of WAYSTONES) for (const b of WAYSTONES) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 100, a.id + ' e ' + b.id);
});

test('o ponto definido fica no save; abrigo que saiu vira o vizinho', () => {
  const s = createMapState({ waystones: ['abrigo-vila', 'abrigo-cinzaria'], spawn: 'abrigo-cinzaria' });
  assert.equal(s.spawn, 'abrigo-cinzaria'); assert.equal(createMapState(serializeMapState(s)).spawn, 'abrigo-cinzaria');
  assert.equal(createMapState({ waystones: ['abrigo-vila'], spawn: 'abrigo-cinzaria' }).spawn, null, 'só renasce em abrigo registrado');
  assert.equal(createMapState({ waystones: ['abrigo-vila'], spawn: { a: 1 } }).spawn, null);
  for (const [velho, novo] of Object.entries(WAYSTONE_ALIASES)) { assert.ok(!WAYSTONES.some(w => w.id === velho), velho); assert.ok(WAYSTONES.some(w => w.id === novo), novo); }
  assert.equal(createMapState({ waystones: ['abrigo-ato3-34'], spawn: 'abrigo-ato3-34' }).spawn, 'abrigo-ato3-22');
});

test('quem renasce pisa em cima da laje, e a laje fica acima do chão', () => {
  assert.match(mundo, /const y=Math\.max\(c0,\.\.\.hs\)\+\.02/);
  assert.match(mundo, /voidMode\?terrainHeightAt\(nasce\.x,nasce\.z\):alturaDeNascer\(nasce\.x,nasce\.z\)/);
  assert.match(mundo, /mapState\.spawn=w\.id;checkpointX=w\.x/);
});
