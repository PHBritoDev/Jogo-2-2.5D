/**
 * MOD 392 — arte procedural da Invernália Baixa (vila nórdica ao pé da cidadela).
 * Referências de direção de arte: vilas de montanha nevadas (telhados íngremes com neve grossa, madeira vermelha com
 * friso branco, enxaimel creme, janelas quentes contra o azul frio, fumaça de chaminé, pingentes de gelo) e o
 * contraste quente × frio das cidades de neve de RPG. Tudo em geometria colorida por vértice: uma chamada de desenho
 * para a alvenaria e uma para as luzes quentes da vila inteira. Nenhuma malha ou textura baixada.
 */
import { TOWN, TOWN_HOUSES, TOWN_INN, TOWN_POND, TOWN_GATES, TOWN_STALLS, TOWN_LANTERNS, TOWN_WELL, TOWN_TREE, TOWN_DIR, townAt } from './invernalia-town3d.js';

const SNOW = 0xeef3f8, SNOW_SHADE = 0xc9d6e3, ICE = 0xcfe8f7, DARK = 0x3a2a20, STONE = 0x7d786f, STONE_D = 0x5f5b55;
const STYLES = [
  { wall: 0x8e3b2f, trim: 0xe9e3d7, shutter: 0xe9e3d7, planks: true },  // madeira vermelha, friso branco
  { wall: 0xddd2bd, trim: 0x3d2a1f, shutter: 0x2f5d62, timber: true },  // enxaimel creme
  { wall: 0x4d6275, trim: 0xe0dcd2, shutter: 0x9a4a2e, planks: true },  // tábuas azul-ardósia
  { wall: 0xcfc3ab, trim: 0x3d2a1f, shutter: 0x6b3a52, timber: true, stoneBase: true } // pedra embaixo, reboco em cima
];
const WARM = 0xffb860, WARM_HOT = 0xffd9a0;

function hash(i) { let k = Math.imul(i | 0, 2654435761) ^ 0x9e3779b9; k = Math.imul(k ^ (k >>> 15), 2246822519); return ((k ^ (k >>> 13)) >>> 0) / 4294967296; }

/** Envolve um lote (batch) com uma transformação local → mundo (giro em y + translação). */
export function placed(m, ox, oy, oz, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const P = p => [ox + p[0] * c + p[2] * s, oy + p[1], oz - p[0] * s + p[2] * c];
  const quad = (a, b, d, e, t, l) => m.quad(P(a), P(b), P(d), P(e), t, l);
  return {
    tri: (a, b, d, t, l) => m.tri(P(a), P(b), P(d), t, l), quad,
    tube: (a, b, r, r2, t, sides, ph) => m.tube(P(a), P(b), r, r2, t, sides, ph),
    rib: (pts, r, t, sides) => m.rib(pts.map(P), r, t, sides),
    box(x, y, z, w, h, d, t, l = 1) {
      const X = x - w / 2, Y = y - h / 2, Z = z - d / 2, xx = x + w / 2, yy = y + h / 2, zz = z + d / 2;
      const p = [[X, Y, Z], [xx, Y, Z], [xx, yy, Z], [X, yy, Z], [X, Y, zz], [xx, Y, zz], [xx, yy, zz], [X, yy, zz]];
      // Topo um pouco mais claro e base mais escura: lê o volume mesmo sob luz chapada.
      [[0, 3, 2, 1, .9], [4, 5, 6, 7, 1], [0, 4, 7, 3, .94], [1, 2, 6, 5, .94], [3, 7, 6, 2, 1.08], [0, 1, 5, 4, .7]].forEach(([i, j, k, q, f]) => quad(p[i], p[j], p[k], p[q], t, l * f));
    }
  };
}

