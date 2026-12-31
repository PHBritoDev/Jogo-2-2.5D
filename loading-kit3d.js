/**
 * MOD 375 — peças compartilhadas da abertura (marcha + Campo da Última Guerra):
 *  • silhouetteMaterial: sombra quase preta + recorte direcional discreto; opcionalmente DISSOLVE (derrota sem sangue:
 *    o corpo se desfaz em brasas pela borda de um ruído 3D fixo no corpo).
 *  • treadmill: remove o avanço do quadril de um clipe e devolve a velocidade nativa medida.
 *  • Olhos: assinaturas poucas e distintas, finas e de baixa intensidade (fenda curta, núcleo pequeno, olho único, fissura).
 *    Nada de boca, dentes, lábios ou sangue.
 *  • IK de dois ossos (braço/antebraço/mão) para as poses de CARREGAR as armas fictícias de cada antagonista.
 * Todos os objetos criados aqui são registrados em `keep` para o descarte da cena.
 */
import { EYE_SOCKETS, socketKey, attachEyeGlow } from './eye-sockets3d.js';
export const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}`;
export const PLANE_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Silhueta: quase preta + recorte (2º acento) pela borda, só do lado de uRimDir. dissolve: uDis 0..1 com borda de brasa. */
export function silhouetteMaterial(T, rimHex, rimDir = [0, 1], k = 1, { dissolve = false, color = 0x030304, maps = null, cloth = true } = {}) {
  // Mod 438 (C6): com `maps` (texturas do GLB) o NPC da batalha tem rosto e roupa; a roupa escura ganha a cor da tropa (uCloth)
  const m = maps ? new T.MeshStandardMaterial({ color: 0xffffff, map: maps.map, normalMap: maps.normalMap, roughnessMap: maps.roughnessMap, roughness: .9, metalness: 0, side: T.DoubleSide }) // o metal assado do Meshy escurecia a pele: pano e pele, sem metal
    : new T.MeshStandardMaterial({ color, roughness: 1, metalness: 0 });
  const rim = new T.Color(rimHex), dir = new T.Vector2(rimDir[0], rimDir[1]).normalize();
  m.userData.rim = { value: rim }; m.userData.rimK = { value: k }; m.userData.dir = { value: dir }; m.userData.dis = { value: 0 };
  m.userData.cloth = { value: new T.Color(0x34404e) }; m.userData.clothK = { value: maps && cloth ? 1 : 0 }; m.userData.hit = { value: 0 };
  if (maps && !cloth && maps.metalnessMap) { m.metalnessMap = maps.metalnessMap; m.metalness = .55; m.roughness = 1; }
  m.customProgramCacheKey = () => 'silhueta' + (dissolve ? 1 : 0) + (maps ? 1 : 0); // sem isto o three reaproveita o shader errado entre soldado (dissolve) e chefe
  m.onBeforeCompile = s => {
    s.uniforms.uRim = m.userData.rim; s.uniforms.uRimK = m.userData.rimK; s.uniforms.uRimDir = m.userData.dir; s.uniforms.uDis = m.userData.dis;
    s.uniforms.uCloth = m.userData.cloth; s.uniforms.uClothK = m.userData.clothK; s.uniforms.uHit = m.userData.hit;
    if (maps) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c=diffuseColor.rgb; float lum=dot(c,vec3(.299,.587,.114)); float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
        float cl=(1.-smoothstep(.16,.34,lum))*(1.-smoothstep(.06,.16,sat)); diffuseColor.rgb=mix(c,uCloth*(1.15+lum*3.2),cl*uClothK);
        ${dissolve ? `/* pernas: o morador veste bermuda e anda descalço — calça da tropa até o joelho e bota de couro abaixo (posição quantizada: pés −1, cabeça +1) */
        float yb=vDisP.y; float leg=(1.-smoothstep(-.16,-.1,yb))*uClothK; diffuseColor.rgb=mix(diffuseColor.rgb,uCloth*(.75+lum*1.6),leg*(1.-cl));
        float boot=(1.-smoothstep(-.56,-.5,yb))*uClothK; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.105,.07)*(.8+lum*.9)+vec3(.05,.035,.02)*step(.5,fract(yb*14.)),boot);` : ''} }`); // malha preta do morador vira gibão da tropa
    if (dissolve) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDisP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDisP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform float uRimK; uniform vec2 uRimDir; uniform float uDis; uniform vec3 uCloth; uniform float uClothK; uniform float uHit;' + (dissolve ? `\nvarying vec3 vDisP;
