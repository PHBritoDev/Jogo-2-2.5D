import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const le = n => fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const glb = n => { const b = fs.readFileSync(new URL('../' + n, import.meta.url)), J = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), T = {}; for (const x of J.nodes) if (x.mesh != null) T[x.name] = { t: J.meshes[x.mesh].primitives.reduce((a, p) => a + J.accessors[p.indices].count / 3, 0), m: J.meshes[x.mesh].primitives.map(p => J.materials?.[p.material]?.name) }; return { T, kb: b.length / 1024 }; };
test('Mod 538: a torre nova e o memorial existem, e a torre velha saiu do TorreKit', () => {
  const { T, kb } = glb('TorreFora.glb'); assert.ok(T.Torre.t > 60000 && T.Torre.t < 130000, T.Torre.t); assert.ok(T.Memorial.t < 7000); assert.ok(kb < 6000);
  for (const m of ['Pedra', 'LuzFria', 'Contrato', 'OuroVelho', 'Bronze']) assert.ok(T.Torre.m.includes(m), m);
  const v = glb('TorreKit.glb').T; assert.ok(!v.Torre); for (const n of ['Banheira', 'Braseiro', 'Pergaminho']) assert.ok(v[n], n);
});
test('Mod 538: a tela de carregar usa a silhueta leve, não a torre inteira', () => {
  const { T, kb } = glb('TorreVulto.glb'); assert.ok(kb < 40, kb); assert.ok(Object.values(T)[0].t < 2500); const s = le('loading-cinematic3d.js'); assert.match(s, /TorreVulto\.glb/); assert.ok(!s.includes('TorreFora'));
});
test('Mod 538: na queda só pedra vira pedra, e os blocos são montados antes da cena', () => {
  const s = le(fs.readdirSync(new URL('..', import.meta.url)).find(f => /^desaba.*\.js$/.test(f))); assert.match(s, /FINO = .*OuroVelho\|Contrato/); assert.match(s, /FINO\.test\(mat\.name\)\) continue/);
  const m = le('mundo-3d-prototype.js'), i = m.indexOf("playStory('torre-cai'"); assert.match(m.slice(i - 260, i), /ruinaTorre\(act4World\)/);
});
