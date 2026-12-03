import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('ADM kill só existe atrás de ?adm=1 e funciona sem ?debug3d (função do mundo, não da API de QA)', () => {
  assert.match(world, /if\(new URLSearchParams\(location\.search\)\.get\('adm'\)==='1'\)\{\n const mountAdm/);
  assert.match(world, /onKill:admKill/);
  assert.match(world, /function admKill\(\)\{\n const n=adminKillNearby\(ADM_RANGE\)/);
  assert.match(world, /killNearby\(radius=12\)\{return adminKillNearby\(radius\);\}/, 'a API de QA reutiliza a mesma função');
});

test('ADM kill usa um raio controlado em vez de matar inimigos distantes', () => {
  assert.match(world, /function adminKillNearby\(radius=12\)\{/);
  assert.match(world, /Math\.min\(24,Math\.max\(1,Number\(radius\)\|\|12\)\)/);
  assert.match(world, /Math\.hypot\(actor\.x-px,actor\.z-pz\)>\(range\+/);
  assert.match(world, /Math\.hypot\(enemy\.position\.x-px,enemy\.position\.z-pz\)<=range/);
});

test('ADM kill passa pelos handlers de morte oficiais (fases preservadas)', () => {
  assert.match(world, /squad\.damageActor\(actor\.id,amount,/);
  assert.match(world, /hurtEnemy\(Math\.max\(100000,enemyHP\+1\),true,false,true\)/);
  assert.match(world, /function greedPhaseEvent\(/);
});