float dh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}` : ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 vv=normalize(vViewPosition); float fr=1.-clamp(abs(dot(normal,vv)),0.,1.); float side=smoothstep(.15,.95,dot(normalize(normal.xy+1e-4),uRimDir)*.5+.5);
        totalEmissiveRadiance+=uRim*uRimK*pow(fr,5.)*side+vec3(1.,.8,.62)*uHit*(.03+.26*fr); }` + (dissolve ? `
      if(uDis>0.){ float dn3=dn(vDisP*9.)*.65+dn(vDisP*23.)*.35; float th=uDis*1.15-.08; if(dn3<th) discard; float e=1.-smoothstep(0.,.07,dn3-th); totalEmissiveRadiance+=vec3(1.,.36,.08)*e*2.2*step(.001,uDis); }` : ''));
  };
  m.customProgramCacheKey = () => 'lc-sil' + (dissolve ? '-d' : '') + (maps ? '-tex' : '');
  return m;
}

/** Remove o avanço horizontal do quadril do clipe (esteira) e devolve a velocidade NATIVA medida (m/s no mundo). */
export function treadmill(T, clip, root, hips) {
  const tr = clip.tracks.find(t => t.name === hips.name + '.position'); if (!tr) return 0;
  const mixer = new T.AnimationMixer(root), a = mixer.clipAction(clip); a.play();
  const p0 = new T.Vector3(), p1 = new T.Vector3(); mixer.setTime(0); root.updateMatrixWorld(true); hips.getWorldPosition(p0);
  mixer.setTime(clip.duration - 1e-3); root.updateMatrixWorld(true); hips.getWorldPosition(p1); mixer.stopAllAction(); mixer.uncacheRoot(root);
  const v = tr.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
  return Math.hypot(p1.x - p0.x, p1.z - p0.z) / clip.duration;
}

/** Clipes "no lugar" (o quadril não avança): a velocidade que casa com a animação é a do PÉ APOIADO, que recua em
    relação ao corpo durante o apoio. Mede a velocidade horizontal média do pé nas amostras mais baixas (apoio) dos dois
    pés, em unidades do modelo SEM escala (multiplicar pela escala do modelo para metros). */
export function strideSpeed(T, clip, root, feet) {
  const fs = feet.filter(Boolean); if (!fs.length) return 0; const mixer = new T.AnimationMixer(root), act = mixer.clipAction(clip); act.play();
  const N = 72, dt = clip.duration / N, p = new T.Vector3(), rq = root.quaternion.clone(); let sum = 0, n = 0;
  for (const f of fs) { const ys = [], ps = []; for (let i = 0; i <= N; i++) { mixer.setTime(i * dt); root.updateMatrixWorld(true); f.getWorldPosition(p); root.worldToLocal(p); ps.push(p.clone()); ys.push(p.y); }
    const sorted = [...ys].sort((a, b) => a - b), cut = sorted[Math.floor(N * .35)];
    for (let i = 1; i <= N; i++) if (ys[i] <= cut && ys[i - 1] <= cut) { sum += Math.hypot(ps[i].x - ps[i - 1].x, ps[i].z - ps[i - 1].z) / dt; n++; } }
  mixer.stopAllAction(); mixer.uncacheRoot(root); root.quaternion.copy(rq); return n ? sum / n : 0;
}

