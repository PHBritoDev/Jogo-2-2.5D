/**
 * MOD 209 — Marco 7: o deserto ritual do Ato VI (docs/roteiro/M7-ATO6.md). Só dados e colisão.
 * MOD 394 — o deserto virou uma região própria e profunda (desert-deep3d.js). O antigo retângulo de areia no vale ficou
 * como o PORTÃO DO DESERTO: a pessoa misteriosa corre do coliseu até ele; ali começa a travessia (A6-01, "jornada caótica
 * até o deserto") e o herói chega à borda oeste do deserto profundo. A estátua, os portais e as cenas mantêm a mesma
 * disposição relativa de antes, agora no fundo do deserto.
 */
import { DEEP, DEEP_SITES, DEEP_PATH, inDeep } from './desert-deep3d.js';

/** Portão do deserto (no vale, entre o coliseu e a neve) — o mesmo chão de areia de antes. */
export const DESERT_GATE_REGION = { cx: 152, cz: -124, hx: 44, hz: 22, tint: [[.76, .62, .42], [.86, .72, .5]], tintStrength: .95 };
export const DESERT_GATE_PASS = [[106, -200], [106, -182], [112, -164], [120, -150]];
export const DESERT_GATE = { x: 146, z: -148 };

/** O deserto profundo inteiro (luz, areia soprada, posicionamento de objetos do DesertoKit). */
export const DESERT_REGION = { cx: (DEEP.x0 + DEEP.x1) / 2, cz: (DEEP.z0 + DEEP.z1) / 2, hx: (DEEP.x1 - DEEP.x0) / 2, hz: (DEEP.z1 - DEEP.z0) / 2, tint: DESERT_GATE_REGION.tint, tintStrength: .95 };
/** Rota que a pessoa misteriosa percorre DENTRO do deserto (da chegada até perto da estátua). */
export const DESERT_PASS = DEEP_PATH.slice(1, -1).map(([x, z]) => [x, z]);
export const DESERT = {
  ...JSON.parse(JSON.stringify(DEEP_SITES)),
  dunes: 0, rocks: 0, cacti: 40, bones: 14 // as dunas agora são o próprio relevo (desert-deep3d.js)
};
export function inDesert(x, z) { return inDeep(x, z); }
/** Quantos fragmentos espaciais o herói carrega em cada ponto do Ato VI. */
export function fragmentsHeld(step, sub) {
  if (step < 27) return 4;
  if (step === 27) return sub <= 1 ? 4 : 0;
  if (step === 28) return Math.max(0, Math.min(4, sub));
  if (step === 29) return sub === 0 ? 4 : 0;
  return 0;
}
