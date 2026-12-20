/**
 * MOD 394 — Ato V: o COLISEU NOVO (pedido do criador: apagar o coliseu antigo e construir outro) e a FEIRA DO PORTÃO.
 *
 * O antigo era um único GLB (Coliseu.glb) — uma tigela lisa. Este é construído aqui, em pedra de travertino:
 *  - fachada de 3 andares de arcos (pilares, arcos e cornijas instanciados) com ático e mastros;
 *  - arquibancada em 9 degraus reais (as mesmas alturas em que a torcida instanciada já fica de pé),
 *    cortada nos 4 vomitórios; muro do pódio com placas de bronze; arena de areia com marcas de luta;
 *  - Portão Oeste monumental entre duas torres, com grade levantada e estandartes;
 *  - colisão idêntica à anterior (colosseumColliders): nada muda no combate nem nas cenas.
 * Na estrada que chega ao portão (COLOSSEUM_PASS) fica a feira: barracas de armeiro, ferreiro, curandeira, couraças,
 * arqueiro e relíquias, cada uma com mercador (NPC) e mercadoria própria; conversar abre a loja do jogo.
 */
import { COLOSSEUM, COLOSSEUM_PASS } from './coliseum3d.js';
import { pedraColiseu } from './coliseu-vida3d.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Barracas da feira: lado da estrada (-1/1), distância ao portão ao longo da estrada (m), tipo e mercador. */
export const MARKET_STALLS = Object.freeze([
  { id: 'armeiro', side: -1, back: 14, name: 'Armas de Ferro-Rubro', vendor: 'Brann, o armeiro', sex: 'man', cloth: 0x8c2a22, goods: 'swords', line: 'Lâminas temperadas no vulcão de Cinzária. Espada boa não devolve ninguém, mas segura você de pé até a sétima luta.' },
  { id: 'curandeira', side: 1, back: 16, name: 'Unguentos de Selene', vendor: 'Selene, a curandeira', sex: 'woman', cloth: 0x2f6a4e, goods: 'potions', line: 'Ervas da serra e água de fonte benta. Uma gota antes da luta, outra depois — se houver depois.' },
  { id: 'escudos', side: -1, back: 27, name: 'Escudos do Bastião', vendor: 'Oduya, o escudeiro', sex: 'man', cloth: 0x284a7a, goods: 'shields', line: 'Lá dentro ninguém grita. A arquibancada é de quem perdeu. Um escudo não muda isso, mas segura muita coisa.' },
  { id: 'couracas', side: 1, back: 29, name: 'Couraças de Varn', vendor: 'Mestra Varn', sex: 'woman', cloth: 0x6b4a2a, goods: 'armor', line: 'Couro fervido e placas rebitadas à mão. Experimente — os campeões de ontem já não precisam.' },
  { id: 'arqueiro', side: -1, back: 40, name: 'Flechas do Vale', vendor: 'Ilo, o flecheiro', sex: 'man', cloth: 0x6a6a2a, goods: 'bows', line: 'Na arena só vale espada, dizem. Mas a estrada de volta é longa, amigo.' },
  { id: 'reliquias', side: 1, back: 42, name: 'Relíquias e Amuletos', vendor: 'Velha Ama', sex: 'woman', cloth: 0x5a2a6a, goods: 'relics', line: 'Este amuleto era de um contratado. Ele assinou, lutou e foi sentar lá em cima. Nunca voltou pra buscar.' }
]);

