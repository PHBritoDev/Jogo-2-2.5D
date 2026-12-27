/**
 * MOD 394 — Ato VI: o DESERTO PROFUNDO ("jornada caótica até o deserto", docs/roteiro/M7-ATO6.md, cena A6-01).
 *
 * Antes o deserto era um retângulo de 88 × 44 m no vale, com 34 meias-esferas de "duna": o jogador nunca sentia que
 * entrou num deserto. Agora é uma região própria de 3 × 3 km (pedido do criador; antes 1,4 km), longe de tudo (leste), onde TUDO que se vê é deserto:
 *  - mar de dunas em crista (vento oeste-sudoeste), vales de caravana, paredões de areia (erg) fechando o horizonte;
 *  - uma rota de caravana de ~1 km da chegada até a estátua, com lugares que contam o que o deserto engoliu;
 *  - luz própria (sol branco-quente, névoa ocre, exposição alta), areia soprada, miragem que some ao se aproximar.
 * A estátua, o portal misterioso e o portal dos anjos (DesertoKit.glb) ficam no fundo do deserto, com a mesma
 * disposição relativa de antes — as cenas do roteiro não mudam.
 *
 * Este arquivo: dados + relevo (puro, testado em node) + construtor das malhas (recebe THREE).
 */

import { pontoRedondo } from './ponto-redondo3d.js';
import { assentaPedra } from './assenta-pedra.js';
export const DEEP = Object.freeze({ x0: 1000, x1: 4000, z0: -1000, z1: 2000, base: 8, wall: 26 });
/** O desenho original (1,4 km) esticado para 3 km: os lugares guardam a mesma ordem e direção, com o dobro de travessia. */
export const DEEP_K = 3000 / 1400;
const mx = x => Math.round(1000 + (x - 1000) * DEEP_K), mz = z => Math.round(500 + (z - 500) * DEEP_K);
export const DEEP_ARRIVAL = Object.freeze({ x: mx(1090), z: mz(470), yaw: Math.PI / 2 });
/** Estátua no fundo do deserto; demais pontos com a mesma disposição relativa do deserto antigo. */
const S = { x: mx(1960), z: mz(662) };
export const DEEP_SITES = Object.freeze({
  statue: { x: S.x, z: S.z, yaw: Math.PI, r: 14.5 },
  offer: { x: S.x, z: S.z - 16.5 },
  orb: { x: S.x, y: 16.9, z: S.z - 7.1 } /* Mod 452: entre as mãos da estátua nova */,
  mystery: { x: S.x + 34, z: S.z + 16 },
  angels: { x: S.x - 32, z: S.z + 16, yaw: Math.PI / 2 },
  sandraStop: { x: S.x - 6, z: S.z - 20 }
});
/** Rota da caravana (a pessoa misteriosa corre por ela). */
export const DEEP_PATH = Object.freeze([
  ...[[1090, 470], [1170, 452], [1262, 486], [1352, 470], [1440, 512], [1532, 498], [1618, 540], [1700, 556],
  [1780, 590], [1856, 600], [1918, 612]].map(([x, z]) => [mx(x), mz(z)]), [S.x - 6, S.z - 30], [S.x - 6, S.z - 20]
]);

/** Lugares da travessia: cada um conta algo (uma vez por aparelho). r = raio de descoberta.
 *  Mod 451: os raios eram do deserto de 1,4 km; com 3 km, quatro lugares ficavam fora do alcance de quem seguia a trilha. */
