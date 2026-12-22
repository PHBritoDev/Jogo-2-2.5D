/**
 * Mod 465 (N2) — o cenário das MEMÓRIAS dos Bispos (textos e ritmo em memorias-flow.js).
 *
 * Um pedaço de chão recortado do escuro, com a cor quase apagada: só o que importava para o Bispo ainda tem cor (o fogo, o
 * pão, a flor do portão). A gente está parada no instante e só se mexe quando o herói chega perto. No fim a virada corre
 * pelo chão e troca a matéria de tudo: ouro, cinza, gelo, papel. Na memória da Ganância ela corre ao contrário e a cor volta.
 *
 * A arquitetura é geometria pintada por vértice (uma chamada de desenho por cena); as pessoas são os moradores do jogo.
 * Devolve a mesma interface das arenas das dimensões: { group, env, refs, update, dispose }.
 */
import { MEMORIAS, criaRoteiro } from './memorias-flow.js';
import { nordicHouse, placed } from './invernalia-art3d.js';

const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const RAIO = 21;                               // chão caminhável
export const MEMORIA_LUGAR = Object.freeze({ x: 1200, z: 900, y: -2000, raio: RAIO });

/* ---------- Geometria pintada ---------- */
export function criaLote(THREE) {
  const pos = [], col = [], viva = [], c = new THREE.Color(); let V = 0, T = null;
  const put = p => { const q = T ? T(p) : p; pos.push(q[0], q[1], q[2]); };
  const cor = (t, l) => { c.setHex(t); for (let i = 0; i < 3; i++) { col.push(c.r * l, c.g * l, c.b * l); viva.push(V); } };
  const m = {
    tri(a, b, d, t, l = 1) { put(a); put(b); put(d); cor(t, l); },
    quad(a, b, d, e, t, l = 1) { m.tri(a, b, d, t, l); m.tri(a, d, e, t, l); },
    /** Cano entre dois pontos (r no começo, r2 no fim), com tampa no fim. */
    tube(a, b, r, r2, t, n = 6, ph = 0) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, w = d.map(v => v / L), k = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      let u = [w[1] * k[2] - w[2] * k[1], w[2] * k[0] - w[0] * k[2], w[0] * k[1] - w[1] * k[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const P = (o, rr, i) => { const an = ph + i / n * Math.PI * 2, cs = Math.cos(an) * rr, sn = Math.sin(an) * rr; return [o[0] + u[0] * cs + v[0] * sn, o[1] + u[1] * cs + v[1] * sn, o[2] + u[2] * cs + v[2] * sn]; };
      for (let i = 0; i < n; i++) { const l = .82 + .3 * ((i * 7) % 5) / 5; m.quad(P(a, r, i), P(a, r, i + 1), P(b, r2, i + 1), P(b, r2, i), t, l); if (r2 > .001) m.tri(b, P(b, r2, i), P(b, r2, i + 1), t, 1.08); }
    },
    rib(pts, r, t, n = 5) { for (let i = 1; i < pts.length; i++) m.tube(pts[i - 1], pts[i], r, r, t, n); },
    box(x, y, z, w, h, d, t, l = 1) { placed(m, 0, 0, 0).box(x, y, z, w, h, d, t, l); },
    /** Bola achatada de poucas faces (saco, pedra, pão). */
    bola(x, y, z, rx, ry, rz, t, n = 7, k = 4, l = 1) {
      if (rx >= .12) { n = Math.max(n, 11); k = Math.max(k, 6); }
      const P = (i, j) => { const a = i / n * Math.PI * 2 + (rx < .12 ? (j % 2) * .3 : 0), e = -Math.PI / 2 + j / k * Math.PI; return [x + Math.cos(a) * Math.cos(e) * rx, y + Math.sin(e) * ry, z + Math.sin(a) * Math.cos(e) * rz]; };
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), t, l * (.72 + .36 * (j + 1) / k) * (.95 + .1 * ((i * 3 + j) % 4) / 4));
    },
    /** Desenha em outro lugar e girado: em(x, y, z, giro, () => …). */
    em(x, y, z, yaw, fn) { const old = T, s = Math.sin(yaw), k = Math.cos(yaw); T = p => { const q = [x + p[0] * k + p[2] * s, y + p[1], z - p[0] * s + p[2] * k]; return old ? old(q) : q; }; fn(); T = old; },
    /** Tudo o que for desenhado dentro mantém a cor viva na memória (0–1). */
    vivo(v, fn) { const old = V; V = v; fn(); V = old; },
    malha(mat) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('viva', new THREE.Float32BufferAttribute(viva, 1));
      g.setAttribute('normal', new THREE.BufferAttribute(normaisVincadas(pos), 3)); const o = new THREE.Mesh(g, mat); o.frustumCulled = false; return o;
    },
    /** Morro com vincos (raio r, altura h). */
    morro(x, y, z, r, h, t, seed = 1) {
      const n = 26, k = 6, P = (i, j) => { const a = (i % n) / n * 6.283, q = j / k, c = 1 + .16 * Math.sin(a * 3 + seed) + .11 * Math.sin(a * 7 + seed * 2.3 + q * 2) + .06 * Math.sin(a * 13 + seed), R = r * (1 - q) ** 1.25 * c; return [x + Math.cos(a) * R, y + h * q * (1 + .06 * Math.sin(a * 5 + seed)), z + Math.sin(a) * R]; };
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), t, .82 + .3 * j / k + .1 * Math.sin(i * 2.7));
    },
    get tris() { return pos.length / 9; }
  };
  return m;
}

/** Normal por vértice: média das faces vizinhas que dobram menos de ~42°. */
function normaisVincadas(pos) {
  const n = pos.length / 9, F = new Float32Array(n * 3), M = new Map(), out = new Float32Array(pos.length), K = i => Math.round(pos[i] * 500) + ',' + Math.round(pos[i + 1] * 500) + ',' + Math.round(pos[i + 2] * 500);
  for (let f = 0; f < n; f++) { const o = f * 9, ax = pos[o + 3] - pos[o], ay = pos[o + 4] - pos[o + 1], az = pos[o + 5] - pos[o + 2], bx = pos[o + 6] - pos[o], by = pos[o + 7] - pos[o + 1], bz = pos[o + 8] - pos[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; F[f * 3] = x / l; F[f * 3 + 1] = y / l; F[f * 3 + 2] = z / l; for (let v = 0; v < 3; v++) { const k = K(o + v * 3); let a = M.get(k); if (!a) M.set(k, a = []); a.push(f); } }
  for (let f = 0; f < n; f++) for (let v = 0; v < 3; v++) { const o = f * 9 + v * 3, x = F[f * 3], y = F[f * 3 + 1], z = F[f * 3 + 2]; let X = 0, Y = 0, Z = 0; for (const q of M.get(K(o))) { const a = F[q * 3], b = F[q * 3 + 1], c = F[q * 3 + 2]; if (a * x + b * y + c * z > .74) { X += a; Y += b; Z += c; } } const l = Math.hypot(X, Y, Z) || 1; out[o] = X / l; out[o + 1] = Y / l; out[o + 2] = Z / l; }
  return out;
}

/* ---------- Peças que se repetem ---------- */
const MAD = 0x6b4a2e, MAD2 = 0x4c3422, PEDRA = 0x6f6a62, PANO = 0xb9a67e, TRIGO = 0xe0a92e, PAO = 0xd08a3c, PAPEL = 0xf1e6cb;
function saco(m, x, z, k = 1, y = 0) { const g = (x * 7 + z * 13) % 6.28, A = [[0, .22], [.05, .31], [.2, .345], [.38, .31], [.52, .2], [.6, .085], [.64, .08], [.72, .15]]; for (let j = 1; j < A.length; j++) for (let i = 0; i < 14; i++) { const P = (q, e) => { const a = q / 14 * 6.283 + g, w = 1 + (e === A[7] || e === A[5] ? .16 : .05) * Math.sin(a * 5 + g); return [x + Math.cos(a) * e[1] * k * w, y + e[0] * k, z + Math.sin(a) * e[1] * k * w * .84]; }; m.quad(P(i, A[j - 1]), P(i, A[j]), P(i + 1, A[j]), P(i + 1, A[j - 1]), PANO, .72 + .36 * A[j][0] / .72); } m.tube([x, y + .59 * k, z], [x, y + .645 * k, z], .1 * k, .1 * k, MAD2, 10); }
function feixe(m, x, z, y = 0, giro = 0) { m.em(x, y, z, giro, () => m.vivo(.8, () => { for (let i = 0; i < 9; i++) { const a = i * .7, r = .06 + (i % 3) * .04; m.tube([Math.cos(a) * r * .6, 0, Math.sin(a) * r * .6], [Math.cos(a) * r * 2.6, .62 + (i % 3) * .05, Math.sin(a) * r * 2.6], .018, .012, 0xcf9a34, 4); m.bola(Math.cos(a) * r * 2.8, .72 + (i % 3) * .05, Math.sin(a) * r * 2.8, .035, .1, .035, TRIGO, 5, 3); } m.tube([0, .28, 0], [0, .33, 0], .12, .12, MAD2, 7); })); }
function pao(m, x, y, z, giro = 0) { m.em(x, y, z, giro, () => m.vivo(1, () => { m.bola(0, .07, 0, .2, .1, .12, PAO, 9, 4, 1.15); for (const k of [-.08, 0, .08]) m.box(k, .165, 0, .018, .012, .13, 0xf0c98a); })); }
function mesa(m, x, z, w = 1.6, d = .8, giro = 0, t = MAD) { m.em(x, 0, z, giro, () => { m.box(0, .8, 0, w, .08, d, t, 1.1); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (w / 2 - .1), .4, b * (d / 2 - .1), .09, .8, .09, MAD2); m.box(0, .3, 0, w - .2, .06, .06, MAD2); }); }
function vela(m, x, y, z) { m.tube([x, y, z], [x, y + .16, z], .035, .03, 0xe8dcc0, 6); m.vivo(1, () => m.bola(x, y + .22, z, .025, .06, .025, 0xffc860, 5, 4, 1.7)); }
function pedra(m, x, z, k, r) { m.bola(x, k * .3, z, k * (.8 + r() * .4), k * (.5 + r() * .3), k * (.8 + r() * .4), PEDRA, 6, 4, .8 + r() * .35); }
function arvoreSeca(m, x, z, h, r) {
  const galho = (a, d, L, w, n) => { const b = [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; m.tube(a, b, w, w * .62, 0x4a3b30, 5); if (!n) return; for (let i = 0; i < 2 + (n > 1 ? 1 : 0); i++) { const an = r() * 6.28, q = [d[0] + Math.cos(an) * .75, d[1] * .8 + .12, d[2] + Math.sin(an) * .75], l = Math.hypot(...q); galho(b, q.map(v => v / l), L * (.6 + r() * .2), w * .58, n - 1); } };
  galho([x, -.1, z], [r() * .16 - .08, 1, r() * .16 - .08], h * .42, h * .042, 3);
}
/** Casa simples de parede e telhado de duas águas; frente em +z. */
function casa(m, x, z, giro, { w = 4, d = 3.6, h = 2.7, parede = 0xa9957a, telha = 0x6e4433, luz = 0, pedraAte = 0, porta = true } = {}) {
  m.em(x, 0, z, giro, () => {
    const W = w / 2, D = d / 2, n = 5, top = h + w * .42;
    for (let i = 0; i < n; i++) { const a = h * i / n, b = h * (i + 1) / n, t = b <= pedraAte ? PEDRA : parede, l = .9 + .12 * ((i * 5) % 3) / 2; m.quad([-W, a, D], [W, a, D], [W, b, D], [-W, b, D], t, l); m.quad([W, a, -D], [-W, a, -D], [-W, b, -D], [W, b, -D], t, l * .9); m.quad([W, a, D], [W, a, -D], [W, b, -D], [W, b, D], t, l * .92); m.quad([-W, a, -D], [-W, a, D], [-W, b, D], [-W, b, -D], t, l * .92); }
    for (const s of [1, -1]) { const e = s * D; s > 0 ? m.tri([-W, h, e], [W, h, e], [0, top, e], parede, .95) : m.tri([W, h, e], [-W, h, e], [0, top, e], parede, .85); }
    const ab = .45, k = 7; for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const p = q => [s * (W + ab) * (1 - q), h - ab * .84 + (top + .12 - h + ab * .84) * q, 0], a = p(i / k), b = p((i + 1) / k), l = .84 + .3 * ((i * 3) % 4) / 4, y = .05; const A = [a[0], a[1] + y, D + ab], B = [a[0], a[1] + y, -D - ab], C = [b[0], b[1] + y, -D - ab], E = [b[0], b[1] + y, D + ab]; s > 0 ? m.quad(A, B, C, E, telha, l) : m.quad(B, A, E, C, telha, l); s > 0 ? m.quad(E, C, B, A, MAD2, .6) : m.quad(C, E, A, B, MAD2, .6); }
    for (const a of [-W, W]) for (const b of [-D, D]) m.box(a, h / 2, b, .2, h, .2, MAD2);
    m.box(0, h - .05, D + .02, w, .16, .1, MAD2);
    if (porta) { m.box(-w * .18, .98, D + .03, .95, 1.96, .1, MAD); m.box(-w * .18, 2.02, D + .06, 1.2, .14, .14, MAD2); m.box(-w * .18 + .34, .95, D + .1, .06, .06, .06, 0x2a2622); }
    m.box(w * .26, 1.5, D + .04, .86, .86, .08, MAD2); const v = () => m.box(w * .26, 1.5, D + .07, .68, .68, .06, luz || 0x23262c, luz ? 1.5 : 1); luz ? m.vivo(1, v) : v(); m.box(w * .26, 1.5, D + .11, .05, .68, .03, MAD2); m.box(w * .26, 1.5, D + .11, .68, .05, .03, MAD2);
  });
}
function roda(m, x, y, z, r) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; m.tube([x, y + Math.sin(a) * r, z + Math.cos(a) * r], [x, y + Math.sin(b) * r, z + Math.cos(b) * r], .055, .055, MAD2, 4); if (i % 2) m.tube([x, y, z], [x, y + Math.sin(a) * r, z + Math.cos(a) * r], .03, .03, MAD, 4); } m.bola(x, y, z, .1, .1, .1, MAD2, 6, 4); }
function carroca(m, x, z, giro, carga) { m.em(x, 0, z, giro, () => { m.box(0, .78, 0, 1.5, .1, 2.7, MAD); for (const s of [-1, 1]) { m.box(s * .74, 1.05, 0, .07, .46, 2.7, MAD, .9); roda(m, s * .88, .6, -.55, .6); m.tube([s * .42, .74, 1.3], [s * .42, .46, 3], .05, .04, MAD2, 5); } m.box(0, 1.05, -1.33, 1.5, .46, .07, MAD, .9); if (carga) carga(); }); }
/** Sino de bronze pendurado: boca para baixo em y. */
function sino(m, x, y, z, k) { const P = [[.62, 0], [.56, .1], [.44, .35], [.38, .7], [.3, .92], [.12, 1.02]]; m.vivo(.55, () => { for (let i = 1; i < P.length; i++) m.tube([x, y + P[i - 1][1] * k, z], [x, y + P[i][1] * k, z], P[i - 1][0] * k, P[i][0] * k, 0x9a6f35, 14); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = (i + 1) / 14 * 6.283; m.tri([x, y + .1 * k, z], [x + Math.cos(a) * .6 * k, y, z + Math.sin(a) * .6 * k], [x + Math.cos(b) * .6 * k, y, z + Math.sin(b) * .6 * k], 0x2c2016, .8); } }); m.tube([x, y + 1 * k, z], [x, y + 1.25 * k, z], .07 * k, .07 * k, MAD2, 6); }
function carta(m, x, y, z, giro, lacre = 0x9c2f2f) { m.em(x, y, z, giro, () => { m.box(0, .012, 0, .3, .02, .2, PAPEL); m.tri([-.15, .024, .1], [.15, .024, .1], [0, .025, -.02], 0xd8c9a4); m.vivo(1, () => m.bola(0, .03, -.01, .025, .012, .025, lacre, 6, 3)); }); }
function montaCartas(m, x, z, r0, n, r) { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * r0; carta(m, x + Math.cos(a) * d, Math.max(0, (1 - d / r0)) * r0 * .55 * r() + .01, z + Math.sin(a) * d, r() * 6, r() > .7 ? 0x3c5a7a : 0x9c2f2f); } }

