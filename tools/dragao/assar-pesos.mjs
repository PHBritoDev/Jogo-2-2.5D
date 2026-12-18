// Mod 439 — grava no GLB do Gaspar os pesos que o Blender calculou (calor dos ossos) como JOINTS_0/WEIGHTS_0, na ordem
// de DG_BONES. A malha não muda (nem um vértice): cada vértice do GLB recebe os pesos do vértice soldado mais perto.
// Mandíbula: o calor não separa o lábio de baixo do de cima (a boca do modelo é aberta e colada), então a região da
// mandíbula medida em dragao-rig3d.js (regionOf) manda ali. Vértices sem peso (7) caem na projeção antiga.
// Uso: NODE_PATH=<ferramentas>/node_modules node tools/dragao/assar-pesos.mjs <pesos.json> Dragao.glb [Dragao-4k.glb …]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { DG_BONES, DG_INDEX, dragonWeights, regionOf } from '../../dragao-rig3d.js';
const require = createRequire(process.env.NODE_PATH + '/');
const { NodeIO } = require('@gltf-transform/core');

const [pesosFile, ...glbs] = process.argv.slice(2);
const P = JSON.parse(readFileSync(pesosFile, 'utf8')).verts;
const cell = .004, grid = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
P.forEach((v, i) => { const k = key(v[0], v[1], v[2]); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
function nearest(x, y, z) {
  let best = -1, bd = Infinity; const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
  for (let r = 1; r <= 4 && best < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) {
    const l = grid.get(`${cx + a},${cy + b},${cz + c}`); if (!l) continue;
    for (const i of l) { const v = P[i], d = (v[0] - x) ** 2 + (v[1] - y) ** 2 + (v[2] - z) ** 2; if (d < bd) { bd = d; best = i; } } }
  return best;
}

const io = new NodeIO();
for (const f of glbs) {
  const doc = await io.read(f), prim = doc.getRoot().listMeshes()[0].listPrimitives()[0], pos = prim.getAttribute('POSITION').getArray();
  const n = pos.length / 3, old = dragonWeights(pos), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4); let fallback = 0;
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], i = nearest(x, y, z), acc = new Map();
    const ws = i >= 0 ? P[i][3] : [];
    if (!ws.length) { fallback++; for (let k = 0; k < 4; k++) if (old.skinWeight[v * 4 + k] > 0) acc.set(DG_BONES[old.skinIndex[v * 4 + k]][0], old.skinWeight[v * 4 + k]); }
    else { const s = ws.reduce((q, e) => q + e[1], 0); for (const [b, w] of ws) acc.set(b, w / s); }
    const jaw = regionOf(x, y, z).jaw; // mandíbula medida manda na boca
    if (jaw > 0) { for (const [b, w] of acc) acc.set(b, w * (1 - jaw)); acc.set('jaw', (acc.get('jaw') || 0) * (1 - jaw) + jaw); }
    else if (acc.has('jaw')) { acc.set('head', (acc.get('head') || 0) + acc.get('jaw')); acc.delete('jaw'); } // fora da boca a mandíbula não puxa nada
    const top = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((q, e) => q + e[1], 0) || 1;
    let rest = 255; top.forEach((e, k) => { const q = k === top.length - 1 ? rest : Math.min(rest, Math.round(e[1] / s * 255)); J[v * 4 + k] = DG_INDEX[e[0]]; W[v * 4 + k] = q; rest -= q; }); // soma exata 255 (nunca dá a volta no byte)
  }
  const buf = prim.getAttribute('POSITION').getBuffer();
  prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(J).setBuffer(buf));
  prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(W).setNormalized(true).setBuffer(buf));
  await io.write(f, doc);
  console.log(f, 'vértices', n, 'na projeção antiga', fallback);
}