/** Parede em tiras horizontais (tábuas) num plano z=const (frente/fundo) ou x=const (laterais). */
function wall(m, axis, at, a0, a1, y0, y1, tone, strips) {
  const n = strips ? Math.max(1, Math.round((y1 - y0) / .42)) : 1;
  for (let i = 0; i < n; i++) {
    const ya = y0 + (y1 - y0) * i / n, yb = y0 + (y1 - y0) * (i + 1) / n, l = strips ? (i % 2 ? .9 : 1) * (.96 + .08 * hash(i * 7 + at * 13)) : 1;
    if (axis === 'z') m.quad([a0, ya, at], [a1, ya, at], [a1, yb, at], [a0, yb, at], tone, l);
    else m.quad([at, ya, a0], [at, ya, a1], [at, yb, a1], [at, yb, a0], tone, l);
  }
}

/** Janela: moldura, vidro quente (lote de luz), cruzeta, venezianas abertas e peitoril com neve. */
function windowAt(m, g, axis, sign, at, along, y, st, wide = .9, tall = 1.15) {
  const o = sign * .07, P = (a, yy, off = 0) => axis === 'z' ? [a, yy, at + o + sign * off] : [at + o + sign * off, yy, a];
  const B = (a, yy, w, h, dep, t, off = 0) => { const p = P(a, yy, off); axis === 'z' ? m.box(p[0], p[1], p[2], w, h, dep, t) : m.box(p[0], p[1], p[2], dep, h, w, t); };
  B(along, y, wide + .2, tall + .2, .1, st.trim);
  const glass = [P(along - wide / 2, y - tall / 2, .06), P(along + wide / 2, y - tall / 2, .06), P(along + wide / 2, y + tall / 2, .06), P(along - wide / 2, y + tall / 2, .06)];
  (g || m).quad(...glass, WARM, 1);
  B(along, y, .07, tall, .06, st.trim, .08); B(along, y + .05, wide, .07, .06, st.trim, .08);
  for (const s of [-1, 1]) B(along + s * (wide / 2 + .32), y, .42, tall + .1, .06, st.shutter, .02);
  B(along, y - tall / 2 - .14, wide + .34, .1, .3, st.trim, .1); B(along, y - tall / 2 - .06, wide + .3, .08, .26, SNOW, .12);
}

/**
 * Casa nórdica em coordenadas locais (porta em +z). opts: {w,d,floors,style,seed,inn}.
 * Devolve a posição local do topo da chaminé (fumaça).
 */
