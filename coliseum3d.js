/**
 * MOD 208 — o Coliseu (Ato V · O Prêmio). Só dados e colisão. Mod 418: fica no fim da Via dos Contratados.
 * O modelo (Coliseu.glb, Blender) tem a arena no centro (raio 16), o muro do pódio (16–18), a arquibancada (18–33)
 * e a muralha (33–36); o portão aberto fica virado para oeste (de onde se chega).
 */
/* Mod 418 — o Coliseu saiu da floresta de Eldória (150, -215) para o fim da Via dos Contratados (via-contratados3d.js), a
   sudeste, ~1,4 km depois da torre de VÉRAXION. O relevo antigo de Eldória continua igual: LEGACY_* guarda o recorte velho
   (clareira, trilha e zona proibida para árvores), para a floresta e o Portão do Deserto não mudarem. */
export const LEGACY_COLOSSEUM = Object.freeze({ center: Object.freeze({ x: 150, z: -215 }), gate: Object.freeze({ x: 108, z: -215 }) });
export const LEGACY_COLOSSEUM_REGION = { cx: 150, cz: -215, hx: 50, hz: 46, tint: [[.33, .22, .18], [.42, .28, .22]], tintStrength: .75 };
export const LEGACY_COLOSSEUM_PASS = [[8, -242], [36, -238], [64, -230], [92, -222], [106, -218]];
/** Centro novo. Tudo do coliseu é relativo a ele (arena, portão oeste, juiz, saída). */
export const COLOSSEUM_CENTER = Object.freeze({ x: 520, z: 940 });
const cx = COLOSSEUM_CENTER.x, cz = COLOSSEUM_CENTER.z, P = (dx, dz) => ({ x: cx + dx, z: cz + dz });
export const COLOSSEUM_REGION = { cx, cz, hx: 50, hz: 46, tint: LEGACY_COLOSSEUM_REGION.tint, tintStrength: .75 };
/** Últimos metros da Via dos Contratados antes do portão oeste (a feira fica aqui). */
export const COLOSSEUM_PASS = [[cx - 150, cz + 6], [cx - 122, cz + 4], [cx - 94, cz + 2], [cx - 66, cz + 1], [cx - 52, cz]];
export const COLOSSEUM = {
  center: P(0, 0), yaw: Math.PI / 2, arena: 16, podium: 18, seatOut: 33, wall: 36,
  gate: P(-42, 0), gateInner: P(-16.5, 0), spawn: P(-10, 0),
  foe: P(6, 0), waiting: [P(10, -6), P(10, 6), P(13, 0)],
  exit: P(-46, 0), judge: P(0, -33),
  /** Mod 418: Mira assiste da arquibancada oeste, perto do portão (degrau 6). */
  miraSeat: P(-24.5, -9.5), eastGate: P(42, 0)
};
/** Pontos de colisão (círculos) do muro do pódio e da muralha, com a passagem do portão oeste livre. */
export function colosseumColliders() {
  const C = COLOSSEUM, out = [], gateAngle = Math.PI; // oeste
  const free = a => Math.abs(((a - gateAngle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) < .19;
  for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; if (free(a)) continue; out.push({ x: C.center.x + Math.cos(a) * 17, z: C.center.z + Math.sin(a) * 17, r: 1.3 }); }
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; if (free(a)) continue; out.push({ x: C.center.x + Math.cos(a) * 34.5, z: C.center.z + Math.sin(a) * 34.5, r: 1.7 }); }
  // Paredes do corredor do portão (arquibancada cortada dos dois lados).
  for (let r = 18; r <= 36; r += 1.6) for (const s of [-1, 1]) out.push({ x: C.center.x - r, z: C.center.z + s * 3.6, r: 1 });
  return out;
}
/** Dentro da arena (onde os rounds acontecem)? */
export function inArena(x, z) { return Math.hypot(x - COLOSSEUM.center.x, z - COLOSSEUM.center.z) < COLOSSEUM.arena - .5; }
