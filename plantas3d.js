/**
 * Mod 550 (C5) — as plantas que se colhem no mapa (regras em plantas.js). Cada espécie é uma malha só, com pétalas curvas, cor por
 * ponto e um brilho próprio que respira: dá para ver de longe que aquilo se pega, sem seta e sem texto.
 * Colher é passar perto: o pé some com um estalo e a pintura da planta voa para o herói (pecas3d.js).
 */
import { perto, VOLTA_PLANTA } from './plantas.js';
const TAU = Math.PI * 2, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(v => Math.pow(v, 2.2));
function malha(T) {
  const P = [], C = [], L = [], I = [], v = new T.Vector3();
  const G = {
    /** Superfície: f(u, v) → [x, y, z]; cor(u, v) → [r, g, b]; luz(u, v) → 0..1 */
    sup(nu, nv, f, cor, luz = () => 0, m = null) {
      const b = P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = f(i / nu, j / nv); v.set(a[0], a[1], a[2]); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); C.push(...cor(i / nu, j / nv)); L.push(luz(i / nu, j / nv)); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; I.push(a, c, a + 1, c, c + 1, a + 1); }
    },
    /** Pétala ou folha: comprida em +Y, abre para +Z conforme `cai`; `bico` afina a ponta. */
    petala({ L: l, W: w, cai = .6, taca = .25, bico = 1, c0, c1, l0 = 0, l1 = 0, m, onda = 0, n = 6 }) {
      G.sup(n, 4, (u, q) => { const s = q * 2 - 1, wv = w * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + u * .9)), .75) * (1 - Math.pow(u, 3) * .5 * bico), a = u * cai; return [s * wv, l * u * Math.cos(a * .8), l * u * Math.sin(a) + s * s * taca * wv + onda * Math.sin(u * 9 + s * 3) * w]; },
        (u, q) => mix(c0, c1, Math.min(1, u * .9 + Math.abs(q * 2 - 1) * .18)), u => l0 + (l1 - l0) * u, m);
    },
    /** Tubo por uma curva p(u) → [x, y, z]; raio r(u). */
    tubo(p, r, c0, c1, { nu = 10, nv = 6, luz = 0, m } = {}) {
      G.sup(nu, nv, (u, q) => { const a = p(u), b = p(Math.min(1, u + .01)), z = p(Math.max(0, u - .01)), d = new T.Vector3(b[0] - z[0], b[1] - z[1], b[2] - z[2]).normalize(), x = new T.Vector3(0, 0, 1).cross(d); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); const y = d.clone().cross(x), k = q * TAU, R = r(u, k); return [a[0] + (x.x * Math.cos(k) + y.x * Math.sin(k)) * R, a[1] + (x.y * Math.cos(k) + y.y * Math.sin(k)) * R, a[2] + (x.z * Math.cos(k) + y.z * Math.sin(k)) * R]; }, u => mix(c0, c1, u), () => luz, m);
    },
    /** Torno: r(u) e y(u) em volta de Y. */
    torno(r, y, cor, { nu = 10, nv = 12, luz = () => 0, m } = {}) { G.sup(nu, nv, (u, q) => { const a = q * TAU, R = r(u, a); return [Math.cos(a) * R, y(u, a), -Math.sin(a) * R]; }, cor, luz, m); },
    fim() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('luz', new T.Float32BufferAttribute(L, 1)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
  };
  G.em = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(s, s, s));
  return G;
}
const VERDE = hex(0x2f5a2c), VERDE2 = hex(0x7fae4a);
const folhas = (G, n, l, w, c0 = VERDE, c1 = VERDE2, cai = 1.1) => { for (let i = 0; i < n; i++) G.petala({ L: l * (.8 + .4 * (i * .618 % 1)), W: w, cai, taca: .5, c0, c1, m: G.em(0, 0, 0, .35 + .3 * (i * .37 % 1), i / n * TAU + .4) }); };
const FAZ = {
  campanula(G) {
    folhas(G, 6, .3, .035); const az = hex(0x1f49d8), cl = hex(0x9fd4ff);
    [[.55, .3, 0], [.42, .26, 2.2], [.34, .2, 4.3]].forEach(([h, l, a]) => { const px = u => [Math.sin(a) * l * u * u, h * Math.sin(u * 1.9) / Math.sin(1.57), Math.cos(a) * l * u * u]; G.tubo(px, () => .009, VERDE, VERDE2);
      for (const k of [1, .74]) { const [x, y, z] = px(k), s = k < 1 ? .8 : 1; G.torno((u, b) => (.012 + .062 * Math.pow(u, .55) + .035 * Math.pow(u, 6) * (1 + .5 * Math.cos(b * 5))) * s, (u, b) => (-.15 * u - .018 * Math.pow(u, 5) * Math.cos(b * 5)) * s, u => mix(az, cl, Math.pow(u, 1.6)), { nv: 20, luz: u => .25 + .5 * u, m: G.em(x, y, z, .3, a) }); } });
  },
  cogumelo(G) {
    const ve = hex(0xc0201c), es = hex(0x7a0f12), br = hex(0xf3e6cf), ca = hex(0xb79c78); folhas(G, 9, .13, .012, VERDE, VERDE2, .5);
    [[0, 0, 1.25, .1], [.17, .06, .8, .3], [-.12, .13, .65, -.3], [.03, -.16, .5, .5]].forEach(([x, z, s, t]) => { const m = G.em(x, 0, z, t * .4, x * 9, t * .35, s);
      G.torno(u => .045 - .014 * Math.sin(u * 3) + .02 * Math.pow(1 - u, 4), u => u * .2, u => mix(ca, br, u), { m }); G.torno(u => .135 * Math.sin(Math.min(1, u * 1.02) * 1.72), u => .185 + .1 * Math.cos(u * 1.72), u => mix(ve, es, u * u), { nv: 16, luz: () => .16, m }); G.torno(u => .03 + .1 * u, u => .2 - .03 * u, () => br, { nu: 2, m });
      for (let i = 0; i < 11; i++) { const a = i * 2.4, k = .18 + .8 * Math.sqrt(i / 11), R = .135 * Math.sin(k * 1.5), w = .013 + .006 * (i % 3); G.torno(u => w * Math.sin(u * 1.57), u => w * .5 * Math.cos(u * 1.57), () => br, { nu: 3, nv: 7, luz: () => .1, m: m.clone().multiply(G.em(Math.cos(a) * R, .188 + .1 * Math.cos(k * 1.5), Math.sin(a) * R, Math.sin(a) * k * 1.1, 0, -Math.cos(a) * k * 1.1)) }); } });
  },
  favo(G) {
    const ou = hex(0xffa41c), es = hex(0x8a3c06), cl = hex(0xffdc7a), ma = hex(0x4a2c16); G.tubo(u => [-.3 + .6 * u, .05 + .03 * Math.sin(u * 3), .1 * Math.sin(u * 4)], u => .055 - .02 * u, ma, hex(0x6a4526), { nv: 8 }); folhas(G, 5, .2, .04);
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) { const x = (i + (j % 2) * .5) * .068, y = .14 + j * .058, q = (x / .24) ** 2 + ((y - .28) / .2) ** 2; if (q > 1) continue; const f = .05 * (1 - q); for (const l of [1, -1]) G.torno(u => u < .5 ? .037 : .037 - .03 * (u - .5) * 2, u => u < .5 ? u * 2 * (.04 + f) : .04 + f - (u - .5) * .05, u => u < .5 ? mix(es, ou, u * 2) : mix(cl, ou, (u - .5) * 2), { nu: 4, nv: 6, luz: u => u > .5 ? .55 : .12, m: G.em(x, y, 0, l * Math.PI / 2, 0) }); }
    G.torno(u => .012 * Math.sin(u * 3.1) + .003, u => -.14 * u, () => ou, { nv: 7, luz: () => .5, m: G.em(.08, .13, .05) });
  },
  rosabrasa(G) {
    const pr = hex(0x140c0e), br = hex(0xff5a12), es = hex(0x241a14); G.tubo(u => [.04 * Math.sin(u * 3), .3 * u, 0], () => .013, es, es); for (let i = 0; i < 4; i++) G.petala({ L: .15, W: .04, cai: 1, taca: .4, c0: es, c1: br, l1: .3, m: G.em(0, .06 + i * .05, 0, 1.1, i * 2.3) });
    for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4; G.sup(5, 6, (u, q) => { const s = q * 2 - 1, w = (.045 + .06 * k) * Math.pow(Math.sin(Math.PI * Math.min(1, .15 + u * .72)), .6), ab = .1 + k * 1.15, R = .012 + .05 * k + Math.sin(ab) * u * (.07 + .075 * k) - Math.pow(u, 6) * .012, an = s * w / Math.max(.035, R + .02); return [Math.sin(an) * (R + .012), .3 + Math.cos(ab) * u * (.1 + .05 * k) + .03 * (1 - k), Math.cos(an) * (R + .012)]; }, (u, q) => mix(pr, br, Math.pow(Math.max(u, Math.abs(q * 2 - 1) * u), 7)), (u, q) => .95 * Math.pow(Math.max(u, Math.abs(q * 2 - 1) * .96 * u), 7), G.em(0, 0, 0, 0, a)); }
  },
  cerejeira(G) {
    const ma = hex(0x3a2420), rs = hex(0xff9ec4), br = hex(0xfff0f5), nu = hex(0xd8467c); const g = (p, r) => G.tubo(p, u => r * (1 - .7 * u), ma, hex(0x5a3a30)); const A = u => [.26 * u * u + .03 * Math.sin(u * 7), .62 * u, .04 * Math.sin(u * 5)], B = u => { const [x, y, z] = A(.42); return [x - .26 * u, y + .2 * u + .04 * Math.sin(u * 4), z + .08 * u]; }, D = u => { const [x, y, z] = A(.65); return [x + .16 * u, y + .02 + .1 * u, z - .14 * u]; }; g(A, .022); g(B, .013); g(D, .011);
    [[A, 1, 1], [A, .82, .9], [A, .55, .85], [B, 1, 1], [B, .7, .8], [B, .4, .75], [D, 1, .95], [D, .55, .8], [A, .32, .7]].forEach(([p, u, s], i) => { const [x, y, z] = p(u), m = G.em(x, y + .01, z, .7 + .5 * Math.sin(i * 2.1), i * 2.4, 0, s); for (let k = 0; k < 5; k++) G.petala({ L: .075, W: .036, cai: .5, taca: .5, bico: -.4, n: 4, c0: nu, c1: i % 3 ? br : rs, l0: .1, l1: .28, m: m.clone().multiply(G.em(0, 0, 0, 1.05, k / 5 * TAU)) }); for (let k = 0; k < 6; k++) G.tubo(u => [Math.sin(k * 1.05) * .018 * u, .035 * u, Math.cos(k * 1.05) * .018 * u], u => .002 + .003 * u, nu, hex(0xffd25a), { nu: 2, nv: 4, luz: .4, m }); });
  },
  liriogelo(G) {
    const az = hex(0x6fc0f2), cl = hex(0xf0fbff); folhas(G, 5, .34, .035, hex(0x2b5a66), hex(0x9fd6e2)); G.tubo(u => [.05 * u * u, .4 * u, 0], () => .013, hex(0x2b5a66), hex(0x8cc6d6));
    for (let i = 0; i < 6; i++) G.petala({ L: i % 2 ? .25 : .28, W: i % 2 ? .05 : .062, cai: 1.05, taca: .45, onda: .06, n: 8, c0: az, c1: cl, l0: .5, l1: .3, m: G.em(.05, .39, 0, .5 + (i % 2) * .14, i / 6 * TAU) }); for (let k = 0; k < 6; k++) G.tubo(u => [.05 + Math.sin(k * 1.05) * .06 * u * u, .39 + .15 * u, Math.cos(k * 1.05) * .06 * u * u], u => .003 + .004 * Math.pow(u, 6), cl, hex(0x3f7af0), { nu: 5, nv: 4, luz: .7 });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, R = .09 + .05 * (i % 3), h = .07 + .06 * (i * .618 % 1); G.torno(u => u < .7 ? .02 : .02 * (1 - (u - .7) / .3), u => h * u, u => mix(az, cl, u), { nu: 4, nv: 6, luz: () => .35, m: G.em(Math.cos(a) * R, -.01, Math.sin(a) * R, Math.sin(a) * .4, 0, -Math.cos(a) * .4) }); }
  },
  amora(G) {
    const ro = hex(0x3a14a8), cl = hex(0x9a6cff), f0 = hex(0x2b2350), f1 = hex(0x8f7ad8); [[0, .5, .2], [2.2, .42, .24], [4.2, .36, .2]].forEach(([a, h, l], i) => { const p = u => [Math.sin(a) * l * u * u, h * (u * 1.25 - .3 * u * u * u), Math.cos(a) * l * u * u]; G.tubo(p, u => .011 * (1 - .5 * u), hex(0x2a1c30), f0);
      for (let k = 0; k < 6; k++) { const [x, y, z] = p(.3 + k * .14); G.petala({ L: .13, W: .035, cai: .9, taca: .5, c0: f0, c1: f1, l1: .12, m: G.em(x, y, z, 1.05, a + (k % 2 ? 1.3 : -1.3) + k * .2) }); }
      for (let k = 0; k < 6; k++) { const [x, y, z] = p(.5 + k * .1), s = .026 + .008 * ((k * 7 + i) % 3), b = k * 2.4 + i, m = G.em(x + Math.cos(b) * .045, y - .03, z + Math.sin(b) * .045); G.torno(u => s * Math.sin(u * Math.PI), u => -s * Math.cos(u * Math.PI), u => mix(ro, cl, Math.pow(u, 3)), { nu: 7, nv: 10, luz: u => .15 + .5 * Math.pow(u, 4), m }); } });
  },
  cacto(G) {
    const v0 = hex(0x1f4a34), v1 = hex(0x6fa65a), br = hex(0xfffdf0), am = hex(0xffd040); const c = (x, z, h, r) => { G.torno((u, a) => r * (.75 + .25 * Math.sin(u * 3)) * Math.pow(Math.max(0, 1 - Math.pow(u, 6)), .5) * (1 + .13 * Math.cos(a * 9)), u => h * u, (u) => mix(v0, v1, .3 + .6 * u), { nu: 10, nv: 36, m: G.em(x, 0, z) }); for (let k = 0; k < 9; k++) for (let j = 1; j < 6; j++) { const a = k / 9 * TAU, R = r * 1.1; for (const s of [-.5, .5]) G.tubo(u => [Math.cos(a + s * u * .5) * (R + .035 * u), h * j / 6.5 + .012 * u, Math.sin(a + s * u * .5) * (R + .035 * u)].map((q, n) => q + (n === 0 ? x : n === 2 ? z : 0)), u => .0022 * (1 - u), hex(0xf4e6c0), br, { nu: 1, nv: 3 }); } }; c(0, 0, .3, .095); c(.16, .05, .17, .06);
    for (const [n, l, a, w] of [[10, .16, 1.15, .03], [9, .14, .8, .028], [7, .1, .45, .024]]) for (let i = 0; i < n; i++) G.petala({ L: l, W: w, cai: .5, taca: .5, n: 5, c0: hex(0xd8efb8), c1: br, l0: .15, l1: .32, m: G.em(0, .285, 0, a, i / n * TAU + a) }); for (let k = 0; k < 12; k++) G.tubo(u => [Math.sin(k * .52) * .035 * u, .29 + .065 * u, Math.cos(k * .52) * .035 * u], u => .002 + .004 * u, am, am, { nu: 2, nv: 4, luz: .5 });
  },
  raizouro(G) {
    const o0 = hex(0x8a5208), o1 = hex(0xffc23a), cl = hex(0xfff0a8); const e = (a0, R, h, s, r) => G.tubo(u => { const a = a0 + u * s, q = R * (1 - u * .72); return [Math.cos(a) * q, .02 + h * Math.pow(u, .85) + .02 * Math.sin(u * 14), Math.sin(a) * q]; }, (u, k) => r * (1 - .8 * u) * (1 + .12 * Math.sin(k * 3 + u * 16)), o0, o1, { nu: 34, nv: 8, luz: .5 }); e(0, .2, .5, 9, .042); e(2.2, .17, .4, -7, .03); e(4.1, .22, .3, 6, .026); folhas(G, 5, .16, .03, hex(0x7a5a10), hex(0xffe07a));
    G.torno(u => .035 * Math.sin(u * Math.PI), u => .52 - .045 * Math.cos(u * Math.PI), () => cl, { nu: 7, nv: 10, luz: () => 1 });
  }
};
const COR = { campanula: 0x6fb8ff, cogumelo: 0xff8a70, favo: 0xffc040, rosabrasa: 0xff7a30, cerejeira: 0xffa8d0, liriogelo: 0xaee6ff, amora: 0xb08aff, cacto: 0xfff2b0, raizouro: 0xffd860 };
export function criaPlantas3D(T, cena, { chao, livre, solta, prepara = o => Promise.resolve(o) }) {
  const geo = new Map(), vivos = new Map(), colhidos = new Map(), U = { uT: { value: 0 } }; let espera = 0, pronto = false;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: T.DoubleSide });
  mat.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = 'attribute float luz;varying float vLuz;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz=luz;{float f=modelMatrix[3].x+modelMatrix[3].z,k=position.y*position.y;transformed.x+=sin(uT*1.7+f)*.11*k;transformed.z+=cos(uT*1.3+f*1.7)*.08*k;}'); s.fragmentShader = 'varying float vLuz;uniform float uT;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vLuz*(1.05+.3*sin(uT*2.2));'); };
  mat.customProgramCacheKey = () => 'planta-550';
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), im = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = x / 31.5 - 1, v = y / 31.5 - 1, r = Math.hypot(u, v), a = Math.min(1, Math.exp(-r * r * 26) + .8 * Math.exp(-Math.abs(u * v) * 260) * Math.pow(Math.max(0, 1 - r), 2.2)); im.data.set([255, 255, 255, a * 255], (y * 64 + x) * 4); } g.putImageData(im, 0, 0); const estrela = new T.CanvasTexture(c);
  const forma = id => { if (!geo.has(id)) { const G = malha(T); FAZ[id](G); geo.set(id, G.fim()); } return geo.get(id); };
  const poe = q => {
    const gr = new T.Group(); gr.position.set(q.x, 0, q.z); const pes = [];
    for (let i = 0; i < q.n; i++) { const a = q.giro + i * 2.4, R = i ? .5 + .22 * i : 0, x = Math.cos(a) * R, z = Math.sin(a) * R, m = new T.Mesh(forma(q.id), mat); m.position.set(x, chao(q.x + x, q.z + z) - .015, z); m.rotation.y = a * 3; m.userData.s = 1.35 - .14 * i; m.castShadow = true; m.scale.setScalar(m.userData.s); gr.add(m); pes.push(m); }
    const e = new T.Sprite(new T.SpriteMaterial({ map: estrela, color: COR[q.id], transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); e.position.set(0, pes[0].position.y + .95, 0); gr.add(e); cena.add(gr); vivos.set(q.key, { q, gr, pes, e, fim: 0 });
  };
  const tira = k => { const v = vivos.get(k); if (!v) return; cena.remove(v.gr); v.e.material.dispose(); vivos.delete(k); };
  return {
    vivos, colhidos, forma, mat,
    quadro(dt, P, agora, montado, pode = true) {
      U.uT.value += dt; if (!pode) { for (const k of [...vivos.keys()]) tira(k); return; }
      if ((espera -= dt) <= 0) { espera = .6; const L = perto(P, colhidos, agora, 62), ids = new Set(L.map(q => q.key)); for (const [k, v] of vivos) if (!v.fim && !ids.has(k) && Math.hypot(v.q.x - P.x, v.q.z - P.z) > 70) tira(k);
        for (const q of L) { if (vivos.has(q.key)) continue; if (!livre(q.x, q.z)) { colhidos.set(q.key, Infinity); continue; } if (!pronto) { pronto = 1; const m = new T.Mesh(forma(q.id), mat); m.position.set(q.x, chao(q.x, q.z), q.z); prepara(m).finally(() => { pronto = true; }); } if (pronto === true) { poe(q); break; } } }
      for (const [k, v] of vivos) {
        if (v.fim) { v.fim += dt; const s = Math.max(0, 1 - v.fim * 4) * (1 + Math.sin(Math.min(1, v.fim * 8) * Math.PI) * .35); v.pes.forEach(m => m.scale.setScalar(Math.max(.001, m.userData.s * s))); v.e.scale.setScalar(.6 + v.fim * 7); v.e.material.opacity = Math.max(0, 1 - v.fim * 3.4); if (v.fim > .32) tira(k); continue; }
        const t = U.uT.value + v.q.giro, d = Math.hypot(v.q.x - P.x, v.q.z - P.z), b = Math.pow(Math.max(0, Math.sin(t * 1.4)), 8); v.e.scale.setScalar(.25 + .5 * b + (v.q.id === 'raizouro' ? .5 : 0)); v.e.material.opacity = .25 + .75 * b; v.e.material.rotation = t * .3; v.e.position.y = v.pes[0].position.y + .85 + .08 * Math.sin(t * 1.1);
        if (d < (montado ? 2.8 : 1.7) && Math.abs(P.y - v.pes[0].position.y) < 2.2) { v.fim = .001; colhidos.set(k, agora + VOLTA_PLANTA); for (let i = 0; i < v.q.n; i++) solta(v.q.id, 1, v.q.x, v.pes[0].position.y, v.q.z); }
      }
    }
  };
}
