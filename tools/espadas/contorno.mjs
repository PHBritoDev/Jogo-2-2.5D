/** Mod 549 — contorno de uma espada pronta: 80×256, R = 128 + distância até a borda (px; positivo dentro). É o que a aura lê para nascer do fio.
 *  Uso: NODE_PATH=…/node_modules node tools/espadas/contorno.mjs EspadaSakura.glb sakura-contorno.png */
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const sharp = createRequire(path.join(process.env.NODE_PATH, 'x.js'))('sharp'), [IN, OUT] = process.argv.slice(2);
const b = fs.readFileSync(IN), n = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + n)), bin = b.slice(28 + n), W = 80, H = 256, m = new Uint8Array(W * H);
const le = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType], k = { SCALAR: 1, VEC3: 3 }[a.type], t = T.BYTES_PER_ELEMENT, passo = v.byteStride || k * t, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = new T(a.count * k);
  for (let q = 0; q < a.count; q++) for (let c = 0; c < k; c++) { const p = o + q * passo + c * t; r[q * k + c] = T === Float32Array ? bin.readFloatLE(p) : T === Uint16Array ? bin.readUInt16LE(p) : bin.readUInt32LE(p); } return r; };
if (j.nodes.some(q => q.matrix || q.translation || q.rotation || q.scale)) throw new Error('modelo com transformação no nó');
for (const M of j.meshes) for (const p of M.primitives) { const P = le(p.attributes.POSITION), I = le(p.indices), X = i => (P[i * 3] / .64 + .5) * W, Y = i => H - (P[i * 3 + 1] + .024) / 2.048 * H;
  for (let t = 0; t < I.length; t += 3) { const v = [0, 1, 2].map(c => [X(I[t + c]), Y(I[t + c])]), e = (a, c, x, y) => (c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]);
    for (let y = Math.max(0, Math.floor(Math.min(...v.map(q => q[1])))); y <= Math.min(H - 1, Math.max(...v.map(q => q[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(...v.map(q => q[0])))); x <= Math.min(W - 1, Math.max(...v.map(q => q[0]))); x++) {
      const a = e(v[0], v[1], x + .5, y + .5), c = e(v[1], v[2], x + .5, y + .5), d = e(v[2], v[0], x + .5, y + .5); if ((a >= 0 && c >= 0 && d >= 0) || (a <= 0 && c <= 0 && d <= 0)) m[y * W + x] = 1; } } }
const o = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = m[y * W + x]; let q = 1e9; for (let v = 0; v < H; v++) { const dy = (v - y) ** 2; if (dy > q) continue; for (let u = 0; u < W; u++) if (m[v * W + u] !== s) q = Math.min(q, dy + (u - x) ** 2); } o[(y * W + x) * 3] = Math.max(0, Math.min(255, Math.round(128 + (s ? 1 : -1) * (Math.sqrt(q) - .5)))); }
await sharp(o, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 9 }).toFile(OUT); console.log('dentro', m.reduce((a, c) => a + c, 0));
