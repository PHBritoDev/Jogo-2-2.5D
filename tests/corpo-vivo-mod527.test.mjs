import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COBRADORES } from '../cobradores3d.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url));
const js = le('mundo-3d-prototype.js').toString('utf8');
const clipes = f => { const b = le(f), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')); return j.animations.map(a => a.name); };

test('Mod 527: cada bandido encapuzado tem a sua parada, e o clipe existe', () => {
  const nomes = [...clipes('CobradorClipes.glb'), ...clipes('Npc-lod2.glb')], p = Object.values(COBRADORES).map(c => c.parado || 'guarda');
  assert.equal(new Set(p).size, 3); for (const n of p) assert.ok(nomes.includes(n), n);
});
test('Mod 527: o herói tem parada calma, usada só fora da luta', () => {
  assert.ok(clipes('Prota_otimizado_2K.glb').includes('_01a1b3e4_6f0c_705b_82f5_e9447d85cbef'));
  assert.match(js, /name==='idle'&&heroCalmo\(\)/); assert.match(js, /luta=enemy\.visible&&enemyAlive\|\|squadOn/);
});
test('Mod 527: a guarda do trono nasce perto de onde o herói sai', () => {
  const m = js.match(/const SALAO=\{saida:\{x:CASTLE\.x-8\.5,z:CASTLE\.z\+(\d+)\}.*?foes:(\[\[.*?\]\])/), z = +m[1];
  for (const [x, fz] of JSON.parse(m[2])) { const d = Math.hypot(x + 8.5, fz - z); assert.ok(d > 12 && d < 30, d); }
});
test('Mod 527: a mobília da estalagem é tentada de novo se o arquivo chegar depois', () => {
  assert.match(js, /if\(act3Void==='estalagem'\)\{const a=dimArenas\.estalagem;if\(a\)furnishInn\(a\)/);
  assert.doesNotMatch(js, /put\('Balcao'/);
});