export function nordicHouse(m, g, { w = 3.2, d = 2.9, floors = 1, style = 0, seed = 1, inn = false } = {}) {
  const st = STYLES[style % 4], fh = 2.75, H = floors * fh + .35, ov = .75, rise = (w + ov) * .98, R = H + rise;
  // Embasamento de pedra (desce abaixo do chão para assentar em leve declive).
  m.box(0, -.45, 0, 2 * w + .36, 1.7, 2 * d + .36, STONE_D);
  m.box(0, .3, 0, 2 * w + .4, .16, 2 * d + .4, STONE);
  // Paredes: térreo e (se houver) o andar de cima, levemente projetado.
  for (let f = 0; f < floors; f++) {
    const y0 = .38 + f * fh, y1 = y0 + fh, jw = w + (f ? .16 : 0), jd = d + (f ? .16 : 0);
    const tone = f === 0 && st.stoneBase ? 0x8a847b : st.wall, strips = st.planks || (f === 0 && st.stoneBase);
    wall(m, 'z', jd, -jw, jw, y0, y1, tone, strips); wall(m, 'z', -jd, jw, -jw, y0, y1, tone, strips);
    wall(m, 'x', jw, jd, -jd, y0, y1, tone, strips); wall(m, 'x', -jw, -jd, jd, y0, y1, tone, strips);
    if (f) m.box(0, y0 - .02, 0, 2 * jw + .14, .22, 2 * jd + .14, DARK);
    // Cantoneiras e enxaimel.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box(sx * jw, (y0 + y1) / 2, sz * jd, .22, fh, .22, st.trim);
    if (st.timber && !(f === 0 && st.stoneBase)) {
      for (const sz of [-1, 1]) {
        m.box(0, y1 - .12, sz * (jd + .03), 2 * jw, .16, .08, st.trim); m.box(0, y0 + .1, sz * (jd + .03), 2 * jw, .14, .08, st.trim);
        for (const sx of [-1, 1]) m.tube([sx * jw * .92, y0 + .15, sz * (jd + .05)], [sx * jw * .35, y1 - .15, sz * (jd + .05)], .07, .07, st.trim, 4);
      }
      for (const sx of [-1, 1]) { m.box(sx * (jw + .03), y1 - .12, 0, .08, .16, 2 * jd, st.trim); m.box(sx * (jw + .03), (y0 + y1) / 2, 0, .08, fh, .14, st.trim); }
    }
    // Janelas: frente (duas, ou ladeando a porta no térreo), fundo e laterais.
    const wy = y0 + fh * .52;
    for (const a of f === 0 ? [-jw * .58, jw * .58] : (inn ? [-jw * .62, 0, jw * .62] : [-jw * .5, jw * .5])) windowAt(m, g, 'z', 1, jd, a, wy, st);
    windowAt(m, g, 'z', -1, -jd, (seed % 2 ? 1 : -1) * jw * .4, wy, st);
    for (const sx of [-1, 1]) windowAt(m, g, 'x', sx, sx * jw, (sx > 0 ? 1 : -1) * jd * .25 * (f ? -1 : 1), wy, st, .8, 1.05);
  }
  // Empenas (triângulos da frente e do fundo) com tábuas verticais e um respiro redondo.
  for (const sz of [-1, 1]) {
    const z = sz * (d + (floors > 1 ? .16 : 0)), steps = 7;
    for (let i = 0; i < steps; i++) {
      const line = x => H - .25 - .36 + (rise + .25) * (1 - Math.abs(x) / (w + ov));
      const a = -w + 2 * w * i / steps, b = -w + 2 * w * (i + 1) / steps;
      m.quad([a, H, z], [b, H, z], [b, line(b), z], [a, line(a), z], st.wall, i % 2 ? .88 : 1);
      if (a < 0 && b > 0) m.tri([a, line(a), z], [b, line(b), z], [0, line(0), z], st.wall, .94);
    }
    m.box(0, H + rise * .42, z + sz * .05, .7, .7, .1, st.trim); (g || m).quad([-.22, H + rise * .42 - .22, z + sz * .11], [.22, H + rise * .42 - .22, z + sz * .11], [.22, H + rise * .42 + .22, z + sz * .11], [-.22, H + rise * .42 + .22, z + sz * .11], WARM_HOT, .8);
  }
  // Telhado de duas águas: neve grossa por cima, madeira escura por baixo, testeiras e beirais visíveis.
  const zr = d + ov + (floors > 1 ? .16 : 0), th = .34;
  for (const s of [-1, 1]) {
    const e = [s * (w + ov), H - .25], r = [0, R];
    const rows = 4;
    for (let j = 0; j < rows; j++) {
      const t0 = j / rows, t1 = (j + 1) / rows, x0 = e[0] + (r[0] - e[0]) * t0, x1 = e[0] + (r[0] - e[0]) * t1, y0 = e[1] + (r[1] - e[1]) * t0, y1 = e[1] + (r[1] - e[1]) * t1;
      const q = s > 0 ? [[x0, y0, -zr], [x0, y0, zr], [x1, y1, zr], [x1, y1, -zr]] : [[x0, y0, zr], [x0, y0, -zr], [x1, y1, -zr], [x1, y1, zr]];
      m.quad(...q, j % 2 ? 0xe9eff6 : SNOW, .9 + .1 * j / rows);
      m.quad([x0, y0 - th, -zr], [x0, y0 - th, zr], [x1, y1 - th, zr], [x1, y1 - th, -zr], DARK, .8);
    }
    m.quad([e[0], e[1], -zr], [e[0], e[1], zr], [e[0], e[1] - th * .45, zr], [e[0], e[1] - th * .45, -zr], SNOW_SHADE, 1);
    m.quad([e[0], e[1] - th * .45, -zr], [e[0], e[1] - th * .45, zr], [e[0], e[1] - th, zr], [e[0], e[1] - th, -zr], 0x4a3a32, 1);
    // Fiada de telhas escuras aparecendo sob a neve, logo acima do beiral.
    { const k = .16, x0 = e[0] + (r[0] - e[0]) * .02, y0 = e[1] + (r[1] - e[1]) * .02 + .02, x1 = e[0] + (r[0] - e[0]) * k, y1 = e[1] + (r[1] - e[1]) * k + .02;
      for (let i = 0; i < 10; i++) { const za = -zr + 2 * zr * i / 10, zb = -zr + 2 * zr * (i + 1) / 10, bite = .35 + .5 * hash(seed * 13 + i + (s > 0 ? 50 : 0));
        m.quad([x0, y0, za], [x0, y0, zb], [x0 + (x1 - x0) * bite, y0 + (y1 - y0) * bite, zb], [x0 + (x1 - x0) * bite, y0 + (y1 - y0) * bite, za], i % 2 ? 0x45404a : 0x3b3640, 1); } }
    for (const sz of [-1, 1]) m.quad([e[0], e[1], sz * zr], [0, R, sz * zr], [0, R - th, sz * zr], [e[0], e[1] - th, sz * zr], DARK, 1);
    // Pingentes de gelo no beiral (alturas variadas).
    for (let i = 0; i < 9; i++) { const z = -zr + .4 + (2 * zr - .8) * i / 8, len = .25 + .55 * hash(seed * 31 + i * 5 + (s > 0 ? 3 : 0)); m.tube([e[0] * .99, e[1] - th, z], [e[0] * .99, e[1] - th - len, z], .055, 0, ICE, 4); }
  }
  m.box(0, R + .02, 0, .5, .18, 2 * zr, SNOW);
  // Chaminé de pedra com capa de neve.
  const cx = (seed % 2 ? 1 : -1) * w * .48, cz = -d * .35, top = R + .9;
  m.box(cx, (H + top) / 2, cz, .8, top - H, .8, STONE); m.box(cx, top + .06, cz, 1, .14, 1, STONE_D); m.box(cx, top + .16, cz, .86, .08, .86, SNOW);
  // Porta com moldura, degrau, alpendre com neve e lanterna.
  m.box(0, 1.4, d + .06, 1.4, 2.3, .12, st.trim); m.box(0, 1.35, d + .1, 1.1, 2.1, .08, 0x4b2f20);
  m.box(.36, 1.3, d + .16, .1, .1, .06, 0xd6a96f); m.box(0, .22, d + .55, 1.8, .3, .9, STONE);
  for (const s of [-1, 1]) m.quad([0, 3.05, d + .1], [0, 3.05, d + 1.1], [s * 1.1, 2.6, d + 1.1], [s * 1.1, 2.6, d + .1], SNOW, .95);
  m.box(1.05, 2.25, d + .3, .26, .34, .26, DARK); (g || m).box(1.05, 2.25, d + .3, .18, .26, .3, WARM_HOT);
  if (inn) {
    // Alpendre largo com dois postes e uma placa pendurada.
    for (const s of [-1, 1]) m.tube([s * 1.9, .35, d + 2.1], [s * 1.9, 3.1, d + 2.1], .12, .1, DARK, 6);
    for (const s of [-1, 1]) m.quad([0, 3.55, d + .1], [0, 3.55, d + 2.5], [s * 2.4, 3.0, d + 2.5], [s * 2.4, 3.0, d + .1], SNOW, .93);
    m.tube([-w - .1, 3.9, d - .6], [-w - 1.3, 3.9, d - .6], .06, .06, DARK, 4); m.box(-w - .95, 3.35, d - .6, .9, .7, .08, 0x6b4a2a);
    m.box(-w - .95, 3.35, d - .55, .5, .3, .06, 0xd6a96f);
  }
  // Neve acumulada junto às paredes e lenha empilhada num dos lados.
  m.box(0, .42, -d - .45, 2 * w + .6, .2, .55, SNOW, .95); for (const sx of [-1, 1]) m.box(sx * (w + .45), .42, 0, .55, .2, 2 * d, SNOW, .95);
  if (seed % 3 !== 1) {
    const sx = seed % 2 ? -1 : 1;
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) m.tube([sx * (w + .55), .58 + row * .28, -d * .7 + i * .3], [sx * (w + 1.15), .58 + row * .28, -d * .7 + i * .3], .13, .13, i % 2 ? 0x7a5a3c : 0x8d6a48, 5);
    m.box(sx * (w + .85), 1.5, -d * .7 + .75, .8, .1, 2.1, SNOW);
  }
  return [cx, top + .25, cz];
}

