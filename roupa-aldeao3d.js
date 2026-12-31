/**
 * Mod 532 — a gente da vila vestida e penteada. Antes os homens usavam a roupa pintada no corpo (malha justa, descalços) e quase todo mundo era careca.
 * RoupaHomem.glb: peças costuradas sobre o corpo e soltas em simulação de pano no Blender (túnica, robe, calça, bota, colete, avental, cinto, chapéus),
 * com os pesos do mesmo esqueleto. Aqui as peças da pessoa viram UMA malha, na cor dela, e o corpo que ficou por baixo sai do desenho.
 * Cabelos.glb: os cortes, modelados sobre o crânio de cada corpo (cabelo-aldeao3d.js).
 */
const fz = Object.freeze;
/** Cada conjunto: peças e até onde vai a manga (1 = cotovelo, 2 = punho). */
export const CONJUNTOS = fz({
  roca: fz({ pecas: fz(['Tunica', 'Calca', 'Bota', 'Cinto', 'Fivela']), manga: 1.8, chapeu: 'ChapeuPalha' }),
  mercador: fz({ pecas: fz(['Tunica', 'Colete', 'Calca', 'Bota']), manga: 1.8, chapeu: 'Boina' }),
  oficina: fz({ pecas: fz(['TunicaCurta', 'Avental', 'Calca', 'Bota']), manga: 1.05 }),
  robe: fz({ pecas: fz(['Robe', 'Bota', 'Cinto', 'Fivela']), manga: 1.85 }),
  simples: fz({ pecas: fz(['Tunica', 'Calca', 'Bota', 'Cinto', 'Fivela']), manga: 1.8 }),
  colete: fz({ pecas: fz(['Tunica', 'Colete', 'Calca', 'Bota']), manga: 1.8 }),
  sentado: fz({ pecas: fz(['TunicaCurta', 'Calca', 'Bota']), manga: 1.05 }),
  menino: fz({ pecas: fz(['BotaMenino']), pe: .085 })
});
/** Conjuntos de cor: túnica, calça, por cima (colete/avental), chapéu. Tinta de planta: nada neon. */
export const CORES = fz([
  [0xb89a6a, 0x5a4a38, 0x6e4128, 0xd8bb74], [0x6f7f4c, 0x4d4030, 0x54382a, 0x7a3a34], [0xd8cbb0, 0x6b5a44, 0x3f5a6a, 0xc9a960],
  [0x9a4a3a, 0x4a4440, 0x3c3a34, 0x4a5a40], [0x5d7890, 0x54483a, 0x6a4a2c, 0xcfb06a], [0xc09040, 0x4c4a3c, 0x5c3230, 0x3d4a66], [0x7a5a72, 0x4a4038, 0x40352c, 0xd8bb74], [0x8c8478, 0x3e3a38, 0x7a4a2e, 0x5a2e2c]
].map(fz));
const COURO = 0x4a2d1a, METAL = 0xc79a48, TIPO = { Bota: 1, BotaMenino: 1, Cinto: 1, Avental: 1, Fivela: 2, ChapeuPalha: 3 };
/** Qual conjunto cada ofício usa; quem não tem ofício reveza pelos quatro. */
export function conjuntoDe(variante, idoso, semente, papel) {
  if (papel === 'sit' || papel === 'down') return 'sentado'; // barra comprida atravessaria as pernas dobradas
  if (variante === 'Homem-Ferreiro') return 'oficina';
  if (idoso || variante === 'Homem-Idoso') return 'robe';
  if (variante === 'Homem-Mercador') return 'mercador';
  if (variante === 'Homem-Lavrador') return semente % 3 ? 'roca' : 'simples';
  return ['simples', 'colete', 'roca', 'mercador'][semente % 4];
}
/** Pontos do braço no corpo em repouso (metros), iguais aos usados para costurar. */
const OMBRO = [.194, 1.357, -.043], COTOVELO = [.36, 1.187, -.045], PUNHO = [.531, 1.03, .004];
const trecho = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); };
export function bracoEm(x, y, z) {
  x = Math.abs(x); if (y < .93 && x < .42) return 0; const p = [x, y, z], t = trecho(p, COTOVELO, PUNHO); if (t > 0 && x > .3) return 1 + t;
  return x > .2 ? Math.max(0, Math.min(1, trecho(p, OMBRO, COTOVELO))) : 0;
}
/** O que do corpo continua à vista: cabeça, pescoço e a mão a partir do punho da manga. */
export const aVista = (x, y, z, manga) => y > 1.33 && Math.abs(x) < .15 || z > .02 && y > 1.25 && Math.abs(x) < .03 + .5 * (y - 1.27) || bracoEm(x, y, z) > manga - .16 || y < 1.03 && Math.abs(x) > .42;