/** Ponto e rumo da estrada a `back` metros antes do portão (pela polilinha COLOSSEUM_PASS → portão). */
export function roadPoint(back) {
  const pts = [...COLOSSEUM_PASS, [COLOSSEUM.gate.x, COLOSSEUM.gate.z]];
  let left = back;
  for (let i = pts.length - 1; i > 0; i--) {
    const [bx, bz] = pts[i], [ax, az] = pts[i - 1], L = Math.hypot(bx - ax, bz - az);
    if (left <= L) { const t = 1 - left / L; return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / L, dz: (bz - az) / L }; }
    left -= L;
  }
  const [ax, az] = pts[0], [bx, bz] = pts[1], L = Math.hypot(bx - ax, bz - az); return { x: ax, z: az, dx: (bx - ax) / L, dz: (bz - az) / L };
}
/** Posição da barraca (centro), rumo (frente para a estrada) e posição do mercador. */
export function stallPlace(s) {
  const p = roadPoint(s.back), nx = -p.dz * s.side, nz = p.dx * s.side, off = 7.2;
  const x = p.x + nx * off, z = p.z + nz * off, yaw = Math.atan2(-nx, -nz);
  return { x, z, yaw, vx: x + nx * .35, vz: z + nz * .35, talkX: p.x + nx * 4.2, talkZ: p.z + nz * 4.2, halfW: 2.3, halfD: 1.45, nx, nz };
}

