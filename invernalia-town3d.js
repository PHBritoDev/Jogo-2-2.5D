/**
 * MOD 392 — Invernália Baixa: a vila nórdica ao pé da cidadela. Substitui a antiga cidade de casas genéricas de gelo
 * que ficava num vale verde do mapa original. Só dados puros (sem imports), lidos pela rota (platô do terreno),
 * pela história (snow3d.js) e pela arte (invernalia-art3d.js).
 *
 * A vila fica no trecho da estrada da cidadela entre os nós (448,-261) e (426,-176): a estrada vira a rua principal,
 * a praça fica no meio dela e o castelo aparece no alto, a leste. Coordenadas locais: u = leste (rumo ao castelo),
 * v = ao longo da estrada (rumo ao vale).
 */
const A = { x: 448, z: -261 }, B = { x: 426, z: -176 };
const LEN = Math.hypot(B.x - A.x, B.z - A.z);
export const TOWN_DIR = { x: (B.x - A.x) / LEN, z: (B.z - A.z) / LEN };
export const TOWN_SIDE = { x: -TOWN_DIR.z, z: TOWN_DIR.x };
// Os eixos locais ficam na ordem (leste, estrada); o lado "leste" aponta para o castelo.
const E = TOWN_SIDE.x > 0 ? TOWN_SIDE : { x: -TOWN_SIDE.x, z: -TOWN_SIDE.z };
export const TOWN = { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, y: 59, flat: 44, blend: 30, name: 'Invernália' };
/** Local (u leste, v estrada) → mundo. */
export function townAt(u, v) { return { x: TOWN.x + E.x * u + TOWN_DIR.x * v, z: TOWN.z + E.z * u + TOWN_DIR.z * v }; }
/** Mundo → local. */
export function townLocal(x, z) { const dx = x - TOWN.x, dz = z - TOWN.z; return { u: dx * E.x + dz * E.z, v: dx * TOWN_DIR.x + dz * TOWN_DIR.z }; }
const r1 = n => Math.round(n * 10) / 10;
const face = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
const at = (u, v) => { const p = townAt(u, v); return { x: r1(p.x), z: r1(p.z) }; };

/** Morro com a boca da caverna (o Anjo leva o herói até ali) e a encosta que esconde a vila do castelo. */
export const TOWN_HILL = { ...townAt(63, -8), r: 30, h: 24 };
export const PLAZA = at(0, 0);
/** Casas: [u, v, meia-largura, meia-profundidade, andares, estilo]. A porta (+z local) olha para a praça ou a rua.
 *  Estilos: 0 madeira vermelha com friso branco, 1 enxaimel creme, 2 tábuas azul-ardósia, 3 pedra e reboco. */