/* ---------------- olhos ---------------- */
// uShape: 0 fenda curta horizontal · 1 núcleo pequeno · 2 olho único concentrado (amêndoa) · 3 fissura estreita.
// Núcleo nítido e halo CURTO: lê no celular sem virar barra, feixe ou LED.
const EYE_F = `uniform float uShape,uT,uSeed,uI,uPulse,uCurve; varying vec2 vUv;
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
void main(){ vec2 p=vUv*2.-1.; float t=uT+uSeed*7.; float core=0., halo=0.;
 if(uShape<.5){ float y=p.y-uCurve*(p.x*p.x-.4); float w=.16*(1.-p.x*p.x)+.02; float d=max(abs(y)-w*.35,abs(p.x)-.92); core=1.-smoothstep(0.,.07,d); halo=exp(-max(d,0.)*9.)*.22; }
 else if(uShape<1.5){ float r=length(p); core=1.-smoothstep(.16,.3,r); halo=exp(-r*6.)*.2; }
 else if(uShape<2.5){ float lid=.42*(1.-p.x*p.x); float d=max(abs(p.y)-lid,abs(p.x)-.95); float r=length(p*vec2(1.,1.5)); core=(1.-smoothstep(0.,.06,d))*.55+(1.-smoothstep(.12,.26,r))*.9; halo=exp(-max(d,0.)*10.)*.16; }
 else { float d=seg(p,vec2(-.12,-.85),vec2(.1,.85))-.05*(1.-p.y*p.y); core=1.-smoothstep(0.,.06,d); halo=exp(-max(d,0.)*10.)*.15; }
 float pulse=1.+uPulse*(.18*sin(t*2.1)+.07*sin(t*5.3+1.1));
 vec3 c=vec3(1.,.03,.05)*(core*1.25+halo)+vec3(1.,.5,.42)*core*core*.45; c*=pulse*uI;
 float a=clamp(core+halo,0.,1.)*uI; if(a<.01) discard; gl_FragColor=vec4(c*a,a); }`;