/* ======================= construção ======================= */
function merged(THREE, parts) {
  const pos = [], nor = [], col = [];
  for (const { g, m, c } of parts) {
    const gg = g.index ? g.toNonIndexed() : g.clone(); gg.applyMatrix4(m);
    const p = gg.attributes.position.array, n = gg.attributes.normal.array; pos.push(...p); nor.push(...n);
    const cc = c || [1, 1, 1]; for (let i = 0; i < p.length / 3; i++) { const v = .92 + .16 * Math.abs(Math.sin(p[i * 3] * 1.7 + p[i * 3 + 2] * 2.3 + p[i * 3 + 1] * .9)); col.push(cc[0] * v, cc[1] * v, cc[2] * v); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/** Coliseu novo em coordenadas LOCAIS (centro na origem, chão y=0, portão principal em −X / oeste). */
export function buildColiseum(THREE, { low = false } = {}) {
  const C = COLOSSEUM, root = new THREE.Group(); root.name = 'coliseu-novo';
  const M = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const TRAV = [.86, .78, .64], TRAV_D = [.66, .58, .46], DARK = [.3, .26, .22], BRONZE = [.62, .42, .2], SAND = [.82, .68, .48];
  const gate = a => [0, Math.PI / 2, Math.PI, Math.PI * 1.5, Math.PI * 2].some(g => Math.abs(a - g) < .2);
  const parts = [];
  // arena: areia com anel de pedra
  parts.push({ g: new THREE.CylinderGeometry(C.arena, C.arena, .3, 64), m: M(0, .12, 0), c: SAND });
  // muro do pódio (16–18): segmentos com placas de bronze; abre no portão oeste
  const segs = low ? 40 : 56;
  for (let i = 0; i < segs; i++) { const a = (i + .5) / segs * Math.PI * 2; if (Math.abs(((a - Math.PI + Math.PI) % (Math.PI * 2)) - Math.PI) < .19) continue;
    const r = (C.arena + C.podium) / 2, w = 2 * Math.PI * r / segs + .05;
    parts.push({ g: new THREE.BoxGeometry(2, 2.6, w), m: M(Math.cos(a) * r, 1.3, Math.sin(a) * r, -a), c: TRAV_D });
    parts.push({ g: new THREE.BoxGeometry(2.24, .2, w), m: M(Math.cos(a) * r, 2.62, Math.sin(a) * r, -a), c: TRAV }, { g: new THREE.BoxGeometry(2.16, .34, w), m: M(Math.cos(a) * r, .3, Math.sin(a) * r, -a), c: TRAV });
    // Mod 455: escudos de bronze dos vencidos e panos vermelhos no lugar das placas chapadas
    const p = (d, y, k) => M(Math.cos(a) * (C.arena - d), y, Math.sin(a) * (C.arena - d), -a, 1, 1, 1, 0, k);
    if (i % 4 === 0) parts.push({ g: new THREE.LatheGeometry([[0, .2], [.12, .17], [.16, .08], [.42, .05], [.46, .1], [.53, .09], [.55, 0]].map(q => new THREE.Vector2(...q)), 18).rotateZ(Math.PI / 2), m: p(.02, 1.5, 0), c: BRONZE });
    if (i % 4 === 2) { const pano = new THREE.PlaneGeometry(1.15, 1.9, 8, 5).rotateY(-Math.PI / 2), q = pano.attributes.position; for (let j = 0; j < q.count; j++) { const b = (1 - q.getY(j) / .95) / 2; q.setX(j, -Math.abs(Math.sin(q.getZ(j) * 8)) * .1 * (.3 + b) - .03); if (b > .95) q.setY(j, q.getY(j) - Math.abs(Math.cos(q.getZ(j) * 5.5)) * .16); } pano.computeVertexNormals(); parts.push({ g: pano, m: p(.04, 1.55, 0), c: [.42, .07, .06] }, { g: new THREE.BoxGeometry(.06, .1, 1.3), m: p(.06, 2.48, 0), c: BRONZE }); } }
  // arquibancada: 9 degraus (topo k = 2,6 + (k+1)·1,15 — a mesma altura em que a torcida fica de pé)
  const steps = 9, aSegs = low ? 48 : 72;
  for (let k = 0; k < steps; k++) {
    const r0 = C.podium + k * (C.seatOut - C.podium) / steps, r1 = C.podium + (k + 1) * (C.seatOut - C.podium) / steps, top = 2.6 + (k + 1) * 1.15, rm = (r0 + r1) / 2;
    for (let i = 0; i < aSegs; i++) { const a = (i + .5) / aSegs * Math.PI * 2; if (gate(a)) continue; const w = 2 * Math.PI * rm / aSegs + .06;
      parts.push({ g: new THREE.BoxGeometry(r1 - r0 + .02, top, w), m: M(Math.cos(a) * rm, top / 2, Math.sin(a) * rm, -a), c: k % 2 ? TRAV : TRAV_D }); }
  }
  // vomitórios: paredes laterais dos 4 cortes
  for (const ga of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) for (const s of [-1, 1]) { const a = ga + s * .2, rm = (C.podium + C.seatOut) / 2;
    parts.push({ g: new THREE.BoxGeometry(C.seatOut - C.podium, 13.2, .8), m: M(Math.cos(a) * rm, 6.6, Math.sin(a) * rm, -a), c: TRAV_D }); }
  // fachada (33–36): 3 andares de pilares + arcos + cornijas; ático no topo
  const bays = low ? 36 : 48, R = (C.seatOut + C.wall) / 2, H = [0, 8.5, 16.5, 24];
  const pier = new THREE.BoxGeometry(2.6, 1, 1.85), arch = new THREE.TorusGeometry(1.25, .32, 5, 10, Math.PI);
  const pierIM = [], archIM = [];
  for (let i = 0; i < bays; i++) { const a = i / bays * Math.PI * 2;
    const westGap = Math.abs(a - Math.PI) < .16;
    for (let f = 0; f < 3; f++) { const h = H[f + 1] - H[f]; if (westGap && f < 2) continue; pierIM.push(M(Math.cos(a) * R, H[f] + h / 2, Math.sin(a) * R, -a, 1, h, 1));
      const am = (i + .5) / bays * Math.PI * 2; if (f < 2 && Math.abs(am - Math.PI) < .2) continue; archIM.push(M(Math.cos(am) * (C.wall - .2), H[f] + h - 1.9, Math.sin(am) * (C.wall - .2), -am + Math.PI / 2)); } }
  for (let f = 1; f <= 3; f++) parts.push({ g: new THREE.CylinderGeometry(C.wall + .35, C.wall + .35, 1.5, bays * 2, 1, true), m: M(0, H[f] - .75, 0), c: TRAV });
  parts.push({ g: new THREE.CylinderGeometry(C.wall, C.wall, 3.4, bays * 2, 1, true), m: M(0, H[3] + 1.7, 0), c: TRAV_D }); // ático
  // parede interna (sombra dos arcos), aberta no Portão Oeste (θ = 3π/2 no cilindro do three = −X)
  parts.push({ g: new THREE.CylinderGeometry(C.seatOut + .4, C.seatOut + .4, H[3] + 3.4, bays * 2, 1, true, Math.PI * 1.5 + .2, Math.PI * 2 - .4), m: M(0, (H[3] + 3.4) / 2, 0), c: DARK });
  // galeria interna atrás do último degrau (fecha o vão entre arquibancada e fachada)
  parts.push({ g: new THREE.RingGeometry(C.seatOut - .2, C.wall + .3, bays * 2, 1), m: M(0, 13.1, 0, 0, 1, 1, 1, -Math.PI / 2), c: TRAV_D });
  // Portão Oeste: duas torres, frontão e grade levantada
  const gx = -C.wall - 1.5;
  for (const s of [-1, 1]) { parts.push({ g: new THREE.CylinderGeometry(3.4, 3.8, 32, 12), m: M(gx, 16, s * 8.5), c: TRAV });
    parts.push({ g: new THREE.ConeGeometry(4.3, 7, 12), m: M(gx, 35.5, s * 8.5), c: [.42, .24, .18] });
    for (const y of [9, 17, 25]) parts.push({ g: new THREE.BoxGeometry(.5, 2.4, 1.2), m: M(gx - 3.6, y, s * 8.5), c: DARK }); }
  parts.push({ g: new THREE.BoxGeometry(3.2, 5.5, 14), m: M(gx, 15.6, 0), c: TRAV }); // frontão sobre o portão
  parts.push({ g: new THREE.BoxGeometry(1, 1.4, 11), m: M(gx - 1.6, 19, 0), c: BRONZE }); // placa
  for (let i = -4; i <= 4; i++) parts.push({ g: new THREE.BoxGeometry(.18, 4.2, .18), m: M(gx + .3, 10.5, i * .85), c: DARK }); // grade (levantada)
  parts.push({ g: new THREE.BoxGeometry(.2, .2, 7.6), m: M(gx + .3, 8.5, 0), c: DARK });
  const stoneMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: THREE.DoubleSide }); pedraColiseu(stoneMat, { arena: C.arena });
  const body = new THREE.Mesh(merged(THREE, parts), stoneMat); body.castShadow = true; body.receiveShadow = true; root.add(body);
  const pm = new THREE.InstancedMesh(pier, pedraColiseu(stoneMat.clone(), { arena: C.arena, instancia: true }), pierIM.length), am = new THREE.InstancedMesh(arch, pedraColiseu(stoneMat.clone(), { arena: C.arena, instancia: true }), archIM.length);
  pier.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pier.attributes.position.count * 3).fill(0).map((_, i) => TRAV[i % 3]), 3));
  arch.setAttribute('color', new THREE.Float32BufferAttribute(new Array(arch.attributes.position.count * 3).fill(0).map((_, i) => TRAV[i % 3] * .95), 3));
  pierIM.forEach((m, i) => pm.setMatrixAt(i, m)); archIM.forEach((m, i) => am.setMatrixAt(i, m));
  for (const im of [pm, am]) { im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; root.add(im); }
  // estandartes de pano no portão
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x8a1f1a, roughness: .9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9, 1, 6), clothMat); b.position.set(gx - 3.95, 19, s * 8.5); b.rotation.y = -Math.PI / 2; root.add(b); }
  root.userData.banners = root.children.filter(o => o.material === clothMat);
  return root;
}

