#!/usr/bin/env node
/**
 * Sandra / Mira — junta o personagem que o criador fez no Meshy (tarefa 01a1c87d, rig 01a27b29, esqueleto mixamo)
 * com os clipes de animação do Meshy num GLB só, leve para celular (pedido de 15/12/2026).
 * Uso: node tools/glb/bake-sandra-meshy.mjs <pasta-com-base.glb-e-clipes> Sandra-meshy.glb
 *   base.glb = personagem com rig · <papel>.glb = um clipe cada (idle, walk, run, attack, combo, cast, dodge, dead, hit)
 * Malha: POSITION float, NORMAL int8, TEXCOORD_0 uint16, JOINTS_0 uint8, WEIGHTS_0 uint8 (KHR_mesh_quantization);
 * sem TANGENT (o three deriva a base do normal map). Texturas reamostradas em JPEG (cor 2048, normal 1024, ORM 512).
 * Ossos: nomes humanoides (Hips, Spine, Chest, UpperChest, LeftUpperArm…), como a Misteriosa usava.
 * Clipes: só rotações + translação do quadril (as outras translações do Meshy são constantes).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = (() => { for (const p of ['sharp', '/tmp/claude-0/tools/node_modules/sharp']) { try { return require(p); } catch {} } throw new Error('instale sharp'); })();

/** ossos renomeados para o padrão humanoide que o jogo já usa (retarget do AnimKit, reparo de locomoção, mãos/cabeça) */
export const SANDRA_BONES = { Spine1: 'Chest', Spine2: 'UpperChest', LeftArm: 'LeftUpperArm', LeftForeArm: 'LeftLowerArm', RightArm: 'RightUpperArm', RightForeArm: 'RightLowerArm',
  LeftUpLeg: 'LeftUpperLeg', LeftLeg: 'LeftLowerLeg', RightUpLeg: 'RightUpperLeg', RightLeg: 'RightLowerLeg', LeftToeBase: 'LeftToes', RightToeBase: 'RightToes' };
const boneName = n => { const b = n.replace(/^mixamorig:/, ''); return SANDRA_BONES[b] || b; };
export const SANDRA_CLIPS = ['idle', 'walk', 'run', 'attack', 'combo', 'cast', 'dodge', 'dead', 'hit'];

function readGLB(buf) {
  const len = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + len).toString('utf8'));
  const bin = buf.subarray(20 + len + 8);
  const view = i => { const v = json.bufferViews[i]; return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); };
  const acc = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
    const C = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
    const off = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), stride = v.byteStride || n * C.BYTES_PER_ELEMENT;
    const out = new C(a.count * n), dv = new DataView(bin.buffer);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) { const o = off + i * stride + k * C.BYTES_PER_ELEMENT;
      out[i * n + k] = C === Float32Array ? dv.getFloat32(o, true) : C === Uint32Array ? dv.getUint32(o, true) : C === Uint16Array ? dv.getUint16(o, true) : dv.getUint8(o); }
    return out; };
  return { json, view, acc };
}

class Builder {
  constructor() { this.parts = []; this.off = 0; this.views = []; this.accessors = []; }
  view(buf, target, stride) { const b = Buffer.from(buf.buffer ? Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength) : buf);
    const v = { buffer: 0, byteOffset: this.off, byteLength: b.length }; if (target) v.target = target; if (stride) v.byteStride = stride;
    const pad = (4 - b.length % 4) % 4; this.parts.push(b, Buffer.alloc(pad)); this.off += b.length + pad; this.views.push(v); return this.views.length - 1; }
  accessor(a) { this.accessors.push(a); return this.accessors.length - 1; }
}

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** posição de repouso de cada junta (inversa da inverseBindMatrix, escala uniforme) */
const jointPos = (ibm, k) => { const m = ibm.subarray(k * 16, k * 16 + 16), s2 = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
  return [0, 1, 2].map(i => -(m[i * 4] * m[12] + m[i * 4 + 1] * m[13] + m[i * 4 + 2] * m[14]) / s2); };
/** segmentos do corpo e raio aproximado: o que fica longe deles é cabelo, saia ou manga solta */
const BODY = [['Hips', 'Spine', .15], ['Spine', 'Chest', .15], ['Chest', 'UpperChest', .15], ['UpperChest', 'Neck', .1], ['Neck', 'Head', .07], ['Head', 'HeadTop_End', .115],
  ['Hips', 'LeftUpperLeg', .13], ['Hips', 'RightUpperLeg', .13],
  ...['Left', 'Right'].flatMap(s => [[s + 'Shoulder', s + 'UpperArm', .07], [s + 'UpperArm', s + 'LowerArm', .06], [s + 'LowerArm', s + 'Hand', .05], [s + 'Hand', s + 'HandMiddle4', .05],
    [s + 'UpperLeg', s + 'LowerLeg', .085], [s + 'LowerLeg', s + 'Foot', .06], [s + 'Foot', s + 'Toes', .05], [s + 'Toes', s + 'Toe_End', .04]])];
