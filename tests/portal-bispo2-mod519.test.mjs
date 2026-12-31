import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const le = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Mod 519: o portal do Bispo 2 é o anel da foto, sem o arco vermelho antigo', () => {
  const arenas = le('dimension-arenas3d.js'), portal = le('portal-bispo2-3d.js');
  assert.match(arenas, /criaPortalBispo2\(THREE\)/);
  assert.doesNotMatch(arenas, /'#2a0006', '#ff2a3a'/);
  for (const parte of ['TURBILHAO', 'LETREIRO', 'FUMACA', 'brasas']) assert.ok(portal.includes(parte), parte);
});