/** Lanterna de rua: poste de ferro, caixa de vidro quente, chapéu com neve. */
function streetLantern(m, g, x, y, z) {
  m.tube([x, y, z], [x, y + 2.9, z], .09, .07, 0x2b2b30, 6); m.box(x, y + .15, z, .4, .3, .4, STONE_D);
  m.box(x, y + 3.05, z, .48, .08, .48, 0x2b2b30); (g || m).box(x, y + 3.35, z, .34, .5, .34, WARM_HOT);
  m.tube([x, y + 3.6, z], [x, y + 3.95, z], .38, .02, 0x2b2b30, 4, Math.PI / 4); m.tube([x, y + 3.72, z], [x, y + 3.95, z], .3, .02, SNOW, 4, Math.PI / 4);
}

/** Barraca de feira: balcão, toldo listrado com neve, mercadorias e caixotes. */
function stall(m, g, k) {
  const colors = [[0x9a3b32, 0xe6dccb], [0x2f5d62, 0xe6dccb], [0x6b4a7a, 0xe6dccb]][k % 3];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.tube([sx * 1.3, 0, sz * .85], [sx * 1.3, sz > 0 ? 2.35 : 2.05, sz * .85], .07, .07, DARK, 5);
  m.box(0, .5, .55, 2.6, 1, .8, 0x6b4a2a); m.box(0, 1.03, .6, 2.8, .08, 1, 0x8d6a48);
  for (let i = 0; i < 6; i++) { const a = -1.6 + i * .533, b = a + .533; m.quad([a, 2.5, 1.35], [b, 2.5, 1.35], [b, 2.1, -1.1], [a, 2.1, -1.1], colors[i % 2], 1); }
  m.quad([-1.6, 2.53, 1.35], [1.6, 2.53, 1.35], [1.6, 2.36, .3], [-1.6, 2.36, .3], SNOW, .97);
  for (let i = 0; i < 5; i++) m.box(-1 + i * .5, 1.17, .6, .34, .2, .34, [0xb53a2e, 0xd59a3c, 0x7b8f9e, 0x9c6b3c, 0xc9b38a][(i + k) % 5]);
  m.box(1.9, .35, -.3, .7, .7, .7, 0x8d6a48); m.box(1.9, .74, -.3, .74, .08, .74, SNOW);
  m.tube([-2, 0, -.4], [-2, .9, -.4], .38, .38, 0x6b4a2a, 8); m.tube([-2, .9, -.4], [-2, .96, -.4], .38, .3, SNOW, 8);
  (g || m).box(0, 2.0, 1.25, .22, .3, .22, WARM_HOT);
}