const LOWER = /Hips|Leg|Foot|Toe/;
/** _SWAY (uint8 x2, passo de 4 bytes): R = quanto o vértice é solto (0 corpo → 1 tecido/cabelo), G = comprimento pendurado a partir da âncora
 *  (cabelo: da cabeça para baixo; saia: do quadril para baixo). O shader balança R·G com o atraso do quadril e um vento leve. */
export function swayWeights(P, JO, W, jointNames, ibm) {
  const jp = Object.fromEntries(jointNames.map((nm, k) => [nm, jointPos(ibm, k)]));
  const segs = BODY.filter(([a, b]) => jp[a] && jp[b]).map(([a, b, r]) => [jp[a], jp[b], r]);
  const n = P.length / 3, out = new Uint8Array(n * 4), headY = jp.Head[1], hipY = jp.Hips[1], backZ = jp.Hips[2] - .1;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let d = Infinity;
    for (const [a, b, r] of segs) { const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], l2 = abx * abx + aby * aby + abz * abz || 1;
      const t = Math.min(1, Math.max(0, ((x - a[0]) * abx + (y - a[1]) * aby + (z - a[2]) * abz) / l2));
      const dd = Math.hypot(x - a[0] - abx * t, y - a[1] - aby * t, z - a[2] - abz * t) - r; if (dd < d) d = dd; }
    let bk = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + bk]) bk = k;
    const lower = LOWER.test(jointNames[JO[i * 4 + bk]]);
    const fromHead = Math.min(1, Math.max(0, (headY - y) / (headY - .7))), fromHip = Math.min(1, Math.max(0, (hipY - .05 - y) / (hipY - .05)));
    /* cabelo que desce pelas costas abaixo do quadril continua pendurado da cabeça (sem faixa no quadril) */
    const hang = lower ? Math.max(fromHip, fromHead * sm(backZ, backZ - .1, z)) : fromHead;
    out[i * 4] = Math.round(255 * sm(.005, .07, d)); out[i * 4 + 1] = Math.round(255 * hang);
  }
  return out;
}
const minmax = (arr, n) => { const mn = Array(n).fill(Infinity), mx = Array(n).fill(-Infinity);
  for (let i = 0; i < arr.length; i++) { const k = i % n; if (arr[i] < mn[k]) mn[k] = arr[i]; if (arr[i] > mx[k]) mx[k] = arr[i]; } return { min: mn, max: mx }; };

