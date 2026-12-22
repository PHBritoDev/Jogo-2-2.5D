/** Mod 467 — transforma a referência alinhada em uma espada 3D: contorno exato, seção de lâmina de verdade (fio fino,
 *  dorso alto), cabo redondo, relevo tirado do próprio desenho, normal map, metal/rugosidade e emissão.
 *  Uso: node tools/espadas/esculpir.mjs <pasta com a-<nome>.png> <pasta de saída> [nome] */
import { createRequire } from 'module'; import path from 'path'; import { pathToFileURL } from 'url'; import fs from 'fs';
const NP = process.env.NODE_PATH, req = createRequire(path.join(NP, 'x.js')), sharp = req('sharp');
const { Document, NodeIO } = await import(pathToFileURL(req.resolve('@gltf-transform/core')));
const { EXTTextureWebP, KHRMaterialsEmissiveStrength } = await import(pathToFileURL(req.resolve('@gltf-transform/extensions')));
const fn = await import(pathToFileURL(req.resolve('@gltf-transform/functions'))); const { MeshoptSimplifier } = await import(pathToFileURL(path.join(NP, 'meshoptimizer/meshopt_simplifier.module.js')).href).catch(() => import(pathToFileURL(req.resolve('meshoptimizer'))));
const [IN, OUT, ONLY] = process.argv.slice(2), W = 640, H = 2048, PX = 1 / 1000;
/* gy = faixa do cabo (px, de cima), T = meia espessura (px) por região, holes = tamanho mínimo do vão real */
export const SPECS = {
  sol: { grip: [1440, 1960], blade: 1290, tBlade: 15, wBlade: 34, tOrn: 24, wOrn: 26, tGrip: 1, holes: 1e9, close: 9, relief: 5, metal: .55, rough: .3 },
  dragao: { grip: [1590, 1890], blade: 1130, tBlade: 13, wBlade: 40, tOrn: 30, wOrn: 34, tGrip: 1, holes: 260, close: 3, relief: 7, metal: .7, rough: .34 },
  gotica: { grip: [1600, 1890], blade: 1240, tBlade: 17, wBlade: 64, tOrn: 26, wOrn: 24, tGrip: 1, holes: 1e9, close: 7, relief: 8, metal: .85, rough: .3 },
  caveira: { grip: [1470, 1880], blade: 1330, tBlade: 18, wBlade: 60, tOrn: 30, wOrn: 26, tGrip: 1, holes: 1e9, close: 1, relief: 0, metal: .8, rough: .26 },
  dragaoaco: { grip: [-200, -150], blade: -200, tBlade: 1, wBlade: 1, tOrn: 46, wOrn: 58, tGrip: 1, holes: 420, close: 3, relief: 22, metal: .35, rough: .4 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function edt(m, inv) { // distância euclidiana exata (Felzenszwalb) até o primeiro pixel fora
  const INF = 1e12, n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(W * H); for (let i = 0; i < W * H; i++) g[i] = (inv ? !m[i] : m[i]) ? INF : 0;
  const one = len => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } };
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; one(H); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; one(W); for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]); } return g;
}
function blur(a, r) { let s = a; for (let p = 0; p < 2; p++) { const t = new Float32Array(W * H), o = new Float32Array(W * H); for (let y = 0; y < H; y++) { let c = 0; for (let x = -r; x < W + r; x++) { c += s[y * W + clamp(x + r, 0, W - 1)]; c -= x - r - 1 >= -r ? s[y * W + clamp(x - r - 1, 0, W - 1)] : 0; if (x >= 0 && x < W) t[y * W + x] = c / (2 * r + 1); } } for (let x = 0; x < W; x++) { let c = 0; for (let y = -r; y < H + r; y++) { c += t[clamp(y + r, 0, H - 1) * W + x]; c -= y - r - 1 >= -r ? t[clamp(y - r - 1, 0, H - 1) * W + x] : 0; if (y >= 0 && y < H) o[y * W + x] = c / (2 * r + 1); } } s = o; } return s; }
function comps(m, val, cb) { const seen = new Uint8Array(W * H), st = []; for (let i = 0; i < W * H; i++) if (!seen[i] && !!m[i] === val) { const list = []; let edge = false; st.push(i); seen[i] = 1; while (st.length) { const p = st.pop(); list.push(p); const x = p % W, y = p / W | 0; if (!x || !y || x === W - 1 || y === H - 1) edge = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (!seen[q] && !!m[q] === val) { seen[q] = 1; st.push(q); } } } cb(list, edge); } }
async function build(name) {
  const S = SPECS[name], { data } = await sharp(`${IN}/a-${name}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) m[i] = data[i * 4 + 3] >= 118 ? 1 : 0;
  if (S.close > 1) { let d = edt(m, true); for (let i = 0; i < W * H; i++) m[i] = d[i] <= S.close ? 1 : 0; d = edt(m); for (let i = 0; i < W * H; i++) m[i] = d[i] > S.close ? 1 : 0; }
  let big = []; comps(m, true, l => { if (l.length > big.length) big = l; }); m = new Uint8Array(W * H); for (const i of big) m[i] = 1; comps(m, false, (l, edge) => { if (!edge && l.length < S.holes) for (const i of l) m[i] = 1; });
  const D = edt(m), L = new Float32Array(W * H), z = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = m[i] ? (data[i * 4] * .5 + data[i * 4 + 1] * .3 + data[i * 4 + 2] * .2) / 255 : 0;
  const hand = data.length && name === 'caveira' ? (await sharp(`${IN}/h-caveira.png`).greyscale().raw().toBuffer()) : null;
  const lo = blur(L, 14), mid = blur(L, 2);
  for (let y = 0; y < H; y++) { // perfil da seção: lâmina, ornamento e cabo, com transição suave
    const kg = sm(S.grip[0] - 24, S.grip[0] + 10, y) * (1 - sm(S.grip[1] - 10, S.grip[1] + 24, y)), kb = 1 - sm(S.blade - 40, S.blade + 60, y);
    let hw = 0; for (let x = 0; x < W; x++) hw = Math.max(hw, D[y * W + x]);
    for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i]) continue; const d = D[i];
      const u = clamp(d / S.wBlade, 0, 1), blade = S.tBlade * (.62 * u + .38 * sm(0, 1, u)), o = clamp(d / S.wOrn, 0, 1), orn = S.tOrn * Math.sqrt(1 - (1 - o) ** 2) * (.55 + .45 * clamp(hw / 40, 0, 1)), c = clamp(d / Math.max(4, hw), 0, 1), grip = hw * .92 * Math.sqrt(Math.max(0, 1 - (1 - c) ** 2));
      let h = blade * kb + orn * (1 - kb); h = h * (1 - kg) + grip * kg; z[i] = h + clamp(mid[i] - lo[i], -.35, .5) * S.relief * sm(1, 8, d) + (hand ? (hand[i * (hand.length / (W * H))] / 255 - .5) * 34 * sm(0, 5, d) : 0); if (z[i] < .6) z[i] = .6; } }
  const zs = blur(z, 1);
  // malha: grade adaptada ao contorno por marching squares (metade frente; costas espelhadas; borda soldada em z = 0)
  const step = 5, gw = Math.floor(W / step), gh = Math.floor(H / step), f = (x, y) => (m[y * W + x] ? D[y * W + x] : 0) - .5; const sd = edt(m, true); const F = (x, y) => { x = clamp(x, 0, W - 1); y = clamp(y, 0, H - 1); const i = y * W + x; return m[i] ? D[i] - .5 : -(sd[i] - .5); };
  const pos = [], uv = [], idx = [], map = new Map(); const add = (k, x, y, edge) => { let v = map.get(k); if (v !== undefined) return v; v = pos.length / 3; map.set(k, v); const X = clamp(Math.round(x), 0, W - 1), Y = clamp(Math.round(y), 0, H - 1); pos.push((x - W / 2) * PX, (H - 24 - y) * PX, edge ? 0 : zs[Y * W + X] * PX); uv.push((x + .5) / W, (y + .5) / H); return v; };
  const corner = (i, j) => add('c' + i + ',' + j, i * step, j * step, false), cut = (i, j, a, b) => { const p = F(i * step, j * step), q = F(a * step, b * step), t = p / (p - q); return add('e' + Math.min(i, a) + ',' + Math.min(j, b) + (i === a ? 'v' : 'h'), (i + (a - i) * t) * step, (j + (b - j) * t) * step, true); };
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], s = C.map(([a, b]) => F(a * step, b * step) > 0); if (!s.some(Boolean)) continue; const poly = []; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (s[k]) poly.push(corner(...C[k])); if (s[k] !== s[n]) poly.push(cut(...C[k], ...C[n])); } for (let k = 1; k < poly.length - 1; k++) idx.push(poly[0], poly[k + 1], poly[k]); }
  const nF = pos.length / 3; let P = Float32Array.from(pos), I = Uint32Array.from(idx);
  await MeshoptSimplifier.ready; const target = Math.min(I.length, 3 * 5200), [R, err] = MeshoptSimplifier.simplify(I, P, 3, target, .0035, ['LockBorder']); I = R;
  // frente + costas (costas usam a mesma textura, espelhada em z)
  const P2 = new Float32Array(nF * 6), U2 = new Float32Array(nF * 4); P2.set(P); U2.set(uv); for (let i = 0; i < nF; i++) { P2[(nF + i) * 3] = P[i * 3]; P2[(nF + i) * 3 + 1] = P[i * 3 + 1]; P2[(nF + i) * 3 + 2] = -P[i * 3 + 2]; U2[(nF + i) * 2] = uv[i * 2]; U2[(nF + i) * 2 + 1] = uv[i * 2 + 1]; }
  const I2 = new Uint32Array(I.length * 2); I2.set(I); for (let i = 0; i < I.length; i += 3) { I2[I.length + i] = I[i] + nF; I2[I.length + i + 1] = I[i + 2] + nF; I2[I.length + i + 2] = I[i + 1] + nF; }
  const N = new Float32Array(P2.length), get = i => [P2[i * 3], P2[i * 3 + 1], P2[i * 3 + 2]]; for (let i = 0; i < I2.length; i += 3) { const a = get(I2[i]), b = get(I2[i + 1]), c = get(I2[i + 2]), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [I2[i], I2[i + 1], I2[i + 2]]) for (let k = 0; k < 3; k++) N[q * 3 + k] += n[k]; } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; for (let k = 0; k < 3; k++) N[i + k] /= l; }
  // texturas
  const col = Buffer.alloc(W * H * 3), em = Buffer.alloc(W * H * 3), orm = Buffer.alloc(W * H * 3), nor = Buffer.alloc(W * H * 3), fine = blur(L, 1);
  // sangra a cor do interior para fora do contorno (sem auréola do fundo da imagem)
  const src = new Int32Array(W * H).fill(-1); let q = []; for (let i = 0; i < W * H; i++) if (m[i] && D[i] > 2.2) { src[i] = i; q.push(i); } while (q.length) { const nx = []; for (const i of q) { const x = i % W, y = i / W | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (src[j] < 0) { src[j] = src[i]; nx.push(j); } } } q = nx; }
  for (let i = 0; i < W * H; i++) { const j = src[i] < 0 ? i : src[i]; let r = data[j * 4] / 255, g = data[j * 4 + 1] / 255, b = data[j * 4 + 2] / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, red = clamp((r - Math.max(g, b)) * 2.2, 0, 1); let e = [0, 0, 0], met = S.metal, ro = S.rough, c = [r, g, b];
    if (name === 'sol') { const k = sm(.35, .95, mx); e = [r, g * .92, b * .8].map(v => v * (.35 + .65 * k)); c = [.62 + .38 * r, .42 + .5 * g, .12 + .55 * b]; met = .9; ro = .28; }
    else if (name === 'dragao') { const k = red * sm(.3, .62, mx); e = [r * k * 1.15, g * k * .5, b * k * .55]; c = k > .5 ? [r, g * .5, b * .5] : [r * .85, g * .85, b * .95]; met = .72 - .5 * k; ro = .42 - .15 * k; }
    else if (name === 'gotica') { const k = red * sm(.16, .6, r); e = [r * k * .85, 0, r * k * .04]; const v = Math.pow(mx, .8); c = red > .3 ? [r * 1.05, g * .6, b * .65] : [r * (.55 + .6 * v) * 1.35, g * (.55 + .6 * v) * 1.35, b * (.55 + .6 * v) * 1.4]; met = red > .3 ? .35 : .92; ro = red > .3 ? .16 : .3 + .25 * (1 - v); }
    else if (name === 'dragaoaco') { const v = mx; e = [v * v * .5, v * v * .55, v * v * .62]; c = [v, v, v]; }
    else { const k = sm(.55, 1, r) * sat; e = [r * k * .55, 0, .02 * k]; met = .8; ro = .3; }
    for (let k = 0; k < 3; k++) { col[i * 3 + k] = clamp(c[k], 0, 1) * 255; em[i * 3 + k] = clamp(e[k], 0, 1) * 255; } orm[i * 3] = 255; orm[i * 3 + 1] = clamp(ro, .05, 1) * 255; orm[i * 3 + 2] = clamp(met, 0, 1) * 255;
    const x = i % W, y = i / W | 0, h = (X, Y) => { X = clamp(X, 0, W - 1); Y = clamp(Y, 0, H - 1); const k = Y * W + X; return m[k] ? fine[k] * 3.4 + (hand ? hand[k * (hand.length / (W * H))] / 255 * 9 : 0) : fine[i] * 3.4 + (hand ? hand[i * (hand.length / (W * H))] / 255 * 9 : 0); }; const dx = (h(x + 1, y) - h(x - 1, y)) * -.9, dy = (h(x, y + 1) - h(x, y - 1)) * .9, l = Math.hypot(dx, dy, 1); nor[i * 3] = (dx / l * .5 + .5) * 255; nor[i * 3 + 1] = (dy / l * .5 + .5) * 255; nor[i * 3 + 2] = (1 / l * .5 + .5) * 255; }
  const TW = 512, TH = 1638, tex = async (b, ql, small) => sharp(b, { raw: { width: W, height: H, channels: 3 } }).resize(small ? TW / 2 : TW, small ? TH / 2 | 0 : TH).webp({ quality: ql }).toBuffer();
  const doc = new Document(); doc.createExtension(EXTTextureWebP).setRequired(true); const buf = doc.createBuffer(), T = (n, d) => doc.createTexture(n).setImage(new Uint8Array(d)).setMimeType('image/webp');
  const used = [...new Set(I2)].sort((a, b) => a - b), re = new Map(used.map((v, i) => [v, i])), pick = (A, n) => { const o = new Float32Array(used.length * n); used.forEach((v, i) => { for (let k = 0; k < n; k++) o[i * n + k] = A[v * n + k]; }); return o; }, acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
  const mat = doc.createMaterial(name).setBaseColorTexture(T('cor', await tex(col, 86))).setNormalTexture(T('normal', await tex(nor, 82))).setMetallicRoughnessTexture(T('orm', await tex(orm, 70, true))).setEmissiveTexture(T('luz', await tex(em, 82, true))).setEmissiveFactor([1, 1, 1]).setMetallicFactor(1).setRoughnessFactor(1);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', pick(P2, 3))).setAttribute('NORMAL', acc('VEC3', pick(N, 3))).setAttribute('TEXCOORD_0', acc('VEC2', pick(U2, 2))).setIndices(acc('SCALAR', used.length < 65536 ? Uint16Array.from(I2, v => re.get(v)) : Uint32Array.from(I2, v => re.get(v)))).setMaterial(mat);
  doc.createScene().addChild(doc.createNode('Espada_' + name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  await doc.transform(fn.quantize ? fn.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }) : d => d);
  const io = new NodeIO().registerExtensions([EXTTextureWebP, ...(await import(pathToFileURL(req.resolve('@gltf-transform/extensions')))).ALL_EXTENSIONS]), glb = await io.writeBinary(doc); const file = `${OUT}/Espada-${name}.glb`; fs.writeFileSync(file, glb);
  const AW = 80, AH = 256, sdf = Buffer.alloc(AW * AH); for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const X = clamp(Math.round((x + .5) * W / AW), 0, W - 1), Y = clamp(Math.round((y + .5) * H / AH), 0, H - 1), i = Y * W + X; sdf[y * AW + x] = clamp(128 + (m[i] ? D[i] : -sd[i]) * 1.0, 0, 255); } await sharp(sdf, { raw: { width: AW, height: AH, channels: 1 } }).png().toFile(`${IN}/sdf-${name}.png`);
  // contorno para as chamas e o rastro: meia largura esquerda/direita a cada 32 px
  const edge = []; for (let y = 24; y < H; y += 32) { let a = W, b = -1; for (let x = 0; x < W; x++) if (m[y * W + x]) { a = Math.min(a, x); b = x; } edge.push(b < 0 ? [0, 0] : [+((a - W / 2) * PX).toFixed(3), +((b - W / 2) * PX).toFixed(3)]); }
  console.log(name, 'triângulos', I2.length / 3, 'vértices', used.length, 'KB', glb.length / 1024 | 0); return edge;
}
const outl = {}; for (const n of ONLY ? [ONLY] : ['sol', 'dragao', 'gotica']) outl[n] = await build(n); fs.writeFileSync(`${process.env.CONTORNO || IN}/contorno${ONLY || ''}.json`, JSON.stringify(outl));
