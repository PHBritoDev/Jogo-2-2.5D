// Mod 391 — contrato: controles de PC, movimento livre, colisão rápida da arena, aquecimento de shaders e selos da Ganância.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const R = new URL('../', import.meta.url), rd = f => fs.readFileSync(new URL(f, R), 'utf8');
const W = rd('mundo-3d-prototype.js');

test('PC: botão direito = escudo atual; sem a defesa antiga no K/botão direito; corrida no C; dash no Shift', () => {
  assert.match(W, /e\.button===2\)\{e\.preventDefault\(\);action\('shield'\)/);
  assert.doesNotMatch(W, /e\.code==='KeyK'/);
  assert.match(W, /e\.code==='KeyC'\)\{toggleSprint\(\)/);
  assert.match(W, /ShiftLeft/);
  assert.match(W, /pcControlsSeen391/);
  const D = rd('desktop-movement.js'); assert.match(D, /press\.pointer = doc\.pointerLockElement/);
});

test('movimento livre: dash/pulo cancelam o golpe básico e o golpe aéreo sustenta (descida só na 4ª batida)', () => {
  assert.match(W, /freeCancel=rites\.canCancel\|\|rites\.active\?\.kind==='basic'/);
  assert.match(W, /prota302\.airAttacks>=3&&high\?'plunge':'air'/);
  assert.match(W, /verticalVelocity=Math\.max\(verticalVelocity,e\.def\?\.lift\|\|2\.3\)/); // Mod 434: cada corte aéreo tem o próprio sustento (2,3 m/s se não declarar)
});

test('arena: consultas de voo/pouso da Ganância usam a grade de triângulos (sem Raycaster por quadro)', () => {
  assert.match(W, /import \{ buildTriGrid \} from '\.\/arena-collide3d\.js/);
  assert.match(W, /G\.rayFirst\(/); assert.match(W, /G\.segClear\(/); assert.match(W, /G\.rayHit\(/);
});

test('shaders aquecidos ao entrar na dimensão (sem compilar no meio da técnica)', () => {
  assert.match(W, /function warmDimensionPrograms\(/); assert.match(W, /setTimeout\(\(\)=>\{if\(squadOn\)warmDimensionPrograms\(\);\},P\.dim\?120:1200\)/); assert.match(W, /key=\(dimKey\|\|'world'\)\+':'/); assert.match(W, /squadRT\.prewarm/);
  assert.match(rd('enemy1-squad-runtime3d.js'), /prewarm\(\)/); assert.match(rd('greed-vfx3d.js'), /prewarm\(\) \{ ensureRup\(\); \}|prewarm\(\)\{ensureRup\(\);\}/);
});

test('selos da Ganância (fase III): feixe sustentado, impacto, detonação em cadeia e explosão final', () => {
  const A = rd('greed-arcana3d.js'), V = rd('greed-arcana-vfx3d.js');
  assert.match(A, /phase: 'impact'/); assert.match(A, /phase: 'detonate'/); assert.match(A, /chain:/);
  assert.match(V, /function sealImpact\(/);
});