/** O pedaço de chão: disco com beira irregular e pedra por baixo. cor(x,z) → [hex, luz], misturada de vértice em vértice. */
function chao(m, cor, r, raio = RAIO + 4) {
  const N = 144, K = 46, F = Array.from({ length: 6 }, () => r() * 6.28), beira = a => 1 + .05 * Math.sin(a * 3 + F[0]) + .035 * Math.sin(a * 7 + F[1]) + .025 * Math.sin(a * 13 + F[2]);
  const P = (i, j) => { const a = i / N * Math.PI * 2, q = j / K, R = raio * q * (1 + (beira(a) - 1) * q ** 4), x = Math.cos(a) * R, z = Math.sin(a) * R; return [x, (q > .9 ? -(((q - .9) * 10) ** 2) * (1.1 + .5 * Math.sin(a * 9 + F[3])) : 0) + .035 * Math.sin(x * 1.3 + F[4]) * Math.sin(z * 1.6 + F[5]) - .03, z]; };
  m.piso = { N, K, P, cor };
  let ant = Array.from({ length: N + 1 }, (_, i) => P(i, K)); for (let j = 1; j <= 7; j++) { const k = 1 - j * .1 - j * j * .004; const cur = Array.from({ length: N + 1 }, (_, i) => { const a = (i % N) / N * 6.283, p = P(i, K), s = k * (1 + .045 * Math.sin(a * 11 + j * 2) + .03 * Math.sin(a * 23 + j)); return [p[0] * s, -1.2 - j * 1.5 - .7 * Math.sin(a * 5 + j) - .5 * Math.sin(a * 17), p[2] * s]; }); for (let i = 0; i < N; i++) m.quad(ant[i], ant[i + 1], cur[i + 1], cur[i], 0x57493d, .9 - j * .085); ant = cur; }
}
/** Malha do chão com normais e cores suaves. */
function malhaDoPiso(THREE, { N, K, P, cor }, mat) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) { const p = P(i % N, j); pos.push(...p); let R = 0, G = 0, B = 0; for (const [dx, dz] of [[0, 0], [.35, .1], [-.35, -.1], [.1, -.35], [-.1, .35]]) { const [t, l] = cor(p[0] + dx, p[2] + dz); c.setHex(t); R += c.r * l; G += c.g * l; B += c.b * l; } col.push(R / 5, G / 5, B / 5); if (i < N && j < K) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.receiveShadow = true; return o;
}
const faixa = (x, z, pts) => { let best = 99; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return best; };

/* ---------- As cinco lembranças ---------- */
const olha = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const p = (sex, x, z, yaw, o = {}) => ({ sex, x, z, yaw, ...o });
const FALA = 'Talk_with_Hands_Open', OUVE = 'Listening_Gesture', CONTA = 'Stand_and_Chat', PEGA = 'Collect_Object', OLHA = 'Short_Breathe_and_Look_Around';

