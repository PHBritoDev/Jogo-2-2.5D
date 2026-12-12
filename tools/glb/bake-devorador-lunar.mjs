#!/usr/bin/env node
/**
 * Devorador Lunar (Bispo 4 · VÉRAXION) — prepara o GLB gerado no Meshy a partir da folha de conceito do criador
 * (12/12/2026: frente, costas e lados; geometria Meshy, sem textura). Uso:
 *   node tools/glb/bake-devorador-lunar.mjs <meshy.glb> DevoradorLunarMeshy.glb
 * Mantém só POSITION, NORMAL (int8, KHR_mesh_quantization) e COLOR_0 (uint8) com as partes para o shader de gravura:
 *   R = parte (0 corpo, 85 chifre, 170 anel cósmico) · G = peso de tentáculo (0 no tronco → 1 na ponta)
 *   B = fase em volta do eixo (atan2) · A = altura normalizada (0 pé → 1 topo dos chifres).
 * Frente em +Z, altura ~1,9 (y −0,95…0,95), centro no tronco. Determinístico.
 */
import fs from 'node:fs';

export function readGLB(buf) {
  const len = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + len).toString('utf8'));
  const bin = buf.subarray(20 + len + 8);
  const acc = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    const C = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
    const off = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0);
    return new C(bin.buffer.slice(off, off + a.count * n * C.BYTES_PER_ELEMENT)); };
  const p = json.meshes[0].primitives[0];
  return { P: acc(p.attributes.POSITION), N: acc(p.attributes.NORMAL), I: acc(p.indices) };
}

export function partsOf(P) {
  const n = P.length / 3, C = new Uint8Array(n * 4); let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); }
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], r = Math.hypot(x, z);
    const ring = y > .165 && y < .31 && r > .52 && r < .74;
    const horn = !ring && y > .5 && (r > .2 || y > .62);
    C[i * 4] = ring ? 170 : horn ? 85 : 0;
    C[i * 4 + 1] = ring ? 0 : Math.round(255 * Math.min(1, Math.max(0, (.02 - y) / .97)));
    C[i * 4 + 2] = Math.round(255 * (Math.atan2(x, z) / (2 * Math.PI) + .5)) & 255;
    C[i * 4 + 3] = Math.round(255 * (y - y0) / (y1 - y0));
  }
  return C;
}

export function writeGLB({ P, N, I, C }) {
  const n = P.length / 3, N8 = new Int8Array(n * 4);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N8[i * 4 + k] = Math.max(-127, Math.min(127, Math.round(N[i * 3 + k] * 127)));
  const idx = n < 65536 ? Uint16Array.from(I) : Uint32Array.from(I);
  const parts = [Buffer.from(P.buffer, P.byteOffset, P.byteLength), Buffer.from(N8.buffer), Buffer.from(C.buffer), Buffer.from(idx.buffer)];
  const pad4 = b => b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - b.length % 4)]) : b; const padded = parts.map(pad4);
  let off = 0; const views = padded.map((b, i) => { const v = { buffer: 0, byteOffset: off, byteLength: parts[i].length }; if (i === 1) v.byteStride = 4; if (i === 2) v.byteStride = 4; off += b.length; if (i < 3) v.target = 34962; else v.target = 34963; return v; });
  const mn = [0, 1, 2].map(k => { let m = Infinity; for (let i = 0; i < n; i++) m = Math.min(m, P[i * 3 + k]); return m; });
  const mx = [0, 1, 2].map(k => { let m = -Infinity; for (let i = 0; i < n; i++) m = Math.max(m, P[i * 3 + k]); return m; });
  const json = { asset: { version: '2.0', generator: 'bake-devorador-lunar (Meshy → gravura)' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'DevoradorLunar', mesh: 0 }],
    meshes: [{ name: 'DevoradorLunar', primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3, mode: 4 }] }],
    accessors: [{ bufferView: 0, componentType: 5126, count: n, type: 'VEC3', min: mn, max: mx },
      { bufferView: 1, componentType: 5120, normalized: true, count: n, type: 'VEC3' },
      { bufferView: 2, componentType: 5121, normalized: true, count: n, type: 'VEC4' },
      { bufferView: 3, componentType: idx instanceof Uint16Array ? 5123 : 5125, count: idx.length, type: 'SCALAR' }],
    bufferViews: views, buffers: [{ byteLength: off }] };
  const js = pad4(Buffer.from(JSON.stringify(json))), jsP = Buffer.concat([js.subarray(0, Buffer.byteLength(JSON.stringify(json))), Buffer.alloc(js.length - Buffer.byteLength(JSON.stringify(json)), 0x20)]);
  const binB = Buffer.concat(padded), head = Buffer.alloc(12); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jsP.length + 8 + binB.length, 8);
  const ch = (b, t) => { const h = Buffer.alloc(8); h.writeUInt32LE(b.length, 0); h.writeUInt32LE(t, 4); return Buffer.concat([h, b]); };
  return Buffer.concat([head, ch(jsP, 0x4E4F534A), ch(binB, 0x004E4942)]);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [src, out] = process.argv.slice(2); if (!src || !out) { console.error('uso: bake-devorador-lunar.mjs <meshy.glb> <saida.glb>'); process.exit(1); }
  const g = readGLB(fs.readFileSync(src)); const C = partsOf(g.P); const glb = writeGLB({ ...g, C }); fs.writeFileSync(out, glb);
  const cnt = [0, 85, 170].map(v => { let k = 0; for (let i = 0; i < C.length; i += 4) if (C[i] === v) k++; return k; });
  console.log(`[devorador] ${out}: ${(glb.length / 1024).toFixed(0)} KB, ${g.P.length / 3} vértices, ${g.I.length / 3} triângulos, corpo/chifre/anel=${cnt.join('/')}`);
}