/** Poço da praça: anel de pedra, água escura congelada, telhadinho com neve. */
function well(m) {
  m.tube([0, -.2, 0], [0, .95, 0], 1.05, 1.0, STONE, 12); m.tube([0, .95, 0], [0, 1.0, 0], .82, .82, 0x1d2a36, 12);
  m.tube([0, .96, 0], [0, 1.05, 0], 1.08, 1.0, SNOW, 12);
  for (const s of [-1, 1]) m.tube([s * .95, .9, 0], [s * .95, 2.9, 0], .08, .08, DARK, 5);
  m.tube([-1.05, 2.4, 0], [1.05, 2.4, 0], .07, .07, DARK, 5); m.tube([0, 2.4, 0], [0, 1.5, 0], .02, .02, 0x8a7a60, 3); m.box(0, 1.4, 0, .3, .3, .3, 0x6b4a2a);
  for (const s of [-1, 1]) m.quad([0, 3.4, -.8], [0, 3.4, .8], [s * 1.35, 2.75, .8], [s * 1.35, 2.75, -.8], SNOW, .95);
}

/** Pinheiro enfeitado da praça (camadas de cone com neve e luzinhas quentes). */
function festiveTree(m, g) {
  m.tube([0, 0, 0], [0, 1.2, 0], .3, .26, 0x4a3426, 6);
  for (let i = 0; i < 5; i++) {
    const y = 1 + i * 1.25, r = 2.6 - i * .45;
    m.tube([0, y, 0], [0, y + 1.9, 0], r, .05, i % 2 ? 0x1e3a2c : 0x24452f, 9, i);
    m.tube([0, y + 1.1, 0], [0, y + 1.9, 0], r * .44, .05, SNOW, 9, i);
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + i * .5, rr = r * .78; (g || m).box(Math.cos(a) * rr, y + .45, Math.sin(a) * rr, .16, .16, .16, k % 3 ? WARM_HOT : 0xff8a6a); }
  }
  (g || m).box(0, 7.95, 0, .36, .36, .36, 0xffe7a8);
}

