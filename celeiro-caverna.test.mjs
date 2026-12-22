import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CELEIRO, CAMINHO_PORTAL, celeiroEm, celeiroCheckpoint, passoAtePortal, celeiroBloqueia, lugaresDaHorda } from './celeiro-caverna.js';
import { ZONES, CAVE, caveWalk, inChasm, ascentWalk, crossedCavePortal } from './ascension-layout.js';
const le = f => readFileSync(new URL(f, import.meta.url), 'utf8'), mundo = le('./mundo-3d-prototype.js');
const anda = p => p.zona === 'cave' ? caveWalk(p.x, p.z) : ascentWalk(p.x, p.z);

test('todo lugar da missão fica em piso firme; só o salto cai no abismo', () => {
  const pontos = { ...CELEIRO.checkpoints, feeding: CELEIRO.feeding, counter: CELEIRO.counter, buraco: CELEIRO.buraco, beira: CELEIRO.beira, cell: CELEIRO.cell, cage: CELEIRO.cage, saida: CELEIRO.saida, warden: CELEIRO.warden, portal: CELEIRO.portal };
  for (const [k, p] of Object.entries(pontos)) assert.ok(anda(p), k);
  CELEIRO.feedingSpots.forEach((p, i) => { assert.ok(anda(p), 'cobrador ' + i); assert.ok(!celeiroBloqueia(p.x, p.z), 'cobrador dentro do trigo ' + i); });
  assert.ok(inChasm(CELEIRO.hole.x, CELEIRO.hole.z), 'o buraco é o abismo do salão');
});

test('a marca leva da prisão até atravessar o portal, sem parede no caminho', () => {
  const livre = (x, z) => caveWalk(x, z) && !inChasm(x, z) && !celeiroBloqueia(x, z, { trigo: true, muro: true });
  let { x, z } = CELEIRO.checkpoints.path, ant = { x, z }, passou = false;
  for (let i = 0; i < 4000 && !passou; i++) { const a = passoAtePortal(x, z), d = Math.hypot(a.x - x, a.z - z); assert.ok(d > .01, 'a marca não pode parar antes do portal'); ant = { x, z }; x += (a.x - x) / d * .2; z += (a.z - z) / d * .2; if (z > CAVE.portal.z + .5) assert.ok(livre(x, z), x.toFixed(1) + ',' + z.toFixed(1)); passou = crossedCavePortal(ant, { x, z }); }
  assert.ok(passou, 'quem segue a marca atravessa o portal');
  assert.ok(CAMINHO_PORTAL.at(-1)[1] < CAVE.portal.z);
});

test('da entrada até o Edrik o trigo não fecha a passagem', () => {
  for (let z = CAVE.spawn.z; z > CELEIRO.counter.z + 3; z -= .25) assert.ok(caveWalk(0, z) && !celeiroBloqueia(0, z), 'z ' + z);
});

test('cada etapa volta para o lugar certo', () => {
  const c = CELEIRO.checkpoints;
  assert.equal(celeiroCheckpoint(4, 2), c.entrance); assert.equal(celeiroCheckpoint(4, 3), c.feeding); assert.equal(celeiroCheckpoint(5, 0), c.path);
  assert.equal(celeiroCheckpoint(5, 1).zona, 'ascent'); assert.equal(celeiroCheckpoint(6, 0), c.portal); assert.equal(celeiroCheckpoint(7, 0), c.portal);
  const p = celeiroEm(CELEIRO.warden); assert.equal(p.x, CELEIRO.warden.x + ZONES.ascent.x); assert.equal(p.z, CELEIRO.warden.z + ZONES.ascent.z);
});

test('jaula e muro de luz só bloqueiam quando existem; a horda nasce atrás do muro', () => {
  const g = CELEIRO.cage, m = CELEIRO.muro;
  assert.ok(!celeiroBloqueia(g.x, g.z)); assert.ok(celeiroBloqueia(g.x, g.z, { jaula: true }));
  assert.ok(!celeiroBloqueia(m.x, m.z)); assert.ok(celeiroBloqueia(m.x, m.z, { muro: true }));
  assert.ok(!celeiroBloqueia(CELEIRO.saida.x, CELEIRO.saida.z, { jaula: true, muro: true }));
  const h = lugaresDaHorda(9); assert.ok(h.length >= 9); for (const p of h) assert.ok(caveWalk(p.x, p.z));
});

test('Mod 460: a caverna antiga saiu e a missão entra pela caverna do criador', () => {
  assert.ok(!existsSync(new URL('./sewer3d.js', import.meta.url)));
  for (const f of ['./mundo-3d-prototype.js', './dimension-arenas3d.js', './dimensions3d.js']) assert.doesNotMatch(le(f), /sewer3d|DIMENSIONS\.esgoto|theme: 'sewer'/, f);
  assert.match(mundo, /buildCeleiro\(THREE/); assert.match(mundo, /buildPortaDoBispo\(THREE/); assert.match(mundo, /EntradaCavernaAto1\.glb/);
  assert.match(mundo, /ascTravel\(\(\)=>ascWhenReady\(cp\.zona\)/);
});
