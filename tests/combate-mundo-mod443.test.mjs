// Mod 443 — C1: o golpe não trava mais o quadro do acerto e o HUD mostra a tecla real do golpe.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('HUD mostra a tecla real do golpe (X), sem J/K fantasmas do contrato antigo', () => {
  assert.match(src, /\['attack','X'\],\['jump','␣'\],\['dash','Q'\],\['aim','T'\]/);
  assert.doesNotMatch(src, /\['attack','J'\]|\['defend','K'\]/);
});

test('oclusão da lâmina por células de 10 cm com cache; o herói (body) continua exato', () => {
  assert.match(src, /const RITE_CELL=10,riteCellCache=new Map\(\)/);
  assert.match(src, /function riteBlocked\(p,body=true\)\{\n if\(!body\)return riteBlockedCell\(p\);/);
  const cell = src.slice(src.indexOf('function riteBlockedCell'), src.indexOf('function riteBlocked(p,body'));
  for (const k of ['voidMode', 'questStep', 'grounded', 'player.position.y', '8000', '[.22,0],[-.22,0],[0,.22],[0,-.22]']) assert.ok(cell.includes(k), k);
});