export const DEEP_EVENTS = Object.freeze([
  { id: 'chegada', x: mx(1100), z: mz(470), r: 14, title: 'O MAR QUE FOI GUARDADO', line: 'Aqui era fundo de mar. O rio que enchia ele foi vendido parte por parte. Lá no fundo, o Guardador.' },
  { id: 'caravana', x: mx(1262), z: mz(500), r: 46, title: 'CARAVANA PERDIDA', line: 'Uma carroça meio enterrada. No diário do condutor: "Dia 9. A água acabou. Se alguém achar isto, diga à minha filha que eu tentei voltar."' },
  { id: 'miragem', x: mx(1395), z: mz(380), r: 226, title: 'MIRAGEM', line: 'Um lago brilha ao norte, parado. Quem vai até lá só acha areia quente: o deserto mostra o que a sede quer ver.' },
  { id: 'colosso', x: mx(1532), z: mz(528), r: 74, title: 'OSSADA DO COLOSSO', line: 'Costelas do tamanho de torres. Algo enorme morreu aqui muito antes dos Bispos — e o deserto ainda guarda a forma dele.' },
  { id: 'cidade', x: mx(1700), z: mz(590), r: 84, title: 'A CIDADE ENGOLIDA', line: 'Colunas e um arco quebrado saem da duna. Gravado na pedra: "Trocamos o rio por ouro. O ouro ficou; o rio, não."' },
  { id: 'obeliscos', x: mx(1880), z: mz(606), r: 20, title: 'O CAMINHO DOS OBELISCOS', line: 'As runas acendem uma a uma enquanto você passa. A estátua já sabe que você chegou.' }
]);
/** Mod 419 — o GASSI: corredor de chão duro entre as serras de areia do erg (como o Gassi Touil, no Grande Erg Oriental,
 * que segue o leito antigo do Oued Igharghar). É por ele que a travessia a pé (rio-vendido3d.js) entra no deserto: começa
 * fora da caixa, atravessa o paredão oeste e termina na chegada. GASSI_Y0/1 = cota do chão (mundo) no começo e no fim. */
export const DEEP_GASSI = Object.freeze([[958, 600], [1000, 540], [1080, 495], [DEEP_ARRIVAL.x, DEEP_ARRIVAL.z]].map(p => Object.freeze(p)));
export const GASSI_HW = 30, GASSI_Y0 = 22, GASSI_Y1 = DEEP.base + 3.5;
const GSEG = DEEP_GASSI.slice(1).map((b, k) => { const a = DEEP_GASSI[k], dx = b[0] - a[0], dz = b[1] - a[1]; return { a, dx, dz, L2: dx * dx + dz * dz, L: Math.hypot(dx, dz) }; });
export const GASSI_LEN = GSEG.reduce((t, g) => t + g.L, 0);
/** Distância até o eixo do gassi e posição ao longo dele (s em metros, 0 = boca oeste). */
export function gassiQuery(x, z) {
  let best = Infinity, s = 0, acc = 0;
  for (const g of GSEG) { const t = clamp(((x - g.a[0]) * g.dx + (z - g.a[1]) * g.dz) / g.L2, 0, 1), d = Math.hypot(x - g.a[0] - g.dx * t, z - g.a[1] - g.dz * t); if (d < best) { best = d; s = acc + t * g.L; } acc += g.L; }
  return { d: best, s };
}
/** Cota do chão do gassi (mundo): desce suave da boca oeste até a chegada. */
export function gassiFloor(s) { const t = clamp(s / GASSI_LEN, 0, 1), u = t * t * (3 - 2 * t); return GASSI_Y0 + (GASSI_Y1 - GASSI_Y0) * u; }
export const MIRAGE = Object.freeze({ x: mx(1395), z: mz(360), r: 34 });
export const COLOSSUS = Object.freeze({ x: mx(1540), z: mz(540), yaw: .55, len: 62 });
export const RUINS = Object.freeze({ x: mx(1702), z: mz(606) });
export const WRECK = Object.freeze({ x: mx(1262), z: mz(506), yaw: .4 });

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Mod 451: canto noroeste que NÃO é deserto. A estrada do Ato III (Ponte da Vigia → Invernália) passa ali; com a caixa inteira, o
 *  herói saía da neve, caía 70 m na areia, era caçado pelo Monstro de Areia e não conseguia mais subir: o Ato III não terminava. */
export const DEEP_CUT = Object.freeze({ x: 1560, z: -410 });
const cutEdge = (x, z) => { const a = x - DEEP_CUT.x, b = z - DEEP_CUT.z; return a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b); };
/** Distância até a borda (positiva dentro do deserto). */
export function edgeIn(x, z) { return Math.min(x - DEEP.x0, DEEP.x1 - x, z - DEEP.z0, DEEP.z1 - z, cutEdge(x, z)); }
export function inDeep(x, z, pad = 0) { return edgeIn(x, z) > -pad; }
/** Peso da região (0 fora → 1 a 60 m para dentro): luz e névoa do deserto. */
export function deepWeight(x, z) { return smooth(-30, 60, edgeIn(x, z)); }

