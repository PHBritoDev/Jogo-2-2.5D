/**
 * MOD 207 — Marco 5: a torre de VÉRAXION (Ato IV; docs/roteiro/M5-ATO4.md). Só dados e colisão.
 *  TOWER       onde a torre fica no mundo (fim da Estrada das Cartas, Mod 417), a porta, a estrada e os pontos das cenas.
 *  TOWER_HALL  o interior de cada piso (área abaixo do mundo, tema "tower"): salão redondo com o portal no centro.
 */
export const TOWER = {
  base: { x: -880, z: 882 }, door: { x: -880, z: 893.6 }, radius: 11.8,
  // Mod 417: a torre saiu de perto de Eldória (-36, -256) para o fim da Estrada das Cartas (estrada-cartas3d.js).
  // Salteadores no Posto da Muda; Mira no Mirante do Correio (~1 km antes da torre); `view` é a praça diante da porta.
  bandits: [{ x: 340.2, z: 278.5 }, { x: 340.9, z: 283.8 }, { x: 336.6, z: 280.6 }],
  rivalMeet: { x: 93.7, z: 443.7 },
  rivalPath: [[84.5, 447.7], [74.5, 449.8], [66.4, 451.1], [59.4, 452]],
  overlook: { x: 59.4, z: 452 },
  view: { x: -878, z: 910 }
};
/** Onde a torre ficava até o Mod 416 (clareira da antiga Serra, perto de Eldória): a mata continua aberta ali. */
export const LEGACY_TOWER = {
  base: { x: -36, z: -256 }, door: { x: -36, z: -244.4 }, radius: 11.8,
  bandits: [{ x: -9, z: -160 }, { x: -5, z: -163 }, { x: -12, z: -164 }],
  rivalMeet: { x: -22, z: -190 },
  rivalPath: [[-24, -198], [-29, -208], [-33, -220], [-35, -230]],
  view: { x: -35, z: -232 }
};
export const TOWER_HALL = {
  r: 13, spawn: { x: 0, z: 8, yaw: Math.PI }, center: { x: 0, z: -2 },
  foes: [{ x: -4, z: -4 }, { x: 4, z: -4 }, { x: -6, z: 0 }, { x: 6, z: 0 }],
  boss: { x: 0, z: -6 }, bed: { x: 6, z: -5 }, restSpot: { x: 4.6, z: -3.6 }, escrivao: { x: -3.4, z: -6.2 }, mesa: { x: -4.4, z: -7.6 }
};
/** Chão do salão de um piso (o portal do centro não bloqueia). */
export function towerWalkable(x, z) { return Math.hypot(x, z) < TOWER_HALL.r - .8; }
/** Cor de cada piso (mais fria e mais escura à medida que sobe). */
export function floorTint(n) {
  const t = Math.max(0, Math.min(1, (n - 1) / 6));
  return [0.42 - t * .25, 0.4 - t * .22, 0.48 - t * .12];
}
