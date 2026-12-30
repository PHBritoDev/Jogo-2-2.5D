/**
 * Mod 553 — o cabelo dos moradores. Cabelos.glb traz cada corte já modelado sobre o crânio do corpo certo ("woman-Coque", "boy-Risca"…, feito em
 * tools/npc/cabelos.mjs), então não há mais procura de encaixe: a malha entra no mesmo espaço do corpo e segue os ossos dele. A cabeça manda no
 * que está acima do queixo; o que cai sobre a nuca e o ombro acompanha pescoço e tronco, para não atravessar a roupa quando a pessoa vira o rosto.
 */
/** Altura (m, corpo de 1,70) em que o cabelo deixa de seguir só a cabeça, e onde já é todo do tronco. */
export const SOLTA = Object.freeze({ woman: [1.49, 1.36], girl: [1.42, 1.3], man: [1.5, 1.38], boy: [1.4, 1.28] });
/** Peso de cada osso (cabeça, pescoço, tronco) numa altura. Soma sempre 1. */
export function pesoDoFio(y, sexo) { const [a, b] = SOLTA[sexo] || SOLTA.woman, t = Math.min(1, Math.max(0, (a - y) / (a - b))), meio = 1 - Math.abs(t * 2 - 1); return [Math.max(0, 1 - 2 * t), meio, Math.max(0, 2 * t - 1)]; }
const nomes = [/^head$/i, /^neck$/i, /^(upperchest|chest|spine0?2)$/i];
/** Material: cor da raiz à ponta, fio desenhado ao longo da mecha, uma mecha mais clara que a outra e a faixa de brilho em volta da cabeça. */
export function materialDoCabelo(THREE, escuro, claro) {
  const m = new THREE.MeshStandardMaterial({ roughness: .62, metalness: 0, side: THREE.DoubleSide, vertexColors: true }); m.name = 'cabelo-da-vila';
  m.onBeforeCompile = s => {
    s.uniforms.uEsc = { value: new THREE.Color(escuro) }; s.uniforms.uCla = { value: new THREE.Color(claro) };
    s.vertexShader = 'varying vec2 vFio;varying float vAlt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFio=uv;vAlt=normal.y;');
    s.fragmentShader = 'uniform vec3 uEsc,uCla;varying vec2 vFio;varying float vAlt;float cH(float p){return fract(sin(p*127.1)*43758.5);}float cN(float p){float i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(cH(i),cH(i+1.),f);}\n' + s.fragmentShader
      .replace('#include <color_fragment>', `float cx=vFio.x*64.,fio=cN(cx*15.+sin(vFio.y*5.+floor(cx))*.7),fino=cN(cx*47.),perto=1.-smoothstep(.05,.3,fwidth(cx*15.));
float traco=mix(.5,fio*.65+fino*.35,perto),sombra=vColor.r,tom=vColor.g;
diffuseColor.rgb=mix(uEsc,uCla,clamp(.16+.5*vFio.y+.34*(tom-.5)+.62*(traco-.5),0.,1.))*(.35+.75*sombra*sombra);
float anel=smoothstep(.16,.42,vAlt+.1*(fio-.5))*smoothstep(.86,.5,vAlt+.1*(fio-.5));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.78,.5,traco);')
      .replace('#include <opaque_fragment>', 'outgoingLight+=outgoingLight*anel*(.35+.75*traco)*sombra;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'cabelo553'; return m;
}
/** Prende o corte ao esqueleto do corpo. Devolve a malha, ou null se o arquivo não tiver o corte. */
export function vesteCabelo(THREE, corpo, cena, { sexo, corte, cores }) {
  const base = cena.getObjectByName(`${sexo}-${corte}`), ossos = corpo.skeleton.bones, ids = nomes.map(r => ossos.findIndex(b => r.test(b.name))); if (!base || ids[0] < 0) return null;
  const orig = base.isMesh ? base : base.children.find(o => o.isMesh), P = orig.geometry.attributes.position, n = P.count; for (let i = 1; i < 3; i++) if (ids[i] < 0) ids[i] = ids[i - 1];
  const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color']) g.setAttribute(k, orig.geometry.attributes[k]); g.setIndex(orig.geometry.index);
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const w = pesoDoFio(P.getY(i), sexo); for (let k = 0; k < 3; k++) { si[i * 4 + k] = ids[k]; sw[i * 4 + k] = w[k]; } }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  const m = new THREE.SkinnedMesh(g, materialDoCabelo(THREE, cores[0], cores[1])); m.name = 'CabeloMeshy'; m.bind(corpo.skeleton, corpo.bindMatrix); m.frustumCulled = corpo.frustumCulled; m.receiveShadow = true;
  corpo.parent.add(m); m.position.copy(corpo.position); m.quaternion.copy(corpo.quaternion); m.scale.copy(corpo.scale); return m;
}