const CENAS = {
  vhazrael: {
    onda: { cor: 0xf0b030, borda: 0xffd873, brilho: .1, metal: .8 }, cam: { de: [-4, 1.9, -1.8], ate: [-5.4, 7.4, 12.5], olhaDe: [-1.4, 1.5, -9], olhaAte: [2.6, .8, -.5] }, env: { bg: 0x1d1712, fog: 0x2b221a, hemi: [0xf2dcb8, 0x5a4330, 1.15], sun: [0xffdca8, 1.5], luz: 0xffb45a, exp: 1.05, ceu: [0xa8683c, 0x221c26, 0x5e4034] }, sepia: 0xf0d6ac,
    pontos: [{ x: -7, z: 6.4, r: 3.4 }, { x: 6.4, z: .2, r: 3.6 }, { x: -1.6, z: -8, r: 3.4 }],
    solidos: [[-7.2, 3.8, .95], [7.6, -2.6, 1.7], [9.9, -4, 1.2], [-2, -10.6, 1.2], [-3.4, -10.6, .7], [-13, 0, 3], [13.5, 8, 3], [-7, -15.5, 3.2], [-1, -16, 3.2], [5, -15.5, 3.2]],
    gente: [
      p('woman', -8.4, 4.6, 1.4, { clip: PEGA, look: { variant: 'Mulher-Camponesa' } }), p('boy', -6.1, 4.9, -2.2, { clip: OUVE, look: { variant: 'Menino-Aprendiz' } }), p('girl', -9.3, 6.4, 1.6, { role: 'sit', look: { variant: 'Menina-Florzinha' } }),
      p('man', 5.7, -1.7, .1, { clip: FALA, quando: 1, look: { variant: 'Homem-Mercador' }, dono: true }), p('man', 5.6, .3, 3.1, { clip: OUVE, look: { variant: 'Homem-Lavrador' }, saco: true }),
      p('woman', 4.4, 1.9, 2.8, { clip: CONTA, look: { variant: 'Mulher-Pescadora' } }), p('man', 3.7, 3.4, 2.7, { look: { variant: 'Homem-Idoso' }, age: 'elder' }), p('girl', 2.7, 4.5, 2.5, { look: { variant: null, hairColor: 'castanho' } }), p('woman', 1.7, 5.6, 2.4, { look: { variant: 'Mulher-Idosa' }, age: 'elder' }),
      p('man', -2, -11.7, 0, { clip: OLHA, quando: 2, look: { variant: 'Homem-Mercador' }, dono: true })
    ],
    voz: { x: 1.4, y: 1.6, z: -10.8 },
    monta(m, r) {
      const trilha = [[0, 20], [-5, 9], [-2, 2], [5, 2], [0, -6], [-1, -9]];
      chao(m, (x, z) => { const t = faixa(x, z, trilha), g = Math.sin(x * 2.1 + z * 1.3) * Math.sin(z * 2.7 - x); return t < 1.6 ? [0x9a7c56, 1.05 + g * .06] : [g > .55 ? 0x6e573d : 0x86693f, .92 + g * .1]; }, r);
      // terra rachada e restolho: a colheita que não veio
      for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 6 + r() * 15; let x = Math.cos(a) * d, z = Math.sin(a) * d, an = r() * 6.28; if (faixa(x, z, trilha) < 2) continue; for (let k = 0; k < 3; k++) { const nx = x + Math.cos(an) * .8, nz = z + Math.sin(an) * .8; m.quad([x - .03, .012, z], [x + .03, .012, z + .03], [nx + .02, .012, nz], [nx - .02, .012, nz], 0x33261b, .8); x = nx; z = nz; an += r() * 1.6 - .8; } }
      for (let i = 0; i < 230; i++) { const a = r() * 6.28, d = 7 + r() * 15, x = Math.cos(a) * d, z = Math.sin(a) * d; if (faixa(x, z, trilha) < 2.4 || z < -9 && Math.abs(x) < 9) continue; const h = .25 + r() * .5, b = r() * .3 - .15; m.tube([x, 0, z], [x + b, h, z + r() * .2 - .1], .016, .008, 0x9b8250, 3); }
      casa(m, -13, 0, 1.45, { parede: 0xb39c7a }); casa(m, 13.5, 8, -2.1, { parede: 0xa88f70 });
      arvoreSeca(m, -14, 9.5, 5.4, r); arvoreSeca(m, 15.5, -1.5, 4.6, r); arvoreSeca(m, -11, -9, 4.2, r);
      // 1 — o caldeirão da casca
      m.em(-7.2, 0, 3.8, 0, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; m.tube([Math.cos(a) * .95, 0, Math.sin(a) * .95], [0, 2, 0], .045, .035, MAD2, 5); } m.tube([0, 1.95, 0], [0, 1.1, 0], .015, .015, 0x2a2622, 4); m.tube([0, .5, 0], [0, .66, 0], .3, .5, 0x2b2927, 10); m.tube([0, .66, 0], [0, 1.02, 0], .5, .44, 0x353230, 10); m.tube([0, 1, 0], [0, 1.03, 0], .4, .4, 0x59452f, 10); for (let i = 0; i < 6; i++) m.box(Math.cos(i * 2) * .22, 1.05, Math.sin(i * 2) * .22, .2, .03, .07, 0x7d6043, .9); m.vivo(1, () => { for (let i = 0; i < 7; i++) { const a = i * .9; m.tube([Math.cos(a) * .22, .1, Math.sin(a) * .22], [Math.cos(a) * .08, .38 + (i % 3) * .12, Math.sin(a) * .08], .09, .005, i % 2 ? 0xff7a1e : 0xffc04a, 5); } }); for (let i = 0; i < 5; i++) { const a = i * 1.257; m.tube([Math.cos(a) * .62, .07, Math.sin(a) * .62], [0, .1, 0], .07, .07, 0x3a2b20, 5); } });
      for (let i = 0; i < 9; i++) m.box(-8.8 + r() * .8, .04 + i * .015, 2.7 + r() * .7, .5, .03, .13, 0x7d6043, .8 + r() * .3);
      // 2 — a carroça do trigo que ele comprou
      carroca(m, 7.6, -2.6, .5, () => { for (let i = 0; i < 9; i++) saco(m, -.45 + (i % 3) * .45, -.95 + Math.floor(i / 3) * .75, .95, .82); for (let i = 0; i < 3; i++) saco(m, -.3 + i * .32, -.4, .9, 1.4); feixe(m, .35, .85, .85, 1); feixe(m, -.3, .95, .85, 2); });
      for (const [x, z] of [[9.6, -4.3], [10.3, -3.7], [9.9, -5]]) saco(m, x, z, 1.05); saco(m, 10, -4.3, 1, .62);
      // 3 — o celeiro aberto e a mesa do livro
      m.em(-1, 0, -16, 0, () => { const W = 7.4; for (let i = -7; i <= 7; i++) { const x = i * .98; if (Math.abs(x) < 2.6) continue; m.box(x, 2.1, 1.7, .92, 4.2, .1, 0x7b5636, .86 + .22 * ((i * i) % 5) / 5); } for (const x of [-7.3, -2.6, 2.6, 7.3]) m.box(x, 2.2, 1.75, .26, 4.4, .26, MAD2); m.box(0, 4.35, 1.75, W * 2 + .3, .28, .3, MAD2); for (let i = -7; i < 7; i++) { const a = i * W / 7, b = (i + 1) * W / 7, y = q => 4.4 + 3.45 * (1 - Math.abs(q) / W); for (const z of [1.72, 1.66]) m.quad([a + .02, 4.4, z], [b - .02, 4.4, z], [b - .02, y(b), z], [a + .02, y(a), z], 0x7b5636, .84 + .1 * (i & 1)); } m.box(0, 2.2, -3.2, W * 2, 4.4, .12, 0x4a3322, .8); for (const s of [-1, 1]) m.box(s * W, 2.2, -.7, .12, 4.4, 5, 0x5c402a, .9);
        for (const s of [-1, 1]) m.quad([s * 7.9, 4, 2.3], [0, 8, 2.3], [0, 8, -3.4], [s * 7.9, 4, -3.4], 0x5f3f2c, .9), m.quad([0, 8, 2.3], [s * 7.9, 4, 2.3], [s * 7.9, 4, -3.4], [0, 8, -3.4], 0x5f3f2c, .8);
        for (const s of [-1, 1]) m.em(s * 2.6, 0, 1.8, s * -1.15, () => m.box(s * 1.2, 2, 0, 2.4, 3.9, .1, MAD, .95)); 
        for (let i = 0; i < 15; i++) saco(m, -2.1 + (i % 5) * 1.02 + r() * .2, .3 + Math.floor(i / 10) * -.6, 1.1, Math.floor(i / 5) % 2 * .7); });
      mesa(m, -2, -10.6, 1.9, .9); m.em(-2.1, .86, -10.6, .08, () => m.vivo(.6, () => { m.box(-.24, .03, 0, .46, .05, .6, 0xe9dcbc); m.box(.24, .03, 0, .46, .05, .6, 0xe2d3b0); m.box(0, .01, 0, 1.02, .02, .68, 0x6d2f22); for (let i = 0; i < 6; i++) m.box(-.24, .058, -.22 + i * .08, .34, .004, .012, 0x3c2c1c); })); vela(m, -1.3, .84, -10.8); m.tube([-2.55, .84, -10.4], [-2.4, 1.14, -10.52], .008, .02, 0xd8d2c0, 4); saco(m, -3.4, -10.6, 1.1);
    }, brota: 'trigo'
  },

  vorgazhek: {
    onda: { cor: 0x8d8783, borda: 0xff6a2a, brilho: 0, metal: 0 }, cam: { de: [6, 2, -3.4], ate: [-3.4, 2.5, 3.2], olhaDe: [2, 2.6, -11], olhaAte: [-10.2, 1.1, .2] }, env: { bg: 0x100c0e, fog: 0x1c1416, hemi: [0xc9b7bd, 0x3a2a2a, 1.05], sun: [0xffb890, 1.15], luz: 0xff9a52, exp: 1.14, ceu: [0x5a2a24, 0x0f0d18, 0x2c1c26] }, sepia: 0xdcc3b6,
    pontos: [{ x: 5.8, z: 8, r: 3.4 }, { x: -7.2, z: 1.2, r: 3.5 }, { x: 2.2, z: -9, r: 3.3 }],
    solidos: [[13, 9, 3], [13, 1.5, 3], [-13.5, 10, 3], [-10.3, .4, 2.1], [-12.6, .4, 2.4], [2.2, -13.6, 3], [10.5, -8, 2.7], [-6.5, -13, 2.8]],
    gente: [
      p('man', 5, 5.7, .5, { clip: OLHA, quando: 0, look: { variant: 'Homem-Ferreiro' }, dono: true, sineta: true }), p('woman', 7.8, 6.6, -1.4, { clip: FALA, look: { variant: 'Mulher-Camponesa' } }), p('boy', 8.8, 7.8, -1.8, { look: { variant: 'Menino-Aprendiz' } }), p('man', 9, 5, -1.3, { look: { variant: 'Homem-Idoso' }, age: 'elder' }),
      p('woman', -10.2, .2, 1.5, { role: 'sit', assento: .62, look: { variant: 'Mulher-Padeira', seat: true } }), p('man', -8.5, -.9, -1.1, { clip: OUVE, quando: 1, look: { variant: 'Homem-Ferreiro' }, dono: true }),
      p('man', 2.2, -10.75, Math.PI, { clip: OLHA, quando: 2, look: { variant: 'Homem-Ferreiro' }, dono: true })
    ],
    voz: { x: 4.6, y: 2, z: -11 },
    monta(m, r) {
      const rua = [[0, 21], [1, 9], [0, 0], [2, -11]];
      chao(m, (x, z) => { const t = faixa(x, z, rua), k = (Math.floor(x * 1.4) * 7 + Math.floor(z * 1.4) * 13) % 5; return t < 2.8 ? [0x5b5254, .85 + .07 * k] : [0x433a3b, .85 + .05 * k]; }, r);
      for (let i = 0; i < 210; i++) { const z = 20 - r() * 31, x = (r() - .5) * 5 + (z < 0 ? -z * .15 : z * .05); m.bola(x, .0, z, .16 + r() * .14, .05, .14 + r() * .12, 0x6d6264, 6, 3, .85 + r() * .3); }
      const C = { parede: 0x6d5a55, telha: 0x35292c, pedraAte: 1.7, luz: 0xffa040 };
      casa(m, 13, 9, -1.65, C); casa(m, 13, 1.5, -1.5, { ...C, parede: 0x7a6258 }); casa(m, -13.5, 10, 1.6, C); casa(m, 10.5, -8, -.9, C); casa(m, -6.5, -13, .5, { ...C, parede: 0x7a6258 });
      for (const [x, z] of [[-3.6, 13], [-4.6, 6.6], [6.2, -3.8]]) { m.tube([x, 0, z], [x, 2.7, z], .07, .05, 0x2c2628, 6); m.box(x, 2.85, z, .34, .4, .34, 0x2c2628); m.vivo(1, () => m.box(x, 2.85, z, .24, .3, .36, 0xffb04a, 1.5)); }
      // 2 — o quarto da Isaura, aberto para a rua como casa de boneca
      m.em(-11.3, 0, .3, 1.5708, () => { const w = 5.4, d = 4; m.box(0, .06, 0, w, .12, d, 0x6a4c36); for (let i = 0; i < 9; i++) m.box(-w / 2 + .3 + i * .6, .125, 0, .03, .01, d, 0x3e2b1e);
        m.box(0, 1.6, -d / 2, w, 3, .16, 0x9a7f6c); m.box(-w / 2, 1.6, 0, .16, 3, d, 0x927766); m.box(w / 2, 1.6, 0, .16, 3, d, 0x927766); for (const s of [-1, 1]) m.quad([s * (w / 2 + .4), 2.9, d / 2 + .1], [s * .0, 4.9, d / 2 + .1], [0, 4.9, -d / 2 - .4], [s * (w / 2 + .4), 2.9, -d / 2 - .4], 0x35292c, .9), m.quad([0, 4.9, d / 2 + .1], [s * (w / 2 + .4), 2.9, d / 2 + .1], [s * (w / 2 + .4), 2.9, -d / 2 - .4], [0, 4.9, -d / 2 - .4], 0x4a3630, .7);
        for (const s of [-1, 1]) m.box(s * w / 2, 1.5, d / 2, .24, 3, .24, MAD2);
        m.vivo(.7, () => m.box(-w / 2 + .09, 1.7, .4, .04, 1.3, 1.1, 0x9fb6cf, 1.2)); m.box(-w / 2 + .12, 1.7, .4, .05, 1.36, .06, MAD2); m.box(-w / 2 + .12, 1.7, .4, .05, .06, 1.16, MAD2);
        // cama com colcha de retalhos
        m.box(.1, .36, -.35, 1.35, .3, 2.2, MAD); m.box(.1, .56, -.35, 1.25, .16, 2.1, 0xd9cdb6); m.box(.1, .95, -1.45, 1.4, 1, .1, MAD2); m.vivo(.75, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) m.box(-.4 + i * .33, .655, -.1 + j * .28, .32, .03, .27, [0x9c4a3c, 0x5d7a68, 0xc79a4a, 0x6b5a86][(i * 3 + j) % 4]); });
        m.box(1.5, .4, -1.2, .6, .8, .5, MAD); vela(m, 1.45, .8, -1.2); m.tube([1.68, .8, -1.1], [1.68, .98, -1.1], .06, .07, 0xc9bfae, 7); m.box(-1.5, .28, .1, .5, .08, .5, MAD); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(-1.5 + a * .2, .14, .1 + b * .2, .06, .28, .06, MAD2); });
      // 3 — a torre e a corda
      m.em(2.2, 0, -13.6, 0, () => { const L = 2.05; for (let j = 0; j < 16; j++) for (const s of [-1, 1]) { const y = .35 + j * .7, l = .82 + .22 * ((j * 7 + (s > 0 ? 3 : 0)) % 5) / 5; m.box(s * (L - .3), y, 0, .7, .68, L * 2, 0x5f5557, l); m.box(0, y, -L + .3, L * 2 - 1.3, .68, .6, 0x5a5052, l); if (y > 3.2 && y < 9.6) m.box(0, y, L - .3, L * 2 - 1.3, .68, .6, 0x5f5557, l); }
        m.box(0, 3.1, L - .3, L * 2, .3, .8, 0x4a4244); m.box(0, 11.5, 0, L * 2 + .7, .35, L * 2 + .7, 0x4a4244); const T = 15.4, W = L + .5, C4 = [[-W, W], [W, W], [W, -W], [-W, -W]]; for (let i = 0; i < 4; i++) { const a = C4[i], b = C4[(i + 1) % 4]; m.tri([a[0], 11.65, a[1]], [b[0], 11.65, b[1]], [0, T, 0], 0x35292c, .85 + i * .06); }
        m.tube([-1.7, 10.9, .4], [1.7, 10.9, .4], .1, .1, MAD2, 6); sino(m, 0, 9.35, L + .35, 1.25); m.tube([0, 10.8, L + .35], [0, 11.5, L + .35], .07, .07, MAD2, 5); m.vivo(.5, () => m.tube([0, 9.3, L + .35], [0, 1.25, L + .35], .035, .035, 0xb89a68, 5)); m.vivo(.5, () => m.bola(0, 1.2, L + .35, .07, .1, .07, 0xb89a68, 6, 4)); });
      // o vulcão ao longe
      m.em(-26, -12, -44, 0, () => { const N = 18; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283, q = 1 + .12 * Math.sin(i * 4.1), w = 1 + .12 * Math.sin((i + 1) * 4.1); m.quad([Math.cos(b) * 26 * w, 0, Math.sin(b) * 26 * w], [Math.cos(a) * 26 * q, 0, Math.sin(a) * 26 * q], [Math.cos(a) * 5, 27, Math.sin(a) * 5], [Math.cos(b) * 5, 27, Math.sin(b) * 5], 0x3a2c2d, .7 + .3 * ((i * 5) % 7) / 7); } m.vivo(1, () => { m.bola(0, 26.6, 0, 4.6, .8, 4.6, 0xff5a1e, 12, 3, 1.4); m.tube([1.5, 27, 4.8], [3.2, 16, 12], .5, .2, 0xff5a1e, 5); }); });
    }, brota: 'cinza'
  },

  zarkhael: {
    onda: { cor: 0xbfe2f6, borda: 0xeaffff, brilho: .06, metal: .5 }, cam: { de: [9.6, 2.4, 5.4], ate: [1.7, 1.9, -4.2], olhaDe: [15.4, 1.5, .4], olhaAte: [-1.4, .9, -8.4] }, env: { bg: 0x0a111d, fog: 0x121c2c, hemi: [0xa9c4ec, 0x3b4358, 1.15], sun: [0xbcd2ff, 1.05], luz: 0xffb765, exp: 1.12, far: 150, ceu: [0x4a6a9c, 0x070c1c, 0x223a63] }, sepia: 0xc8d6ea,
    pontos: [{ x: -6.8, z: 7, r: 3.4 }, { x: 0, z: -5.8, r: 3.6 }, { x: 13.6, z: 1.2, r: 3.2 }],
    solidos: [[-8.6, 5.2, 1], [-7.4, 5.2, 1], [-14, 9, 3.3], [-13.5, -3, 3.3], [11.5, 11.5, 3.2], [-4, 14.5, .4], [4, 13.5, .4]],
    caixas: [[-6.6, 6.6, -18, -8.7], [16.4, 17.4, -4, 6.4]],
    gente: [
      p('woman', -8.6, 4, .2, { clip: FALA, look: { variant: 'Mulher-Padeira' } }), p('man', -6.6, 4.4, -.7, { clip: OUVE, quando: 0, look: { variant: null, hair: 'short', hairColor: 'loiro', beard: 'full', beardColor: 'loiro' }, dono: true, casaco: 0x34465e, gola: 0xd9d2c4 }), p('girl', -9.9, 6.6, 1.2, { clip: OLHA, look: { variant: 'Menina-Florzinha' } }), p('man', -10.6, 7.8, 1.4, { clip: CONTA, look: { variant: 'Homem-Lavrador' } }),
      p('boy', -1.5, -8.2, 0, { ajoelha: 'trompa', look: { variant: 'Menino-Aprendiz' }, trompa: true }), p('woman', 1.6, -8.2, 0, { ajoelha: 'colo', look: { variant: 'Mulher-Camponesa' } }), p('man', 3.1, -9.6, 0, { ajoelha: 'colo', y: .36, look: { variant: 'Homem-Idoso' }, age: 'elder' }), p('woman', -3.2, -9.6, 0, { ajoelha: 'abertas', y: .36, look: { variant: 'Mulher-Pescadora' } }), p('man', -.6, -11, 0, { ajoelha: 'colo', y: .72, look: { variant: 'Homem-Ferreiro' } }), p('girl', 1, -11, 0, { ajoelha: 'colo', y: .72, look: { variant: null, hairColor: 'loiro' } }), p('woman', 4.2, -12.4, 0, { ajoelha: 'colo', y: 1.08, look: { variant: 'Mulher-Idosa' }, age: 'elder' }), p('man', -2.4, -12.4, 0, { ajoelha: 'abertas', y: 1.08, look: { variant: 'Homem-Mercador' } }),
      p('man', 15.5, -.2, 1.5, { clip: OLHA, quando: 2, look: { variant: null, hair: 'short', hairColor: 'loiro', beard: 'full', beardColor: 'loiro' }, dono: true, casaco: 0x34465e, gola: 0xd9d2c4 })
    ],
    voz: { x: 15.4, y: 1.8, z: 3.2 },
    monta(m, r) {
      const rua = [[0, 21], [-2, 9], [0, -7]], rua2 = [[0, 0], [14, 1]];
      chao(m, (x, z) => { const t = Math.min(faixa(x, z, rua), faixa(x, z, rua2)), g = Math.sin(x * 1.7 + z) * Math.sin(z * 2.3 - x * .6); return t < 2 ? [0x9ba6b4, .86 + g * .05] : [0xe4ebf3, .9 + g * .06]; }, r);
      nordicHouse(placed(m, -14, 0, 9, 1.75), null, { w: 4.4, d: 3.8, style: 0, seed: 3 }); nordicHouse(placed(m, -13.5, 0, -3, 1.35), null, { w: 4.2, d: 3.8, style: 1, seed: 5 }); nordicHouse(placed(m, 11.5, 0, 11.5, -2.4), null, { w: 4.2, d: 3.6, style: 2, seed: 8 });
      // 1 — a mesa dos pães de sol
      mesa(m, -8, 5.2, 3.2, 1); m.vivo(.35, () => m.box(-8, .85, 5.2, 3.3, .02, 1.05, 0xcfd9e6)); for (let i = 0; i < 14; i++) { const x = -9.3 + (i % 7) * .43, z = 4.95 + Math.floor(i / 7) * .45; m.vivo(1, () => { m.bola(x, .93, z, .16, .09, .16, 0xdc9a48, 8, 4, 1.1); m.bola(x, 1.0, z, .08, .04, .08, 0xffe07a, 7, 3, 1.2); }); } vela(m, -6.6, .86, 5.1);
      // lanternas da festa em fios
      const fio = (a, b, n) => { let q = a; for (let i = 1; i <= n; i++) { const t = i / n, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .9, a[2] + (b[2] - a[2]) * t]; m.tube(q, c, .015, .015, 0x39332f, 3); if (i < n) m.vivo(1, () => m.bola(c[0], c[1] - .2, c[2], .15, .19, .15, i % 2 ? 0xffb347 : 0xff7f50, 7, 4, 1.35)); q = c; } };
      for (const [x, z] of [[-4, 14.5], [4, 13.5], [-5.6, -1.6], [6.6, -2.4]]) m.tube([x, 0, z], [x, 4.3, z], .09, .06, MAD2, 6); fio([-4, 4.2, 14.5], [4, 4.2, 13.5], 7); fio([-4, 4.2, 14.5], [-5.6, 4.2, -1.6], 11); fio([4, 4.2, 13.5], [6.6, 4.2, -2.4], 11); fio([-5.6, 4.2, -1.6], [6.6, 4.2, -2.4], 9);
      // 2 — a Escada do Sol
      for (let i = 0; i < 9; i++) { const y = i * .36, z = -8.9 - i * 1.4; m.box(0, y / 2 + .18 - 1, z - .1, 12.6, y + .36 + 2 - .36, 1.42, 0xaab4c2, .86 + .05 * (i % 3)); m.box(0, y - .02, z + .55, 12.7, .08, .16, 0xe9f0f7); } for (const s of [-1, 1]) { m.box(s * 6.6, 1.4, -14.4, .7, 4.8, 12, 0x8894a6); m.box(s * 6.6, 3.85, -14.4, .9, .16, 12.1, 0xeaf0f6); m.tube([s * 6.6, 3.9, -8.7], [s * 6.6, 4.6, -8.7], .28, .4, 0x55606f, 8); m.vivo(1, () => m.tube([s * 6.6, 4.6, -8.7], [s * 6.6, 5.4, -8.7], .28, .01, 0xffa23c, 7)); }
      m.box(0, 6.4, -22, 13.8, 9, 1, 0x7b8799); m.box(0, 5.2, -21.45, 3.4, 5.6, .3, 0x4a5466); for (let i = -4; i <= 4; i++) m.box(i * 1.6, 11.4, -22, .9, 1.1, 1.1, 0x8894a6);
      // 3 — o mirante e as dezessete carroças na estrada lá embaixo
      m.box(16.9, .5, 1.2, .5, 1, 10.6, 0x8894a6); m.box(16.9, 1.04, 1.2, .66, .1, 10.7, 0xeaf0f6); for (const z of [-4, 6.4]) { m.box(16.9, .8, z, .9, 1.6, .9, 0x7b8799); m.box(16.9, 1.65, z, 1.1, .14, 1.1, 0xeaf0f6); }
      const E = i => [50 + Math.sin(i * .45) * 3.5 + i * .25, -1.6 + i * .42, 33 - i * 3.5]; for (let i = -7; i < 26; i++) { const a = E(i), b = E(i + 1); m.quad([a[0] - 15, a[1] - 15, a[2]], [a[0] + 24, a[1] + 15, a[2]], [b[0] + 24, b[1] + 15, b[2]], [b[0] - 15, b[1] - 15, b[2]], 0xb4c2d6, .8 + .08 * (i % 3)); m.tube([a[0] + 15 + (i * 7 % 5), a[1] + 8, a[2]], [a[0] + 15 + (i * 7 % 5), a[1] + 14, a[2]], 1.5, .05, 0x2f4356, 9); } for (let i = -3; i < 20; i++) { const a = E(i), b = E(i + 1); m.quad([a[0] - 2.4, a[1], a[2]], [a[0] + 2.4, a[1], a[2]], [b[0] + 2.4, b[1], b[2]], [b[0] - 2.4, b[1], b[2]], 0x76808f, .9); m.quad([a[0] + 2.4, a[1], a[2]], [a[0] - 2.4, a[1], a[2]], [b[0] - 2.4, b[1], b[2]], [b[0] + 2.4, b[1], b[2]], 0x76808f, .9); }
      for (let i = 0; i < 17; i++) { const a = E(i), b = E(i + 1), g = olha([a[0], a[2]], [b[0], b[2]]); m.em(a[0], a[1], a[2], g, () => { m.box(0, .95, 0, 1.3, .7, 2.1, 0x2e2622); for (const s of [-1, 1]) m.tube([s * .75, .45, 0], [s * .85, .45, 0], .45, .45, 0x1d1815, 8); m.tube([.5, 1.2, -.9], [.5, 3.6, -.9], .05, .04, 0x2e2622, 4); m.vivo(1, () => { m.quad([.5, 3.5, -.9], [.5, 2.4, -.9], [.5, 2.55, -2.3], [.5, 3.3, -2.3], 0x08080b, 1); m.quad([.5, 3.3, -2.3], [.5, 2.55, -2.3], [.5, 2.4, -.9], [.5, 3.5, -.9], 0x08080b, 1); m.bola(-.5, 2.1, 1, .34, .44, .34, 0xff9a30, 6, 4, 2); }); }); }
      for (let i = 0; i < 26; i++) { const a = -2.6 + i * .2, d = 40 + r() * 16, h = 8 + r() * 12; if (Math.sin(a) < .55) m.morro(Math.sin(a) * d * 1.2, -16, Math.cos(a) * d - 10, 20 + r() * 6, h + 12, 0x9db0ca, i * 2.1); }
    }, brota: 'gelo'
  },

  veraxion: {
    onda: { cor: 0xf2e8d2, borda: 0xc9b4ff, brilho: .05, metal: 0 }, cam: { de: [2.4, 1.9, -1.2], ate: [-3.4, 7.6, 7.4], olhaDe: [6, 1.4, -7.4], olhaAte: [4.6, .6, -5] }, env: { bg: 0x17161c, fog: 0x25232b, hemi: [0xe6e0ee, 0x4c4a44, 1.2], sun: [0xffe2bd, 1.45], luz: 0xffd9a0, exp: 1.06, ceu: [0xb9988c, 0x3a3f5c, 0x75677f] }, sepia: 0xe6dccb,
    pontos: [{ x: 4.4, z: 7.6, r: 3.3 }, { x: -7.4, z: 0, r: 3.3 }, { x: 4.6, z: -6.8, r: 3.4 }],
    solidos: [[-9.4, -.4, .95], [-13, 8, 1], [12.2, 6.6, 3.2], [12.6, -8.4, 3.2], [-12, -10, 1], [9, 11.6, .8]],
    caixas: [[7.3, 7.8, 8.7, 14], [7.3, 7.8, -14, 5.2], [7.3, 7.8, -5, 5.2]],
    gente: [
      p('woman', 8, 7, -1.57, { clip: FALA, quando: 0, look: { variant: 'Mulher-Camponesa' } }), p('man', 5, 5.3, 1, { clip: OUVE, quando: 0, look: { variant: null, hair: 'short', hairColor: 'grisalho', beard: 'short', beardColor: 'grisalho' }, dono: true, casaco: 0x4c3d5e, gola: 0xb08a4c, mala: true }),
      p('man', -9.1, -.2, 1.5, { role: 'sit', assento: .52, quando: 1, look: { variant: null, hair: 'short', hairColor: 'grisalho', beard: 'short', beardColor: 'grisalho', seat: true }, dono: true, casaco: 0x4c3d5e, gola: 0xb08a4c, mala: true, carta: true }),
      p('woman', 8, -6.7, -1.57, { clip: CONTA, quando: 2, look: { variant: 'Mulher-Camponesa' }, fica: true }), p('man', 5.4, -8.7, .9, { clip: CONTA, quando: 2, look: { variant: null, hair: 'short', hairColor: 'grisalho', beard: 'short', beardColor: 'grisalho' }, dono: true, casaco: 0x4c3d5e, gola: 0xb08a4c, mala: true })
    ],
    voz: { x: 2, y: 1.8, z: -9.2 },
    monta(m, r) {
      const rua = [[0, 21], [4, 8], [-2, 3], [-6, 0], [0, -4], [4, -8], [2, -21]];
      chao(m, (x, z) => { const t = faixa(x, z, rua), g = Math.sin(x * 1.9 + z * .7) * Math.sin(z * 2.2 - x); return t < 1.8 ? [0xa58a66, 1 + g * .07] : [g > .5 ? 0x5e6b3f : 0x6d7a48, .92 + g * .1]; }, r);
      for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 22, x = Math.cos(a) * d, z = Math.sin(a) * d; if (faixa(x, z, rua) < 2 || x > 9.5 && r() < .5) continue; m.tube([x, 0, z], [x + r() * .2 - .1, .18 + r() * .28, z + r() * .2 - .1], .02, .004, 0x77864c, 3); }
      // o muro e os dois portões da mesma casa (o mesmo lugar, em dois dias)
      const muro = (z0, z1) => { for (let z = z0; z < z1; z += .62) for (let j = 0; j < 3; j++) m.bola(7.55, .2 + j * .34, z + (j % 2) * .3, .3, .22, .36, 0x8a8276, 6, 3, .82 + r() * .3); m.box(7.55, 1.18, (z0 + z1) / 2, .6, .1, z1 - z0 + .3, 0x9c9486); };
      const portao = z => { for (const s of [-1, 1]) { m.box(7.55, .85, z + s * 1.05, .42, 1.7, .42, 0x9c9486); m.bola(7.55, 1.84, z + s * 1.05, .24, .2, .24, 0x9c9486, 8, 4); } m.box(7.5, .5, z, .06, 1, 1.9, MAD); for (let i = -3; i <= 3; i++) m.box(7.44, .56, z + i * .27, .05, 1.1, .1, 0x8d6a45, .95 + (i % 2) * .08); m.vivo(1, () => { for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; m.bola(7.35 + r() * .3, 1.1 + r() * .95, z + s * (.85 + r() * .7), .075, .06, .075, [0xd8405a, 0xf07a8a, 0xf6b0b8][i % 3], 6, 3, 1.1); } }); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; m.bola(7.4 + r() * .3, .9 + r() * 1.05, z + s * (.8 + r() * .8), .14, .08, .14, 0x4f6a3a, 5, 3, .9 + r() * .3); } };
      muro(8.9, 14); muro(-4.8, 5.2); muro(-14, -8.6); portao(7); portao(-6.7);
      casa(m, 12.2, 6.6, -1.57, { parede: 0xe2d6be, telha: 0x8f5038, luz: 0xffc070 }); casa(m, 12.6, -8.4, -1.57, { parede: 0xe2d6be, telha: 0x8f5038, luz: 0xffc070 });
      m.em(9, 0, 11.6, 0, () => { arvoreSeca(m, 0, 0, 4.4, r); m.vivo(.6, () => { for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = r() * 1.7; m.bola(Math.cos(a) * d, 2.7 + r() * 1.8, Math.sin(a) * d, .5, .36, .5, 0x5c7a42, 6, 4, .8 + r() * .4); } }); });
      // 2 — a pedra do caminho, onde ele leu
      m.bola(-9.4, .2, -.4, .8, .36, .7, 0x8a8276, 8, 4); m.box(-9.4, .5, -.4, 1.1, .08, .9, 0x9a9184); m.box(-10.6, .7, 1.6, .4, 1.4, .3, 0xe6e0d2); m.box(-10.6, 1.44, 1.6, .5, .1, .4, 0xc9c1ae); m.box(-10.6, .9, 1.77, .22, .06, .01, 0x3c2c1c); m.box(-10.6, .75, 1.77, .16, .06, .01, 0x3c2c1c);
      arvoreSeca(m, -13, 8, 5.2, r); arvoreSeca(m, -12, -10, 5.8, r); for (let i = 0; i < 9; i++) pedra(m, -15 + r() * 5, -5 + r() * 16, .3 + r() * .4, r);
      // a serra ao fundo, por onde ele andava
      for (let i = 0; i < 20; i++) { const a = i * .33, d = 44 + r() * 12; m.morro(Math.sin(a) * d, -16, Math.cos(a) * d, 21 + r() * 6, 17 + r() * 11, 0x6a7268, i * 1.7); }
      m.em(-30, -8, -34, 0, () => { for (let i = 0; i < 9; i++) m.box(Math.sin(i) * .3, 2 + i * 3.1, Math.cos(i * 2) * .3, 5.2 - i * .28, 3.1, 5.2 - i * .28, 0x6a6470, .8 + (i % 2) * .12); });
    }, brota: 'papel'
  },

  greedB: {
    onda: { cor: 0xeaa726, borda: 0xffe39a, brilho: .1, metal: .8 }, cam: { de: [1.6, 1.8, -5.6], ate: [3.4, 6.6, 8.6], olhaDe: [0, 1.1, -11.4], olhaAte: [-.4, 1, -7] }, solta: true, env: { bg: 0x140c06, fog: 0x231507, hemi: [0xffdfa8, 0x5a3a18, 1.1], sun: [0xffd48c, 1.35], luz: 0xffbe5e, exp: 1.02, ceu: [0xa8691c, 0x160d0a, 0x5c3812] }, sepia: 0xf4dcae,
    pontos: [{ x: -5.6, z: 7, r: 3.6 }, { x: 7.6, z: 2, r: 3.4 }, { x: 0, z: -7, r: 3.6 }],
    solidos: [[-10, 9.4, 2.1], [-10.6, 4, 1.7], [-6.4, 12.4, 1.5], [10.6, 2, 1.7], [10.4, 5.4, 1.2], [10.4, -1.6, 1.2], [6.4, 11.5, 2], [-12, -4, 2]],
    caixas: [[-3.6, -3, -14, -9], [3, 3.6, -14, -9], [-3.6, 3.6, -14.2, -12.2], [-1.1, 1.1, -11.9, -10.7]],
    gente: [p('woman', -1.5, -10.6, 1.1, { clip: PEGA, look: { variant: 'Mulher-Camponesa' } }), p('boy', 1.9, -10.6, -1.3, { role: 'sit', look: { variant: 'Menino-Aprendiz' } })],
    voz: { x: 3.4, y: 2, z: -7.4 },
    monta(m, r) {
      const rua = [[0, 21], [-3, 7], [5, 2], [0, -8]];
      chao(m, (x, z) => { const t = faixa(x, z, rua), g = Math.sin(x * 2 + z) * Math.sin(z * 2.4 - x); return z < -8.6 && Math.abs(x) < 3.6 ? [0x7a5a3c, 1] : t < 1.7 ? [0x8f7a58, 1 + g * .06] : [0x66803f, .92 + g * .1]; }, r);
      // 1 — o que cada Bispo deu para ela guardar
      for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 1.9; saco(m, -10 + Math.cos(a) * d, 9.4 + Math.sin(a) * d, 1.05, (1 - d / 1.9) * 1.3); } for (let i = 0; i < 7; i++) feixe(m, -8.3 + r() * .9, 8 + r() * 2.8, 0, r() * 6);
      m.em(-10.6, 0, 4, .6, () => { for (const s of [-1, 1]) m.box(s * 1.35, 1.6, 0, .2, 3.2, .2, MAD2); m.box(0, 3.2, 0, 3.1, .22, .24, MAD2); sino(m, 0, 1.5, 0, 1.35); });
      m.em(-6.4, 0, 12.4, 2.7, () => { m.tube([0, 0, 0], [0, 1.4, 0], .12, .1, MAD2, 6); m.vivo(.8, () => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = (i + 1) / 18 * 6.283; m.tri([0, 2.4, .1], [Math.cos(a) * 1.1, 2.4 + Math.sin(a) * 1.1, .14], [Math.cos(b) * 1.1, 2.4 + Math.sin(b) * 1.1, .14], 0xcfe4f4, 1.1 + .2 * Math.sin(a * 2)); m.tube([Math.cos(a) * 1.12, 2.4 + Math.sin(a) * 1.12, .1], [Math.cos(b) * 1.12, 2.4 + Math.sin(b) * 1.12, .1], .09, .09, 0xb98a3c, 5); } }); });
      montaCartas(m, 6.4, 11.5, 2, 150, r);
      for (let i = 0; i < 9; i++) { const a = i * .7; m.em(-12 + Math.cos(a) * 1.2, 0, -4 + Math.sin(a) * 1.4, a, () => { m.tube([0, 0, 0], [0, .5, 0], .22, .34, 0xa5603c, 9); m.tube([0, .5, 0], [0, .78, 0], .34, .16, 0xa5603c, 9); m.vivo(1, () => m.tube([0, .77, 0], [0, .79, 0], .13, .13, 0x5fb0d8, 9)); }); }
      // 2 — a prateleira dos brinquedos das garantias
      m.em(10.6, 0, 2, -1.5708, () => { for (let j = 0; j < 3; j++) m.box(0, .5 + j * .72, 0, 5.6, .07, .7, MAD); for (const x of [-2.8, 0, 2.8]) m.box(x, 1.05, 0, .09, 2.1, .7, MAD2); m.vivo(.9, () => { const T = [0xb8483c, 0x3f7f8c, 0xd8a13c, 0x6f8f4a, 0x8a5a92]; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = -2.5 + i * .62, y = .54 + j * .72, t = T[(i * 2 + j) % 5]; if (!x) continue; switch ((i + j * 2) % 4) {
        case 0: m.bola(x, y + .16, 0, .12, .16, .1, t, 7, 4); m.bola(x, y + .38, 0, .09, .1, .09, 0xe8c9a4, 7, 4); break; // boneca
        case 1: m.box(x, y + .13, 0, .1, .12, .3, t); m.box(x, y + .25, .14, .08, .16, .1, t); for (const s of [-.1, .1]) m.box(x, y + .04, s, .12, .05, .05, MAD2); break; // cavalinho
        case 2: m.tube([x, y, 0], [x, y + .14, 0], .01, .12, t, 8); m.tube([x, y + .14, 0], [x, y + .24, 0], .02, .02, MAD2, 5); break; // pião
        default: for (const s of [-.07, .07]) { m.box(x + s, y + .05, .02, .09, .09, .22, 0x6b4a34); m.box(x + s, y + .11, -.04, .09, .06, .1, 0x6b4a34); } } } }); }); // sapatinhos
      m.vivo(.8, () => { m.em(10.3, 0, 5.4, -1.2, () => { m.box(0, .45, 0, .16, .3, .8, 0xb8483c); m.box(0, .75, .4, .13, .4, .2, 0xb8483c); m.rib([[0, .06, -.7], [0, .0, 0], [0, .06, .7]], .04, MAD2, 4); m.tube([0, .4, .25], [0, .05, .3], .04, .04, MAD2, 4); m.tube([0, .4, -.25], [0, .05, -.3], .04, .04, MAD2, 4); }); m.tube([10.4, .4, -1.8], [10.4, .4, -1.4], .42, .42, 0xd8a13c, 14); });
      // 3 — a casa onde o primeiro pão foi escondido
      m.em(0, 0, -11.4, 0, () => { m.box(0, 1.35, -1.6, 6.6, 2.7, .2, 0xa58a68); for (const s of [-1, 1]) { m.box(s * 3.3, 1.35, .3, .2, 2.7, 4, 0x9a8062); m.box(s * 3.3, 1.4, 2.3, .26, 2.8, .26, MAD2); m.quad([s * 3.8, 2.5, 2.5], [0, 4.7, 2.5], [0, 4.7, -2], [s * 3.8, 2.5, -2], 0xa88b4e, .85); m.quad([0, 4.7, 2.5], [s * 3.8, 2.5, 2.5], [s * 3.8, 2.5, -2], [0, 4.7, -2], 0x7d6436, .8); }
        mesa(m, 0, .1, 1.7, .9); pao(m, -.15, .84, .1, .4); m.vivo(.7, () => { m.box(.3, .86, .12, .5, .04, .42, 0xc9d0d8); m.bola(.42, .92, .15, .2, .08, .16, 0xc9d0d8, 7, 4); }); vela(m, .7, .84, -.15);
        m.box(2.3, .16, -.7, 1.3, .3, 1.5, 0xb39a63); m.vivo(.6, () => m.box(2.3, .34, -.5, 1.2, .07, 1, 0x7c5a4a)); m.box(-2.4, .5, -1.2, 1, 1, .6, PEDRA); m.vivo(1, () => { for (let i = 0; i < 6; i++) m.tube([-2.6 + i * .09, .35, -.86], [-2.55 + i * .07, .62 + (i % 3) * .12, -.86], .07, .005, i % 2 ? 0xff7a1e : 0xffc04a, 5); }); });
      for (const [x, z] of [[-14, 14], [14, 12], [15, -9], [-9, -13]]) { arvoreSeca(m, x, z, 4.6, r); m.vivo(.6, () => { for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 1.7; m.bola(x + Math.cos(a) * d, 2.8 + r() * 1.8, z + Math.sin(a) * d, .5, .36, .5, 0x6f9446, 6, 4, .8 + r() * .4); } }); }
    }, brota: 'flor'
  }
};
export const MEMORIA_PONTOS = Object.freeze(Object.fromEntries(Object.entries(CENAS).map(([k, c]) => [k, c.pontos])));