/** Tira do desenho os triângulos do corpo que a roupa cobre. */
export function enxugaCorpo(THREE, geo, C) {
  const P = geo.attributes.position, I = geo.index, out = [], fica = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) fica[i] = (C.pe ? P.getY(i) > C.pe : aVista(P.getX(i), P.getY(i), P.getZ(i), C.manga)) ? 1 : 0;
  for (let t = 0; t < I.count; t += 3) { const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); if (fica[a] || fica[b] || fica[c]) out.push(a, b, c); }
  const g = geo.clone(); g.setIndex(out); return g;
}
/** Um programa só para todo mundo (cada pessoa tem o seu material, que o gelo e o fogo podem mudar): a cor vem no vértice e a trama muda com o tipo (pano, couro, metal, palha). */
function materialDoPano(THREE) {
  const pano = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: THREE.DoubleSide }); pano.name = 'pano-da-vila';
  pano.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 aPano;varying vec3 vPano;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPano=aPano;');
    s.fragmentShader = 'varying vec3 vPano;float pH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float pN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+1.),f.x),f.y);}\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
{float tp=vPano.z;vec2 q=vPano.xy;float gasto=pN(q*9.)*.6+pN(q*31.)*.4,perto=1.-smoothstep(.0005,.0025,fwidth(q.y));
float trama=mix(1.,.86+.2*(.5+.5*sin(q.x*1900.))*(.5+.5*sin(q.y*1900.))+.1*pH(floor(q*vec2(300.,60.))),perto);
if(tp<.5)diffuseColor.rgb*=(.84+.3*gasto)*trama;
else if(tp<1.5)diffuseColor.rgb*=.7+.6*gasto*mix(1.,.8+.4*pN(q*260.),perto);
else if(tp>2.5)diffuseColor.rgb*=.72+.42*mix(.5,.5+.5*sin(q.y*900.+sin(q.x*240.)*1.4),perto)+.12*gasto;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vPano.z>.5&&vPano.z<1.5)roughnessFactor=.58;else if(vPano.z>1.5&&vPano.z<2.5)roughnessFactor=.32;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(vPano.z>1.5&&vPano.z<2.5)metalnessFactor=.7;');
  };
  pano.customProgramCacheKey = () => 'pano532'; return pano;
}
/** Junta as peças escolhidas numa malha com os ossos deste corpo. Devolve null se o arquivo não tiver a peça. */
export function vesteHomem(THREE, corpo, armario, { conjunto = 'simples', paleta = 0, chapeu = false } = {}) {
  const C = CONJUNTOS[conjunto] || CONJUNTOS.simples, cores = CORES[((paleta % CORES.length) + CORES.length) % CORES.length], ids = new Map(corpo.skeleton.bones.map((b, i) => [b.name, i])), nomes = chapeu && C.chapeu ? [...C.pecas, C.chapeu] : C.pecas;
  const pos = [], nor = [], pn = [], si = [], sw = [], cor = [], idx = [], c = new THREE.Color();
  for (const nome of nomes) {
    const p = armario.get(nome); if (!p) return null; const g = p.geometry, A = g.attributes, base = pos.length / 3, mapa = p.skeleton.bones.map(b => ids.get(b.name) ?? 0), tipo = TIPO[nome] || 0;
    c.setHex(nome === 'Calca' ? cores[1] : nome === 'Colete' || nome === 'Avental' ? cores[2] : nome === 'ChapeuPalha' ? 0xd8bb74 : nome === 'Boina' ? cores[3] : nome === 'Bota' || nome === 'BotaMenino' || nome === 'Cinto' ? COURO : nome === 'Fivela' ? METAL : cores[0]);
    const cinza = (c.r + c.g + c.b) / 3; c.setRGB((c.r * .82 + cinza * .18) * .72, (c.g * .82 + cinza * .18) * .72, (c.b * .82 + cinza * .18) * .72); // tinta de planta, gasta
    for (let i = 0; i < A.position.count; i++) {
      pos.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); nor.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); pn.push(A.uv.getX(i), A.uv.getY(i), tipo);
      si.push(mapa[A.skinIndex.getX(i)], mapa[A.skinIndex.getY(i)], mapa[A.skinIndex.getZ(i)], mapa[A.skinIndex.getW(i)]); sw.push(A.skinWeight.getX(i), A.skinWeight.getY(i), A.skinWeight.getZ(i), A.skinWeight.getW(i));
      const l = A.color ? .42 + .58 * Math.min(1, A.color.getX(i) * 1.12) : 1; cor.push(c.r * l, c.g * l, c.b * l);
    }
    for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
  }
  const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nor, 3); f('aPano', pn, 3); f('color', cor, 3); f('skinWeight', sw, 4); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(idx);
  const m = new THREE.SkinnedMesh(g, materialDoPano(THREE)); m.name = 'roupa-' + conjunto; m.bind(corpo.skeleton, corpo.bindMatrix); m.frustumCulled = corpo.frustumCulled; m.castShadow = corpo.castShadow; m.receiveShadow = true;
  corpo.parent.add(m); m.position.copy(corpo.position); m.quaternion.copy(corpo.quaternion); m.scale.copy(corpo.scale); corpo.geometry = enxugaCorpo(THREE, corpo.geometry, C); return m;
}
export const armarioDe = gltf => { const M = new Map(); gltf.scene.traverse(o => { if (o.isSkinnedMesh) M.set(o.name, o); }); return M; };

