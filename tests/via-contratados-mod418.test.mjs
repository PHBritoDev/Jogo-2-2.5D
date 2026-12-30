// Mod 418 — Ato V · a Via dos Contratados: o Coliseu longe de Eldória, no fim de uma estrada com história.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../via-contratados3d.js';
import { COLOSSEUM, LEGACY_COLOSSEUM, colosseumColliders } from '../coliseum3d.js';
import { TOWER } from '../tower3d.js';
import { WAYSTONES, MAP_POIS as POIS } from '../map3d.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const inside = (p, m = 1) => { const q = V.viaQuery(p.x, p.z); return !!q && q.W >= 1 && q.d < q.hw - m; };

test('a via começa na praça da torre e termina no Coliseu, longe de Eldória', () => {
  assert.ok(V.VIA_TOTAL > 1300 && V.VIA_TOTAL < 1700, 'comprimento ' + V.VIA_TOTAL);
  const a = V.VIA_ROUTE[0];
  assert.ok(Math.hypot(a.x - TOWER.view.x, a.z - TOWER.view.z) < 120, 'sai da praça da torre');
  assert.ok(Math.hypot(COLOSSEUM.center.x - LEGACY_COLOSSEUM.center.x, COLOSSEUM.center.z - LEGACY_COLOSSEUM.center.z) > 1000, 'o Coliseu saiu da floresta de Eldória');
  const g = V.viaPoint(V.VIA_GATE_S);
  assert.ok(Math.hypot(g.x - COLOSSEUM.gate.x, g.z - COLOSSEUM.gate.z) < 20, 'a via chega ao portão oeste');
  for (let i = 1; i < V.VIA_LENGTHS.length; i++) assert.ok(V.VIA_LENGTHS[i] - V.VIA_LENGTHS[i - 1] < 125, 'sem reta vazia');
});

test('leito contínuo, sem degrau, e o Coliseu num platô plano', () => {
  let prev = null;
  for (let s = 0; s < V.VIA_TOTAL - 2; s += 2) {
    const p = V.viaPoint(s), q = V.viaQuery(p.x, p.z);
    assert.ok(V.viaFree(q), 'leito livre em s=' + s);
    const y = V.viaGround(p.x, p.z, q);
    if (prev !== null) assert.ok(Math.abs(y - prev) < .6, 'degrau em s=' + s);
    prev = y;
  }
  for (const p of [COLOSSEUM.center, COLOSSEUM.gate, COLOSSEUM.foe, COLOSSEUM.eastGate]) assert.ok(Math.abs(V.viaGround(p.x, p.z) - 40) < .05, JSON.stringify(p));
});

test('cada lugar da via fica no chão andável e não é genérico (pesquisa no cabeçalho)', () => {
  const places = [...V.EDICTS, V.LUDUS, V.MURO, V.MISSILIA.cart, V.MISSILIA.token, V.MISSILIA.child, V.MISSILIA.mother, ...V.TOMBS, V.DESERTOR.spot, ...V.DESERTOR.guards, V.VETERANO, V.FESTA.center, V.FESTA.table, V.FESTA.editor,
    ...V.CONTRATADOS_SEATS.flatMap(c => [c, c.talk]), ...V.VIA_CHECKPOINTS];
  for (const p of places) assert.ok(inside(p), JSON.stringify(p));
  assert.equal(V.CONTRATADOS_SEATS.length, 6);
  assert.ok(V.TOMBS.length >= 3 && V.TOMBS.every(t => t.text.join(' ').length > 5));
  assert.ok(V.VIA_READABLES.length >= 6);
  const src = read('via-contratados3d.js');
  for (const re of [/ludus/i, /palus/i, /rudis/i, /Celadus|Celado/, /stans missus/i, /missilia/i, /Urbico|Urbicus/, /Pompeia|Pompeii/, /cena libera/i]) assert.match(src, re);
});

test('mapa e abrigos: o Coliseu novo, os lugares da via e o abrigo da cidade', () => {
  const col = POIS.find(p => p.id === 'coliseu');
  assert.equal(col.x, COLOSSEUM.center.x); assert.equal(col.z, COLOSSEUM.center.z);
  for (const id of ['via-porta', 'via-escola', 'via-muro', 'via-fichas', 'via-tumulos', 'via-festa']) assert.ok(POIS.some(p => p.id === id), id);
  for (const id of ['abrigo-via-coliseu']) { const w = WAYSTONES.find(x => x.id === id); assert.ok(w && inside(w), id); }
});

test('o jogo usa a via, o Coliseu novo e a escolha do prêmio', () => {
  const src = read('mundo-3d-prototype.js');
  for (const re of [/createViaWorld\(THREE/, /function updateVia\(/, /function act5Label\(/, /act5Interact\(\)\)return;/, /act5Label\(\)\|\|act6Label\(\)/,
    /if\(id==='premio'\)/, /choiceMode==='premio'/, /function buildShadowRig\(/, /function prizeLoop\(/, /function act6EastLeg\(/, /case 'mira-desce'/, /case 'ganancia-mesa'/, /case 'ouro-solta'/])
    assert.match(src, re);
  assert.doesNotMatch(src, /journeyScene|arrivalScene|finalScene|ACT5N\.journey|ACT5N\.arrival/);
  const c = colosseumColliders(), hit = p => c.some(o => Math.hypot(o.x - p.x, o.z - p.z) < o.r);
  assert.ok(!hit(COLOSSEUM.gate) && !hit(COLOSSEUM.gateInner));
});
