/**
 * Mod 438 (C6) — EQUIPAMENTO dos NPCs da batalha da abertura. O criador: "as espadas dele também estão muito feias e
 * genéricas [...] não quero uma batalha genérica". Antes: uma caixa afinada em silhueta preta na mão de todo mundo.
 *
 * Agora cada combatente é um soldado do último exército humano, de uma de três tropas (cor da roupa e da pintura do
 * escudo), com equipamento modelado à mão em geometria procedural (nada de arquivo extra para baixar):
 *  • ESPADA de armas (lâmina de seção losango com sulco central, ponta, guarda curva, punho de couro trançado, pomo);
 *  • LANÇA de freixo com ponta de folha, arruela de metal e flâmula curta da tropa (líderes);
 *  • ESCUDO redondo de tábuas com aro e umbo de metal, pintado com a faixa da tropa (no antebraço esquerdo);
 *  • ELMO de nasal (soldado), chapéu de ferro de aba (milícia) ou cabeça descoberta — o rosto sempre fica à mostra;
 *  • OMBREIRAS de placas (só líderes e qualidade alta).
 * Dois materiais por peça (metal / orgânico, cor por vértice), e o DISSOLVE da derrota é o MESMO uniforme do corpo:
 * o soldado e o equipamento se desfazem juntos.
 */
export const TROOPS = Object.freeze([
  { id: 'aço', cloth: 0x2c3e5c, paint: 0x2b4a7a, trim: 0xc9b98a }, // guarda real: azul-aço e creme
  { id: 'brasa', cloth: 0x5a1f1c, paint: 0x7a2420, trim: 0xd8b25a }, // ordem da brasa: carmim e ouro velho
  { id: 'musgo', cloth: 0x3a4228, paint: 0x4a5a2c, trim: 0x8a6a40 } // milícia das colinas: verde-musgo e couro
]);

const DIS_COMMON = `varying vec3 vDisP;
float dh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

/** Material de equipamento (cor por vértice) que compartilha o uniforme de dissolve do corpo do NPC. */
export function gearMaterial(T, { metal = false, dis = { value: 0 }, hit = { value: 0 } } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, metalness: metal ? .45 : 0, roughness: metal ? .34 : .82 }); // sem mapa de ambiente na cena: metal moderado lê como aço sob a luz-chave
  m.userData.dis = dis; m.userData.hit = hit;
  m.onBeforeCompile = s => {
    s.uniforms.uDis = dis; s.uniforms.uHit = hit;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDisP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDisP=position*2.2;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDis; uniform float uHit;\n' + DIS_COMMON)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=vec3(1.,.8,.62)*uHit*.1;
      if(uDis>0.){ float dn3=dn(vDisP*9.)*.65+dn(vDisP*23.)*.35; float th=uDis*1.15-.08; if(dn3<th) discard; float e=1.-smoothstep(0.,.07,dn3-th); totalEmissiveRadiance+=vec3(1.,.36,.08)*e*2.2*step(.001,uDis); }`);
  };
  m.customProgramCacheKey = () => 'lc-gear' + (metal ? '-m' : '-o');
  return m;
}

