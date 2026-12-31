/**
 * Mod 481 — os três Cobradores: cada um com corpo, porte, cor, espada e jeito de lutar próprios.
 * Nada aqui é modelado por código: os corpos e as espadas são modelos que o jogo já tinha, e os golpes são os clipes de espada
 * do protagonista, extraídos para dois arquivos leves (tools/cobradores/).
 *
 *  bandit   Cobrador      capuz e trapos cor de vinho, espada gótica; pressiona com sequência e fecha com corte de baixo para cima
 *  banditR  Cortador      capuz cinza-azulado, magro, lâmina fina; entra correndo, corta duas vezes e fecha com salto
 *  banditP  Cobrador-Mor  capuz quase preto, o maior e mais largo dos três, espada larga; lento, aguenta golpe e esmaga o chão (Mod 497: antes vestia o corpo antigo do herói)
 */
import { hipStart, recenterClip } from './vhazrael-rig3d.js';

export const COBRADORES = Object.freeze({
  bandit: { nome: 'Bandido', parado: 'Alert', corpo: './Npc-lod2.glb?v=mod202', clipes: './CobradorClipes.glb?v=mod527', espada: './EspadaGotica.glb', cabo: .28, lamina: [.80, 1.97], tam: .56, cor: [2.5, 1.35, 1.2], aco: [1.5, 1.35, 1.35], brilho: 1.1, altura: 1, largura: 1, vida: 1, rastro: 'cobrador' },
  banditR: { nome: 'Cortador', corpo: './Npc-lod2.glb?v=mod202', clipes: './CobradorClipes.glb?v=mod527', espada: './EspadaDragao.glb', cabo: .29, lamina: [.92, 1.97], tam: .52, cor: [1.7, 2.35, 2.9], cinza: .85, aco: [1.4, 1.7, 2.1], brilho: 1.2, altura: .96, largura: .9, vida: .85, rastro: 'cobradorR' },
  banditP: { nome: 'Bandido-Chefe', parado: 'parado', corpo: './Npc-lod2.glb?v=mod202', clipes: './CobradorClipes.glb?v=mod527', espada: './EspadaCaveira.glb', cabo: .35, lamina: [.72, 1.97], tam: .74, cor: [.85, .72, .62], cinza: .75, aco: [1.3, 1.15, 1.15], brilho: 1.2, altura: 1.16, largura: 1.24, vida: 1.4, rastro: 'cobradorP' },
  /* Mod 549: a Mestra Chiyo (duelo do dojo). O corpo é o dela mesma, sem tinta; `sob` = só carrega quando o duelo começa. */
  mestra: { nome: 'Mestra Chiyo', sob: true, corpo: './Npc-Mulher-Idosa.glb?v=mod202', clipes: './CobradorClipes.glb?v=mod527', espada: './EspadaSakura.glb', cabo: .27, lamina: [.62, 1.98], tam: .82, aco: [1, 1, 1], brilho: 1.5, altura: .98, largura: 1, vida: 1, rastro: 'mestra' },
  /* Mod 558: o campeão de ouro do Coliseu (Amaro, o pai do Nico). Corpo dele mesmo; o ouro é pintado por cima no jogo. */
  campeao: { nome: 'Campeão de ouro', sob: true, corpo: './Npc-Homem-Ferreiro.glb?v=mod202', clipes: './CobradorClipes.glb?v=mod527', espada: './EspadaSol.glb', cabo: .27, lamina: [.62, 1.98], tam: .95, aco: [1.2, 1.1, .8], brilho: 1.6, altura: 1.16, largura: 1, vida: 1, rastro: 'campeao' }
});
export const ehCobrador = k => !!COBRADORES[k];
/** Os que andam pela estrada e carregam juntos. */
export const BANDO = Object.freeze(Object.keys(COBRADORES).filter(k => !COBRADORES[k].sob));
/** Quem vem em cada grupo: nunca dois iguais lado a lado, e o Cobrador-Mor só a partir de três. */
export function escalaCobradores(n) { const o = ['bandit', 'banditR', 'banditP', 'bandit', 'banditR']; return Array.from({ length: n }, (_, i) => o[i % o.length]); }

/* clipe → papel; `preso`: sem andar pelo clipe (quem move o corpo é a luta) */
const PAPEIS = { idle: 'guarda', walk: 'anda', run: 'corre', dash: 'corre', block: 'guarda', hit: 'dor', death: 'queda', combo: 'combo', combo1: 'combo1', combo2: 'combo2', triplo: 'triplo', pesado: 'pesado' };
const osso = (m, re) => { let r = null; m.traverse(o => { if (!r && o.isBone && re.test(o.name)) r = o; }); return r; };