/** Distância até a rota da caravana e posição ao longo dela (s em metros). */
export function pathQuery(x, z) {
  let best = Infinity, s = 0, acc = 0;
  for (let i = 1; i < DEEP_PATH.length; i++) {
    const [ax, az] = DEEP_PATH[i - 1], [bx, bz] = DEEP_PATH[i], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, L = Math.sqrt(L2);
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; s = acc + t * L; }
    acc += L;
  }
  return { d: best, s };
}
const ridge = v => { const t = (Math.sin(v) + 1) * .5; return t * t * (1.6 - .6 * t); };
/** Dunas cruas (sem rota/praças). */
export function duneField(x, z) {
  const warp = 16 * Math.sin(x * .0021 + z * .0017) + 10 * Math.sin(z * .0043 - x * .0012);
  let h = 12 * ridge((x + warp) * .0102 + z * .0036);
  h += 6 * ridge(x * .0041 - z * .0112 + warp * .012);
  h += 2.2 * ridge(x * .031 + z * .011 + warp * .05);
  h += 9 * Math.sin(x * .0023 + 1.3) * Math.cos(z * .0019 - .4);
  return h;
}
/** Altura do chão do deserto (Y de mundo). */
export function deepHeight(x, z) {
  let h = duneField(x, z);
  const q = pathQuery(x, z), pathH = 3.5 + 2.5 * Math.sin(q.s * .006) + 1.2 * Math.sin(q.s * .017);
  h = pathH + (h - pathH) * smooth(7, 74, q.d);
  // praças: estátua (todo o palco das cenas), cidade engolida, ossada
  for (const [px, pz, r0, r1, ph] of [[S.x, S.z + 4, 62, 104, 4], [RUINS.x, RUINS.z, 16, 40, 5], [COLOSSUS.x, COLOSSUS.z, 20, 46, 4.5], [MIRAGE.x, MIRAGE.z, 30, 60, 1.5]]) {
    const k = 1 - smooth(r0, r1, Math.hypot(x - px, z - pz)); if (k > 0) h += (ph - h) * k;
  }
  // erg: paredões de areia fechando o horizonte
  const e = edgeIn(x, z), wall = 1 - smooth(0, 190, e);
  h += 78 * wall * wall + 14 * wall * ridge(x * .013 + z * .009);
  // Mod 419: o gassi corta o paredão oeste (chão de reg duro; as encostas são as faces das dunas, ~35°)
  if (x < DEEP_ARRIVAL.x + 160) { const g = gassiQuery(x, z), k = 1 - Math.pow(smooth(GASSI_HW - 6, GASSI_HW + 100, g.d), .6);
    if (k > 0) { const f = gassiFloor(g.s) - DEEP.base + .5 * Math.sin(g.s * .05) * smooth(GASSI_HW, 6, g.d); h += (f - h) * k; } }
  return DEEP.base + h;
}
/** Contrato de terrain3D.boundaryDistance: > 45 bloqueia (a 25 m da borda, já no alto do erg). No gassi, livre. */
export function deepBoundary(x, z) { const b = 70 - edgeIn(x, z); if (b <= 44 || x > DEEP_ARRIVAL.x + 40) return b; const g = gassiQuery(x, z); return g.d < GASSI_HW + 8 ? Math.min(b, 30 + g.d * .3) : b; }

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) {
    const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m);
    pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const SAND_LO = [.58, .33, .16], SAND_HI = [.93, .66, .38], SAND_PATH = [.74, .53, .34];
/** Cor da areia do deserto profundo num ponto (o Rio Vendido usa a mesma na emenda). */
export function corDaAreia(x, z, o, k) {
  const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, dh = deepHeight(x + 3, z) - deepHeight(x - 3, z), lit = clamp(.55 + dh * .09, 0, 1), crest = smooth(.6, 1, ridge((x + 16 * Math.sin(x * .0021 + z * .0017)) * .0102 + z * .0036));
  const onPath = 1 - smooth(4, 16, pathQuery(x, z).d), n = .94 + .12 * (v - Math.floor(v));
  for (let c = 0; c < 3; c++) o[k + c] = (SAND_LO[c] + (SAND_HI[c] - SAND_LO[c]) * (lit * .75 + crest * .25)) * n * (1 - onPath * .25) + SAND_PATH[c] * onPath * .25;
}
/** Passo da malha do deserto (m): a malha vizinha encosta na mesma linha, sem fresta. */
export const celulaDoDeserto = low => low ? 22 : 15;
/** Ondulações do vento no chão (normal procedural); `peso` é uma expressão GLSL. */
const ONDAS = peso => `#include <normal_fragment_maps>
      { vec2 q=vDW.xz; float w=q.x*1.9+q.y*.55+sin(q.y*.31+q.x*.07)*2.4; float fade=(1.-smoothstep(18.,70.,length(vDW-cameraPosition)))*(${peso});
        vec3 rip=vec3(cos(w)*.16,0.,cos(w)*.05)*fade; normal=normalize(normal+(viewMatrix*vec4(rip,0.)).xyz); }`;