/** Portão: dois pilares de pedra, arco, flâmulas e muretas curtas com neve. */
function gate(m, g) {
  for (const s of [-1, 1]) {
    m.box(s * 3.6, 2.2, 0, 1.3, 5.4, 1.3, STONE); m.box(s * 3.6, 5.0, 0, 1.6, .25, 1.6, STONE_D); m.box(s * 3.6, 5.2, 0, 1.4, .2, 1.4, SNOW);
    m.box(s * 3.6, -.6, 0, 1.6, 1.2, 1.6, STONE_D);
    m.quad([s * 3.6 - .5, 4.4, .7], [s * 3.6 + .5, 4.4, .7], [s * 3.6 + .5, 1.6, .7], [s * 3.6 - .5, 1.6, .7], 0x2c3f6b, 1);
    m.tri([s * 3.6 - .5, 1.6, .7], [s * 3.6 + .5, 1.6, .7], [s * 3.6, 1.1, .7], 0x2c3f6b, 1);
    m.box(s * 3.6, 3.4, .74, .24, .24, .04, 0xd6a96f);
    for (let i = 0; i < 3; i++) { const x = s * (5.2 + i * 1.5); m.box(x, .4, 0, 1.55, 1.6, .8, i % 2 ? STONE : 0x87817a); m.box(x, 1.28, 0, 1.6, .16, .9, SNOW); }
    (g || m).box(s * 3.6, 5.75, 0, .3, .4, .3, WARM_HOT); m.box(s * 3.6, 5.45, 0, .45, .1, .45, 0x2b2b30);
  }
  const arc = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; arc.push([Math.cos(a) * 3.6, 4.9 + Math.sin(a) * 1.4, 0]); }
  m.rib(arc, .32, STONE, 6);
  m.box(0, 6.0, .1, 2.6, .6, .12, 0x6b4a2a); m.box(0, 6.0, .18, 2.2, .3, .04, 0xd6a96f);
}

/**
 * Monta a vila inteira. height(x,z) devolve o chão do mundo. Retorna {solid: geometria da alvenaria (mundo),
 * glow: geometria das luzes quentes (mundo), chimneys: [[x,y,z]...]}.
 */
