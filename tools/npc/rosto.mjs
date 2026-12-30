// Mod 553 — rosto dos moradores em alta. O rosto dividia a folha de 1024 px com o corpo inteiro e ficava com ~80 px de largura.
// Aqui ele é projetado de frente (câmera reta, com profundidade), pintado de novo em rosto-pintura.mjs e guardado ao lado do corpo na
// MESMA folha (1536 × 1024: corpo 1024 + rosto 512 × 640), então continua sendo uma malha e um material só. As normais do rosto são alisadas.
// Uso: NODE_PATH=<ferramentas>/node_modules node tools/npc/rosto.mjs [--so nome] [--ver pasta] [--grava]
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url), sharp = require('sharp'), { NodeIO } = require('@gltf-transform/core'), { prune } = require('@gltf-transform/functions');
const { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
import { pinta, GENTE } from './rosto-pintura.mjs';
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] ?? ''; }, SO = arg('--so'), VER = arg('--ver'), GRAVA = process.argv.includes('--grava');
/** Quadro do rosto: centro e meia-altura da cabeça (metros) e eixo do nariz, medidos na malha. */
export const CORPO = { Mulher: { cy: 1.584, R: .1252, eixo: 244 }, Homem: { cy: 1.5878, R: .1212, eixo: 254 }, Menina: { cy: 1.5461, R: .1662, eixo: 254 }, Menino: { cy: 1.5374, R: .1757, eixo: 254 } };
export const LARG = 1024, ALT = 1280, QX = 262, QY = 327.5, Y0 = 155; // quadro em unidades de 1/512 da cabeça
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const bruto = async (img) => { const { data, info } = await sharp(Buffer.from(img)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const BASES = {}, ORDEM = Object.entries(GENTE).sort((a, b) => !!a[1].pele - !!b[1].pele); // quem empresta a pele vem antes
for (const [nome, G] of ORDEM) {
  if (SO && !nome.includes(SO) && !ORDEM.some(([n, g]) => g.pele?.[0] === nome && n.includes(SO))) continue;
  const C = CORPO[G.base], doc = await io.read(G.arquivo), prim = doc.getRoot().listMeshes().map(m => m.listPrimitives()[0]).find(p => p.getAttribute('JOINTS_0'));
  const P = prim.getAttribute('POSITION').getArray(), N = prim.getAttribute('NORMAL').getArray(), UV = prim.getAttribute('TEXCOORD_0').getArray(), I = prim.getIndices().getArray(), n = P.length / 3;
  let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); } const esc = 1.7 / (y1 - y0);
  if (prim.getMaterial().getExtras().rosto) { console.log(nome, 'já pintado'); continue; }
  const px = i => [((P[i * 3] * esc / C.R * 256 + 256) - (C.eixo - QX / 2)) / QX * LARG, ((256 - ((P[i * 3 + 1] - y0) * esc - C.cy) / C.R * 256) - Y0) / QY * ALT, P[i * 3 + 2] * esc];
  const fonte = G.fonte && existsSync(G.fonte) ? (await io.read(G.fonte)).getRoot().listTextures()[0].getImage() : prim.getMaterial().getBaseColorTexture().getImage(), T = await bruto(fonte);
  const z = new Float32Array(LARG * ALT).fill(-1e9), dono = new Int32Array(LARG * ALT).fill(-1), cor = new Float32Array(LARG * ALT * 3), nt = I.length / 3, UL = new Float32Array(LARG * ALT * 2), area = new Float32Array(nt), S = new Float32Array(n * 3); for (let i = 0; i < n; i++) S.set(px(i), i * 3);
  const le = (u, v, c) => { const x = Math.min(Math.max(u * T.w - .5, 0), T.w - 1.001), y = Math.min(Math.max(v * T.h - .5, 0), T.h - 1.001), X = x | 0, Y = y | 0, a = x - X, b = y - Y, k = (Y * T.w + X) * 3 + c, q = T.w * 3; return (T.d[k] * (1 - a) + T.d[k + 3] * a) * (1 - b) + (T.d[k + q] * (1 - a) + T.d[k + q + 3] * a) * b; };
  for (let t = 0; t < nt; t++) {
    const [a, b, c] = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], ax = S[a * 3], ay = S[a * 3 + 1], bx = S[b * 3], by = S[b * 3 + 1], cx = S[c * 3], cy = S[c * 3 + 1], den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    area[t] = -den / 2; if (den > -1e-6) continue; // de costas
    const X0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), X1 = Math.min(LARG - 1, Math.floor(Math.max(ax, bx, cx) - .5)), Ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), Yb = Math.min(ALT - 1, Math.floor(Math.max(ay, by, cy) - .5));
    for (let y = Ya; y <= Yb; y++) for (let x = X0; x <= X1; x++) { const w1 = ((by - cy) * (x + .5 - cx) + (cx - bx) * (y + .5 - cy)) / den, w2 = ((cy - ay) * (x + .5 - cx) + (ax - cx) * (y + .5 - cy)) / den, w3 = 1 - w1 - w2; if (w1 < -1e-4 || w2 < -1e-4 || w3 < -1e-4) continue;
      const k = y * LARG + x, zz = S[a * 3 + 2] * w1 + S[b * 3 + 2] * w2 + S[c * 3 + 2] * w3; if (zz <= z[k]) continue; z[k] = zz; dono[k] = t; const u = UV[a * 2] * w1 + UV[b * 2] * w2 + UV[c * 2] * w3, v = UV[a * 2 + 1] * w1 + UV[b * 2 + 1] * w2 + UV[c * 2 + 1] * w3; UL[k * 2] = u; UL[k * 2 + 1] = v; for (let q = 0; q < 3; q++) cor[k * 3 + q] = le(u, v, q); }
  }
  const visto = new Float32Array(nt); for (const t of dono) if (t >= 0) visto[t]++;
  // emenda da folha antiga (o endereço da textura pula): é onde ficavam os riscos e pontinhos no rosto
  const costura = new Float32Array(LARG * ALT); for (let y = 1; y < ALT - 1; y++) for (let x = 1; x < LARG - 1; x++) { const k = y * LARG + x; if (dono[k] < 0) continue; for (const j of [k + 1, k + LARG]) if (dono[j] >= 0 && Math.hypot(UL[k * 2] - UL[j * 2], UL[k * 2 + 1] - UL[j * 2 + 1]) > .006) for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const X = x + a, Y = y + b, r = Math.hypot(a, b); if (r <= 7 && X >= 0 && X < LARG && Y >= 0 && Y < ALT) costura[Y * LARG + X] = Math.max(costura[Y * LARG + X], r < 5 ? 1 : (7 - r) / 2); } }
  const base = Buffer.alloc(LARG * ALT * 3); for (let k = 0; k < cor.length; k++) base[k] = cor[k];
  BASES[nome] = base; const saida = await pinta(sharp, { nome, G, base, w: LARG, h: ALT, z, costura, irmao: G.pele && BASES[G.pele[0]] });
  if (VER) { await sharp(base, { raw: { width: LARG, height: ALT, channels: 3 } }).jpeg({ quality: 92 }).toFile(`${VER}/a-${nome}.jpg`); await sharp(saida, { raw: { width: LARG, height: ALT, channels: 3 } }).jpeg({ quality: 92 }).toFile(`${VER}/d-${nome}.jpg`); }
  console.log(nome, 'vértices', n, 'escala', esc.toFixed(4));
  if (GRAVA) { const { grava } = await import('./rosto-grava.mjs'); await grava({ sharp, prune, io, doc, prim, G, S, area, visto, dono, saida, fonte, esc, LARG, ALT }); }
}
