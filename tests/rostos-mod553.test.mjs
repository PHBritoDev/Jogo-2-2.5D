// Mod 553 — moradores: rosto em alta na mesma malha, cabelo modelado no crânio e preso aos ossos certos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ELDORIA_NPC_MODELS, ELDORIA_NPC_VARIANTS } from '../eldoria-meshy-npcs.js';
import { CORTES } from '../roupa-aldeao3d.js';
import { endireita, tipoDoClipe } from '../postura-aldeao3d.js';
import { pesoDoFio, SOLTA } from '../cabelo-aldeao3d.js';
const abre = n => { const b = fs.readFileSync(new URL('../' + n, import.meta.url)), l = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + l).toString()), bin = b.subarray(28 + l); return { J, le: i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], w = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], [L, t] = { 5126: ['readFloatLE', 4], 5123: ['readUInt16LE', 2], 5125: ['readUInt32LE', 4] }[a.componentType], st = v.byteStride || w * t, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = []; for (let k = 0; k < a.count; k++) for (let c = 0; c < w; c++) r.push(bin[L](o + k * st + c * t)); return r; }, bin }; };
const corpos = [...Object.values(ELDORIA_NPC_VARIANTS).map(v => v.file), ...['man', 'woman', 'boy', 'girl'].map(k => ELDORIA_NPC_MODELS[k])];
test('Mod 553: todo morador tem o rosto pintado em alta, numa malha e num material só', () => {
  for (const f of corpos) { const { J, le } = abre(f), m = J.meshes.map(x => x.primitives).find(p => p[0].attributes.JOINTS_0 !== undefined); assert.equal(m.length, 1, f); const mat = J.materials[m[0].material]; assert.equal(mat.extras?.rosto, 553, f); assert.ok(!mat.normalTexture, f);
    const uv = le(m[0].attributes.TEXCOORD_0), P = le(m[0].attributes.POSITION); let rosto = 0, x0 = 9, x1 = -9; for (let i = 0; i < uv.length / 2; i++) if (uv[i * 2] > .668) { rosto++; x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); assert.ok(P[i * 3 + 1] > 1.3, `${f} só o rosto usa a parte nova ${P[i * 3 + 1]}`); }
    assert.ok(rosto > 100 && x1 - x0 > .09, `${f} ${rosto}`); }
});
test('Mod 553: cada corte existe para cada corpo, rente ao crânio, sem cobrir o olho', () => {
  const { J, le } = abre('Cabelos.glb'), olho = { woman: 1.576, girl: 1.52, man: 1.588, boy: 1.505 };
  for (const [k, L] of Object.entries(CORTES)) { const s = { idosa: 'woman', idoso: 'man' }[k] || k; for (const c of L) { const n = J.nodes.find(x => x.name === `${s}-${c}`); assert.ok(n, s + c); const P = le(J.meshes[n.mesh].primitives[0].attributes.POSITION); let larg = 0, topo = 0, tapa = 0, z = -9; for (let i = 0; i < P.length; i += 3) z = Math.max(z, P[i + 2]);
    for (let i = 0; i < P.length; i += 3) { if (P[i + 1] > olho[s]) larg = Math.max(larg, Math.abs(P[i])); topo = Math.max(topo, P[i + 1]); if (Math.abs(P[i]) < .05 && P[i + 2] > z - .035 && P[i + 1] < olho[s] + .008 && P[i + 1] > olho[s] - .09) tapa++; }
    assert.ok(larg < (s === 'girl' || s === 'boy' ? .19 : .135), `${s}-${c} sobra dos lados ${larg.toFixed(3)}`); assert.ok(topo > 1.69 && topo < 1.78, `${s}-${c} topo ${topo.toFixed(3)}`); assert.equal(tapa, 0, `${s}-${c} na frente do olho`); } }
});
test('Mod 553: o fio de cima segue a cabeça, o de baixo segue o tronco, sem salto', () => {
  for (const s of Object.keys(SOLTA)) { assert.deepEqual(pesoDoFio(1.7, s), [1, 0, 0]); assert.deepEqual(pesoDoFio(1.0, s), [0, 0, 1]); let a = pesoDoFio(1.7, s); for (let y = 1.7; y > 1.1; y -= .002) { const p = pesoDoFio(y, s); assert.ok(Math.abs(p[0] + p[1] + p[2] - 1) < 1e-9); assert.ok(p.every((v, i) => Math.abs(v - a[i]) < .05)); a = p; } }
});
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null;
test('Mod 553: parado, escutando ou conversando ninguém fica corcunda, de ombro erguido nem de braço aberto', { skip: !THREE }, () => {
  assert.equal(tipoDoClipe('Listening_Gesture'), 'pe'); assert.equal(tipoDoClipe('Walking'), 'anda'); for (const n of ['Sitting_Clap', 'Side_Lying', 'Alert']) assert.equal(tipoDoClipe(n), null, n);
  const N = ['hips', 'spine', 'neck', 'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand'], pos = [[0, 1, 0], [0, .15, 0], [0, .3, 0], [.03, .24, 0], [.15, 0, 0], [.17, -.17, 0], [.17, -.17, 0]], P = [-1, 0, 1, 1, 3, 4, 5];
  const B = N.map((n, i) => { const b = new THREE.Bone(); b.name = n; b.position.set(...pos[i]); return b; }); P.forEach((p, i) => p >= 0 && B[p].add(B[i])); B[0].updateMatrixWorld(true); const S = new THREE.Skeleton(B);
  const q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), t = (n, a) => new THREE.QuaternionKeyframeTrack(n + '.quaternion', [0, 1], [...a[0].toArray(), ...a[1].toArray()]);
  const clipe = new THREE.AnimationClip('Idle_3', 1, [t('spine', [q(.5, 0, 0), q(.6, 0, 0)]), t('leftShoulder', [q(0, 0, .3), q(0, 0, .3)]), t('leftUpperArm', [q(-.5, 0, -.7), q(-.5, 0, -.7)]), t('leftLowerArm', [q(0, 0, 0), q(0, 0, 0)])]);
  endireita(THREE, clipe, { skeleton: S }); const uma = clipe.tracks.map(x => [...x.values]); endireita(THREE, clipe, { skeleton: S }); assert.deepEqual(clipe.tracks.map(x => [...x.values]), uma, 'corrige uma vez só');
  const poe = i => { for (const x of clipe.tracks) B.find(b => x.name.startsWith(b.name + '.')).quaternion.fromArray(x.values, i * 4); B[0].updateMatrixWorld(true); }, w = n => B[N.indexOf(n)].getWorldPosition(new THREE.Vector3());
  poe(0); const a = B[1].quaternion.clone(), pesc = w('neck').sub(w('spine')).normalize(); assert.ok(pesc.z < .16, 'costas retas ' + pesc.z.toFixed(2)); assert.ok(w('leftUpperArm').y < w('leftShoulder').y + .01, 'ombro baixo'); const br = w('leftLowerArm').sub(w('leftUpperArm')).normalize(); assert.ok(br.y < -.95 && br.x > .1, 'braço solto ao lado');
  poe(1); assert.ok(Math.abs(a.angleTo(B[1].quaternion) - .1) < .01, 'a respiração continua inteira');
});
