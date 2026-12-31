import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { geoArvore, TIPOS, CANTOS } from '../arvores-via3d.js';
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE }, le = n => fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const glb = n => { const b = fs.readFileSync(new URL('../' + n, import.meta.url)); const J = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), T = {}; for (const x of J.nodes) if (x.mesh != null) T[x.name] = J.meshes[x.mesh].primitives.reduce((a, p) => a + J.accessors[p.indices].count / 3, 0); return { T, kb: b.length / 1024 }; };
for (const [arq, kit, max, mundo] of [['estrada-cartas3d.js', 'CartasKit.glb', 3600, 'cartasWorld'], ['rio-vendido3d.js', 'RioKit.glb', 4900, 'rioWorld'], ['desert-deep3d.js', 'DesertoKit.glb', 3200, 'deepDesert']])
  test(`Mod 537: ${arq} só pede peças que existem no ${kit}`, () => {
    const { T, kb } = glb(kit), s = le(arq), nomes = new Set([...s.matchAll(/(?:peca\([^,()]+, |lugar\(|\[\w+, )'([A-Z]\w+)'/g)].map(m => m[1])); if (arq === 'rio-vendido3d.js') { nomes.add('BarcoMadeira'); nomes.add('BarcoFerro'); }
    assert.ok(nomes.size >= 6, [...nomes].join()); for (const n of nomes) assert.ok(T[n] >= 300, n + ' ' + T[n]); for (const n of Object.keys(T)) assert.ok(nomes.has(n), n + ' sobra no arquivo'); assert.ok(kb < max, kb); assert.match(s, /vesteKit/);
    assert.match(le('mundo-3d-prototype.js'), new RegExp(`const w=${mundo};new GLTFLoader\\(\\)\\.load\\('\\./${kit.replace('.', '\\.')}`)); if (T.Rocha) assert.ok(T.Rocha < 2200, 'a pedra se repete muitas vezes');
  });
test('Mod 537: pinheiro, acácia e palmeiras fecham a conta de triângulos e usam o próprio desenho de folha', pula, () => {
  assert.equal(new Set(Object.values(TIPOS)).size, CANTOS); for (const [k, max] of [['pinheiro', 620], ['acacia', 1700], ['palmeira', 600], ['palmeiraSeca', 520]]) for (const leve of [false, true]) { const g = geoArvore(THREE, k, leve), n = g.index.count / 3; assert.ok(n < max, k + ' ' + n); for (const a of ['position', 'normal', 'uv']) for (const v of g.attributes[a].array) assert.ok(Number.isFinite(v), k); g.computeBoundingBox(); assert.ok(g.boundingBox.max.y > 5.5 && g.boundingBox.min.y < 0, k); }
});
