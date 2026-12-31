import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CARROCAS } from '../comboio2.js';
import { ONDAS } from '../cerco3.js';
import { DEMONIOS_ESTRADA } from '../demonios-estrada.js';
const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
test('Mod 534: Atos I a IV só usam o demônio do seu número; do V em diante aparecem os quatro', () => {
  assert.equal((w.match(/rig:'enemy1',profile:'captor',hp:ACT1\.massacreHp/g) || []).length, 2); assert.doesNotMatch(w, /rig:'demonio2'[^}]{0,60}ACT1\./);
  assert.deepEqual([...new Set(CARROCAS.flatMap(c => c.foes.map(f => f[0])))], ['e2']);
  assert.deepEqual([...new Set(ONDAS.flatMap(o => o.foes.map(f => f[0].replace('boss', ''))))], ['e3']);
  const de = r => new Set(DEMONIOS_ESTRADA.filter(e => e.rota === r).flatMap(e => e.foes.map(f => f.kind))); assert.deepEqual([...de('cartas')], ['e4']);
  assert.deepEqual([...new Set([...de('via'), ...de('rio')])].sort(), ['common', 'e2', 'e3', 'e4']);
});