/** Penteados: que corte cada pessoa usa e de que cor. Vizinhos seguidos nunca saem iguais. */
export const CORTES = fz({ woman: fz(['Rabo', 'Chanel', 'Coque', 'Ombro', 'Longo', 'Trancas']), girl: fz(['Trancas', 'Chanel', 'Rabo', 'Ombro']), man: fz(['Curto', 'Topete', 'Risca']), boy: fz(['Risca', 'Curto', 'Topete']), idosa: fz(['Coque', 'Chanel', 'Rabo']), idoso: fz(['Risca', 'Topete']) });
/** A cor segue a sobrancelha e a barba já pintadas no rosto de cada um. */
export const COR_DO_ROSTO = fz({ 'Homem-Ferreiro': 'preto', 'Homem-Lavrador': 'ruivo', 'Homem-Mercador': 'preto', 'Homem-Idoso': 'branco', 'Mulher-Padeira': 'preto', 'Mulher-Pescadora': 'ruivo', 'Mulher-Camponesa': 'castanho', 'Mulher-Idosa': 'grisalho', 'Menino-Aprendiz': 'preto', 'Menina-Florzinha': 'castanhoClaro' });
export function corteDe(sexo, idade, semente) { const L = CORTES[idade === 'elder' ? (sexo === 'woman' ? 'idosa' : 'idoso') : sexo] || CORTES.man; return L[Math.abs(semente | 0) % L.length]; }
