// MOD 394 — nado, queda e câmera de queda (regras puras de hero-traversal3d.js + integração no mundo).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SWIM, FALL, waterAt, swimDecision, buoyancyStep, splashStrength, fallWeight, followFocusY, followCameraY, breaststroke } from '../hero-traversal3d.js';
import { roadBlocked, SPRING_LAKE, routeGround, sampleRoad } from '../sakura-route3d.js';

const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('água rasa não é nado; funda é', () => {
  assert.equal(waterAt(10, 10.5), null);
  assert.equal(waterAt(10, 9.2).deep, false);
  assert.equal(waterAt(10, 8).deep, true);
});

test('cair no lago entra em nado e não afunda até o leito', () => {
  const water = waterAt(39.08, 31);
  assert.equal(swimDecision({ swimming: false, water, feetY: 45, vy: -10 }), 'none', 'ainda no ar');
  assert.equal(swimDecision({ swimming: false, water, feetY: 37.8, vy: -14 }), 'enter');
  let y = 37.8, vy = -14 * .42;
  const target = water.surface - SWIM.float; let minY = y;
  for (let i = 0; i < 240; i++) { [y, vy] = buoyancyStep(y, vy, target, 1 / 60); minY = Math.min(minY, y); }
  assert.ok(minY > water.floor + 1, `mergulho raso (${minY.toFixed(2)} acima do leito ${water.floor})`);
  assert.ok(Math.abs(y - target) < .05, 'volta a boiar na linha d’água');
});

test('sai do nado no raso, num deque ou saltando', () => {
  assert.equal(swimDecision({ swimming: true, water: waterAt(39.08, 38.1), feetY: 37.9, vy: 0 }), 'exit');
  assert.equal(swimDecision({ swimming: true, water: null, feetY: 37.9, vy: 0 }), 'exit');
  assert.equal(swimDecision({ swimming: true, water: waterAt(39.08, 31), feetY: 39.5, vy: 4 }), 'exit');
  assert.equal(swimDecision({ swimming: true, water: waterAt(39.08, 31), feetY: 37.9, vy: 0 }), 'stay');
  assert.equal(swimDecision({ swimming: false, water: waterAt(39.08, 31), feetY: 39.4, supportY: 39.4, vy: 0 }), 'none', 'deque sobre a água');
});

test('respingo cresce com a queda', () => {
  assert.ok(splashStrength(-3) < splashStrength(-12));
  assert.equal(splashStrength(-60), 1);
});

test('pose de queda só em queda de verdade', () => {
  assert.equal(fallWeight(.2, -3), 0, 'pulo comum');
  assert.ok(fallWeight(1.2, -20) > .95, 'queda alta');
  assert.ok(FALL.terminal < -30);
});

test('câmera acompanha queda alta sem ficar para trás', () => {
  let focus = 100, hero = 100, vy = 0;
  for (let i = 0; i < 180; i++) { const dt = 1 / 60; vy = Math.max(FALL.terminal, vy - 22 * dt); hero += vy * dt; focus = followFocusY(focus, hero + 1.15, vy, false, dt); }
  assert.ok(Math.abs(focus - (hero + 1.15)) <= 2.5, `atraso do foco ${(focus - hero - 1.15).toFixed(2)} m`);
  let cam = 105; hero = 100; vy = 0;
  for (let i = 0; i < 180; i++) { const dt = 1 / 60; vy = Math.max(FALL.terminal, vy - 22 * dt); hero += vy * dt; cam = followCameraY(cam + (hero + 4 - cam) * (1 - Math.exp(-8 * dt)), hero + 4, vy, false, dt); }
  assert.ok(Math.abs(cam - (hero + 4)) <= 2.2, 'braço da câmera colado ao herói');
  assert.equal(followCameraY(7, 3, 0, true, 1 / 60), 7, 'no chão não interfere');
});

test('ciclo do nado de peito alterna puxada, recolha e deslize', () => {
  assert.ok(breaststroke(.2).pull > .5);
  assert.ok(breaststroke(.47).tuck > .5);
  assert.ok(breaststroke(.85).glide > .9);
});

test('lago da Fonte: herói entra (lake=false); NPC/inimigo continuam bloqueados', () => {
  const x = SPRING_LAKE.x, z = SPRING_LAKE.z, p = sampleRoad(x, z);
  assert.equal(roadBlocked(x, z, p), true);
  assert.equal(roadBlocked(x, z, p, false), false);
  assert.ok(SPRING_LAKE.y + .08 - routeGround(x, z, p) >= SWIM.depth, 'centro do lago é fundo o bastante para nadar');
});

test('integração: física, câmera, ações e poses ligadas no mundo', () => {
  assert.match(world, /updateSwim\(dt,now,floorY\);/);
  assert.match(world, /if\(trav\.swimming\)\{\/\* MOD 394/);
  assert.match(world, /verticalVelocity=Math\.max\(verticalVelocity,FALL\.terminal\)/);
  assert.match(world, /camFocus\.y=followFocusY\(/);
  assert.match(world, /followCameraY\(camera\.position\.y,desired\.y/);
  assert.match(world, /if\(trav\.swimming&&swimAction\(kind\)\)return;/);
  assert.match(world, /updatePoses\(dt\);updateTraversalPoses\(dt\);/);
  assert.match(world, /terrain3D\.waterDepth\(x,z\)>=\(hero\?limiteVau\(\):1\.25\)&&!\(hero&&\(trav\.swimming\|\|voo\.on\)\)/, 'rio continua bloqueando a pé (correnteza)');
  assert.ok(world.indexOf('const trav={') < world.indexOf('function blockedAt('), 'estado declarado antes do uso');
});