const HOUSE_PLAN = [
  [16, 15, 3.4, 3.0, 2, 0], [16, -18, 3.2, 3.0, 1, 1], [30, 7, 3.0, 2.8, 1, 2], [29, -26, 3.4, 3.1, 2, 3],
  [13, 31, 3.1, 2.8, 1, 1], [-16, 13, 3.3, 3.0, 2, 1], [-17, -9, 3.0, 2.7, 1, 0], [-15, -27, 3.4, 3.0, 2, 2],
  [-14, 31, 3.0, 2.8, 1, 3], [-31, 20, 3.2, 2.9, 1, 0], [-31, -18, 3.1, 2.8, 1, 3], [27, 25, 2.9, 2.7, 1, 0],
  [12, -36, 3.0, 2.8, 1, 2], [-12, -40, 3.1, 2.9, 1, 1]
];
export const TOWN_HOUSES = HOUSE_PLAN.map(([u, v, w, d, floors, style], i) => {
  const p = at(u, v), toward = Math.abs(u) > 24 ? at(u * .4, v * .7) : at(0, v * .82);
  return { k: 'casa' + i, x: p.x, z: p.z, yaw: r1(face(p, toward) * 10) / 10, w, d, floors, style };
});
/** Estalagem: casa grande de dois andares e sótão na frente leste da praça, porta virada para o oeste. */
const innP = at(17, -1), innYaw = face(innP, at(0, -1));
export const TOWN_INN = { x: innP.x, z: innP.z, yaw: innYaw, w: 5.4, d: 4.4, door: { x: r1(innP.x + Math.sin(innYaw) * 5.6), z: r1(innP.z + Math.cos(innYaw) * 5.6) } };
/** Lago congelado do pescador (oeste da praça). */
export const TOWN_POND = { ...at(-30, 2), r: 9 };
export const TOWN_FISHER = { x: r1(TOWN_POND.x + E.x * 3.2), z: r1(TOWN_POND.z + E.z * 3.2), yaw: face({ x: TOWN_POND.x + E.x * 3.2, z: TOWN_POND.z + E.z * 3.2 }, TOWN_POND) };
/** Boca da caverna na encosta leste; a boca olha para a praça. */
export const TOWN_CAVE = at(38, -9);
/** Guilhotina num estrado no lado sul da praça. */
export const TOWN_GUILLOTINE = { ...at(-6.5, -8), yaw: face(at(-6.5, -8), at(0, 0)) };
/** Muretas de pedra e dois portões (arcos) onde a estrada entra e sai da vila. */
export const TOWN_GATES = [{ ...at(0, -40), yaw: face(at(0, -40), at(0, 0)) }, { ...at(0, 40), yaw: face(at(0, 40), at(0, 0)) }];
/** Barracas de feira em volta da praça, lanternas e o poço/fogueira central. */
export const TOWN_STALLS = [[-9, 7, .4], [9, 9, -.5], [8, -10, 2.6]].map(([u, v, turn]) => ({ ...at(u, v), yaw: face(at(u, v), at(0, 0)) + turn }));
export const TOWN_LANTERNS = [[-6.5, -13], [6.5, -13], [-6.5, 13], [6.5, 13], [-6.5, 27], [6.5, 27], [-6.5, -29], [6.5, -29], [-13, 0], [-20, 6]].map(([u, v]) => at(u, v));
export const TOWN_WELL = at(-6.5, -1);
export const TOWN_TREE = at(10, 21);
/** Pontos de interesse da história (snow3d.js monta o SNOW_CITY com eles). */
export const TOWN_STORY = {
  villager: at(-11, 9),
  folk: [at(-4, -3), at(6, 4), at(-8, -15), at(4, 18), at(-21, 4)],
  captives: [{ ...at(-4.5, -10), r: .5 }, { ...at(8.5, 3.5), r: -1.6 }, { ...at(2.5, -15), r: .1, a: .6 }], // Mod 466: moradores acorrentados na noite do ataque
  raid: [at(-2, 3), at(3, 3), at(-4, -2), at(4, -3)],
  anjoPath: [[-4.5, -5], [4, -9], [12, -11], [21, -12], [29, -11], [34.6, -9.6]].map(([u, v]) => { const p = at(u, v); return [p.x, p.z]; }),
  // Marcos da subida (castelo → vila), a poucos metros da estrada.
  journey: [{ k: 'santuario', x: 547.6, z: -351.1 }, { k: 'fogueira', x: 510, z: -354.2 }, { k: 'carroca', x: 495.3, z: -317, yaw: .5 }, { k: 'placa', x: 453.2, z: -273.9, yaw: -2.6 }]
};
/** Altura do platô da vila (null fora dele) e peso da mistura com o relevo em volta. */
export function townWeight(x, z) {
  const d = Math.hypot(x - TOWN.x, z - TOWN.z);
  if (d >= TOWN.flat + TOWN.blend) return 0;
  const t = Math.max(0, Math.min(1, (d - TOWN.flat) / TOWN.blend));
  return 1 - t * t * (3 - 2 * t);
}
/** Morro da caverna: soma suave no relevo. */
export function townHill(x, z) {
  const d = Math.hypot(x - TOWN_HILL.x, z - TOWN_HILL.z);
  if (d >= TOWN_HILL.r) return 0;
  const t = 1 - d / TOWN_HILL.r;
  return TOWN_HILL.h * t * t * (3 - 2 * t);
}
/** Círculos de colisão de cada construção (casas giradas usam dois círculos ao longo do lado maior). */
export function townSolids() {
  const out = [];
  const add = (b, scale = 1) => {
    const long = Math.max(b.w, b.d), short = Math.min(b.w, b.d), alongX = b.w >= b.d;
    const ax = alongX ? Math.cos(b.yaw) : Math.sin(b.yaw), az = alongX ? -Math.sin(b.yaw) : Math.cos(b.yaw), off = Math.max(0, long - short);
    for (const s of off > .2 ? [-1, 1] : [0]) out.push({ x: b.x + ax * off * s, z: b.z + az * off * s, radius: short * scale + .35 });
  };
  for (const h of TOWN_HOUSES) add(h);
  add(TOWN_INN);
  for (const s of TOWN_STALLS) out.push({ x: s.x, z: s.z, radius: 1.3 });
  out.push({ x: TOWN_WELL.x, z: TOWN_WELL.z, radius: 1.25 }, { x: TOWN_TREE.x, z: TOWN_TREE.z, radius: 1.6 });
  for (const l of TOWN_LANTERNS) out.push({ x: l.x, z: l.z, radius: .3 }); // Mod 463: o poste de luz tem massa
  // Pilares dos portões e as muretas curtas dos lados (eixo local x = atravessando a rua).
  for (const g of TOWN_GATES) for (const s of [-1, 1]) for (const [off, r] of [[3.6, .95], [5.2, .85], [6.7, .85], [8.2, .85]])
    out.push({ x: g.x + Math.cos(g.yaw) * off * s, z: g.z - Math.sin(g.yaw) * off * s, radius: r });
  return out;
}
