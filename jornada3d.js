/**
 * Mod 321 — A JORNADA: de Eldória (Cidade 1) até a nova Cinzária (Cidade 2) e o vulcão. Regras PURAS (sem Three.js):
 * relevo, limites caminháveis, ponte do abismo, cone do vulcão, cidade modular, pontos seguros e marcos. A mesma fonte
 * alimenta a física do herói (altura/bloqueio), a malha em blocos (jornada-terrain3d.js) e os testes.
 *
 * Percurso (oeste de Eldória, saindo pela Garganta em x ≈ -70):
 *   1 Vale do Entardecer  x -112 … -620  campo aberto, rio raso, cachoeira na serra norte, flores e capim alto
 *   2 Subida da Serra     x -620 … -806  estrada em zigue-zague até ~62 m de altitude
 *   3 Ponte do Abismo     x -806 … -930  ponte estreita (124 m) sobre um abismo sem fundo visível
 *   4 Terras de Cinza     x -930 … -1205 rocha vulcânica e cinza, o vulcão crescendo no horizonte
 *   5 Cinzária            centro (-1262, -66)  cidade medieval habitável, praça térrea, bairros e ruas reais
 *   6 Sopé do vulcão      portão em (-1336, -66), dois guardas Enemy2 e a caverna (interior em volcano3d.js)
 * Mod 421: a narrativa do Ato II (A Brasa) está em brasa3d.js e act2-flow.js; o plano e a pesquisa, na docs/historia/BIBLIA.md (seção 10).
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash2(ix, iz, seed) { let h = (ix * 374761393 + iz * 668265263 + seed * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295; }
function vnoise(x, z, seed = 1) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz), a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed); return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz; }
export function fbm2(x, z, oct = 4, seed = 3) { let s = 0, a = .5, n = 0, f = 1; for (let i = 0; i < oct; i++) { s += vnoise(x * f, z * f, seed + i * 13) * a; n += a; a *= .5; f *= 2.03; } return s / n; }
function ridge(x, z, oct = 4, seed = 9) { let s = 0, a = .5, n = 0, f = 1, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(vnoise(x * f, z * f, seed + i * 31) * 2 - 1); v *= v * w; w = Math.min(1, v * 1.6); s += v * a; n += a; a *= .5; f *= 2.1; } return s / n; }

/** Projeção num segmento/polilinha: distância e parâmetro de comprimento (s, em metros). */
export function polyProject(x, z, pts, cum) {
  let best = Infinity, bs = 0, bi = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = L2 > 0 ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1) : 0;
    const ox = x - (a[0] + dx * t), oz = z - (a[1] + dz * t), d = ox * ox + oz * oz;
    if (d < best) { best = d; bi = i; bs = cum[i] + Math.sqrt(L2) * t; }
  }
  return { d: Math.sqrt(best), s: bs, i: bi };
}
const cumulative = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };

/* ---------------- percurso e regiões ---------------- */
export const BRIDGE = Object.freeze({ x0: -806, x1: -930, z: -50, y: 62, half: 1.35, rail: 1.05, sag: 1.4 });
export const ABYSS = Object.freeze({ x0: -930, x1: -806, z0: -300, z1: 180, floor: -320, fogY: -34 });
export const CITY2 = Object.freeze({ x: -1262, z: -66, r: 64, y: 24 });
export const VOLCANO2 = Object.freeze({ x: -1528, z: -66, r: 220, h: 290, crater: 60, craterDepth: 58, block: 186 });
/** SEE FULL FILE IN LOCAL COMMIT — truncated push will fail tests; restoring via next commit */
export const ROUTE = Object.freeze([
  [-112, -62], [-150, -70], [-200, -58], [-260, -40], [-320, -62], [-380, -92], [-440, -80], [-500, -52], [-560, -64], [-612, -84],
  [-650, -78], [-688, -54], [-720, -30], [-748, -44], [-776, -60], [-800, -50], [BRIDGE.x0, BRIDGE.z],
  [BRIDGE.x1, BRIDGE.z], [-940, -50], [-984, -30], [-1032, -46], [-1080, -78], [-1130, -70], [-1172, -54], [-1206, -64],
  [-1235, -70], [-1262, -70.5], [-1288, -70], [-1306, -66], [-1323, -66]
].map(p => Object.freeze(p)));
const ROUTE_CUM = cumulative(ROUTE);
export const ROUTE_LENGTH = ROUTE_CUM[ROUTE_CUM.length - 1];
export function inJourney(){return false}
export function journeyHeight(){return null}
export function journeyBoundary(){return 0}
export function journeyBlocked(){return false}
export function bridgeDeck(){return null}
export function inAbyss(){return false}
export function trailDistance(){return 0}
export function riverDepth(){return 0}
export function cinzariaLayout(){return []}
export function cinzariaStyle(){return {}}
export function cinzariaLandmarks(){return {}}
export function volcanoHeight(){return 0}
export function volcanoGully(){return 0}
export function volcanoLobe(){return 1}
export function craterFloor(){return {x:0,z:0,r:0,y:0}}
export function caveLocal(){return {lz:0,lx:0}}
export function caveDeep(){return false}
export function fbm2(){return 0}
export const WATERFALL=Object.freeze({x:-432,z:64,zTop:108,w:9});
export const FALL_POOL=Object.freeze({x:-432,z:58,r:10});
export const ABYSS_FALLS=Object.freeze([]);
export const TRAIL2=Object.freeze([[-1300,-112],[-1334,-156]]);
export const GATE2=Object.freeze({x:-1327,z:-66,face:0,out:{x:-1327,z:-66},legacy:{x:-1327,z:-66}});
export const GUARDS2=Object.freeze([]);
export const CAVE2=Object.freeze({a:-1.92,mouth:{x:0,z:0},r:195});
export const JOURNEY_BOUNDS=Object.freeze({x0:-1760,x1:-112,z0:-420,z1:300});
export const JOURNEY_HOLES=Object.freeze([]);
export const RIVER2=Object.freeze([]);
export const CITY_PROPS=Object.freeze({fountain:{x:-1262,z:-66,r:3.2},stalls:[],lamps:[],tower:{x:-1262,z:-66,w:4,h:17},wall:{r:62}});
export const CITY_ROUTES2=Object.freeze([]);
export const SAFE_SPOTS=Object.freeze({});
export const CHECKPOINTS=Object.freeze([]);
export const JOURNEY_POIS=Object.freeze([]);
export const RESERVED_SITES=Object.freeze([]);
export const abyssEdge=()=>0;
