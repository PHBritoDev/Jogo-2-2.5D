import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RIVER, BRIDGE, RIVER_POINTS } from '../act1-world-layout.js';

const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const fonte = nome => { const i = world.indexOf('function ' + nome + '('); let k = world.indexOf('{', i), n = 0, j = k; do { if (world[j] === '{') n++; else if (world[j] === '}') n--; j++; } while (n); return world.slice(i, j); };

test('o rio barra quem vem da margem e solta quem já está dentro', () => {
  const limite = agua => new Function('player', 'terrain3D', 'PLAYER_WADE_MAX', fonte('limiteVau') + ';return limiteVau();')({ position: { x: 0, z: 0 } }, { waterDepth: () => agua }, 1.25);
  const leito = RIVER.depth + RIVER.level;
  assert.ok(leito - .03 > limite(0), 'da margem a correnteza barra, sem depender de fração de milímetro');
  assert.ok(leito + 1e-3 < limite(leito), 'dentro do rio nenhum passo vira parede');
  assert.ok(limite(0) < 1.4, 'lago fundo continua fechado para quem vem da margem');
  assert.ok(limite(3) > 3, 'quem foi parar no fundo consegue andar para o raso');
  assert.match(world, /terrain3D\.waterDepth\(x,z\)>=\(hero\?limiteVau\(\):1\.25\)/);
});

test('no Ato I a seta leva à ponte quando o objetivo está do outro lado do rio', () => {
  const pela = new Function('BRIDGE', fonte('pelaPonte') + ';return pelaPonte;')(BRIDGE), vila = { x: -12.2, z: -44.5 };
  const antes = pela(vila, { x: -30, z: 20 }); assert.ok(Math.abs(antes.x - BRIDGE.x) < .1 && antes.z > BRIDGE.z + 6);
  const naPonte = pela(vila, { x: BRIDGE.x, z: BRIDGE.z }); assert.ok(naPonte.z < BRIDGE.z - 6);
  assert.deepEqual(pela(vila, { x: -5, z: -25 }), vila);
  assert.ok(RIVER_POINTS.some(p => p[0] < -12 && Math.abs(p[1]) < 20));
  const ato1 = world.slice(world.indexOf('function updateAct1(dt,now)'), world.indexOf('function updateAct1(dt,now)') + 900); assert.match(ato1, /p=pelaPonte\(p,player\.position\)/);
});