/** Tinge o tecido no próprio material: tira a saturação original e multiplica pela cor do Cobrador. */
function tinge(T, m, V) {
  const c = m.clone(); c.color.setRGB(1, 1, 1); c.metalness = Math.min(c.metalness || 0, .3); c.metalnessMap = null; c.roughness = Math.max(.7, c.roughness || .8);
  c.emissive = new T.Color(.16, .13, .12); c.emissiveMap = c.map; c.emissiveIntensity = .8; const cz = (V.cinza || 0).toFixed(2), k = V.cor.map(x => x.toFixed(3)).join(',');
  c.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l),${cz})*vec3(${k});}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{float l=dot(totalEmissiveRadiance,vec3(.333));totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(l),${cz})*vec3(${k});}`); };
  c.customProgramCacheKey = () => 'cobrador' + cz + k; c.userData.cobrador = true; return c;
}
/** Prende a espada no punho pelos nós dos dedos: o cabo atravessa a palma e a ponta segue o braço. */
export function armaCobrador(T, modelo, espada, V) {
  modelo.updateMatrixWorld(true); const mao = osso(modelo, /^(mixamorig:?)?RightHand$/); if (!mao) return null;
  const P = (n, i) => osso(modelo, new RegExp(`^(mixamorig:?)?RightHand${n}${i}$|^Right${n === 'Pinky' ? 'Little' : n}${i === 1 ? 'Proximal' : 'Intermediate'}$`)), loc = b => mao.worldToLocal(b.getWorldPosition(new T.Vector3()));
  const ind = P('Index', 1), min = P('Pinky', 1), g = new T.Group(), dentro = new T.Group(), esc = mao.getWorldScale(new T.Vector3()).x || 1; g.name = 'EspadaCobrador';
  if (ind && min) { const eixo = loc(ind).sub(loc(min)).normalize(), c = new T.Vector3(); let n = 0; for (const d of ['Index', 'Middle', 'Ring', 'Pinky']) for (const i of [1, 2]) { const b = P(d, i); if (b) { c.add(loc(b)); n++; } } g.position.copy(c.multiplyScalar(1 / n)); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), eixo); }
  const arma = espada.clone(true); arma.position.y = -V.cabo; arma.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material = o.material.clone(); m.color.setRGB(...V.aco); if (m.emissive) m.emissiveIntensity = V.brilho; m.envMapIntensity = 1.1; m.userData.aco = true; });
  dentro.add(arma); dentro.scale.setScalar(V.tam / esc); g.add(dentro);
  for (const [nome, y] of [['fio-base', V.lamina[0]], ['fio-ponta', V.lamina[1]]]) { const o = new T.Object3D(); o.name = nome; o.position.y = y - V.cabo; dentro.add(o); }
  mao.add(g); return g;
}
const guardado = new Map();
const pega = (L, url) => { if (!guardado.has(url)) { const p = new Promise((ok, no) => L.load(url, ok, undefined, no)); guardado.set(url, p); p.catch(() => guardado.delete(url)); } return guardado.get(url); };
/** Monta um Cobrador pronto para a luta: { model, mixer, actions, hasDeath, nativeDeath, timeScales }. */
export async function montaCobrador({ T, loader, clone, conserta, measure, altura, veste }, tipo) {
  const V = COBRADORES[tipo], [c, k, e] = await Promise.all([pega(loader, V.corpo), pega(loader, V.clipes), pega(loader, V.espada)]);
  const model = clone(c.scene); model.name = 'Cobrador-' + tipo; const feitos = new Map();
  model.traverse(o => { if (!o.isMesh) return; const f = m => { if (!feitos.has(m)) feitos.set(m, V.cor ? tinge(T, m, V) : m.clone()); return feitos.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; });
  if (veste) await veste(model);
  const nomes = new Set(); model.traverse(o => nomes.add(o.name));
  let clipes = k.animations.map(a => { const n = a.clone(); n.tracks = n.tracks.filter(t => nomes.has(t.name.replace(/\.[^.]+$/, ''))); return n; }); if (conserta) clipes = conserta(clipes, model);
  const por = n => clipes.find(x => x.name === n) || c.animations.find(x => x.name === n), ref = hipStart(por('guarda')), actions = {}, box = measure(model), h = box.max.y - box.min.y, s = altura / Math.max(.01, h) * V.altura;
  model.scale.multiplyScalar(s); model.position.y = -box.min.y * s; armaCobrador(T, model, e.scene, V);
  const mixer = new T.AnimationMixer(model), preso = a => { const n = a.clone(); for (const t of n.tracks) if (/hips[^.]*\.position$/i.test(t.name)) for (let i = 3; i < t.values.length; i += 3) { t.values[i] = t.values[0]; t.values[i + 2] = t.values[2]; } return n; };
  for (const [papel, nome] of Object.entries(PAPEIS)) { const a = por(papel === 'idle' ? V.parado || nome : nome); if (a) { const p = preso(recenterClip(a, ref, .02)); p.name = papel; actions[papel] = mixer.clipAction(p); } }
  return { model, mixer, actions, hasDeath: true, nativeDeath: true, timeScales: { idle: .9, walk: 1, run: 1.05, dash: 1.7, hit: 1.9, block: 1 } };
}
