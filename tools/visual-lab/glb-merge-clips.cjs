#!/usr/bin/env node
// Mod 396 — junta clipes de vários GLBs do MESMO rig (ex.: animações do Meshy, cada uma num GLB com o corpo inteiro) num GLB base,
// copiando os dados binários das animações e religando cada canal ao nó de MESMO NOME no base. Sem Blender e sem reamostrar.
//
// Uso: node tools/visual-lab/glb-merge-clips.cjs base.glb saida.glb Nome=arquivo.glb [Nome2=arquivo2.glb ...] [--strip-mesh]
//  · as animações que já existem no base são descartadas (o clipe de pose do rig não serve para o jogo);
//  · canais de escala constante 1 são omitidos (o three.js não precisa deles e o arquivo fica menor);
//  · --strip-mesh grava só nós + clipes (kit de animações para transferir para outros personagens).
const fs = require('fs');

function readGlb(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw Error(file + ': não é GLB');
  let off = 12, json = null, bin = Buffer.alloc(0);
  while (off < b.length) {
    const len = b.readUInt32LE(off), type = b.readUInt32LE(off + 4), data = b.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8')); else if (type === 0x004e4942) bin = Buffer.from(data);
    off += 8 + len;
  }
  return { json, bin };
}
function writeGlb(file, json, bin) {
  const pad = (buf, ch) => { const r = (4 - (buf.length % 4)) % 4; return r ? Buffer.concat([buf, Buffer.alloc(r, ch)]) : buf; };
  const j = pad(Buffer.from(JSON.stringify(json), 'utf8'), 0x20), b = pad(bin, 0);
  const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  const cj = Buffer.alloc(8); cj.writeUInt32LE(j.length, 0); cj.writeUInt32LE(0x4e4f534a, 4);
  const cb = Buffer.alloc(8); cb.writeUInt32LE(b.length, 0); cb.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(file, Buffer.concat([head, cj, j, cb, b]));
}
function accessorBytes(g, ai) {
  const ac = g.json.accessors[ai], bv = g.json.bufferViews[ac.bufferView];
  const comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[ac.type], size = { 5126: 4, 5123: 2, 5121: 1, 5125: 4 }[ac.componentType];
  const stride = bv.byteStride || comps * size, start = (bv.byteOffset || 0) + (ac.byteOffset || 0);
  if (stride === comps * size) return g.bin.subarray(start, start + ac.count * stride);
  const out = Buffer.alloc(ac.count * comps * size);
  for (let i = 0; i < ac.count; i++) g.bin.copy(out, i * comps * size, start + i * stride, start + i * stride + comps * size);
  return out;
}

const args = process.argv.slice(2), strip = args.includes('--strip-mesh'), jpgAt = args.indexOf('--jpeg'), jpeg = jpgAt >= 0 ? +args[jpgAt + 1] : 0;
const [baseFile, outFile, ...pairs] = args.filter((a, i) => a !== '--strip-mesh' && a !== '--jpeg' && !(jpgAt >= 0 && i === jpgAt + 1));
if (!baseFile || !outFile || !pairs.length) { console.error('uso: glb-merge-clips.cjs base.glb saida.glb Nome=arquivo.glb ... [--strip-mesh]'); process.exit(2); }
const base = readGlb(baseFile);
const J = base.json; let BIN = base.bin;
J.animations = [];
const nodeByName = new Map(J.nodes.map((n, i) => [n.name, i]));
const append = (bytes) => { const pad = (4 - (BIN.length % 4)) % 4; const at = BIN.length + pad; BIN = Buffer.concat([BIN, Buffer.alloc(pad), bytes]); return at; };

