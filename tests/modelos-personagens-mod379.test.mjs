// Mod 379 — qualidade dos GLBs de personagens (auditoria com tools/blender/auditoria + tools/modelos).
// 1) Asas da Ganância II/III: nenhum vértice de asa pode ter peso em dedos, cabeça ou chifres (esticava com o braço).
// 2) Normais suaves: os personagens gerados por IA não podem voltar ao visual facetado (~50 % de cantos chapados).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const COMP = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NC = { SCALAR: 1, VEC3: 3, VEC4: 4 };
function glb(file) {
  const b = readFileSync(new URL('../' + file, import.meta.url));
  const jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl).toString());
  const bin = 20 + jl + 8;
  const acc = i => {
    const a = j.accessors[i], bv = j.bufferViews[a.bufferView], C = COMP[a.componentType], n = NC[a.type];
    const ofs = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), stride = bv.byteStride || C.BYTES_PER_ELEMENT * n;
    const out = new C(a.count * n), dv = new DataView(b.buffer, b.byteOffset);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) {
      const p = ofs + k * stride + c * C.BYTES_PER_ELEMENT;
      out[k * n + c] = C === Float32Array ? dv.getFloat32(p, true) : C === Uint8Array ? dv.getUint8(p) : C === Uint16Array ? dv.getUint16(p, true) : dv.getUint32(p, true);
    }
    return out;
  };
  return { j, acc };
}

const ASA = new Set('Bone_059 Bone_092 Bone_091 Bone_090 Bone_050 Bone_049 Bone_048 Bone_057 Bone_080 Bone_079 Bone_082 Bone_081 Bone_085 Bone_084 Bone_083 Bone_053 Bone_052 Bone_051'.split(' '));
const PROIBIDO = /^(Head|Bone_04[2-5]|Left(Little|Ring|Middle|Thumb)\w*|LeftHand)$/;

test('asas da Ganância II não seguem dedos, cabeça nem chifres', () => {
  const { j, acc } = glb('NewGanancia2.glb');
  const nomes = j.skins[0].joints.map(n => j.nodes[n].name);
  const at = j.meshes[0].primitives[0].attributes, J = acc(at.JOINTS_0), W = acc(at.WEIGHTS_0);
  let asas = 0, ruins = 0;
  for (let v = 0; v < W.length / 4; v++) {
    let tot = 0, asa = 0;
    for (let k = 0; k < 4; k++) { const w = W[v * 4 + k]; tot += w; if (ASA.has(nomes[J[v * 4 + k]])) asa += w; }
    if (asa / tot <= 0.5) continue;
    asas++;
    for (let k = 0; k < 4; k++) if (W[v * 4 + k] > 1e-4 && PROIBIDO.test(nomes[J[v * 4 + k]])) { ruins++; break; }
  }
  assert.ok(asas > 30000, `esperava ~31,6 mil vértices de asa, achei ${asas}`);
  assert.equal(ruins, 0, `${ruins} vértices de asa ainda presos a dedo/cabeça/chifre`);
});

for (const f of ['VHAZRAEL.glb', 'NewBispo2_Otimizado.glb', 'NewBispo3.glb', 'NewBispo4.glb', 'NewGanancia1.glb', 'NewGanancia2.glb', 'Demonio1.glb', 'Enemy3.glb', 'Enemy4.glb']) {
  test(`${f}: normais suaves (sem visual facetado)`, () => {
    const { j, acc } = glb(f);
    const p = j.meshes[0].primitives[0], P = acc(p.attributes.POSITION), N = acc(p.attributes.NORMAL), I = acc(p.indices);
    let chapados = 0, total = 0;
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
      const u = [0, 1, 2].map(k => P[b * 3 + k] - P[a * 3 + k]), w = [0, 1, 2].map(k => P[c * 3 + k] - P[a * 3 + k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...n);
      if (L < 1e-12) continue;
      for (const v of [a, b, c]) { total++; if ((n[0] * N[v * 3] + n[1] * N[v * 3 + 1] + n[2] * N[v * 3 + 2]) / L > Math.cos(2 * Math.PI / 180)) chapados++; }
    }
    const pct = 100 * chapados / total;
    assert.ok(pct < 35, `${f}: ${pct.toFixed(1)} % dos cantos com normal chapada (antes da Mod 379 era ~50 %)`);
  });
}