/** Pode andar aqui? (coordenadas da memória) */
export function memoriaLivre(key, x, z) {
  const C = CENAS[key]; if (Math.hypot(x, z) > RAIO) return false;
  for (const [a, b, r] of C.solidos) if (Math.hypot(x - a, z - b) < r + .3) return false;
  for (const [x0, x1, z0, z1] of C.caixas || []) if (x > x0 - .3 && x < x1 + .3 && z > z0 - .3 && z < z1 + .3) return false;
  return true;
}

/* ---------- O que brota quando a virada passa ---------- */
function brotos(THREE, tipo, r, low) {
  const m = criaLote(THREE); let n = low ? 150 : 320, tam = [.7, 1.3], y = 0;
  if (tipo === 'trigo') { for (let i = 0; i < 3; i++) { const a = i * 2.1; m.tube([0, 0, 0], [Math.cos(a) * .12, .7, Math.sin(a) * .12], .014, .01, 0xffc840, 3); m.bola(Math.cos(a) * .13, .82, Math.sin(a) * .13, .04, .13, .04, 0xffc840, 5, 3); } }
  else if (tipo === 'gelo') { for (const [x, z, h, w] of [[0, 0, 1, .14], [.16, .05, .6, .1], [-.13, .1, .45, .09], [.02, -.15, .55, .08]]) { m.tube([x, -.05, z], [x * 1.5, h * .75, z * 1.5], w, w * .8, 0xcfeeff, 6); m.tube([x * 1.5, h * .75, z * 1.5], [x * 1.7, h, z * 1.7], w * .8, .002, 0xffffff, 6); } n = low ? 90 : 190; }
  else if (tipo === 'cinza') { m.bola(0, .02, 0, .42, .13, .36, 0xa39c97, 8, 4); n = low ? 90 : 170; }
  else if (tipo === 'papel') { m.box(0, .02, 0, .34, .015, .24, 0xf6eedb); m.tri([-.17, .03, .12], [.17, .03, .12], [0, .032, -.02], 0xd8c9a4); m.bola(0, .034, 0, .028, .012, .028, 0x9c2f2f, 6, 3); n = low ? 260 : 620; tam = [.9, 1.4]; y = .02; }
  else { m.vivo(1, () => { m.tube([0, 0, 0], [.02, .3, 0], .012, .01, 0x5f8a3c, 3); for (let i = 0; i < 5; i++) { const a = i * 1.257; m.bola(.02 + Math.cos(a) * .07, .32, Math.sin(a) * .07, .05, .02, .05, 0xffffff, 5, 3); } m.bola(.02, .335, 0, .03, .025, .03, 0xffc93c, 5, 3); }); n = low ? 170 : 360; }
  const base = m.malha(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: tipo === 'gelo' ? .25 : .8, emissive: tipo === 'gelo' ? 0x3a6a8a : tipo === 'trigo' ? 0x6a4406 : 0x000000, emissiveIntensity: .8, side: THREE.DoubleSide }));
  const im = new THREE.InstancedMesh(base.geometry, base.material, n), L = [], d = new THREE.Object3D(); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = 1.5 + Math.sqrt(r()) * (RAIO + 1); L.push({ x: Math.cos(a) * q, z: Math.sin(a) * q, g: r() * 6.28, k: tam[0] + r() * (tam[1] - tam[0]), i: (r() - .5) * .5, t: -1 }); d.position.set(0, -50, 0); d.scale.setScalar(.0001); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  if (tipo === 'flor') { const c = new THREE.Color(); for (let i = 0; i < n; i++) im.setColorAt(i, c.setHex([0xffffff, 0xffb9c4, 0xffe08a, 0xcdb4ff][i % 4])); }
  return { mesh: im, L, tick(t, passou) { let mexeu = false; for (let i = 0; i < n; i++) { const o = L[i]; if (o.t < 0) { if (!passou(o.x, o.z)) continue; o.t = t; } const k = Math.min(1, (t - o.t) / .9); if (o.fim) continue; if (k >= 1) o.fim = true; mexeu = true; const e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
    if (tipo === 'papel') { d.position.set(o.x + Math.sin(k * 5 + o.g) * (1 - k), y + (1 - k) * (1 - k) * 5 + i % 7 * .012, o.z + Math.cos(k * 4 + o.g) * (1 - k)); d.rotation.set((1 - k) * 5, o.g + (1 - k) * 3, o.i * .2); d.scale.setScalar(o.k); }
    else { d.position.set(o.x, 0, o.z); d.rotation.set(o.i * .4, o.g, o.i * .4); d.scale.setScalar(Math.max(.0001, o.k * e)); }
    d.updateMatrix(); im.setMatrixAt(i, d.matrix); } if (mexeu) im.instanceMatrix.needsUpdate = true; }, livre: (key) => { for (const o of L) if (!memoriaLivre(key, o.x, o.z)) o.k *= tipo === 'papel' ? 1 : .55; } };
}

