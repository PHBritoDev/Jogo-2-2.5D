import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { SPRING_LAKE, landscape } from '../sakura-route3d.js';
const le = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('Mod 540: o lago das pétalas usa a fundura do chão e o herói sente a mesma água até a margem', () => {
  const a = le('sakura-waters3d.js'); assert.match(a, /exp\(-raio\*vec3/); assert.match(le('sakura-world3d.js'), /lakes\(T,\(x,z\)=>landscape\(x,z\)\)/);
  assert.match(le('mundo-3d-prototype.js'), /lakeEllipse\(x,z,SPRING_LAKE\)<1\.14\?waterAt/);
  assert.ok(SPRING_LAKE.y - landscape(SPRING_LAKE.x, SPRING_LAKE.z) > 7, 'o meio é fundo de verdade');
  for (let i = 0; i < 24; i++) { const n = i / 24 * Math.PI * 2; assert.ok(landscape(SPRING_LAKE.x + Math.cos(n) * SPRING_LAKE.rx * 1.14, SPRING_LAKE.z + Math.sin(n) * SPRING_LAKE.rz * 1.14) > SPRING_LAKE.y + .085, 'a malha termina dentro do barranco ' + i); }
});
test('Mod 540: cascata e riachos da Sakura não são mais plano listrado nem faixa pintada', () => {
  const l = le('sakura-landscape3d.js'); assert.match(l, /createFallMaterial\(T/); assert.match(l, /veioMaterial\(T,tempo\)/); assert.doesNotMatch(l, /PlaneGeometry\(width|0x59878a/);
});
