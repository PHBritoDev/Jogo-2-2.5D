#!/usr/bin/env node
/**
 * Devorador Lunar (Bispo 4 · VÉRAXION) — prepara o GLB gerado no Meshy a partir da referência a nanquim do criador
 * (12/12/2026: quadrúpede de pernas finas, cabeça baixa com focinho de agulhas, chifres em meia-lua que fecham um
 * círculo, cauda enrolada; geometria Meshy, sem textura). Uso:
 *   node tools/glb/bake-devorador-lunar.mjs <meshy.glb> DevoradorLunarMeshy.glb
 * Mantém só POSITION, NORMAL (int8, KHR_mesh_quantization) e COLOR_0 (uint8) para o shader de gravura e a animação:
 *   R = parte (0 corpo, 85 chifre) · G = peso da cauda (0 no quadril → 1 na ponta)
 *   B = peso da mandíbula (1 no queixo) · A = peso da cabeça (1 na cabeça e chifres, 0 no tronco).
 * Saída: rosto em +Z, centrado no x da cabeça, patas em y = 0 (altura ~1,37). Determinístico.
 */
import fs from 'node:fs';

/** deslocamento aplicado ao GLB bruto do Meshy (cabeça no x = 0, patas no chão) */
export const DEVORADOR_SHIFT = [.35, .685, 0];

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

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** P já deslocado (DEVORADOR_SHIFT). Regiões medidas no modelo do Meshy (boca ~ (0, .585, .66), olhos ~ y .665, raiz dos chifres ~ y .74,
 * círculo dos chifres centrado em (−.08, .97) no plano z ≈ .42–.6, raiz da cauda ~ (.72, .85)) */
export function partsOf(P) {
  const n = P.length / 3, C = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const ringD = Math.abs(Math.hypot(x + .08, y - .97) - .4); /* os chifres desenham um círculo de raio ~.4 na frente da cabeça */
    const root = y < .86 && Math.abs(x) > .17 && Math.abs(x) < .5; /* raízes: saem dos lados da cabeça */
    const horn = z > .43 && y > .69 && (ringD < .13 || root) && !(Math.abs(x) < .17 && y < 1);
    const head = horn ? 1 : sm(.36, .5, z) * sm(.38, .5, y) * (1 - sm(.2, .3, Math.abs(x))) * (1 - sm(.86, .96, y));
    const jaw = sm(.5, .66, z) * (1 - sm(.545, .58, y)) * (Math.abs(x) < .16 ? 1 : 0) * sm(.3, .45, y);
    const tail = sm(.74, 1.12, x) * Math.max(sm(.47, .56, y), sm(.86, .92, x)) * sm(.26, .3, y);
    C[i * 4] = horn ? 85 : 0;
    C[i * 4 + 1] = Math.round(255 * tail);
    C[i * 4 + 2] = Math.round(255 * jaw);
    C[i * 4 + 3] = Math.round(255 * head);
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
  const g = readGLB(fs.readFileSync(src)); for (let i = 0; i < g.P.length; i++) g.P[i] += DEVORADOR_SHIFT[i % 3]; const C = partsOf(g.P); const glb = writeGLB({ ...g, C }); fs.writeFileSync(out, glb);
  const cnt = [0, 85].map(v => { let k = 0; for (let i = 0; i < C.length; i += 4) if (C[i] === v) k++; return k; });
  console.log(`[devorador] ${out}: ${(glb.length / 1024).toFixed(0)} KB, ${g.P.length / 3} vértices, ${g.I.length / 3} triângulos, corpo/chifre=${cnt.join('/')}`);
}
