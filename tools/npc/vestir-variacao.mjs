// Mod 440 — "veste" uma malha repintada no Meshy (mesma geometria da base, textura nova, sem esqueleto) com o esqueleto, os
// pesos e os clipes da base. Alinha pela caixa (o Meshy centraliza a malha), copia os pesos do vértice mais próximo da base e
// troca a textura (reduzida a 1024 px JPEG, como as bases "otimizado_1K"). Confere o encaixe: erro médio e máximo do vizinho.
// Uso: NODE_PATH=<ferramentas>/node_modules node tools/npc/vestir-variacao.mjs <base.glb> <repintada.glb> <saida.glb> [px=1024]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { NodeIO } = require('@gltf-transform/core');
const sharp = require('sharp');
const [baseF, texF, outF, pxArg] = process.argv.slice(2), PX = +pxArg || 1024;
const io = new NodeIO();
const base = await io.read(baseF), tex = await io.read(texF);
const bPrim = base.getRoot().listMeshes().find(m => m.listPrimitives()[0].getAttribute('JOINTS_0')).listPrimitives()[0];
const tPrim = tex.getRoot().listMeshes()[0].listPrimitives()[0];
const BP = bPrim.getAttribute('POSITION'), BJ = bPrim.getAttribute('JOINTS_0'), BW = bPrim.getAttribute('WEIGHTS_0');
const TP = tPrim.getAttribute('POSITION'), TN = tPrim.getAttribute('NORMAL'), TUV = tPrim.getAttribute('TEXCOORD_0'), TI = tPrim.getIndices();
const bMin = BP.getMin([]), bMax = BP.getMax([]), tMin = TP.getMin([]), tMax = TP.getMax([]);
const k = (bMax[1] - bMin[1]) / (tMax[1] - tMin[1]);
const off = [0, 1, 2].map(a => (bMin[a] + bMax[a]) / 2 - k * (tMin[a] + tMax[a]) / 2); off[1] = bMin[1] - k * tMin[1];
// grade espacial da base
const CELL = .02, grid = new Map(), key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`, v = [0, 0, 0];
for (let i = 0; i < BP.getCount(); i++) { BP.getElement(i, v); const kk = key(...v); (grid.get(kk) || grid.set(kk, []).get(kk)).push(i); }
const n = TP.getCount(), pos = new Float32Array(n * 3), jo = new Uint16Array(n * 4), we = new Float32Array(n * 4); let errSum = 0, errMax = 0;
const p = [0, 0, 0], j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
for (let i = 0; i < n; i++) {
  TP.getElement(i, p); for (let a = 0; a < 3; a++) pos[i * 3 + a] = p[a] * k + off[a];
  const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let best = -1, bd = Infinity;
  for (let r = 1; r <= 4 && best < 0; r++) { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL);
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (const b of grid.get(`${cx + dx},${cy + dy},${cz + dz}`) || []) {
      BP.getElement(b, v); const d = (v[0] - x) ** 2 + (v[1] - y) ** 2 + (v[2] - z) ** 2; if (d < bd) { bd = d; best = b; } } }
  if (best < 0) for (let b = 0; b < BP.getCount(); b++) { BP.getElement(b, v); const d = (v[0] - x) ** 2 + (v[1] - y) ** 2 + (v[2] - z) ** 2; if (d < bd) { bd = d; best = b; } }
  const e = Math.sqrt(bd); errSum += e; errMax = Math.max(errMax, e);
  BJ.getElement(best, j4); BW.getElement(best, w4); const s = w4[0] + w4[1] + w4[2] + w4[3] || 1;
  for (let a = 0; a < 4; a++) { jo[i * 4 + a] = j4[a]; we[i * 4 + a] = w4[a] / s; }
}
const buf = base.getRoot().listBuffers()[0], acc = (type, arr) => base.createAccessor().setType(type).setArray(arr).setBuffer(buf);
const nor = new Float32Array(TN.getArray()), uv = new Float32Array(TUV.getArray()), idx = TI.getArray().constructor === Uint32Array || n > 65535 ? new Uint32Array(TI.getArray()) : new Uint16Array(TI.getArray());
for (const s of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0']) bPrim.setAttribute(s, null);
bPrim.setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('TEXCOORD_0', acc('VEC2', uv))
  .setAttribute('JOINTS_0', acc('VEC4', jo)).setAttribute('WEIGHTS_0', acc('VEC4', we)).setIndices(acc('SCALAR', idx));
for (const s of bPrim.listSemantics()) if (/^(COLOR|TEXCOORD_[1-9]|TANGENT)/.test(s)) bPrim.setAttribute(s, null);
// textura: só a cor (sem PBR), 1024 px JPEG
const tMat = tPrim.getMaterial(), img = tMat.getBaseColorTexture().getImage();
const jpg = await sharp(Buffer.from(img)).resize(PX, PX, { fit: 'fill' }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
const mat = bPrim.getMaterial();
for (const t of base.getRoot().listTextures()) t.dispose();
mat.setBaseColorTexture(base.createTexture('cor').setImage(new Uint8Array(jpg)).setMimeType('image/jpeg')).setBaseColorFactor([1, 1, 1, 1])
  .setMetallicFactor(0).setRoughnessFactor(.9).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null);
const { prune } = require('@gltf-transform/functions'); await base.transform(prune());
await io.write(outF, base);
console.log(outF, 'vértices', n, '· erro médio', (errSum / n * 1000).toFixed(2) + ' mm · máx', (errMax * 1000).toFixed(1) + ' mm · textura', jpg.length);