/**
 * Cria a memória. deps: { npc: fábrica de moradores, solo: altura do chão que a fábrica usa em (0,0), ajoelha(holder, mãos) → altura do joelho, low }.
 * hooks do roteiro: fala(linha, segundos), momento(i), virada().
 */
export function createMemoria(THREE, key, { npc, ajoelha, solo = 0, low = false, hooks = {} } = {}) {
  const C = CENAS[key], r = rng(key.length * 977 + 13), group = new THREE.Group(), meu = []; group.position.set(MEMORIA_LUGAR.x, MEMORIA_LUGAR.y, MEMORIA_LUGAR.z); group.visible = false; group.name = 'memoria-' + key;
  const O = C.solta ? { x: 0, z: -11.3 } : { x: C.pontos[2].x, z: C.pontos[2].z };
  const U = { uOnda: { value: C.solta ? 70 : 0 }, uCentro: { value: new THREE.Vector3(group.position.x + O.x, group.position.y, group.position.z + O.z) }, uCor: { value: new THREE.Color(C.onda.cor) }, uBorda: { value: new THREE.Color(C.onda.borda) }, uBrilho: { value: C.onda.brilho }, uSepia: { value: new THREE.Color(C.sepia) }, uViva: { value: .16 }, uSolta: { value: C.solta ? 1 : 0 }, uMetal: { value: C.onda.metal } };
  /** Junta ao material: cor apagada da lembrança e a virada que troca a matéria. */
  function pinta(mat, temViva, chao = false, gente = false) {
    const antes = mat.onBeforeCompile, chave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (s, R) => {
      if (antes) antes.call(mat, s, R); Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vMem;' + (temViva ? 'attribute float viva;varying float vViva;' : '') + '\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMem=(modelMatrix*vec4(transformed,1.)).xyz;' + (temViva ? 'vViva=viva;' : ''));
      s.fragmentShader = `varying vec3 vMem;${temViva ? 'varying float vViva;' : ''}uniform float uOnda,uBrilho,uViva,uSolta,uMetal;uniform vec3 uCentro,uCor,uBorda,uSepia;
float memH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float memN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(memH(i),memH(i+vec2(1,0)),f.x),mix(memH(i+vec2(0,1)),memH(i+1.),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{${gente ? '' : `float gr=memN(vMem.xz*1.3+vMem.y*1.1)*.5+memN(vMem.xz*5.7+vMem.y*4.3)*.3+memN(vMem.xz*vec2(23.,21.)+vMem.y*19.)*.2;diffuseColor.rgb*=.66+.68*gr;`}vec3 q=vMem-uCentro;float dM=length(q.xz)+max(q.y,0.)*.55+(memN(vMem.xz*.9+vMem.y*.7)-.5)*3.2+(memN(vMem.xz*4.+vMem.y*3.)-.5)*.7;
float k=smoothstep(-.35,.35,uOnda-dM),lM=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 ap=mix(vec3(lM)*uSepia,diffuseColor.rgb,max(uViva,${temViva ? 'vViva' : gente ? '.42' : '0.12'}));
vec3 mt=uCor*(.22+.95*sqrt(lM))*(.9+.2*memN(vMem.xz*9.+vMem.y*9.));diffuseColor.rgb=mix(ap,mt,k*.94);memK=k;memE=exp(-pow((uOnda-dM)*1.5,2.))*step(.02,uOnda)*step(uOnda,60.);}`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uBorda*memE*1.5+uCor*memK*uBrilho' + (temViva ? '+diffuseColor.rgb*step(.95,vViva)*(1.-memK)*.35' : '') + ';')
        .replace('#include <opaque_fragment>', `{vec3 nM=normalize(normal),vM=normalize(vViewPosition),rM=reflect(-vM,nM);float fM=pow(1.-max(dot(nM,vM),0.),3.),bM=.5+.5*rM.y,hM=smoothstep(.62,.8,bM+.16*memN(vMem.xz*2.+vMem.y*2.))*.7+smoothstep(.3,.36,bM)*(1.-smoothstep(.4,.52,bM))*.22;outgoingLight=mix(outgoingLight,outgoingLight*(1.-.55*uMetal+.5*uMetal*bM)+uCor*(hM*uMetal*${chao ? '.16' : '.6'}+fM*(.12+.3*uMetal)),memK);}
#include <opaque_fragment>`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,memK*uBrilho*2.);')
        .replace('void main() {', 'float memK=0.,memE=0.;\nvoid main() {');
    };
    mat.customProgramCacheKey = () => chave + '|memoria' + (temViva ? 1 : 0) + (gente ? 1 : 0); return mat;
  }
  const lote = criaLote(THREE); C.monta(lote, r);
  const cenario = lote.malha(pinta(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: THREE.DoubleSide }), true)); cenario.receiveShadow = cenario.castShadow = true; group.add(cenario); meu.push(cenario.geometry, cenario.material);
  const piso = malhaDoPiso(THREE, lote.piso, pinta(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, side: THREE.DoubleSide }), false, true)); group.add(piso); meu.push(piso.geometry, piso.material);
  // o céu da lembrança: horizonte aceso, nuvens de tinta e o escuro por cima
  const ceuMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uH: { value: new THREE.Color(C.env.ceu[0]) }, uZ: { value: new THREE.Color(C.env.ceu[1]) }, uN: { value: new THREE.Color(C.env.ceu[2]) } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;uniform float uT;uniform vec3 uH,uZ,uN;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec2 q=d.xz/(y+.32);float c=fb(q*1.5+vec2(uT*.012,0.)+fb(q*2.+3.)*.9),w=.5+.5*dot(normalize(d.xz),normalize(vec2(-.5,-1.)));w=.35+.65*w*w;c=mix(.42,c,smoothstep(.0,.16,d.y));vec3 o=mix(uH*(.35+.9*w),uZ,smoothstep(0.,.5,y+(c-.5)*.16));o=mix(o,uN*(.5+.8*w),smoothstep(.5,.78,c)*(1.-smoothstep(.25,.85,y))*.75);vec2 g=d.xz/(y+.4)*70.,gi=floor(g);float e=step(.992,h(gi))*smoothstep(.22,.05,length(fract(g)-.5))*smoothstep(.12,.5,y)*(1.-smoothstep(.4,.6,c));o+=e*.8;o=mix(uH*.3,o,smoothstep(-.35,.02,d.y));gl_FragColor=vec4(o,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(130, 40, 24), ceuMat); ceu.frustumCulled = false; ceu.renderOrder = -10; group.add(ceu); meu.push(ceu.geometry, ceuMat);
  const br = brotos(THREE, C.brota, r, low); br.livre(key); group.add(br.mesh); meu.push(br.mesh.geometry, br.mesh.material);

  // a luz de cada momento: feixe fino e anel no chão
  const feixeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uC: { value: new THREE.Color(C.onda.borda) } },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform float uT,uA;uniform vec3 uC;void main(){float f=pow(1.-vU.y,1.8)*(.55+.45*sin(vU.x*25.1+uT*.8)*sin(vU.x*12.6-uT*.5));gl_FragColor=vec4(uC,f*uA*.5);}' });
  const anelMat = new THREE.MeshBasicMaterial({ color: C.onda.borda, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const luz = new THREE.Group(), cil = new THREE.Mesh(new THREE.CylinderGeometry(.75, .95, 5.5, 26, 1, true), feixeMat), anel = new THREE.Mesh(new THREE.RingGeometry(.92, 1.02, 44), anelMat); cil.position.y = 2.75; anel.rotation.x = -Math.PI / 2; anel.position.y = .05; luz.add(cil, anel); group.add(luz); meu.push(cil.geometry, anel.geometry, feixeMat, anelMat);

  // poeira de luz no ar
  const N = low ? 90 : 190, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 22; pp[i * 3] = Math.cos(a) * d; pp[i * 3 + 1] = r() * 7; pp[i * 3 + 2] = Math.sin(a) * d; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; let pt = null;
  if (cv) { cv.width = cv.height = 32; const g = cv.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.4, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); pt = new THREE.CanvasTexture(cv); }
  const pm = new THREE.PointsMaterial({ map: pt, color: C.brota === 'cinza' ? 0xd8b0a0 : C.onda.borda, size: .07, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), poeira = new THREE.Points(pg, pm); poeira.frustumCulled = false; group.add(poeira); meu.push(pg, pm); if (pt) meu.push(pt);

  /* ---------- Gente ---------- */
  const gente = [], bronze = new THREE.MeshStandardMaterial({ color: 0xa87a35, roughness: .4, metalness: .3 }), couro = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: .8 }), papel = new THREE.MeshStandardMaterial({ color: PAPEL, roughness: .8, side: THREE.DoubleSide }), osso = new THREE.MeshStandardMaterial({ color: 0xc9a878, roughness: .6 }); for (const q of [bronze, couro, papel, osso]) { pinta(q, false); meu.push(q); }
  const v3 = new THREE.Vector3(); let morto = false;
  const naMao = (holder, obj, lado = /right.*hand$|hand.*right|hand_r$/i, d = [0, -.06, .05]) => { let h = null; holder.traverse(o => { if (!h && o.isBone && lado.test(o.name)) h = o; }); if (!h) return; holder.updateMatrixWorld(true); h.getWorldPosition(v3); holder.worldToLocal(v3); obj.position.set(v3.x + d[0], v3.y + d[1], v3.z + d[2]); holder.add(obj); holder.updateMatrixWorld(true); h.attach(obj); };
  /** Casaco comprido e gola: o modelo base é justo no corpo. perfil = [altura, raio]. */
  const manto = (h, osso, perfil, cor, prof = .72, aberto = .5) => { const [ox, oz] = centro(h); let b = null; h.traverse(o => { if (!b && o.isBone && osso.test(o.name)) b = o; }); if (!b) return; const n = 34, pos = [], idx = []; for (const [y, R] of perfil) for (let i = 0; i <= n; i++) { const a = aberto / 2 + i / n * (Math.PI * 2 - aberto), w = R * (1 + .035 * Math.sin(a * 9) * (1 - y)); pos.push(ox + Math.sin(a) * w, y, oz + Math.cos(a) * w * prof - .01); } for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const mt = pinta(new THREE.MeshStandardMaterial({ color: cor, roughness: .9, side: THREE.DoubleSide }), false, false, true), o = new THREE.Mesh(g, mt); h.add(o); h.updateMatrixWorld(true); b.attach(o); meu.push(g, mt); };
  const botas = h => { h.updateMatrixWorld(true); const B = {}; h.traverse(o => { if (o.isBone) B[o.name.toLowerCase().replace(/[^a-z]/g, '')] = o; }); const W = o => h.worldToLocal(o.getWorldPosition(new THREE.Vector3())); for (const l of ['left', 'right']) { const pe = B[l + 'foot'], per = B[l + 'lowerleg'] || B[l + 'leg'], dedo = B[l + 'toes'] || B[l + 'toebase']; if (!pe || !per) continue; const f = W(pe), k = W(per), d = dedo ? W(dedo) : f.clone().add(new THREE.Vector3(0, -.05, .12)), e = f.clone().lerp(k, .62), L = e.distanceTo(f), cano = new THREE.Mesh(new THREE.CylinderGeometry(.088, .066, L + .05, 14, 1, true), couro), sola = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), couro); cano.position.copy(f).add(e).multiplyScalar(.5); cano.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().sub(f).normalize()); const v = d.clone().sub(f); sola.scale.set(.07, .074, .19); sola.position.copy(f).addScaledVector(v, .72); sola.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize()); h.add(cano, sola); h.updateMatrixWorld(true); per.attach(cano); pe.attach(sola); meu.push(cano.geometry, sola.geometry); } couro.side = THREE.DoubleSide; };
  // centro do corpo no chão do morador (alguns clipes começam fora da origem)
  const centro = h => { let b = null; h.traverse(o => { if (!b && o.isBone && /hips/i.test(o.name)) b = o; }); if (!b) return [0, 0]; h.updateMatrixWorld(true); const q = h.worldToLocal(b.getWorldPosition(new THREE.Vector3())); return [q.x, q.z]; };
  const pecas = (c, h) => {
    const [ox, oz] = centro(h);
    if (c.casaco) { botas(h); if (c.role !== 'sit') manto(h, /spine|hips/i, [[.36, .35], [.6, .3], [.86, .235], [1.0, .205], [1.12, .215], [1.24, .235]], c.casaco, .78); const t = c.role === 'sit' ? -.38 : 0; manto(h, /upperchest|chest|spine0?2|spine1/i, [[.98 + t, .375], [1.12 + t, .37], [1.26 + t, .345], [1.37 + t, .3], [1.44 + t, .22], [1.5 + t, .12]], c.casaco, .74, .35); manto(h, /upperchest|chest|spine0?2|spine1/i, [[1.42 + t, .255], [1.475 + t, .235], [1.525 + t, .15], [1.545 + t, .105]], c.gola, .8, .35); }
    if (c.sineta) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.045, .1, .15, 12, 1, true), bronze), b = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .14, 7), couro); bronze.side = THREE.DoubleSide; a.position.y = -.12; b.position.y = .02; g.add(a, b); naMao(h, g); meu.push(a.geometry, b.geometry); }
    if (c.carta) { const a = new THREE.Mesh(new THREE.PlaneGeometry(.2, .27), papel); a.rotation.x = -.9; naMao(h, a, undefined, [.06, .06, .08]); meu.push(a.geometry); }
    if (c.trompa) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.075, .014, .62, 9, 1, true), osso); osso.side = THREE.DoubleSide; a.rotation.x = 1.25; naMao(h, a, undefined, [-.05, .1, .2]); meu.push(a.geometry); }
    if (c.saco) { const a = new THREE.Mesh(new THREE.SphereGeometry(.24, 9, 7), new THREE.MeshStandardMaterial({ color: PANO, roughness: .95 })); pinta(a.material, false); a.scale.set(1, 1.2, .8); a.position.set(ox + .05, 1.0, oz + .3); h.add(a); meu.push(a.geometry, a.material); }
    if (c.mala) { const a = new THREE.Mesh(new THREE.BoxGeometry(.14, .3, .42), couro), b = new THREE.Mesh(new THREE.TorusGeometry(.3, .014, 5, 26), couro), y = c.role === 'sit' ? .62 : .84; a.position.set(ox + .33, y, oz + .02); b.scale.set(.62, 1.12, 1); b.position.set(ox + .1, y + .3, oz + .03); b.rotation.set(0, .25, -.5); h.add(a); if (c.role !== 'sit') h.add(b); meu.push(a.geometry, b.geometry); }
  };
  const visivel = (c, i) => c.quando === undefined || c.quando === i || (i > 2 && c.quando === 2);
  let vez = 0;
  const pronto = (async () => {
    await Promise.all(C.gente.map(async c => {
      try {
        const n = await npc.create({ sex: c.sex, age: c.age, role: c.role || 'idle', x: 0, z: 0, yaw: 0, look: c.look || {} }); if (morto) return;
        const h = n.holder, base = h.position.y; h.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = !low; const um = m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.metalness = Math.min(q.metalness || 0, .2); meu.push(q); return pinta(q, false, false, true); }; o.material = Array.isArray(o.material) ? o.material.map(um) : um(o.material); } });
        if (c.clip && n.mixer) { const k = (n.animations || []).find(a => a.name === c.clip); if (k) { n.mixer.stopAllAction(); n.mixer.clipAction(k).play(); n.mixer.update(.4 + r() * 1.2); } }
        let y = c.y || 0; if (c.assento) y += c.assento - .45; if (c.ajoelha) { n.mixer && n.mixer.stopAllAction(); n.mixer = null; y += .1 - ajoelha(h, c.ajoelha); }
        pecas(c, h); { const [ox, oz] = c.role === 'sit' ? [0, 0] : centro(h), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw); h.position.set(c.x + (c.role === 'sit' ? h.position.x : 0) - (ox * cs + oz * sn), y + (base - solo), c.z + (c.role === 'sit' ? h.position.z : 0) - (oz * cs - ox * sn)); } h.rotation.y = c.yaw; h.visible = visivel(c, vez); group.add(h); gente.push({ c, h, mixer: n.mixer, k: 0 });
      } catch (e) { console.warn('Memória: morador não carregou.', e); }
    }));
  })();

  const env = { bg: C.env.bg, fog: C.env.fog, fogNear: 14, fogFar: C.env.far || 86, hemi: C.env.hemi, sun: C.env.sun, light: [C.env.luz, 15, 17, [0, 4, 0]], exposure: C.env.exp, lightFollow: false };
  let last = 0, tv = -1, dt0 = 0; const alvo = { x: C.pontos[0].x, z: C.pontos[0].z };
  const mira = i => { vez = i; const q = C.pontos[Math.min(i, 2)]; alvo.x = q.x; alvo.z = q.z; luz.visible = i < 3; if (i < 3) luz.position.set(q.x, 0, q.z); for (const g of gente) g.h.visible = visivel(g.c, i); };
  mira(0); env.light[3] = [alvo.x, 4.2, alvo.z];
  const roteiro = criaRoteiro(key, C.pontos, { fala: hooks.fala, momento(i) { mira(i); hooks.momento && hooks.momento(i); }, virada() { luz.visible = false; hooks.virada && hooks.virada(); } });
  return {
    key, group, env, refs: {}, pronto, roteiro, voz: C.voz, cam: C.cam, centro: O, pontos: C.pontos, info: MEMORIAS[key], tris: lote.tris,
    get alvo() { return roteiro.fase === 'ir' ? C.pontos[roteiro.i] : null; },
    get gente() { return gente.length; }, lista: () => gente,
    livre: (x, z) => memoriaLivre(key, x, z),
    /** Começa a virada (4 s até tomar tudo). */
    vira() { if (tv < 0) tv = 0; },
    get virada() { return tv < 0 ? 0 : Math.min(1, tv / 4.4); },
    update(now, camera, viewH, options) {
      const t = now * .001, dt = Math.min(.1, t - last || .016); last = t; dt0 += dt; const P = options && options.player, hx = P ? P.x - group.position.x : 0, hz = P ? P.z - group.position.z : 0;
      feixeMat.uniforms.uT.value = ceuMat.uniforms.uT.value = t; anel.scale.setScalar(1 + Math.sin(t * 2.2) * .05); feixeMat.uniforms.uA.value = roteiro.fase === 'ir' ? 1 : Math.max(.12, feixeMat.uniforms.uA.value - dt); anelMat.opacity = .7 * feixeMat.uniforms.uA.value;
      const L = env.light[3], k = 1 - Math.exp(-2.4 * dt); L[0] += (alvo.x - L[0]) * k; L[2] += (alvo.z - L[2]) * k;
      if (tv >= 0) { tv += dt; const u = Math.min(1, tv / 4.4), e = u * u * (3 - 2 * u); U.uOnda.value = C.solta ? 34 * (1 - e) - 3 * e : .02 + 36 * e; if (C.solta) { U.uViva.value = .16 + .84 * e; env.light[1] = 15 + 7 * e; } br.tick(t, (x, z) => { const d = Math.hypot(x - O.x, z - O.z); return C.solta ? d > U.uOnda.value + 1 : d < U.uOnda.value - .6; }); }
      // o instante só anda perto do herói; depois da virada, para de vez (ou, na última, volta a andar para todos)
      for (const g of gente) { if (!g.mixer || !g.h.visible) continue; const d = Math.hypot(g.h.position.x - hx, g.h.position.z - hz), pego = tv >= 0 && !C.solta && Math.hypot(g.h.position.x - O.x, g.h.position.z - O.z) < U.uOnda.value; const w = pego ? 0 : tv >= 0 && C.solta ? 1 : Math.max(0, Math.min(1, (7.5 - d) / 3)); g.k += (w - g.k) * (1 - Math.exp(-(pego ? 12 : 3) * dt)); if (g.k > .01) g.mixer.update(dt * g.k); }
      const a = pg.attributes.position, desce = C.brota === 'cinza' || C.brota === 'gelo'; for (let i = 0; i < N; i++) { a.array[i * 3 + 1] += dt * (desce ? -1 : 1) * (.08 + (i % 5) * .05) * (tv >= 0 ? 3 : 1); if (a.array[i * 3 + 1] > 7) a.array[i * 3 + 1] = 0; else if (a.array[i * 3 + 1] < 0) a.array[i * 3 + 1] = 7; a.array[i * 3] += Math.sin(t * .6 + i) * dt * .12; } a.needsUpdate = true;
    },
    dispose() { morto = true; for (const g of gente) { g.mixer && g.mixer.stopAllAction(); group.remove(g.h); } br.mesh.dispose(); for (const o of meu) o.dispose && o.dispose(); }
  };
}