for (const pair of pairs) {
  const [name, file] = pair.split('=');
  const src = readGlb(file), anim = (src.json.animations || []).reduce((a, b) => (b.channels.length > (a?.channels.length || 0) ? b : a), null);
  if (!anim) { console.warn('sem animação em', file); continue; }
  const out = { name, channels: [], samplers: [] }, samplerMap = new Map();
  for (const ch of anim.channels) {
    const nodeName = src.json.nodes[ch.target.node].name, target = nodeByName.get(nodeName);
    if (target === undefined) continue;
    const sm = anim.samplers[ch.sampler];
    if (ch.target.path === 'scale' || ch.target.path === 'translation') { // constante e igual ao repouso do nó: o three.js já tem esse valor
      const raw = accessorBytes(src, sm.output), v = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), rest = ch.target.path === 'scale' ? (J.nodes[target].scale || [1, 1, 1]) : (J.nodes[target].translation || [0, 0, 0]);
      let same = true; for (let i = 0; i < v.length && same; i++) same = Math.abs(v[i] - rest[i % 3]) < 1e-3 * Math.max(1, Math.abs(rest[i % 3]));
      if (same) continue; }
    if (!samplerMap.has(ch.sampler)) {
      const copyAcc = ai => { const ac = src.json.accessors[ai], bytes = accessorBytes(src, ai), at = append(bytes);
        J.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: bytes.length });
        const na = { bufferView: J.bufferViews.length - 1, componentType: ac.componentType, count: ac.count, type: ac.type };
        if (ac.min) na.min = ac.min; if (ac.max) na.max = ac.max; if (ac.normalized) na.normalized = true;
        J.accessors.push(na); return J.accessors.length - 1; };
      out.samplers.push({ input: copyAcc(sm.input), output: copyAcc(sm.output), interpolation: sm.interpolation || 'LINEAR' });
      samplerMap.set(ch.sampler, out.samplers.length - 1);
    }
    out.channels.push({ sampler: samplerMap.get(ch.sampler), target: { node: target, path: ch.target.path } });
  }
  J.animations.push(out);
  console.log(name, out.channels.length, 'canais');
}
if (strip) { // kit: tira malha, pele, materiais e imagens (fica só a hierarquia de nós e os clipes)
  for (const n of J.nodes) { delete n.mesh; delete n.skin; }
  for (const k of ['meshes', 'skins', 'materials', 'textures', 'images', 'samplers']) delete J[k];
}
J.buffers = [{ byteLength: BIN.length }];
writeGlb(outFile, J, BIN);
if (strip) { // reempacota só o que os clipes usam (os bytes da malha ficariam órfãos no BIN)
  const g = readGlb(outFile), used = new Set(); for (const a of g.json.animations) for (const s of a.samplers) { used.add(s.input); used.add(s.output); }
  let nb = Buffer.alloc(0); const views = [], accs = [], remap = new Map();
  for (const ai of [...used].sort((a, b) => a - b)) { const bytes = accessorBytes(g, ai), pad = (4 - (nb.length % 4)) % 4, at = nb.length + pad; nb = Buffer.concat([nb, Buffer.alloc(pad), bytes]);
    views.push({ buffer: 0, byteOffset: at, byteLength: bytes.length }); const ac = { ...g.json.accessors[ai], bufferView: views.length - 1 }; delete ac.byteOffset; accs.push(ac); remap.set(ai, accs.length - 1); }
  for (const a of g.json.animations) for (const s of a.samplers) { s.input = remap.get(s.input); s.output = remap.get(s.output); }
  g.json.bufferViews = views; g.json.accessors = accs; g.json.buffers = [{ byteLength: nb.length }];
  writeGlb(outFile, g.json, nb);
}
(async () => {
  if (jpeg) { // texturas PNG → JPEG (lado máximo N): o GLB do Meshy vem com PNG 2K/4K pesado para celular
    const sharp = require('sharp'), g = readGlb(outFile); let nb = Buffer.alloc(0); const views = [];
    const imgViews = new Set((g.json.images || []).map(im => im.bufferView));
    const fresh = await Promise.all((g.json.images || []).map(async im => sharp(Buffer.from(g.bin.subarray(g.json.bufferViews[im.bufferView].byteOffset || 0, (g.json.bufferViews[im.bufferView].byteOffset || 0) + g.json.bufferViews[im.bufferView].byteLength))).resize(jpeg, jpeg, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()));
    const remap = new Map();
    g.json.bufferViews.forEach((bv, i) => { const bytes = imgViews.has(i) ? fresh[(g.json.images || []).findIndex(im => im.bufferView === i)] : g.bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength); const pad = (4 - (nb.length % 4)) % 4, at = nb.length + pad; nb = Buffer.concat([nb, Buffer.alloc(pad), bytes]); views.push({ ...bv, byteOffset: at, byteLength: bytes.length }); });
    for (const im of g.json.images || []) im.mimeType = 'image/jpeg';
    g.json.bufferViews = views; g.json.buffers = [{ byteLength: nb.length }]; writeGlb(outFile, g.json, nb);
  }
  console.log('OK', outFile, (fs.statSync(outFile).size / 1e6).toFixed(2) + ' MB');
})();