/** Mod 482: o chão do Rio Vendido vira a areia do deserto antes da emenda (x0→x1): some a textura de terra, entram as ondas. */
export function vestirDeAreia(mat, x0, x1) {
  mat.onBeforeCompile = sh => { const k = `smoothstep(${x0.toFixed(1)},${x1.toFixed(1)},vDW.x)`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvDW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;').replace('#include <map_fragment>', '#ifdef USE_MAP\ndiffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,vec3(1.),' + k + ');\n#endif').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-' + k + ';').replace('#include <normal_fragment_maps>', ONDAS(k)); };
  mat.customProgramCacheKey = () => 'areia-' + x0 + '-' + x1; return mat;
}
export function createDeepDesert(THREE, { low = false, skipHorizon = null } = {}) {
  const root = new THREE.Group(); root.name = 'deserto-profundo';
  const R = rng(394), cell = celulaDoDeserto(low), hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
  /* --- chão --- */
  const nx = Math.round((DEEP.x1 - DEEP.x0) / cell) + 1, nz = Math.round((DEEP.z1 - DEEP.z0) / cell) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = DEEP.x0 + i * cell, z = DEEP.z0 + j * cell, h = deepHeight(x, z), k = (j * nx + i) * 3;
    pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
    corDaAreia(x, z, col, k);
  }
  // normais pelo relevo (iguais nas bordas dos blocos)
  const nor = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = DEEP.x0 + i * cell, z = DEEP.z0 + j * cell, k = (j * nx + i) * 3;
    const hx = deepHeight(x + 1.5, z) - deepHeight(x - 1.5, z), hz = deepHeight(x, z + 1.5) - deepHeight(x, z - 1.5), l = Math.hypot(hx, 3, hz);
    nor[k] = -hx / l; nor[k + 1] = 3 / l; nor[k + 2] = -hz / l; }
  const sandMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0 });
  // ondulações do vento (normal procedural, sem textura): leitura de "areia" de perto, somem com a distância
  sandMat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvDW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;').replace('#include <normal_fragment_maps>', ONDAS('1.'));

  };
  const TILE = 40, ground = new THREE.Group(); ground.name = 'deserto-chao'; root.add(ground);
  for (let tj = 0; tj < nz - 1; tj += TILE) for (let ti = 0; ti < nx - 1; ti += TILE) {
    const w = Math.min(TILE, nx - 1 - ti) + 1, h = Math.min(TILE, nz - 1 - tj) + 1, P = new Float32Array(w * h * 3), C = new Float32Array(w * h * 3), Nn = new Float32Array(w * h * 3), I = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const src = ((tj + j) * nx + ti + i) * 3, dst = (j * w + i) * 3; for (let c = 0; c < 3; c++) { P[dst + c] = pos[src + c]; C[dst + c] = col[src + c]; Nn[dst + c] = nor[src + c]; } }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { if (cutEdge(DEEP.x0 + (ti + i + .5) * cell, DEEP.z0 + (tj + j + .5) * cell) < -cell) continue; const a = j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); }
    if (!I.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, sandMat); m.receiveShadow = true; m.name = 'deserto-chao'; ground.add(m);
  }
  /* --- horizonte: dunas gigantes além do erg (o mundo nunca "acaba" em branco) --- */
  { const P = 1900, c2 = low ? 190 : 150, X0 = DEEP.x0 - P, Z0 = DEEP.z0 - P, mx = Math.round((DEEP.x1 - DEEP.x0 + 2 * P) / c2) + 1, mz = Math.round((DEEP.z1 - DEEP.z0 + 2 * P) / c2) + 1;
    const p2 = [], c2a = [], i2 = [];
    for (let j = 0; j < mz; j++) for (let i = 0; i < mx; i++) { const x = X0 + i * c2, z = Z0 + j * c2, e = -edgeIn(x, z), out = smooth(-40, 500, e);
      const h = DEEP.base + 70 + out * (60 + 70 * ridge(x * .0031 + z * .0022)) - (e < 0 ? 40 : 0); p2.push(x, h, z); const t = .8 + .2 * out; c2a.push(.93 * t, .76 * t, .54 * t); }
    for (let j = 0; j < mz - 1; j++) for (let i = 0; i < mx - 1; i++) { const x = X0 + (i + .5) * c2, z = Z0 + (j + .5) * c2; if (edgeIn(x, z) > c2 * .6 || x < 720 || x < DEEP_CUT.x && z < DEEP_CUT.z || skipHorizon && skipHorizon(x, z)) continue; /* Mod 395: o avental não invade Eldória (cortava os morros como uma laje de areia) */ const a = j * mx + i, b = a + 1, c = a + mx, d = c + 1; i2.push(a, c, b, b, c, d); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(c2a, 3)); hg.setIndex(i2); hg.computeVertexNormals();
    const hz = new THREE.Mesh(hg, new THREE.MeshLambertMaterial({ vertexColors: true })); hz.name = 'deserto-horizonte'; hz.frustumCulled = false; root.add(hz); }
  /* --- rochas (arenito) --- */
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 + .18 * Math.sin(p.getX(i) * 5.1 + p.getZ(i) * 3.7); p.setXYZ(i, p.getX(i) * v, p.getY(i) * .62 * v, p.getZ(i) * v); } rockGeo.computeVertexNormals(); }
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xa86f48, roughness: .95, flatShading: true });
  const rocks = []; for (let i = 0; i < 1400 && rocks.length < (low ? 110 : 180); i++) { const x = DEEP.x0 + 60 + R() * (DEEP.x1 - DEEP.x0 - 120), z = DEEP.z0 + 60 + R() * (DEEP.z1 - DEEP.z0 - 120); if (edgeIn(x, z) < 60 || pathQuery(x, z).d < 16 || gassiQuery(x, z).d < GASSI_HW + 14 || Math.hypot(x - S.x, z - S.z) < 70 || Math.hypot(x - MIRAGE.x, z - MIRAGE.z) < 40) continue; rocks.push({ x, z, s: 1.5 + R() * R() * 7, yaw: R() * 6.28 }); }
  const rockIM = new THREE.InstancedMesh(rockGeo, rockMat, rocks.length), d = new THREE.Object3D();
  rocks.forEach((r, i) => { assentaPedra(THREE, d, deepHeight, r.x, r.z, r.s, r.yaw, r.s * .25); d.scale.set(r.s * 1.3, r.s, r.s); d.updateMatrix(); rockIM.setMatrixAt(i, d.matrix); });
  rockIM.castShadow = true; rockIM.receiveShadow = true; rockIM.name = 'deserto-rochas'; root.add(rockIM);
  /* --- árvores secas --- */
  const M = (x, y, z, rx, rz, sy = 1, sx = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sx));
  const tw = (r0, r1, h) => { const c = new THREE.CylinderGeometry(r1, r0, h, 6, 1); c.translate(0, h / 2, 0); return c; };
  const deadGeo = mergeGeos(THREE, [{ g: tw(.28, .16, 3.4), m: M(0, 0, 0, 0, .08) }, { g: tw(.14, .05, 2.2), m: M(.2, 2.4, 0, .2, -.9) }, { g: tw(.13, .04, 1.9), m: M(-.15, 2.9, 0, -.3, .8) }, { g: tw(.1, .03, 1.4), m: M(0, 3.2, .1, .9, .1) }]);
  const deadMat = new THREE.MeshStandardMaterial({ color: 0x5c4535, roughness: 1 });
  const deads = []; for (let i = 0; i < 1200 && deads.length < 50; i++) { const x = DEEP.x0 + 90 + R() * (DEEP.x1 - DEEP.x0 - 180), z = DEEP.z0 + 90 + R() * (DEEP.z1 - DEEP.z0 - 180), q = pathQuery(x, z); if (q.d < 9 || q.d > 70 || Math.hypot(x - S.x, z - S.z) < 80) continue; deads.push({ x, z }); }
  const deadIM = new THREE.InstancedMesh(deadGeo, deadMat, deads.length);
  deads.forEach((t, i) => { d.position.set(t.x, deepHeight(t.x, t.z) - .2, t.z); d.rotation.set(0, R() * 6.28, 0); d.scale.setScalar(.8 + R() * .7); d.updateMatrix(); deadIM.setMatrixAt(i, d.matrix); });
  deadIM.castShadow = true; deadIM.name = 'deserto-arvores-secas'; root.add(deadIM);
  /* --- ossada do colosso --- */
  const bone = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: .8 });
  { const grp = new THREE.Group(); grp.position.set(COLOSSUS.x, deepHeight(COLOSSUS.x, COLOSSUS.z) - .8, COLOSSUS.z); grp.rotation.y = COLOSSUS.yaw; const parts = [];
    for (let i = 0; i < 16; i++) { const t = i / 15, z = -COLOSSUS.len / 2 + t * COLOSSUS.len, y = 2.2 + 3.5 * Math.sin(t * Math.PI) - (i > 12 ? (i - 12) * .9 : 0); parts.push({ g: new THREE.SphereGeometry(1.1 - t * .45, 7, 5), m: M(0, y, z, 0, 0, .8, 1) }); }
    for (let i = 0; i < 9; i++) { const z = -18 + i * 4.4, span = 9 - Math.abs(i - 3.5) * .8, h = 11 - Math.abs(i - 3.5) * 1.1;
      for (const sd of [-1, 1]) { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 5, z), new THREE.Vector3(sd * span * 1.2, h + 3, z + 1), new THREE.Vector3(sd * span, -.5, z + 2.5)); parts.push({ g: new THREE.TubeGeometry(curve, 10, .38, 5), m: new THREE.Matrix4() }); } }
    parts.push({ g: new THREE.SphereGeometry(4.2, 9, 7), m: M(0, 2.6, COLOSSUS.len / 2 + 4, 0, 0, .7, 1.2) });
    const m = new THREE.Mesh(mergeGeos(THREE, parts), bone); m.castShadow = true; m.receiveShadow = true; grp.add(m); grp.name = 'deserto-ossada'; root.add(grp); }
  /* --- cidade engolida: colunas, arco e blocos --- */
  const stone = new THREE.MeshStandardMaterial({ color: 0xc89a6a, roughness: .9 });
  { const parts = [], y0 = deepHeight(RUINS.x, RUINS.z) - .6;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 1.6 - .4, r = 13 + (i % 3) * 2.5, h = 3 + (i * 7 % 5) * 1.6; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      parts.push({ g: new THREE.CylinderGeometry(.75, .85, h, 10), m: M(x, h / 2 - .4, z, (i % 2 ? .08 : -.05), (i % 3 - 1) * .07) }); parts.push({ g: new THREE.BoxGeometry(2, .5, 2), m: M(x, -.2, z, 0, 0) }); }
    parts.push({ g: new THREE.BoxGeometry(1.6, 8, 1.6), m: M(-4.5, 3.6, -14, 0, 0) }, { g: new THREE.BoxGeometry(1.6, 6.2, 1.6), m: M(4.5, 2.7, -14, 0, .12) });
    const arch = new THREE.TorusGeometry(4.5, .8, 6, 14, Math.PI * .72); parts.push({ g: arch, m: M(0, 7.2, -14, 0, .25) });
    for (let i = 0; i < 12; i++) parts.push({ g: new THREE.BoxGeometry(1.2 + (i % 3) * .5, .7 + (i % 2) * .4, 1 + (i % 4) * .3), m: M(Math.sin(i * 2.3) * 11, .1, Math.cos(i * 1.7) * 9 - 4, 0, (i % 5) * .2) });
    const m = new THREE.Mesh(mergeGeos(THREE, parts), stone); m.position.set(RUINS.x, y0, RUINS.z); m.rotation.y = .3; m.castShadow = true; m.receiveShadow = true; m.name = 'deserto-cidade-engolida'; root.add(m); }
  /* --- caravana perdida --- */
  const wood = new THREE.MeshStandardMaterial({ color: 0x6d4b33, roughness: .95 }), cloth = new THREE.MeshStandardMaterial({ color: 0xb8a27e, roughness: 1, side: THREE.DoubleSide });
  { const grp = new THREE.Group(), y0 = deepHeight(WRECK.x, WRECK.z); grp.position.set(WRECK.x, y0 - .55, WRECK.z); grp.rotation.set(.06, WRECK.yaw, -.13);
    const parts = [{ g: new THREE.BoxGeometry(2.4, .9, 4.4), m: M(0, 1.1, 0, 0, 0) }, { g: new THREE.TorusGeometry(.75, .1, 5, 14), m: M(1.3, .75, 1.4, 0, Math.PI / 2) }, { g: new THREE.TorusGeometry(.75, .1, 5, 14), m: M(-1.25, .55, -1.4, 0, Math.PI / 2 + .3) }, { g: new THREE.BoxGeometry(.12, .12, 3.2), m: M(0, .85, 3.6, .25, 0) }];
    for (let i = 0; i < 4; i++) parts.push({ g: new THREE.BoxGeometry(.7, .6, .7), m: M(2.4 + (i % 2) * .8, .3, -1 + i * .7, 0, i * .3) });
    const wm = new THREE.Mesh(mergeGeos(THREE, parts), wood); wm.castShadow = true; grp.add(wm);
    const tarp = new THREE.PlaneGeometry(2.8, 4, 6, 6); { const p = tarp.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.2) * .5 + (p.getY(i) < -1 ? -.8 : 0)); tarp.computeVertexNormals(); }
    const tm = new THREE.Mesh(tarp, cloth); tm.position.set(0, 2.3, 0); tm.rotation.x = -Math.PI / 2; grp.add(tm); grp.name = 'deserto-caravana'; root.add(grp); }
  /* --- obeliscos (runas acendem com a passagem) --- */
  const obeliskGeo = new THREE.CylinderGeometry(.55, 1.1, 9, 4, 1); obeliskGeo.translate(0, 4.5, 0);
  const runeGeo = new THREE.BoxGeometry(.18, 5.5, .18); runeGeo.translate(0, 4.4, 0);
  const runeMat = new THREE.MeshBasicMaterial({ color: 0xffb060, toneMapped: false, transparent: true, opacity: .15 });
  const obelisks = [];
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const [ax, az] = DEEP_PATH[8], [bx, bz] = DEEP_PATH[11], t = (i + .5) / 6, x0 = ax + (bx - ax) * t, z0 = az + (bz - az) * t, L = Math.hypot(bx - ax, bz - az), nxp = -(bz - az) / L, nzp = (bx - ax) / L;
    const x = x0 + nxp * 9 * sd, z = z0 + nzp * 9 * sd, y = deepHeight(x, z) - .3, o = new THREE.Mesh(obeliskGeo, stone); o.position.set(x, y, z); o.rotation.y = Math.PI / 4; o.castShadow = true; root.add(o);
    const rune = new THREE.Mesh(runeGeo, runeMat.clone()); rune.position.set(x - nxp * .62 * sd, y, z - nzp * .62 * sd); root.add(rune); obelisks.push({ x, z, rune, lit: 0 });
  }
  /* --- miragem: lago e palmeiras que somem ao chegar perto --- */
  const mirage = new THREE.Group(); mirage.name = 'deserto-miragem';
  { const wm = new THREE.MeshBasicMaterial({ color: 0x8fc4d8, transparent: true, opacity: .7, depthWrite: false, fog: true });
    const w = new THREE.Mesh(new THREE.CircleGeometry(1, 40), wm); w.rotation.x = -Math.PI / 2; w.scale.set(MIRAGE.r, MIRAGE.r * .55, 1); w.position.set(MIRAGE.x, deepHeight(MIRAGE.x, MIRAGE.z) + .15, MIRAGE.z); mirage.add(w);
    const palmMat = new THREE.MeshBasicMaterial({ color: 0x3b4a2a, transparent: true, opacity: .8, depthWrite: false });
    for (const [ox, oz, h] of [[-20, -8, 9], [-14, -12, 7.5], [18, -6, 8.5]]) { const x = MIRAGE.x + ox, z = MIRAGE.z + oz, y = deepHeight(x, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .3, h, 5), palmMat); trunk.position.set(x, y + h / 2, z); trunk.rotation.z = .12; mirage.add(trunk);
      for (let k = 0; k < 6; k++) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .9), palmMat); leaf.position.set(x + Math.cos(k) * 1.6, y + h - .3, z + Math.sin(k) * 1.6); leaf.rotation.set(-.4, k * 1.05, .3); mirage.add(leaf); } }
    mirage.userData.mats = [wm, palmMat]; root.add(mirage); }
  /* --- areia soprada (em volta do herói) --- */
  const N = low ? 220 : 420, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { sp[i * 3] = (R() - .5) * 70; sp[i * 3 + 1] = R() * 5; sp[i * 3 + 2] = (R() - .5) * 70; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sand = new THREE.Points(sg, new THREE.PointsMaterial({ map: pontoRedondo(THREE), color: 0xf0d6a4, size: .12, transparent: true, opacity: .65, depthWrite: false })); sand.frustumCulled = false; root.add(sand);

  /** Colisão: rochas grandes, ossada (costelas por fora), colunas e obeliscos. */
  const solids = [];
  for (const r of rocks) if (r.s > 1.1) solids.push({ x: r.x, z: r.z, r: r.s * 1.1 }); // MOD 394: rochas médias também têm massa
  for (const t of deads) solids.push({ x: t.x, z: t.z, r: .45 });
  for (const o of obelisks) solids.push({ x: o.x, z: o.z, r: 1.2 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 1.6 - .4, r = 13 + (i % 3) * 2.5, c = Math.cos(.3), s = Math.sin(.3), lx = Math.cos(a) * r, lz = Math.sin(a) * r; solids.push({ x: RUINS.x + lx * c + lz * s, z: RUINS.z - lx * s + lz * c, r: 1 }); }
  { const c = Math.cos(COLOSSUS.yaw), s = Math.sin(COLOSSUS.yaw); for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const lx = sd * 8.6, lz = -18 + i * 4.4 + 2.5; solids.push({ x: COLOSSUS.x + lx * c + lz * s, z: COLOSSUS.z - lx * s + lz * c, r: .7 }); } }
  for (const [x, z] of [[WRECK.x, WRECK.z]]) solids.push({ x, z, r: 2.4 });
  { const c = Math.cos(.3), s2 = Math.sin(.3); for (const [lx, lz, r] of [[-4.5, -14, 1.2], [4.5, -14, 1.2]]) solids.push({ x: RUINS.x + lx * c + lz * s2, z: RUINS.z - lx * s2 + lz * c, r }); } // pilares do arco
  { const c = Math.cos(COLOSSUS.yaw), s2 = Math.sin(COLOSSUS.yaw), lz = COLOSSUS.len / 2 + 4; solids.push({ x: COLOSSUS.x + lz * s2, z: COLOSSUS.z + lz * c, r: 4.4 }); } // crânio
  const solidAt = (x, z) => { for (const o of solids) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < o.r * o.r) return true; } return false; };

  function update(dt, t, P, visible) {
    root.visible = visible; if (!visible) return;
    // areia soprada segue o herói
    sand.position.set(P.x, deepHeight(P.x, P.z), P.z); const a = sand.geometry.attributes.position;
    for (let i = 0; i < N; i++) { let x = a.array[i * 3] + dt * (7 + (i % 6)); if (x > 35) x = -35; a.array[i * 3] = x; a.array[i * 3 + 1] = (a.array[i * 3 + 1] + Math.sin(t * 2.6 + i) * dt * .4 + 5) % 5; }
    a.needsUpdate = true;
    // miragem: some entre 140 e 55 m
    const dm = Math.hypot(P.x - MIRAGE.x, P.z - MIRAGE.z), k = smooth(55, 140, dm) * (1 - smooth(700, 900, dm));
    mirage.visible = k > .01; for (const m of mirage.userData.mats) m.opacity = (m === mirage.userData.mats[0] ? .7 : .8) * k * (.85 + .15 * Math.sin(t * 3.1));
    // runas acendem quando o herói passa e ficam acesas
    for (const o of obelisks) { if (Math.hypot(P.x - o.x, P.z - o.z) < 16) o.lit = Math.min(1, o.lit + dt * 1.2); o.rune.material.opacity = .15 + .85 * o.lit * (.8 + .2 * Math.sin(t * 2 + o.x)); }
  }
  return { root, update, solidAt, stats: () => ({ cells: nx * nz, rocks: rocks.length, dead: deads.length, obelisks: obelisks.length }) };
}