export function buildInvernalia(T, batch, height) {
  const m = batch(T), g = batch(T), chimneys = [];
  const Y = (x, z) => height(x, z);
  const houses = [...TOWN_HOUSES.map((h, i) => ({ ...h, seed: i + 3 })), { ...TOWN_INN, floors: 2, style: 1, seed: 2, inn: true }];
  for (const h of houses) {
    const y = Y(h.x, h.z), M = placed(m, h.x, y, h.z, h.yaw), G = placed(g, h.x, y, h.z, h.yaw);
    const c = nordicHouse(M, G, h), co = Math.cos(h.yaw), si = Math.sin(h.yaw);
    chimneys.push([h.x + c[0] * co + c[2] * si, y + c[1], h.z - c[0] * si + c[2] * co]);
  }
  // Praça calçada (pedras com neve nas juntas) e a rua que atravessa a vila.
  const pave = (x, z, a, w, d, k) => {
    const n = hash(k), y = Y(x, z) - .055, c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c + v * s, y, z - u * s + v * c];
    const tone = n > .9 ? 0xa7a29a : n > .62 ? 0x8a857f : n > .3 ? 0x7d7872 : 0x928c85;
    m.quad(P(-w, -d), P(w, -d), P(w, d), P(-w, d), tone, .94 + .1 * hash(k + 9));
  };
  {
    const y = Y(TOWN.x, TOWN.z) - .1, base = placed(m, TOWN.x, y, TOWN.z, 0);
    base.tube([0, -.05, 0], [0, 0, 0], 14.2, 14.2, 0x5d5853, 28);
    let k = 0;
    for (let r = 1.2; r < 14; r += 1.05) {
      const n = Math.max(6, Math.round(2 * Math.PI * r / 1.1));
      for (let i = 0; i < n; i++) { const a = (i + (r * 3 % 1)) * 2 * Math.PI / n; pave(TOWN.x + Math.cos(a) * r, TOWN.z + Math.sin(a) * r, -a, .42, .46, k++); }
    }
    const yaw = Math.atan2(TOWN_DIR.x, TOWN_DIR.z);
    for (let v = -40; v <= 40; v += .95) {
      if (Math.abs(v) < 13.6) continue;
      for (let u = -2.4; u <= 2.41; u += .96) { const p = townAt(u, v); pave(p.x, p.z, yaw, .42, .41, k++); }
    }
  }
  // Portões, barracas, lanternas, poço, pinheiro enfeitado.
  for (const p of TOWN_GATES) gate(placed(m, p.x, Y(p.x, p.z), p.z, p.yaw), placed(g, p.x, Y(p.x, p.z), p.z, p.yaw));
  TOWN_STALLS.forEach((s, i) => stall(placed(m, s.x, Y(s.x, s.z), s.z, s.yaw), placed(g, s.x, Y(s.x, s.z), s.z, s.yaw), i));
  for (const l of TOWN_LANTERNS) streetLantern(m, g, l.x, Y(l.x, l.z), l.z);
  well(placed(m, TOWN_WELL.x, Y(TOWN_WELL.x, TOWN_WELL.z), TOWN_WELL.z, 0));
  { const t = TOWN_TREE; festiveTree(placed(m, t.x, Y(t.x, t.z), t.z, 0), placed(g, t.x, Y(t.x, t.z), t.z, 0)); }
  // Lago: pedras na margem, píer de tábuas e juncos congelados.
  {
    const L = TOWN_POND, y = Y(L.x, L.z);
    for (let i = 0; i < 26; i++) { const a = i * 2 * Math.PI / 26, r = L.r + .5 + hash(i) * .5, s = .5 + hash(i + 40) * .5; placed(m, L.x + Math.cos(a) * r, y, L.z + Math.sin(a) * r, a).box(0, s * .25, 0, s * 1.3, s * .7, s, hash(i + 7) > .6 ? SNOW_SHADE : STONE); }
    const dir = Math.atan2(TOWN.x - L.x, TOWN.z - L.z) + Math.PI, P = placed(m, L.x + Math.sin(dir) * (L.r - 1.5), y, L.z + Math.cos(dir) * (L.r - 1.5), dir);
    for (let i = 0; i < 9; i++) P.box(0, .32, -1.6 + i * .55, 1.8, .1, .48, i % 2 ? 0x7a5a3c : 0x6b4a2a);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.tube([s * .85, -.4, -1.4 + i * 1.8], [s * .85, .55, -1.4 + i * 1.8], .09, .09, DARK, 5);
    P.box(0, .4, .8, 1.8, .06, 3.6, SNOW, .9);
    for (let i = 0; i < 14; i++) { const a = 2.2 + i * .19, r = L.r - .4; const x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r; m.tube([x, y, z], [x + .1, y + .9 + hash(i) * .6, z], .03, .01, 0xa89a78, 3); }
  }
  // Caixotes, barris e trenós espalhados com cuidado (sempre encostados em paredes ou barracas).
  for (const [u, v, k] of [[-11, -12, 0], [-11, -20, 1], [-12, 20, 2], [20, -8, 0], [-19, 5.5, 1]]) {
    const p = townAt(u, v), M = placed(m, p.x, Y(p.x, p.z), p.z, hash(k + u) * 6);
    if (k === 0) { M.box(0, .35, 0, .7, .7, .7, 0x8d6a48); M.box(.75, .3, .1, .6, .6, .6, 0x7a5a3c); M.box(0, .74, 0, .74, .08, .74, SNOW); }
    else if (k === 1) { M.tube([0, 0, 0], [0, .95, 0], .4, .4, 0x6b4a2a, 8); M.tube([0, .95, 0], [0, 1, 0], .4, .32, SNOW, 8); }
    else { M.box(0, .25, 0, 1, .1, 2, 0x8d6a48); for (const s of [-1, 1]) M.rib([[s * .45, .05, -1], [s * .45, .05, .8], [s * .45, .4, 1.15]], .05, DARK, 4); }
  }
  return { solid: m.geometry(), glow: g.geometry(), chimneys };
}

