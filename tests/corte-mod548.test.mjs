import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { bossTraceContact, CORTE_CHEFE } from '../boss-choreography3d.js'; import { clawReaches, ALCANCE_INIMIGO } from '../demon1-combat3d.js'; import { BASIC_TRAIL } from '../prota-combat3d.js';
test('alcance maior para todos: herói, demônios e chefes', () => {
  assert.ok(BASIC_TRAIL >= 1.5 && ALCANCE_INIMIGO >= 1.2 && CORTE_CHEFE >= 1);
  const a = { x: 0, y: 0, z: 0, yaw: 0 }; assert.ok(clawReaches(a, { x: 0, y: 0, z: 3.3, radius: .45 }, { arc: .3 }, 2.4)); assert.ok(!clawReaches(a, { x: 0, y: 0, z: 4, radius: .45 }, { arc: .3 }, 2.4)); assert.equal(typeof bossTraceContact, 'function');
});
test('cada espada do herói tem a sua cor de corte', () => {
  const s = fs.readFileSync(new URL('../slash-vfx3d.js', import.meta.url), 'utf8'), cor = id => s.match(new RegExp(`  ${id}: \\{ core: 0x\\w+, body: (0x\\w+)`))?.[1];
  const c = ['prota', 'aurora', 'vigilia', 'quantum', 'celeste'].map(cor); assert.ok(c.every(Boolean)); assert.equal(new Set(c).size, 5);
});
