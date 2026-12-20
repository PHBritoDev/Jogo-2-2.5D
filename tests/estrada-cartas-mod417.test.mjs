// Mod 417 — Ato IV · a Estrada das Cartas: a torre de VÉRAXION longe de Eldória, com uma jornada de verdade até ela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as E from '../estrada-cartas3d.js';
import { TOWER, LEGACY_TOWER } from '../tower3d.js';
import { MEMORIAL } from '../act4-approach3d.js';
import { WAYSTONES, MAP_POIS as POIS } from '../map3d.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const inside = (p, m = 1) => { const q = E.cartasQuery(p.x, p.z); return !!q && q.W > 0 && q.d < q.hw - m; };

test('a estrada é uma jornada longa e a torre fica longe da antiga clareira da serra', () => {
  assert.ok(E.CARTAS_TOTAL > 1600 && E.CARTAS_TOTAL < 1900, 'comprimento ' + E.CARTAS_TOTAL);
  assert.ok(Math.hypot(TOWER.base.x - LEGACY_TOWER.base.x, TOWER.base.z - LEGACY_TOWER.base.z) > 1100, 'a torre saiu da floresta de Eldória');
  const end = E.CARTAS_ROUTE[E.CARTAS_ROUTE.length - 1];
  assert.ok(Math.hypot(end.x - TOWER.base.x, end.z - TOWER.base.z) < 40, 'a estrada termina na praça da torre');
  for (let i = 1; i < E.CARTAS_LENGTHS.length; i++) assert.ok(E.CARTAS_LENGTHS[i] - E.CARTAS_LENGTHS[i - 1] < 145, 'sem trecho reto e vazio maior que 145 m');
});

test('o leito da estrada é contínuo: sem degrau, sem parede no meio, largura mínima', () => {
  let prev = null;
  for (let s = 44; s < E.CARTAS_TOTAL - 8; s += 2) {
    const p = E.pointAt(s), q = E.cartasQuery(p.x, p.z);
    assert.ok(E.cartasFree(q), 'leito livre em s=' + s);
    assert.ok(q.hw >= 10, 'largura em s=' + s);
    const y = E.cartasGround(p.x, p.z, q);
    if (prev !== null && q.W >= 1) assert.ok(Math.abs(y - prev) < 1.6, 'degrau em s=' + s + ': ' + (y - prev).toFixed(2));
    prev = y;
    for (const off of [-8, 8]) { const o = E.pointAt(s, off), qo = E.cartasQuery(o.x, o.z); assert.ok(E.cartasFree(qo), 'lateral livre em s=' + s + ' off=' + off); }
  }
});

test('abrigos, pontos do mapa, cartas, Celeste, Caixa do Vento e Posto ficam no chão caminhável', () => {
  for (const w of E.CARTAS_SHELTERS) assert.ok(inside(w, 2), w.id);
  for (const p of E.CARTAS_POIS) assert.ok(inside(p, 0), p.id);
  for (const L of E.CARTAS_LETTERS) assert.ok(inside(L, .5), 'carta ' + L.id);
  for (const p of [E.ESPERA.celeste, E.ESPERA.bench, E.CAIXA, E.ARVORE, E.MIRANTE, E.MARCO_CORREIO, E.GARGANTA, TOWER.door, TOWER.view, TOWER.overlook, TOWER.rivalMeet, MEMORIAL, ...TOWER.bandits]) assert.ok(inside(p, 0), JSON.stringify(p));
  for (const [x, z] of TOWER.rivalPath) assert.ok(inside({ x, z }, 0), 'caminho da Mira ' + x + ',' + z);
  assert.ok(Math.hypot(TOWER.door.x - TOWER.base.x, TOWER.door.z - TOWER.base.z) > TOWER.radius - .5, 'porta fora do bloqueio da torre');
  for (const w of E.CARTAS_SHELTERS) assert.ok(WAYSTONES.some(v => v.id === w.id), 'abrigo no mapa ' + w.id);
  for (const p of E.CARTAS_POIS) assert.ok(POIS.some(v => v.id === p.id), 'ponto no mapa ' + p.id);
});

test('história da estrada: seis cartas com destinatário, uma é da Lira; Celeste e o caderno da Caixa', () => {
  assert.equal(E.CARTAS_LETTERS.length, 6);
  assert.deepEqual(E.CARTAS_LETTERS.map(l => l.id).sort(), ['ana', 'hilda', 'joaquim', 'lira', 'menina', 'pipoca']);
  for (const L of E.CARTAS_LETTERS) { assert.ok(L.env && L.line, L.id); assert.ok(L.line.length <= 170, 'carta cabe na caixa de fala ' + L.id); }
  assert.ok(E.CAIXA_NOTEBOOK.length >= 3);
  for (const k of ['first', 'remind', 'deliver', 'done']) assert.ok(E.CELESTE_LINES[k] && E.CELESTE_LINES[k].length, 'Celeste ' + k);
  for (const ev of E.CARTAS_EVENTS) { assert.ok(ev.title && ev.line, ev.id); assert.ok(ev.line.length <= 260, 'texto de descoberta cabe na barra de status: ' + ev.id); }
  assert.ok(E.CELESTE_REWARD.coins > 0 && E.CELESTE_REWARD.xp > 0 && E.LETTER_COINS > 0);
});

test('o vento sopra para a torre e o guia aponta adiante', () => {
  for (let s = 200; s < E.CARTAS_TOTAL - 100; s += 150) {
    const p = E.pointAt(s), w = E.windAt(p.x, p.z), g = E.cartasGuide(p.x, p.z);
    assert.ok(w.x * p.dx + w.z * p.dz > 0, 'vento a favor em s=' + s);
    assert.ok((g.x - p.x) * p.dx + (g.z - p.z) * p.dz > 0, 'guia adiante em s=' + s);
  }
});

test('o mundo integra a estrada sem quebrar Eldória e o Ato III', () => {
  const world = read('mundo-3d-prototype.js'), sakura = read('sakura-world3d.js');
  assert.match(world, /import \{ cartasQuery,[^;]*\} from '\.\/estrada-cartas3d\.js'/);
  assert.match(world, /serraPaths=\[LEGACY_TOWER\.rivalPath/, 'a mata de Eldória continua a mesma');
  assert.match(world, /exclude:\(x,z\)=>\{const q=cartasQuery\(x,z\);return !!q&&q\.d<q\.hw\+9;\}/, 'árvores do Ato III fora da estrada');
  assert.match(sakura, /keepOut\(x,z\)/);
  assert.match(sakura, /!cutGround\(cx,cz\)/, 'o chão do Ato III não cobre a estrada');
  assert.match(world, /startPack\(\{rig:'bandit',profile:'bandit4'/);
  assert.match(world, /function updateCartas\(/);
});