/** Geometrias (metros, no espaço da peça) — construídas uma vez e compartilhadas por todos os soldados. */
export function buildGear(T, mergeGeometries) {
  const C = (hex) => new T.Color(hex);
  const paint = (g, hex, jitter = 0, seed = 1) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), c = C(hex);
    for (let i = 0; i < n; i++) { const k = 1 + (jitter ? (Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453 % 1) * jitter : 0); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const merge = list => { const g = mergeGeometries(list.map(x => { for (const k of ['uv', 'normal']) if (x.attributes[k]) x.deleteAttribute(k); return x; })); g.computeVertexNormals(); return g; };
  /** Remove os triângulos cujo centro cai na região (para abrir o rosto). */
  const cut = (g, out) => { g = g.toNonIndexed(); const p = g.attributes.position, keep = [];
    for (let i = 0; i < p.count; i += 3) { const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; if (!out(cx, cy, cz)) for (let k = 0; k < 3; k++) keep.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(keep, 3)); return r; };
  const STEEL = 0xb8bec6, DARK = 0x5d636b, BRASS = 0xb08a4a, LEATHER = 0x3b2616, WOOD = 0x6b4a2e, ASH = 0x8a6e4c;

  /* ESPADA DE ARMAS — punho na origem (mão), lâmina em +Y */
  function sword() {
    const L = .84, W = .052, Tk = .012, seg = 14, pos = [], push = (x, y, z) => pos.push(x, y, z);
    // lâmina: seção losango (gume dos dois lados, nervura no meio) com sulco raso no primeiro terço; afina até a ponta
    const ring = y => { const u = (y - .15) / L, w = W * (u < .86 ? 1 - u * .32 : (1 - .86 * .32) * (1 - (u - .86) / .14)), t = Tk * (1 - u * .45), f = u < .55 ? .35 : 1;
      return [[w, 0], [0, t * f], [-w, 0], [0, -t * f]].map(([x, z]) => [x, y, z]); };
    for (let i = 0; i < seg; i++) { const y0 = .15 + L * i / seg, y1 = .15 + L * (i + 1) / seg, a = ring(y0), b = ring(y1);
      for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; push(...a[k]); push(...b[k]); push(...b[k2]); push(...a[k]); push(...b[k2]); push(...a[k2]); } }
    const blade = new T.BufferGeometry(); blade.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    const guard = new T.BoxGeometry(.2, .026, .034, 8, 1, 1), gp = guard.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, gp.getY(i) + Math.pow(Math.abs(gp.getX(i)) / .1, 2) * .022); guard.translate(0, .135, 0);
    const ferr = new T.CylinderGeometry(.021, .021, .02, 8).translate(0, .115, 0);
    const grip = new T.CylinderGeometry(.017, .019, .2, 8, 6).translate(0, .01, 0), gr = grip.attributes.position; for (let i = 0; i < gr.count; i++) { const k = 1 + Math.sin(gr.getY(i) * 140) * .07; gr.setX(i, gr.getX(i) * k); gr.setZ(i, gr.getZ(i) * k); } // couro trançado
    const pommel = new T.SphereGeometry(.03, 10, 8).scale(1, .8, .7).translate(0, -.105, 0);
    return { metal: merge([paint(blade, STEEL, .06, 2), paint(guard, BRASS), paint(ferr, BRASS), paint(pommel, BRASS)]), organic: merge([paint(grip, LEATHER, .12, 3)]) };
  }
  /* LANÇA — mão na origem, ponta em +Y (1,5 m), cabo atrás da mão */
  function spear(troop) {
    const shaft = new T.CylinderGeometry(.018, .021, 2.05, 7).translate(0, .45, 0);
    const head = new T.ConeGeometry(.045, .3, 4).scale(1, 1, .28).translate(0, 1.62, 0), sock = new T.CylinderGeometry(.022, .026, .1, 7).translate(0, 1.43, 0), ring = new T.TorusGeometry(.024, .006, 5, 10).rotateX(Math.PI / 2).translate(0, 1.36, 0);
    const flag = new T.PlaneGeometry(.26, .14, 3, 1).translate(.13, 1.27, 0), fp = flag.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 18) * .02); fp.setY(i, fp.getY(i) - x * x * .5); }
    return { metal: merge([paint(head, STEEL), paint(sock, DARK), paint(ring, BRASS)]), organic: merge([paint(shaft, ASH, .1, 4), paint(flag, troop.paint, .08, 5)]) };
  }
  /* ESCUDO REDONDO — face em +Z, centro na origem, raio .3 */
  function shield(troop) {
    const R = .3, front = new T.RingGeometry(.001, R, 36, 12).translate(0, 0, .0125), backF = new T.RingGeometry(.001, R, 24, 2).rotateY(Math.PI).translate(0, 0, -.0125), edge = new T.CylinderGeometry(R, R, .025, 24, 1, true).rotateX(Math.PI / 2);
    const face = mergeGeometries([front, backF, edge].map(g => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g.index ? g.toNonIndexed() : g; })); // frente subdividida: a pintura da tropa tem vértices para desenhar
    const planks = paint(face, WOOD, .1, 6), pc = planks.attributes.color, pp = planks.attributes.position, band = C(troop.paint), trim = C(troop.trim);
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); if (z < .005) continue; const r = Math.hypot(x, y); // pintura só na frente: faixa diagonal da tropa e anel
      const c = Math.abs(x - y) < .09 ? band : r > .22 && r < .26 ? trim : null; if (c) pc.setXYZ(i, c.r, c.g, c.b); }
    const rim = new T.TorusGeometry(R, .014, 5, 24), boss = new T.SphereGeometry(.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0, .012);
    const strap = new T.BoxGeometry(.04, .2, .02).translate(0, 0, -.025);
    return { metal: merge([paint(rim, DARK), paint(boss, STEEL)]), organic: merge([planks, paint(strap, LEATHER)]) };
  }
  /* ELMO DE NASAL — origem no centro do crânio, +Y para cima, +Z para a frente; raio do crânio 1 (escala no encaixe) */
  function nasalHelm() {
    const dome = new T.SphereGeometry(1.08, 14, 8, 0, Math.PI * 2, 0, Math.PI * .5).scale(1, 1.05, 1.08), dp = dome.attributes.position; for (let i = 0; i < dp.count; i++) dp.setY(i, dp.getY(i) + Math.max(0, 1 - Math.hypot(dp.getX(i), dp.getZ(i))) * .18); // leve ponta
    const band = new T.CylinderGeometry(1.1, 1.1, .2, 16, 1, true).translate(0, .02, 0).scale(1, 1, 1.08), nasal = new T.BoxGeometry(.16, .62, .08).translate(0, -.22, 1.12);
    const ridge = new T.BoxGeometry(.1, .12, 2.1).translate(0, 1.13, 0); const rp = ridge.attributes.position; for (let i = 0; i < rp.count; i++) rp.setY(i, rp.getY(i) - Math.pow(rp.getZ(i), 2) * .2);
    return { metal: merge([paint(dome, STEEL, .05, 7), paint(band, BRASS), paint(nasal, DARK), paint(ridge, DARK)]), organic: null };
  }
  /* CHAPÉU DE FERRO — aba larga (milícia) */
  function kettleHat() {
    const dome = new T.SphereGeometry(1.06, 14, 7, 0, Math.PI * 2, 0, Math.PI * .5).scale(1, .9, 1.06), brim = new T.CylinderGeometry(1.75, 1.6, .08, 20).translate(0, .02, 0);
    const bp = brim.attributes.position; for (let i = 0; i < bp.count; i++) { const r = Math.hypot(bp.getX(i), bp.getZ(i)); bp.setY(i, bp.getY(i) - Math.max(0, r - 1.1) * .32); }
    const lining = new T.CylinderGeometry(1.08, 1.08, .14, 16, 1, true).translate(0, .04, 0);
    return { metal: merge([paint(dome, DARK, .08, 8), paint(brim, DARK, .08, 9)]), organic: merge([paint(lining, LEATHER)]) };
  }
  /* COTA DE MALHA (cabeça sem elmo): capuz aberto no rosto, até o pescoço; crânio de raio 1 */
  function coif() {
    const hood = cut(new T.SphereGeometry(1.18, 18, 12, 0, Math.PI * 2, 0, Math.PI * .66), (x, y, z) => z > .3 && y < .62 && Math.abs(x) < .6); // abertura do rosto: triângulos da frente saem
    const neck = new T.CylinderGeometry(1.05, 1.4, .9, 18, 2, true).translate(0, -.78, -.08);
    const g = merge([paint(hood, 0x8a8e94, .22, 11), paint(neck, 0x7a7e84, .22, 12)]), c = g.attributes.color, p = g.attributes.position; // anéis: listras finas de brilho
    for (let i = 0; i < p.count; i++) { const k = .82 + .28 * Math.abs(Math.sin(p.getY(i) * 26)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
    return { metal: g, organic: null };
  }
  /* CINTO DE ARMAS — anel de couro com fivela e bolsa; raio 1 (escala no encaixe pela largura do quadril) */
  function belt(troop) {
    const ring = new T.CylinderGeometry(1, 1, .22, 22, 1, true), buckle = new T.BoxGeometry(.26, .2, .05).translate(0, 0, 1.01), tongue = new T.BoxGeometry(.05, .14, .03).translate(0, 0, 1.04);
    const pouch = new T.BoxGeometry(.32, .36, .16).translate(.72, -.22, .72).rotateY(-.1), sash = new T.BoxGeometry(.2, .5, .03).translate(-.55, -.3, .86); // faixa curta da tropa pendurada
    return { metal: merge([paint(buckle, BRASS), paint(tongue, DARK)]), organic: merge([paint(ring, LEATHER, .1, 15), paint(pouch, LEATHER, .12, 16), paint(sash, troop.paint, .1, 17)]) };
  }
  /* OMBREIRA — três lâminas sobrepostas; origem no ombro, +X para fora */
  function pauldron() {
    const plates = [0, 1, 2].map(i => new T.SphereGeometry(.11 - i * .012, 10, 5, 0, Math.PI, 0, Math.PI * .5).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2).scale(1, .8, 1.15).translate(.02, -.035 * i, 0));
    return { metal: merge(plates.map((p, i) => paint(p, i ? DARK : STEEL, .05, 10 + i))), organic: null };
  }
  return { sword: sword(), spears: TROOPS.map(spear), shields: TROOPS.map(shield), helms: { nasal: nasalHelm(), kettle: kettleHat(), coif: coif() }, belts: TROOPS.map(belt), pauldron: pauldron() };
}

/** Malha de uma peça (até 2 materiais) num grupo. */
export function gearMesh(T, piece, mats) {
  const g = new T.Group();
  if (piece.metal) { const m = new T.Mesh(piece.metal, mats.metal); m.frustumCulled = false; g.add(m); }
  if (piece.organic) { const m = new T.Mesh(piece.organic, mats.organic); m.frustumCulled = false; g.add(m); }
  return g;
}

/** Escolha determinística do equipamento de cada soldado do pool (i): tropa, arma, escudo, cabeça e ombreiras. */
export function loadout(i, leader, hash, low = false) {
  const troop = i % 3, h = hash(i * 5.3 + 1.7);
  const weapon = leader ? 'spear' : h < .72 ? 'sword' : 'spear';
  const shield = !leader && weapon === 'sword' && hash(i * 2.9) < .7;
  const head = leader ? 'nasal' : troop === 2 ? (hash(i * 7.7) < .6 ? 'kettle' : 'coif') : (hash(i * 7.7) < .55 ? 'nasal' : 'coif');
  return { troop, weapon, shield, head, belt: true, pauldrons: leader && !low };
}
