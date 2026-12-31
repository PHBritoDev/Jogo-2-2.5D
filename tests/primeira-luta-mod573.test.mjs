import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { doElenco } from '../retrato-fala.js'; import { seriesVazias, soOQueMexeu, luzBarata } from '../leveza3d.js';
const raiz = new URL('../', import.meta.url), dir = process.env.COMBAT_THREE_DIR, T = dir ? await import(dir.replace(/\/$/, '') + '/build/three.module.js').catch(() => null) : null;
const jogo = fs.readFileSync(new URL('mundo-3d-prototype.js', raiz), 'utf8');
test('Mod 569: a Ganância da entrada tem dedos de verdade nas duas mãos', () => {
  const b = fs.readFileSync(new URL('assets/entrada/ganancia.glb', raiz)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), n = new Set(j.nodes.map(x => x.name));
  for (const l of ['Right', 'Left']) for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Little']) for (const p of ['Proximal', 'Intermediate', 'Distal']) assert.ok(n.has(l + d + p), l + d + p);
});
test('Mod 570: quem é do elenco nunca aparece com o rosto de outra pessoa', () => { assert.ok(doElenco('Gaspar')); assert.ok(doElenco('Lira')); assert.ok(!doElenco('Morador')); assert.match(jogo, /rostoDoElenco/); });
test('Mod 571: cada malha leve da lista existe e tem o tamanho certo', () => {
  const L = JSON.parse(fs.readFileSync(new URL('assets/leves/lista.json', raiz))); assert.ok(Object.keys(L).length > 20);
  for (const [k, n] of Object.entries(L)) { const [pts, tri] = k.split('_').map(Number); assert.ok(n % 3 === 0 && n < tri); assert.equal(fs.statSync(new URL(path.posix.join('assets/leves', k + '.bin'), raiz)).size, n * (pts < 65536 ? 2 : 4)); }
});
test('Mod 571: rastro sem uso sai do desenho e volta quando é usado', { skip: !T }, () => {
  seriesVazias(T); const cena = new T.Scene(); soOQueMexeu(T, cena); const m = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial(), 4), f = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial()); m.frustumCulled = f.frustumCulled = false; cena.add(m, f);
  const M = new T.Matrix4(), zero = new T.Matrix4().makeScale(0, 0, 0), q = () => { cena.updateMatrixWorld(); return [m.layers.mask, f.layers.mask]; };
  m.setMatrixAt(0, M); m.instanceMatrix.needsUpdate = true; assert.deepEqual(q(), [1, 1]); m.count = 0; f.geometry.setDrawRange(0, 0); assert.deepEqual(q(), [0, 0]);
  for (let i = 0; i < 4; i++) m.setMatrixAt(i, zero); m.instanceMatrix.needsUpdate = true; m.count = 4; f.geometry.setDrawRange(0, 6); assert.deepEqual(q(), [0, 1]); m.setMatrixAt(1, M); m.instanceMatrix.needsUpdate = true; assert.deepEqual(q(), [1, 1]);
});
test('Mod 571: a conta de luz troca os três trechos do motor', { skip: !T }, () => assert.deepEqual(luzBarata({ ShaderChunk: { ...T.ShaderChunk } }, { leve: true }), [true, true, true]));
test('Mod 572: segurar o botão esquerdo gira a câmera mesmo sem o mouse preso', () => { assert.match(jogo, /if\(!mouseLocked\)\{lookPointers\.clear\(\);lookPointers\.set\(e\.pointerId/); assert.match(jogo, /e\.movementX\|\|\(px===null/); });
