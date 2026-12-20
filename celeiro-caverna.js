/**
 * Mod 460 (B14) — o celeiro de VHAZRAEL agora é a Caverna da Fronteira, a caverna que o criador fez para o Ato I: salão
 * com abismo e ponte, prisão, portal, a escadaria e, lá em cima, a ilha negra onde o Guardião espera.
 * A missão inteira acontece nela (antes era um túnel de tijolo à parte, sewer3d.js, que saiu do jogo).
 *
 * Só posições e regras; as malhas da caverna continuam em ascension-*.js. `zona` diz em qual parte o ponto está
 * ('cave' ou 'ascent') e x/z são locais dela. O desenho do que a missão acrescenta (trigo, jaula, muro de luz e o portal
 * do Bispo) fica em celeiro-caverna3d.js.
 */
import { ZONES, CAVE, ASCENT, caveWalk, ascentStairsEnd, islandCenter } from './ascension-layout.js';

const ilha = islandCenter(), topo = -ascentStairsEnd();
export const CELEIRO = Object.freeze({
  // --- salão: o trigo, o Edrik contando e os Cobradores em volta
  feeding: { zona: 'cave', x: 0, z: -40, r: 9 },
  counter: { zona: 'cave', x: 0, z: -41 },
  feedingSpots: [{ x: -5.4, z: -42.4 }, { x: 5.4, z: -42.8 }, { x: -6.6, z: -38 }, { x: 6.8, z: -38.4 }, { x: 4, z: -46.4 }].map(p => ({ zona: 'cave', ...p })),
  /** montes de trigo encostados nas paredes do salão e ao lado do Edrik: raio e altura (não se atravessa) */
  trigo: [{ x: -1.75, z: -41.9, r: 1.15, h: .7 }, { x: 1.6, z: -42, r: .85, h: .45 }, { x: -13.4, z: -38.6, r: 4.6, h: 3.5 }, { x: 12.6, z: -37.6, r: 4.2, h: 3 }, { x: -21, z: -48.6, r: 4, h: 2.8 }, { x: 20.6, z: -46.8, r: 3.6, h: 2.6 }, { x: -8.8, z: -34.6, r: 2.3, h: 1.6 }, { x: 8.2, z: -33.8, r: 2, h: 1.35 }],
  // --- abismo: a ponte de onde ele pula
  buraco: { zona: 'cave', x: 0, z: -51.5, r: 4.5 },
  beira: { zona: 'cave', x: -.8, z: -56 },
  hole: { zona: 'cave', x: -6.4, z: -60.5 },
  // --- prisão no fundo: a jaula, a horda que chega e o muro de luz do Aethraziel
  cell: { zona: 'cave', x: 56.5, z: -33 },
  cage: { zona: 'cave', x: 56.5, z: -33 },
  saida: { zona: 'cave', x: 52.6, z: -34.6 },
  muro: { zona: 'cave', x: 61.4, z: -28.4, r: 5.2 },
  // --- no alto da escadaria: o Guardião e a porta do Bispo
  warden: { zona: 'ascent', x: ilha.x, z: ilha.z + 4 },
  portal: { zona: 'ascent', x: ilha.x, z: ilha.z - 26 },
  checkpoints: {
    entrance: { zona: 'cave', x: CAVE.spawn.x, z: CAVE.spawn.z, yaw: Math.PI },
    feeding: { zona: 'cave', x: 0, z: -46.6, yaw: Math.PI },
    path: { zona: 'cave', x: 48.5, z: -36.8, yaw: -Math.PI / 2 - .5 },
    escada: { zona: 'ascent', x: ASCENT.spawn.x, z: ASCENT.spawn.z, yaw: Math.PI },
    ilha: { zona: 'ascent', x: 0, z: topo - 14, yaw: Math.PI },
    portal: { zona: 'ascent', x: ilha.x, z: ilha.z - 12, yaw: Math.PI }
  }
});

/** Da prisão até o portal da caverna, contornando o abismo: a marca da missão anda de um ponto para o outro. */
export const CAMINHO_PORTAL = Object.freeze([[47, -38.4], [25, -50.5], [19.5, -64], [12.4, -69.4], [10, -76], [0, -80], [-1, -94], [-3, -113], [CAVE.portal.x, CAVE.portal.z - 1.2]].map(Object.freeze));

/** Posição no mundo de um ponto da missão. */
export function celeiroEm(p) { const O = ZONES[p.zona]; return { x: p.x + O.x, z: p.z + O.z }; }

/** Onde o herói volta (morte ou reentrada) em cada etapa. `visto` = já encontrou o Guardião. */
export function celeiroCheckpoint(questStep, act1Sub, visto = false) {
  const c = CELEIRO.checkpoints;
  if (questStep >= 6) return c.portal;
  if (questStep === 5) return visto ? c.ilha : act1Sub >= 1 ? c.escada : c.path;
  if (questStep === 4 && act1Sub >= 3) return c.feeding;
  return c.entrance;
}

/** Próximo ponto do caminho até o portal para quem está em (x, z) da caverna. */
export function passoAtePortal(x, z) {
  let k = 0, bd = 1e9; CAMINHO_PORTAL.forEach(([a, b], i) => { const d = Math.hypot(x - a, z - b); if (d < bd) { bd = d; k = i; } });
  const n = CAMINHO_PORTAL[Math.min(CAMINHO_PORTAL.length - 1, k + (k < CAMINHO_PORTAL.length - 1 && (bd < 2 || Math.hypot(x - CAMINHO_PORTAL[k + 1][0], z - CAMINHO_PORTAL[k + 1][1]) < Math.hypot(CAMINHO_PORTAL[k][0] - CAMINHO_PORTAL[k + 1][0], CAMINHO_PORTAL[k][1] - CAMINHO_PORTAL[k + 1][1])) ? 1 : 0))];
  return { x: n[0], z: n[1] };
}

/** Sólidos que a missão põe na caverna. Devolve true quando NÃO se pode pisar. */
export function celeiroBloqueia(x, z, { trigo = true, jaula = false, muro = false } = {}) {
  if (trigo) for (const m of CELEIRO.trigo) if (m.r > 1.5 && Math.hypot(x - m.x, z - m.z) < m.r * .82) return true;
  if (jaula && Math.hypot(x - CELEIRO.cage.x, z - CELEIRO.cage.z) < 1.7) return true;
  if (muro) { const M = CELEIRO.muro; if (Math.hypot(x - M.x, z - M.z) < M.r) return true; }
  return false;
}

/** Onde a horda aparece no fundo da prisão: pontos livres atrás do muro de luz, longe das jaulas. */
export function lugaresDaHorda(n) {
  const M = CELEIRO.muro, out = [];
  for (let r = 0; r <= M.r - .8 && out.length < n; r += 1.35) for (let k = 0, m = Math.max(1, Math.round(r * 4.6)); k < m && out.length < n; k++) {
    const a = k / m * Math.PI * 2 + r, x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r;
    if (caveWalk(x, z) && !CAVE.cages.some(c => Math.hypot(c.x - x, c.z - z) < 1.9)) out.push({ zona: 'cave', x, z });
  }
  return out;
}