/** Barraca de feira (local: frente para +Z). */
export function buildStall(THREE, s) {
  const g = new THREE.Group(); g.name = 'barraca-' + s.id;
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a31, roughness: .92 }), cloth = new THREE.MeshStandardMaterial({ color: s.cloth, roughness: .95, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, roughness: .35, metalness: .8 }), gold = new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: .4, metalness: .6 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(4.2, 1, 1.1), wood, 0, .5, .8);                         // balcão
  add(new THREE.BoxGeometry(4.4, .08, 1.3), wood, 0, 1.04, .8);
  for (const [x, z] of [[-2.1, 1.4], [2.1, 1.4], [-2.1, -1.2], [2.1, -1.2]]) add(new THREE.CylinderGeometry(.08, .1, z > 0 ? 2.8 : 3.3, 6), wood, x, z > 0 ? 1.4 : 1.65, z);
  const roof = new THREE.PlaneGeometry(4.8, 3.2, 8, 4); { const p = roof.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.sin((p.getX(i) / 4.8 + .5) * Math.PI * 4) * .05 - (p.getY(i) + 1.6) * .0); roof.computeVertexNormals(); }
  add(roof, cloth, 0, 3.05, .1, -Math.PI / 2 + .18);
  for (let i = 0; i < 6; i++) add(new THREE.PlaneGeometry(.74, .45), cloth, -1.95 + i * .78, 2.68, 1.68, 0, 0, 0).rotation.z = (i % 2 ? .04 : -.04); // franja
  add(new THREE.BoxGeometry(4, 2.2, .06), wood, 0, 1.4, -1.25);                     // fundo
  const G = s.goods;
  if (G === 'swords') { for (let i = 0; i < 5; i++) { add(new THREE.BoxGeometry(.07, 1.5, .02), metal, -1.4 + i * .6, 1.8, -1.18, 0, 0, .05); add(new THREE.BoxGeometry(.32, .06, .06), gold, -1.4 + i * .6, 1.08, -1.16); } for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(.06, .04, .9), metal, -1 + i * .9, 1.1, .8, 0, .4, 0); }
  if (G === 'shields' || G === 'armor') for (let i = 0; i < 4; i++) { const sh = G === 'shields' ? new THREE.CylinderGeometry(.42, .42, .08, 14) : new THREE.BoxGeometry(.6, .75, .25); add(sh, i % 2 ? metal : cloth, -1.35 + i * .9, 1.7, -1.12, G === 'shields' ? Math.PI / 2 : 0); }
  if (G === 'potions' || G === 'relics') { const glass = new THREE.MeshStandardMaterial({ color: G === 'potions' ? 0x4ec08a : 0x9a6ad8, roughness: .1, transparent: true, opacity: .8, emissive: G === 'potions' ? 0x0e3a24 : 0x2a1450 });
    for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(.08, .12, .3 + (i % 3) * .08, 8), glass, -1.6 + i * .4, 1.24, .6 + (i % 2) * .3);
    for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(.5, .06, .3), wood, -1.25 + i * .5, 1.7 + (i % 2) * .5, -1.15); }
  if (G === 'bows') for (let i = 0; i < 4; i++) { const bow = new THREE.TorusGeometry(.6, .03, 4, 12, Math.PI); add(bow, wood, -1.3 + i * .85, 1.9, -1.15, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.05, .05, .9, 6), wood, -1.1 + i * .7, 1.25, .8, Math.PI / 2, 0, .3); }
  for (const x of [-2.6, 2.6]) add(new THREE.BoxGeometry(.7, .7, .7), wood, x, .35, -.4, 0, .3, 0);   // caixotes
  // tabuleta com o nome (sem texto renderizado: placa colorida da casa)
  add(new THREE.BoxGeometry(1.8, .45, .06), cloth, 0, 3.45, 1.55);
  return g;
}

/** Bandeirolas e postes ao longo da estrada da feira (atmosfera de torneio). */
export function pennantPoles() {
  const out = [];
  for (let b = 6; b <= 52; b += 11.5) for (const side of [-1, 1]) { const p = roadPoint(b), nx = -p.dz * side, nz = p.dx * side; out.push({ x: p.x + nx * 4.6, z: p.z + nz * 4.6, side }); }
  return out;
}
export { clamp };