/** Assinaturas: poucas, distintas, assimétricas. Dimensões em múltiplos do `size` facial do personagem. */
export const EYES = {
  ganancia: [{ shape: 0, side: -1, dy: .0016, w: 1.2, h: .34, curve: .1, i: .85 }, { shape: 0, side: 1, dy: -.0008, w: .95, h: .3, curve: -.06, i: .7, tilt: .12 }],
  bispo1: [{ shape: 2, side: 1, w: .78, h: .5, i: .95 }],                                        // um só olho carmesim concentrado; o outro apagado
  bispo2: [{ shape: 3, side: -1, w: .34, h: .86, i: .42, tilt: .3 }],                           // fissura estreita, fraca
  bispo3: [{ shape: 1, side: -1, w: .42, h: .42, i: .9, pulse: 1 }, { shape: 1, side: 1, w: .36, h: .36, i: .72, pulse: 1 }], // núcleos pequenos, pulso sutil
  bispo4: []                                                                                    // olhos escuros
};
/** Posição do rosto (fração da altura): separação, altura, frente e tamanho do olho. Medidas no QA de 374 (headfront). */
export const FACE = {
  ganancia: { sep: .0135, up: .018, fwd: .006, size: .03 }, bispo1: { sep: .0135, up: .012, fwd: .012, size: .024 },
  bispo2: { sep: .017, up: .008, fwd: .012, size: .03 }, bispo3: { sep: .015, up: .012, fwd: .022, size: .03 }, bispo4: { sep: .016, up: .014, fwd: .016, size: .034 }
};
export function dressEyes(T, a, keep, geo) {
  // MOD 377: cada brilho nasce no SOQUETE medido do olho pintado (eye-sockets3d.js), filho do osso Head, na pele e com
  // teste de profundidade — não mais um ponto à frente do rosto calculado a partir do headfront.
  const sig = EYES[a.def.id], head = a.bones.Head, key = socketKey(a.def.file); a.eyes = []; if (!sig || !head || !EYE_SOCKETS[key]) return;
  const S = EYE_SOCKETS[key];
  for (const e of sig) {
    const m = keep(new T.ShaderMaterial({ uniforms: { uShape: { value: e.shape }, uT: { value: 0 }, uSeed: { value: e.side * 1.7 + (a.def.x || 0) }, uI: { value: e.i }, uPulse: { value: e.pulse || 0 }, uCurve: { value: e.curve || 0 } },
      vertexShader: PLANE_V, fragmentShader: EYE_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    const side = S.C && !S.L ? 0 : e.side;
    const o = attachEyeGlow(T, { head, headfront: a.bones.headfront, key, side, geometry: geo, material: m }); if (!o) continue;
    o.scale.set(S.size * e.w * 1.2, S.size * e.h * 1.2, 1); if (e.tilt) o.rotateZ(e.tilt * (side || 1)); a.eyes.push(o);
  }
}

/* ---------------- IK de dois ossos ---------------- */
let K = null; // rascunho fixo (nenhuma alocação por quadro)
function scratch(T) { if (!K) K = { v: Array.from({ length: 10 }, () => new T.Vector3()), q: Array.from({ length: 6 }, () => new T.Quaternion()) }; return K; }
/** Leva a MÃO (origem do osso) até `target`, com o cotovelo para o lado de `pole` (direção de mundo); depois orienta a mão
    para `handQ` (mundo), se dado. Só gira os ossos; comprimento e hierarquia ficam intactos. `weight` mistura com a pose animada. */
export function twoBoneIK(T, upper, lower, hand, target, pole, handQ = null, weight = 1) {
  if (weight <= 0) return; const { v, q } = scratch(T), [S, E, W, d, e2, tmp, dir, perp] = v, [qa, qb, qc, r, wq, pq] = q;
  qa.copy(upper.quaternion); qb.copy(lower.quaternion); qc.copy(hand.quaternion);
  upper.updateWorldMatrix(true, true); upper.getWorldPosition(S); lower.getWorldPosition(E); hand.getWorldPosition(W);
  const a = S.distanceTo(E), b = E.distanceTo(W), c = clamp(S.distanceTo(target), Math.abs(a - b) + 1e-4, a + b - 1e-4);
  dir.subVectors(target, S).normalize(); perp.copy(pole).addScaledVector(dir, -pole.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, -1, 0).addScaledVector(dir, dir.y); perp.normalize();
  const cosA = clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  e2.copy(S).addScaledVector(dir, a * cosA).addScaledVector(perp, a * sinA); // cotovelo desejado
  const turn = (bone, from, to) => { r.setFromUnitVectors(from, to); bone.getWorldQuaternion(wq); bone.parent.getWorldQuaternion(pq); bone.quaternion.copy(pq.invert().multiply(r.multiply(wq))); };
  turn(upper, d.subVectors(E, S).normalize(), tmp.subVectors(e2, S).normalize());
  lower.updateWorldMatrix(true, true); lower.getWorldPosition(E); hand.getWorldPosition(W);
  turn(lower, d.subVectors(W, E).normalize(), tmp.subVectors(target, E).normalize());
  if (handQ) { hand.updateWorldMatrix(true, false); hand.parent.getWorldQuaternion(pq); hand.quaternion.copy(pq.invert().multiply(r.copy(handQ))); }
  if (weight < 1) { upper.quaternion.copy(qa.slerp(upper.quaternion, weight)); lower.quaternion.copy(qb.slerp(lower.quaternion, weight)); hand.quaternion.copy(qc.slerp(hand.quaternion, weight)); }
  upper.updateWorldMatrix(false, true);
}

/* ---------------- poses de carregar (marcha) ---------------- */
/** Referencial do corpo medido nos ombros reais: Rt = direita do personagem, F = frente, U = cima. */
export function bodyFrame(T, a, out) {
  const b = a.bones; b.LeftUpperArm.getWorldPosition(out.LS); b.RightUpperArm.getWorldPosition(out.RS);
  out.Rt.subVectors(out.RS, out.LS).setY(0).normalize(); out.U.set(0, 1, 0); out.F.crossVectors(out.U, out.Rt); out.Lt.copy(out.Rt).multiplyScalar(-1);
  (b.Neck || b.Head).getWorldPosition(out.N); (b.UpperChest || b.Chest || b.Spine).getWorldPosition(out.C); b.Hips.getWorldPosition(out.P); return out;
}
/** Quaternion da arma a partir do cabo (Y local → H) e da direção da lâmina (X local → B, ortogonalizada). */
export function weaponQuat(T, H, B, out, tx, tz, m) { tx.copy(B).addScaledVector(H, -B.dot(H)).normalize(); tz.crossVectors(tx, H); return out.setFromRotationMatrix(m.makeBasis(tx, H, tz)); }
/* ---------------- armas fictícias (as do jogo, em silhueta) ---------------- */
export function weaponBuilders(T, base) {
  const imp = (f, fn) => () => import(new URL(f, base).href).then(m => m[fn](T));
  return { greedA: imp('./greed-weapons3d.js?v=mod342', 'buildCosmicScythe'), greedB: imp('./greed-weapons3d.js?v=mod342', 'buildBloodScythe'), throne: imp('./vhazrael-vfx3d.js', 'buildThroneBlade'),
    axe: imp('./vorgazhek-axe3d.js?v=mod331', 'buildAbyssAxe'), scythe: imp('./zarkhael-scythe3d.js?v=mod528', 'buildExecutionerScythe') };
}
/* empunhaduras medidas no jogo (zarkhael-squad3d.js zkGrip, vorgazhek3d.js vgGrip e greed-runtime3d.js) */
export function grips(T) {
  const basis = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...x), new T.Vector3(...y), new T.Vector3(...z)));
  return { greedA: basis([0, 1, 0], [0, 0, 1], [1, 0, 0]), greedB: basis([0, 1, 0], [0, 0, 1], [1, 0, 0]), scythe: basis([0, 1, 0], [0, 0, 1], [1, 0, 0]), axe: basis([0, 1, 0], [0, 0, -1], [-1, 0, 0]) };
}
/** Silhueta da arma: metal vira sombra com recorte; acentos luminosos viram um tom fosco do próprio acento (identidade
    sem neon); chamas/energia/halos (shader, aditivos) somem. Escala pela extensão no eixo do cabo (Y). */
