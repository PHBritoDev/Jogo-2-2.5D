/**
 * MOD 206 — Marco 4: lugares do Ato III (roteiro original, docs/roteiro/M4-ATO3.md). Só dados e colisão.
 *  SNOW_CITY   a cidade de neve no vale leste (coordenadas do mundo): casas, estalagem, lago congelado, guilhotina,
 *              a entrada da caverna de gelo e o vendedor de casacos na estrada.
 *  INN         o interior da estalagem (área abaixo do mundo, tema "inn"): salão, quarto e porão.
 *  ICE_CAVE    a caverna de gelo (tema "icecave"): túnel sinuoso até o fundo; o portal aparece atrás.
 *  DISTORTED   a dimensão distorcida (tema "distorted"): os controles ficam invertidos.
 * Coordenadas das áreas internas são locais (somadas ao centro da dimensão no jogo).
 */
import { COAT_STALL } from './sakura-route3d.js';
import { TOWN, PLAZA, TOWN_HOUSES, TOWN_INN, TOWN_POND, TOWN_FISHER, TOWN_CAVE, TOWN_GUILLOTINE, TOWN_LANTERNS, TOWN_STORY } from './invernalia-town3d.js';
/* MOD 392 — a cidade de casas genéricas de gelo (vale verde em 150,-40) saiu do jogo. A história agora acontece na
 * Invernália Baixa, a vila nórdica ao pé da cidadela (invernalia-town3d.js / invernalia-art3d.js). Os nomes dos campos
 * continuam os mesmos para o roteiro, as cenas e os saves. */
export const SNOW_CITY = {
  center: { x: TOWN.x, z: TOWN.z }, radius: 50, name: TOWN.name,
  plaza: { x: PLAZA.x, z: PLAZA.z },
  inn: { x: TOWN_INN.x, z: TOWN_INN.z, yaw: TOWN_INN.yaw, door: TOWN_INN.door },
  guillotine: { x: TOWN_GUILLOTINE.x, z: TOWN_GUILLOTINE.z, yaw: TOWN_GUILLOTINE.yaw },
  lake: { x: TOWN_POND.x, z: TOWN_POND.z, r: TOWN_POND.r },
  fisher: TOWN_FISHER,
  villager: TOWN_STORY.villager,
  // O vendedor fica no começo da subida, fora do frio; os marcos da descida (santuário, fogueira, carroça e placa)
  // acompanham a estrada da cidadela até o portão da vila.
  seller: COAT_STALL,
  journey: TOWN_STORY.journey,
  cave: { x: TOWN_CAVE.x, z: TOWN_CAVE.z },
  houses: TOWN_HOUSES.map(h => ({ k: h.k, x: h.x, z: h.z, yaw: h.yaw })),
  lanterns: TOWN_LANTERNS, pines: [],
  folk: TOWN_STORY.folk,
  // Ataque à cidade (depois do porão): 4 Demonio3 de uma vez.
  raid: TOWN_STORY.raid,
  captives: TOWN_STORY.captives,
  // Caminho do Anjo da guilhotina até a caverna.
  anjoPath: TOWN_STORY.anjoPath,
  // Legado (não usado pelo mundo atual): o A/B visual carrega o mundo-3d da base com estes módulos e ainda lê esta
  // área extra do mapa antigo; sem ela o terreno da base recebe uma área indefinida e gera alturas NaN.
  caveApproach: { cx: 178, cz: -62, hx: 15, hz: 15, round: 6, wobble: 1.5, tint: [[.80, .84, .9], [.93, .95, .98]], tintStrength: 0 }
};

/** Dentro da cidade de neve (o frio só afeta aqui). */
export function inSnowCity(x, z) { return Math.hypot(x - SNOW_CITY.center.x, z - SNOW_CITY.center.z) < SNOW_CITY.radius; }

/** Interior da estalagem (MOD 217): o salão no térreo, uma escada de verdade que sobe por um corredor até a porta do
 *  quarto no andar de cima (piso a 3,2 m) e o porão, maior, com pilares. Só a ida ao porão continua por tela escura. */