/**
 * Fumaça das chaminés: um único Points com idade por partícula (sobe devagar, abre e some). O vento empurra tudo para
 * o mesmo lado, como num fim de tarde calmo de inverno.
 */
export function chimneySmoke(T, chimneys, low = false) {
  const per = low ? 7 : 12, n = chimneys.length * per, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  chimneys.forEach((c, i) => { for (let k = 0; k < per; k++) { const j = i * per + k; pos.set(c, j * 3); seed[j] = (k + hash(i * 17 + k) * .8) / per; } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 1));
  const uniforms = { clock: { value: 0 }, pixels: { value: 600 }, tint: { value: new T.Color(0xd9dee6) }, fade: { value: 1 } };
  const mat = new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `uniform float clock,pixels;attribute float seed;varying float alpha;void main(){float age=fract(seed+clock*.055);
      vec3 p=position+vec3(age*age*5.5+sin(seed*40.+clock*.4)*.3,age*9.,age*age*2.2);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(pixels*(.9+age*3.6)/max(1.,-mv.z),1.,90.);alpha=smoothstep(0.,.12,age)*(1.-age)*(1.-smoothstep(160.,420.,-mv.z));}`,
    fragmentShader: `uniform vec3 tint;uniform float fade;varying float alpha;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.12,.5,d))*alpha*.30*fade;if(a<.004)discard;gl_FragColor=vec4(tint,a);}`
  });
  const mesh = new T.Points(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'Fumaça das chaminés';
  return { mesh, update(t, size, nightK = 0) { uniforms.clock.value = t; uniforms.pixels.value = size; uniforms.tint.value.setRGB(.85 - .45 * nightK, .87 - .43 * nightK, .9 - .36 * nightK); } };
}
