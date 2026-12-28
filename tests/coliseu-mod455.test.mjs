import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPlateia, buildBraseiros, criaAura, criaTransformacao, geoPessoa, pedraColiseu, TRANSFORMA } from '../coliseu-vida3d.js';
import { CONTRATADOS } from '../act5-flow.js';
import { buildColiseum } from '../coliseum-build3d.js';

const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE };
const main = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 455: a plateia é leve, cabe nos degraus e olha para a arena', pula, () => {
  for (const t of [0, 1, 2]) { const g = geoPessoa(THREE, t); g.computeBoundingBox(); assert(g.attributes.position.count / 3 < 520, 'pessoa pesada'); assert(g.boundingBox.min.y >= -.001 && g.boundingBox.max.y < 1.85); }
  const lugares = Array.from({ length: 400 }, (_, i) => ({ a: i / 400 * 6.283, r: 20 + i % 9, h: 4 })), M = buildPlateia(THREE, { centro: { x: 5, z: 7 }, y: 1, lugares, time: { value: 0 }, excite: { value: 0 } });
  assert.equal(M.length, 12); assert.equal(M.reduce((s, m) => s + m.count, 0), 400);
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); for (const m of M) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); m4.decompose(p, q, s); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); assert(f.x * -p.x + f.z * -p.z > 0, 'de costas para a arena'); }
});

test('Mod 455: braseiros em poucas chamadas e sem luz nova (luz nova recompila tudo)', pula, () => {
  const g = buildBraseiros(THREE, Array.from({ length: 8 }, (_, i) => ({ x: i, y: 0, z: 0 })), { value: 0 }); let n = 0, luz = 0; g.traverse(o => { if (o.isMesh) n++; if (o.isLight) luz++; }); assert(n <= 3); assert.equal(luz, 0);
  const col = buildColiseum(THREE, { low: true }); assert(col.children.length > 0); for (const o of col.children) if (o.isInstancedMesh) assert.notEqual(o.material.customProgramCacheKey(), pedraColiseu(new THREE.MeshStandardMaterial()).customProgramCacheKey());
});

test('Mod 455: a aura não tem anel, runa nem cilindro', pula, () => {
  const A = criaAura(THREE, { cor: 0xff0000 }); A.group.traverse(o => { if (o.geometry) assert(!/Torus|Cylinder|Ring|Cone/.test(o.geometry.type), o.geometry.type); }); A.tick(.016); A.dispose(); assert(!/auraRuneTex|ᚱᛟ/.test(main));
});

test('Mod 455: a pessoa vira demônio uma vez só, com o corpo coberto, e a luta só começa depois', pula, () => {
  let n = 0, t = 0; const T = criaTransformacao(THREE, { cor: 0xffffff, aoTrocar: () => n++ }); while (T.passo(t, .02)) { assert.equal(n, t >= TRANSFORMA.troca ? 1 : 0); t += .02; } T.dispose(); assert.equal(n, 1);
  const U = criaTransformacao(THREE, { cor: 0, aoTrocar: () => n++ }); U.dispose(); assert.equal(n, 2, 'interrompida no meio, a troca ainda acontece');
});

test('Mod 455: quem fala antes da luta é a pessoa da festa; derrotada, volta a ser gente', () => {
  assert.match(main, /contratadoGente\(CONTRATADOS\[n-1\],C\.foe\)/); assert.match(main, /dem\.holder\.visible=false;H\.pe\.holder\.visible=true/); assert.match(main, /done:\(\)=>tomaCorpo\(H,dem,R,/); assert.match(main, /if\(H&&H\.caido\)/);
  for (const c of CONTRATADOS) assert(c.sex && c.look.variant !== undefined, c.id + ': aparência fixa, a mesma na festa, na arena e na derrota'); assert.match(main, /for\(const k in act5People\)\{const p=act5People\[k\];if\(p\.mixer&&perto\(p\.holder\)\)\{p\.mixer\.update\(dt\);if\(p\.assento\)sentaNoBanco\(p\);\}\}/);
});