export async function bakeSandra(dir) {
  const base = readGLB(fs.readFileSync(path.join(dir, 'base.glb'))), J = base.json, B = new Builder();
  const prim = J.meshes[0].primitives[0], at = prim.attributes;
  const P = base.acc(at.POSITION), N = base.acc(at.NORMAL), UV = base.acc(at.TEXCOORD_0), JO = base.acc(at.JOINTS_0), W = base.acc(at.WEIGHTS_0), I = base.acc(prim.indices);
  const n = P.length / 3;
  const N8 = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N8[i * 4 + k] = Math.max(-127, Math.min(127, Math.round(N[i * 3 + k] * 127)));
  const UV16 = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++) UV16[i] = Math.round(Math.min(1, Math.max(0, UV[i])) * 65535);
  const J8 = Uint8Array.from(JO);
  const W8 = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const w = [0, 1, 2, 3].map(k => W[i * 4 + k]), s = w.reduce((a, b) => a + b, 0) || 1;
    const q = w.map(x => Math.round(x / s * 255)); let d = 255 - q.reduce((a, b) => a + b, 0); const big = q.indexOf(Math.max(...q)); q[big] += d; q.forEach((x, k) => W8[i * 4 + k] = x); }
  const jointNames = J.skins[0].joints.map(k => boneName(J.nodes[k].name)), ibm = base.acc(J.skins[0].inverseBindMatrices);
  const SW = swayWeights(P, JO, W, jointNames, ibm);
  const idx = n < 65536 ? Uint16Array.from(I) : Uint32Array.from(I);
  const attrs = {
    POSITION: B.accessor({ bufferView: B.view(P, 34962), componentType: 5126, count: n, type: 'VEC3', ...minmax(P, 3) }),
    NORMAL: B.accessor({ bufferView: B.view(N8, 34962, 4), componentType: 5120, normalized: true, count: n, type: 'VEC3' }),
    TEXCOORD_0: B.accessor({ bufferView: B.view(UV16, 34962), componentType: 5123, normalized: true, count: n, type: 'VEC2' }),
    JOINTS_0: B.accessor({ bufferView: B.view(J8, 34962), componentType: 5121, count: n, type: 'VEC4' }),
    WEIGHTS_0: B.accessor({ bufferView: B.view(W8, 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }),
    _SWAY: B.accessor({ bufferView: B.view(SW, 34962, 4), componentType: 5121, normalized: true, count: n, type: 'VEC2' }),
  };
  const indices = B.accessor({ bufferView: B.view(idx, 34963), componentType: idx instanceof Uint16Array ? 5123 : 5125, count: idx.length, type: 'SCALAR' });
  const ibmA = B.accessor({ bufferView: B.view(ibm), componentType: 5126, count: ibm.length / 16, type: 'MAT4' });

  /* texturas: 0 normal, 1 cor, 2 metal/rugosidade no material do Meshy */
  const mat = J.materials[0], texIdx = { normal: mat.normalTexture.index, color: mat.pbrMetallicRoughness.baseColorTexture.index, mr: mat.pbrMetallicRoughness.metallicRoughnessTexture.index };
  const size = { color: 2048, normal: 1024, mr: 512 }, quality = { color: 84, normal: 90, mr: 85 }, images = [], textures = {};
  for (const k of ['color', 'normal', 'mr']) {
    const src = J.images[J.textures[texIdx[k]].source], raw = base.view(src.bufferView);
    const jpg = await sharp(raw).resize(size[k], size[k]).jpeg({ quality: quality[k], mozjpeg: true, chromaSubsampling: k === 'color' ? '4:2:0' : '4:4:4' }).toBuffer();
    images.push({ name: 'sandra_' + k, mimeType: 'image/jpeg', bufferView: B.view(jpg) }); textures[k] = images.length - 1;
  }

  const nameToNode = new Map(J.nodes.map((nd, i) => [nd.name, i]));
  const animations = [];
  for (const role of SANDRA_CLIPS) {
    const f = path.join(dir, role + '.glb'); if (!fs.existsSync(f)) continue;
    const g = readGLB(fs.readFileSync(f)), a = g.json.animations[0], samplers = [], channels = [];
    for (const c of a.channels) {
      const nodeName = g.json.nodes[c.target.node].name, node = nameToNode.get(nodeName);
      if (node == null || c.target.path === 'scale') continue;
      if (c.target.path === 'translation' && !/Hips$/.test(nodeName)) continue;
      const s = a.samplers[c.sampler], tin = g.acc(s.input), tout = g.acc(s.output);
      const vn = c.target.path === 'rotation' ? 4 : 3;
      const input = B.accessor({ bufferView: B.view(tin), componentType: 5126, count: tin.length, type: 'SCALAR', ...minmax(tin, 1) });
      const output = B.accessor({ bufferView: B.view(tout), componentType: 5126, count: tout.length / vn, type: vn === 4 ? 'VEC4' : 'VEC3' });
      samplers.push({ input, output, interpolation: s.interpolation || 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node, path: c.target.path } });
    }
    animations.push({ name: role, samplers, channels });
  }

  const meshNode = J.nodes.findIndex(nd => nd.mesh != null);
  const nodes = J.nodes.map((nd, i) => { const o = { ...nd }; o.name = i === meshNode ? 'SandraMeshy' : boneName(nd.name); return o; });
  const json = {
    asset: { version: '2.0', generator: 'bake-sandra-meshy (Meshy 01a1c87d + clipes Meshy)' },
    extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
    scene: 0, scenes: [{ name: 'Sandra', nodes: J.scenes[J.scene || 0].nodes }], nodes,
    meshes: [{ name: 'SandraMeshy', primitives: [{ attributes: attrs, indices, mode: 4, material: 0 }] }],
    skins: [{ ...J.skins[0], inverseBindMatrices: ibmA }],
    materials: [{ name: 'Sandra', normalTexture: { index: 1 }, pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 2 }, metallicFactor: 1, roughnessFactor: 1 } }],
    samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
    images, textures: [{ sampler: 0, source: textures.color }, { sampler: 0, source: textures.normal }, { sampler: 0, source: textures.mr }],
    animations, accessors: B.accessors, bufferViews: B.views, buffers: [{ byteLength: B.off }],
  };
  const binB = Buffer.concat(B.parts);
  let js = Buffer.from(JSON.stringify(json)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 0x20)]);
  const head = Buffer.alloc(12); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binB.length, 8);
  const ch = (b, t) => { const h = Buffer.alloc(8); h.writeUInt32LE(b.length, 0); h.writeUInt32LE(t, 4); return Buffer.concat([h, b]); };
  return { glb: Buffer.concat([head, ch(js, 0x4E4F534A), ch(binB, 0x004E4942)]), vertices: n, triangles: idx.length / 3, clips: animations.map(a => a.name) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir, out] = process.argv.slice(2); if (!dir || !out) { console.error('uso: bake-sandra-meshy.mjs <pasta> <saida.glb>'); process.exit(1); }
  const r = await bakeSandra(dir); fs.writeFileSync(out, r.glb);
  console.log(`[sandra] ${out}: ${(r.glb.length / 1024).toFixed(0)} KB, ${r.vertices} vértices, ${r.triangles} triângulos, clipes ${r.clips.join(',')}`);
}
