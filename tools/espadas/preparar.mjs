/** Mod 467 — alinha a referência de cada espada: recorte (máscara) + cor na resolução original, em pé, ponta para cima.
 *  Uso: node tools/espadas/preparar.mjs <pasta com c-<nome>.png e p-<nome>.png> <saida> */
import { createRequire } from 'module'; import path from 'path';
const sharp = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'))('sharp');
const [IN, OUT] = process.argv.slice(2);
export const W = 640, H = 2048, PAD = 24;
const raw = async (f, scale) => { let s = sharp(f).removeAlpha(); if (scale) { const m = await sharp(f).metadata(); s = s.resize(Math.round(m.width * scale), Math.round(m.height * scale)); } const { data, info } = await s.raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const lum = (I, x, y) => { if (x < 0 || y < 0 || x >= I.w || y >= I.h) return 0; const i = (y * I.w + x) * 3; return (I.d[i] + I.d[i + 1] + I.d[i + 2]) / 3; };
const bil = (I, x, y, c) => { x = Math.max(0, Math.min(I.w - 1.001, x)); y = Math.max(0, Math.min(I.h - 1.001, y)); const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, g = (a, b) => I.d[(b * I.w + a) * 3 + c]; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; };
for (const [n, flip, thr] of [['sol', false, 60], ['dragao', false, 9], ['gotica', true, 9]]) {
  const C = await raw(`${IN}/c-${n}.png`), P = await raw(`${IN}/p-${n}.png`), k = Math.min(1, 1024 / Math.max(C.w, C.h)), S = await raw(`${IN}/c-${n}.png`, k);
  const pts = []; for (let y = 0; y < P.h; y += 3) for (let x = 0; x < P.w; x += 2) if (lum(P, x, y) > 50) pts.push([x, y]);
  let best = [1e9, 0, 0]; const test = (dx, dy, st) => { let e = 0, c = 0; for (let i = 0; i < pts.length; i += st) { const [x, y] = pts[i]; e += Math.abs(lum(P, x, y) - lum(S, x + dx, y + dy)); c++; } e /= c; if (e < best[0]) best = [e, dx, dy]; };
  for (let dy = -60; dy <= 80; dy += 2) for (let dx = -(P.w - S.w) / 2 - 60 | 0; dx <= -(P.w - S.w) / 2 + 60; dx += 2) test(dx, dy, 5);
  const [, bx, by] = best; for (let dy = by - 3; dy <= by + 3; dy++) for (let dx = bx - 3; dx <= bx + 3; dx++) test(dx, dy, 1);
  /* a ponta curva do sabre some no recorte automático: contorno traçado à mão sobre a referência (px do recorte) */
  if (n === 'dragao') { const add = 70, d = Buffer.alloc(P.w * (P.h + add) * 3); P.d.copy(d, P.w * add * 3); P.d = d; P.h += add; best[2] -= add;
    const T = [[72, 210], [75, 178], [84, 145], [100, 108], [135, 62], [185, 25], [174, 52], [158, 92], [148, 135], [144, 175], [142, 215]], inside = (x, y) => { let r = false; for (let i = 0, j = T.length - 1; i < T.length; j = i++) if ((T[i][1] > y) !== (T[j][1] > y) && x < (T[j][0] - T[i][0]) * (y - T[i][1]) / (T[j][1] - T[i][1]) + T[i][0]) r = !r; return r; };
    for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const cx = (x + best[1]) / k, cy = (y + best[2]) / k; if (cy < 215 && inside(cx, cy)) for (let c = 0; c < 3; c++) P.d[(y * P.w + x) * 3 + c] = Math.max(16, bil(C, cx, cy, c)); else if (cy < 175) for (let c = 0; c < 3; c++) P.d[(y * P.w + x) * 3 + c] = 0; } }
  // eixo: ajuste de reta pelo meio de cada linha
  const mid = []; for (let y = 0; y < P.h; y++) { if (n === 'dragao' && y < 175) continue; let a = -1, b = -1; for (let x = 0; x < P.w; x++) if (lum(P, x, y) > thr) { if (a < 0) a = x; b = x; } if (a >= 0) mid.push([y, (a + b) / 2, b - a]); }
  let sy = 0, sx = 0, syy = 0, sxy = 0, N = 0; for (const [y, x] of mid) { sy += y; sx += x; syy += y * y; sxy += x * y; N++; } const m = (N * sxy - sx * sy) / (N * syy - sy * sy), q = (sx - m * sy) / N, y0 = n === 'dragao' ? Math.round((25 * k) - best[2]) : mid[0][0], y1 = mid[N - 1][0];
  const L = (H - 2 * PAD) / ((y1 - y0) * Math.hypot(1, m)), cos = 1 / Math.hypot(1, m), sin = m * cos;
  const out = Buffer.alloc(W * H * 4), sgn = flip ? -1 : 1, cy = flip ? y1 : y0, cx = m * cy + q;
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const a = (u - W / 2) / L * sgn, b = (v - PAD) / L * sgn, px = cx + a * cos + b * sin, py = cy - a * sin + b * cos, o = (v * W + u) * 4;
    const sxx = (px + best[1]) / k, syy2 = (py + best[2]) / k; for (let c = 0; c < 3; c++) out[o + c] = bil(C, sxx, syy2, c);
    const inside = px >= 0 && py >= 0 && px < P.w - 1 && py < P.h - 1; const l = inside ? (bil(P, px, py, 0) + bil(P, px, py, 1) + bil(P, px, py, 2)) / 3 : 0; out[o + 3] = Math.max(0, Math.min(255, l / thr * 128)); }
  /* gótica: a metade esquerda é a iluminada na referência; espelhar deixa a peça simétrica, e o cabo escuro volta inteiro */
  if (n === 'gotica') for (let v = 0; v < H; v++) { const t = v < 1540 || v > 1905 ? 0 : 1; for (let u = 0; u < W / 2; u++) { const a = (v * W + u) * 4, b = (v * W + W - 1 - u) * 4; if (t && W / 2 - u < 23) out[a + 3] = 255; else if (v > 1650 && v < 1870 && W / 2 - u < 130) out[a + 3] = 0; for (let c = 0; c < 4; c++) out[b + c] = out[a + c]; } }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`${OUT}/a-${n}.png`);
  console.log(n, 'erro', best.map(v => +v.toFixed(2)), 'inclinação', (Math.atan(m) * 57.3).toFixed(2), 'k', k.toFixed(3));
}