export function silhouetteWeapon(T, w, key, a, keep) {
  const wm = keep(silhouetteMaterial(T, a.def.rim, a.def.rimDir, .55)); const acc = new Map(), pairs = []; // Mod 484: guarda o material verdadeiro (o filme mostra a arma do jogo na luta)
  w.traverse(o => { if (o.isMesh || o.isLine || o.isPoints) pairs.push([o, o.material]); });
  w.traverse(o => {
    if (!(o.isMesh || o.isLine || o.isPoints)) return; keep(o.geometry); o.frustumCulled = false;
    const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
    // some só o que é FX (aditivo/transparente: chamas, energia, halos); corpo e bisel das lâminas (shader opaco) viram sombra
    if (!o.isMesh || /LaminaEnergia|Nucleo|Halo/.test(o.name) || (m0 && (m0.blending === T.AdditiveBlending || m0.transparent))) { o.visible = false; return; }
    if (m0 && m0.isMeshBasicMaterial) { const hx = m0.color.getHex(); if (!acc.has(hx)) { const c = new T.Color(hx), l = c.r * .3 + c.g * .55 + c.b * .15; c.lerp(new T.Color(l, l, l), .45).multiplyScalar((/greed/.test(key) ? .16 : .09) * (l > .6 ? .45 : 1)); acc.set(hx, keep(new T.MeshBasicMaterial({ color: c, toneMapped: false }))); } o.material = acc.get(hx); } // acento fosco: identidade sem LED
    else o.material = wm;
  });
  for (const p of pairs) p.push(p[0].material, p[0].visible);
  const real = on => { for (const [o, m0, m1, vis] of pairs) { o.material = on ? m0 : m1; o.visible = on || vis; } };
  if (w.userData.fx) w.userData.fx.visible = false;
  const bb = new T.Box3().setFromObject(w), ext = bb.max.y - bb.min.y, want = { greedA: 1.0, greedB: 1.0, scythe: 1.06, axe: .64, throne: .62 }[key] || .8;
  const s = (a.H * want) / Math.max(.01, key === 'throne' ? Math.max(...bb.getSize(new T.Vector3()).toArray()) : ext); w.scale.setScalar(s);
  return { mat: wm, real, s, bb, tip: w.userData.tip ? w.userData.tip.clone() : key === 'scythe' ? new T.Vector3(1.23, .94, 0) : new T.Vector3(0, bb.max.y, 0) };
}