export const INN = {
  hall: { x: 0, z: 0, hx: 6, hz: 4.5 },
  room: { x: 0, z: -20, hx: 3, hz: 3 },
  cellar: { x: 0, z: -40, hx: 9, hz: 7 },
  stairs: { x: 4.6, z0: -4.5, z1: -12, half: .9 }, upper: { x: 4.6, z0: -12, z1: -21.4, half: .9 }, floorUp: 3.2,
  roomDoor: { x: 3, z: -20, half: .8 },
  cellarPillars: [{ x: -4, z: -37 }, { x: 4, z: -37 }, { x: -4, z: -43 }, { x: 4, z: -43 }],
  tables: [{ x: -3.3, z: 2.4 }, { x: 3.3, z: 2.4 }], // Mod 454: mesas sólidas (o herói atravessava as antigas)
  counter: { x: 0, z: -1.2 }, keeper: { x: 0, z: -2.2 }, door: { x: 0, z: 4 }, stairsUp: { x: 4.6, z: -4 },
  bed: { x: 1.6, z: -21.6 }, cellarStairs: { x: -7.4, z: -45.8 }, chains: { x: 0, z: -46.4 },
  cellarFoes: [{ x: -3.4, z: -39.6 }, { x: 3.4, z: -39.6 }, { x: 0, z: -38 }], keeperCellar: { x: 1.6, z: -41.8 },
  spawn: { hall: { x: 0, z: 1, yaw: Math.PI }, room: { x: 2, z: -19.6, yaw: -Math.PI / 2 }, cellar: { x: 0, z: -45.4, yaw: 0 } }
};
/** Altura do piso (local): térreo 0, a escada sobe de 0 a 3,2 m e o corredor e o quarto ficam no andar de cima. */
export function innFloor(x, z) {
  const S = INN.stairs;
  if (Math.abs(x - S.x) <= S.half + .3 && z <= S.z0 && z > S.z1) return INN.floorUp * Math.min(1, Math.max(0, (S.z0 - z) / (S.z0 - S.z1)));
  if (z <= INN.stairs.z1 && z > -24) return INN.floorUp;
  return 0;
}
/** Teto (local, absoluto): salão 3,6 m; escada e corredor 6 m; quarto 6,2 m; porão 3,6 m. */
export function innCeil(x, z) { return z > -4.5 ? 3.6 : z > -24 ? (x > 3.4 ? 6 : 6.2) : 3.6; }
export function innWalkable(x, z) {
  const S = INN.stairs, U = INN.upper, D = INN.roomDoor;
  if (Math.abs(x - S.x) < S.half - .1 && z <= S.z0 + .6 && z > U.z1 + .5) return true;           // escada + corredor de cima
  if (Math.abs(z - D.z) < D.half - .1 && x > INN.room.x + INN.room.hx - .7 && x < S.x - S.half + .3) return true;   // porta do quarto
  for (const r of [INN.hall, INN.room, INN.cellar]) if (Math.abs(x - r.x) < r.hx - .5 && Math.abs(z - r.z) < r.hz - .5) {
    if (r === INN.hall && Math.abs(x - INN.counter.x) < 1.9 && Math.abs(z - INN.counter.z) < .7) return false;
    if (r === INN.hall && INN.tables.some(t => Math.abs(x - t.x) < 1.2 && Math.abs(z - t.z) < 1.2)) return false;
    if (r === INN.room && Math.abs(x - INN.bed.x) < .75 && Math.abs(z - INN.bed.z) < 1.2) return false;
    if (r === INN.cellar && INN.cellarPillars.some(p => Math.hypot(x - p.x, z - p.z) < .75)) return false;
    return true;
  }
  return false;
}

/** Caverna de gelo: túnel sinuoso (pontos do eixo) e o salão do fundo. */
export const ICE_CAVE = {
  path: [{ x: 0, z: 40 }, { x: 4, z: 26 }, { x: -3, z: 12 }, { x: 3, z: -2 }, { x: -2, z: -16 }, { x: 0, z: -28 }],
  r: 3.6,
  end: { x: 0, z: -40, r: 11 },
  portal: { x: -1, z: -20 },
  spawn: { x: 0, z: 36, yaw: Math.PI },
  stop: { x: 0, z: -44 }
};
function distToSegment(x, z, a, b) {
  const vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / l2));
  return Math.hypot(x - (a.x + vx * t), z - (a.z + vz * t));
}
export function iceCaveWalkable(x, z) {
  const p = ICE_CAVE.path;
  for (let i = 0; i < p.length - 1; i++) if (distToSegment(x, z, p[i], p[i + 1]) < ICE_CAVE.r - .6) return true;
  return Math.hypot(x - ICE_CAVE.end.x, z - ICE_CAVE.end.z) < ICE_CAVE.end.r - .6;
}

/** Dimensão distorcida: uma plataforma larga; os controles ficam invertidos lá dentro. */
export const DISTORTED = {
  floor: { x: 0, z: 0, r: 22 },
  spawn: { x: 0, z: 16, yaw: Math.PI },
  foes: [{ x: -5, z: -4 }, { x: 5, z: -4 }],
  miniboss: { x: 0, z: -8 },
  portal: { x: 0, z: -18 }
};
export function distortedWalkable(x, z) { return Math.hypot(x - DISTORTED.floor.x, z - DISTORTED.floor.z) < DISTORTED.floor.r - .8; }

/** Controles invertidos: frente vira trás e esquerda vira direita (roteiro). */
export function invertAxes(ax, az, on) { return on ? { x: -ax, z: -az } : { x: ax, z: az }; }

/** Frio da cidade de neve sem casaco (roteiro: −15% agilidade, −10% recuperação de mana, 0,1 de dano por segundo). */
export const COLD = { speed: .85, mana: .9, dps: .1 };
/** Casaco equipado (roteiro: +10% recuperação de mana, +15 de vida, proteção contra o frio). */
export const COAT = { price: 25, hp: 15, mana: 1.1 };
/** Mod 427: o criador tirou o frio e a compra do casaco. Invernália não tira agilidade, mana nem vida. */
export function climate() {
  return { cold: false, speed: 1, mana: 1, dps: 0 };
}
