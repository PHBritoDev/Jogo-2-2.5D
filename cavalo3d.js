/**
 * Mod 485 (U7) — o corpo do cavalo do herói: modelo do criador (Cavalo.glb, o mesmo da carroça), sem nada desenhado a código.
 * O arquivo só traz um clipe de passo; trote, galope, salto e repouso são poses dos ossos dele: cada casco segue a passada de
 * montaria.js e a perna dobra até lá (duas juntas), com tronco, pescoço e cauda acompanhando.
 */
import { CAVALO, passada, casco } from './montaria.js';
import { etapa as etapaN } from './evolucao-cavalo.js';
import { createAsasJuizo, TINTAS } from './asas-juizo3d.js';

const PERNAS = [ // ordem de PASSADAS: trás-esq., frente-esq., trás-dir., frente-dir.
  { nomes: ['backleg', 'backleg0', 'backleg1', 'backleg2'], tras: true }, { nomes: ['frontleg', 'frontleg0', 'frontleg1', 'frontleg2'], tras: false },
  { nomes: ['R_backleg', 'R_backleg0', 'R_backleg1', 'R_backleg2'], tras: true }, { nomes: ['R_frontleg', 'R_frontleg0', 'R_frontleg1', 'R_frontleg2'], tras: false }];
const ALTURA = 2.3; // casco até a orelha: a cernelha fica em ~1,6 m

/* Mod 504: o corpo engrossa no peito, no pescoço, na garupa e nas coxas (mesma conta no pelo e na armadura, para uma peça não entrar na outra) */
const MUSCULO = `uniform float uForca; uniform vec3 uMin,uMax;
float cvMusculo(vec3 p){ vec3 h=(p-uMin)/(uMax-uMin); float u=1.-h.z,y=h.y;
 float peito=exp(-pow((u-.31)/.13,2.))*exp(-pow((y-.56)/.15,2.)), pesc=exp(-pow((u-.22)/.1,2.))*exp(-pow((y-.76)/.12,2.))*.8, garupa=exp(-pow((u-.77)/.12,2.))*exp(-pow((y-.62)/.16,2.)), coxa=smoothstep(.2,.36,y)*(1.-smoothstep(.46,.58,y))*.55, corpo=smoothstep(.42,.5,y)*(1.-smoothstep(.72,.8,y))*smoothstep(.2,.3,u)*(1.-smoothstep(.86,.92,u))*.35;
 return uForca*.026*(uMax.z-uMin.z)*clamp(peito+pesc+garupa+max(coxa,corpo),0.,1.15); }\n`;
const CORES_FOGO = { fogo: [[.75, .06, .01], [1, .32, .03], [1, .82, .38]], raio: [[.16, .1, .85], [.3, .5, 1], [.86, .96, 1]], ouro: [[.95, .38, .03], [1, .68, .16], [1, .97, .82]], sangue: [[.3, 0, 0], [.86, .02, .015], [1, .3, .09]] };

/** Troca a cor sem trocar a textura: o pelo é a parte quente da imagem, crina e patas são a parte cinza. Marcas brancas pela posição no corpo de pé. */
function pintavel(T, m, u) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPe; varying float vFr;\n' + MUSCULO).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPe=position; vFr=normal.z*.6+normal.y; transformed+=normalize(normal)*cvMusculo(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPe; varying float vFr; uniform float uBrasa,uVeia,uTempo; uniform vec3 uF1,uF2,uF3; uniform vec3 uPelo,uCrina,uMin,uMax; uniform vec4 uMeias; uniform vec3 uMarca;
float cvR(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
float cvN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cvR(i),cvR(i+vec2(1,0)),f.x),mix(cvR(i+vec2(0,1)),cvR(i+vec2(1,1)),f.x),f.y); }
vec3 cvTinta(vec3 c){ if(uMarca.x<.5) return c; float M=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),l=dot(c,vec3(.3,.59,.11)),q=smoothstep(.34,.62,(M-n)/max(M,.0001)); vec3 h=(vPe-uMin)/(uMax-uMin);
 float luz=clamp(pow(l/.055,.55),.42,1.5); vec3 pelo=uPelo*luz, crina=uCrina*clamp(pow(l/.012,.3),.6,1.45);
 if(uMarca.z>.5){ float d=cvN(vec2(h.z*26.,h.y*20.)+3.); pelo*=mix(.62,1.12,smoothstep(.3,.62,d)); pelo*=mix(.55,1.,smoothstep(.2,.55,h.y)); }
 vec3 o=mix(crina,pelo,q); o=mix(o,c*1.5,(1.-q)*smoothstep(.85,.88,h.z)*(1.-smoothstep(.87,.9,h.y))); /* olhos e focinho ficam escuros */ float tras=1.-step(.5,h.z),esq=step(.5,h.x),pata=tras>.5?(esq>.5?uMeias.x:uMeias.y):(esq>.5?uMeias.z:uMeias.w); float meia=pata*(1.-smoothstep(.15,.19,h.y+(cvN(vec2(h.x*40.,h.z*60.))-.5)*.035))*smoothstep(.028,.04,h.y);
 float faixa=uMarca.y*smoothstep(.87,.89,h.z)*(1.-smoothstep(.035,.06,abs(h.x-.5)+(cvN(h.zy*50.)-.5)*.02))*smoothstep(.35,.6,vFr);
 return mix(o,vec3(.62,.58,.52)*clamp(luz,.75,1.15),max(meia,faixa)); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=cvTinta(diffuseColor.rgb);').replace('#include <emissivemap_fragment>', `#ifdef USE_EMISSIVEMAP\ntotalEmissiveRadiance*=cvTinta(texture2D(emissiveMap,vEmissiveMapUv).rgb);
#endif
if(uBrasa>.001){ vec3 h=(vPe-uMin)/(uMax-uMin); vec3 t0=texture2D(map,vMapUv).rgb; float M=max(t0.r,max(t0.g,t0.b)),n=min(t0.r,min(t0.g,t0.b)),cinza=1.-smoothstep(.34,.62,(M-n)/max(M,.0001));
 float crinaM=cinza*max(smoothstep(.62,.7,h.y)*(1.-smoothstep(.86,.89,h.z)),1.-smoothstep(.06,.1,h.z)), cascoM=1.-smoothstep(.03,.05,h.y);
 float on=cvN(vec2(h.z*70.+h.x*30.,h.y*11.+uTempo*1.6)),fio=smoothstep(.42,.78,on); totalEmissiveRadiance+=uBrasa*(crinaM*mix(uF1*.55,uF2*1.5,fio)+cascoM*mix(uF2,uF3,on)*1.5);
 diffuseColor.rgb*=1.-.6*uBrasa*crinaM;
 float a=cvN(vec2(h.z*17.,h.y*15.)+cvN(vec2(h.z,h.y)*41.)*.55),b=abs(a-.5),veia=(1.-smoothstep(.0,.03,b))*smoothstep(.1,.35,cvN(vec2(h.z*6.,h.y*6.)+9.)-.2)*(1.-smoothstep(.82,.88,h.z))*smoothstep(.08,.2,h.y)*(1.-crinaM);
 totalEmissiveRadiance+=uVeia*veia*mix(uF1,uF2,.65)*(1.1+.5*sin(uTempo*2.6-h.z*9.)); }`); };
  m.customProgramCacheKey = () => 'cavalo-pelagem-504';
}
function armadura(T, m, u) { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MUSCULO).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normalize(normal)*cvMusculo(position);'); }; m.customProgramCacheKey = () => 'cavalo-armadura-504'; }
/** Labareda das fitas de CavaloEvolucao.glb: o ruído sobe pela fita e come a borda; quanto mais fundo, mais claro. */
export function materialFogo(T, u, extra = {}) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...u, uRep: { value: 5 }, uAlt: { value: 1 }, uBorda: { value: 1 }, uTam: { value: 0 }, uBase: { value: 0 }, ...extra },
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
varying vec2 vUv2; uniform float uTempo,uVento,uTam;
void main(){ vUv2=uv;
 #include <skinbase_vertex>
 vec3 transformed=position; float k=uv.y*uv.y; transformed.x+=sin(uTempo*7.+uv.x*11.)*k*.11*uTam; transformed.y+=sin(uTempo*5.3+uv.x*17.)*k*.05*uTam; transformed.z-=k*uVento*.34*uTam;
 #include <skinning_vertex>
 gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }`,
    fragmentShader: `varying vec2 vUv2; uniform float uTempo,uFogo,uRep,uAlt,uBorda,uSome,uVento,uBase; uniform vec3 uF1,uF2,uF3;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){ float y=vUv2.y,t=uTempo*(1.5+uVento*.8); vec2 p=vec2(vUv2.x*uRep,y*2.1*uAlt-t);
 float n=n2(p*1.6)*.55+n2(p*3.7+7.)*.3+n2(p*8.+3.)*.15, borda=mix(1.,smoothstep(0.,.16,vUv2.x)*smoothstep(1.,.84,vUv2.x),uBorda);
 float c=(n*1.25+.36-y*1.16)*borda-(1.-uFogo)*.75; float a=smoothstep(.02,.2,c)*(1.-uSome)*mix(1.,smoothstep(0.,.2,y+n*.08-.05),uBase); if(a<.01) discard;
 vec3 cor=mix(uF1,uF2,smoothstep(.06,.34,c)); cor=mix(cor,uF3,smoothstep(.42,.95,c)); float luz=.95+.55*smoothstep(.45,.95,c);
 gl_FragColor=vec4(cor*luz*a*.8,a*.78);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}

export function criaCavalo(T, gltf, clona, { sombra = true, aoPisar = null } = {}) {
  const corpo = clona(gltf.scene), raiz = new T.Group(), ossos = {}, mats = [], tinta = { uPelo: { value: new T.Color() }, uCrina: { value: new T.Color() }, uMin: { value: new T.Vector3() }, uMax: { value: new T.Vector3(1, 1, 1) }, uMeias: { value: new T.Vector4() }, uMarca: { value: new T.Vector3() }, uForca: { value: 0 }, uBrasa: { value: 0 }, uVeia: { value: 0 }, uTempo: { value: 0 }, uF1: { value: new T.Vector3() }, uF2: { value: new T.Vector3() }, uF3: { value: new T.Vector3() } }; raiz.name = 'cavalo-do-heroi';
  const mix = new T.AnimationMixer(corpo); if (gltf.animations[0]) mix.clipAction(gltf.animations[0]).play(); mix.update(.4); corpo.updateMatrixWorld(true);
  const v = new T.Vector3(); let pele = null;
  corpo.traverse(o => { if (o.isBone) ossos[o.name] = o;
    if (o.isMesh) { if (o.isSkinnedMesh) pele = o; o.castShadow = sombra; o.receiveShadow = true; o.frustumCulled = false; o.material = o.material.clone(); pintavel(T, o.material, tinta); mats.push(o.material); } });
  // o clipe só traz o passo: o repouso é a pose em que o cavalo foi esculpido (de pé), que vem guardada na pele
  const esq = pele.skeleton, H = ossos.Hips, pele0 = n => esq.boneInverses[esq.bones.indexOf(ossos[n])].clone().invert(), qDe = m => { const r = new T.Quaternion(); m.decompose(new T.Vector3(), r, new T.Vector3()); return r; };
  for (const o of esq.bones) if (o !== H && esq.bones.includes(o.parent)) o.quaternion.copy(qDe(esq.boneInverses[esq.bones.indexOf(o.parent)].clone().multiply(pele0(o.name))));
  H.quaternion.copy(H.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(qDe(pele0('Hips')))); corpo.updateMatrixWorld(true);
  pele.geometry.computeBoundingBox(); const bb = pele.geometry.boundingBox; tinta.uMin.value.copy(bb.min); tinta.uMax.value.copy(bb.max); const em = n => new T.Vector3().setFromMatrixPosition(pele0(n)), noMundo = n => ossos[n].getWorldPosition(new T.Vector3());
  const uni = ALTURA / (bb.max.y - bb.min.y), k = uni * em('Hips').distanceTo(em('chest')) / noMundo('Hips').distanceTo(noMundo('chest')), hB = em('Hips').multiplyScalar(uni), meioZ = (bb.min.z + bb.max.z) / 2 * uni;
  corpo.scale.multiplyScalar(k); raiz.add(corpo); raiz.updateMatrixWorld(true); H.getWorldPosition(v); corpo.position.x -= v.x; corpo.position.y += hB.y - bb.min.y * uni - v.y; corpo.position.z += hB.z - meioZ - v.z; raiz.updateMatrixWorld(true);
  const base = Object.values(ossos).map(b => ({ b, q: b.quaternion.clone(), p: b.position.clone() })), hp = H.position.clone();
  const L = n => raiz.worldToLocal(noMundo(n)), pernas = PERNAS.map(P => { const p = P.nomes.map(L), d = (i, j) => p[i].distanceTo(p[j]); return { ...P, o: P.nomes.map(n => ossos[n]), a: d(0, 1), b: P.tras ? d(1, 3) : d(1, 2), c: d(2, 3), p, x: p[3].x, z: p[3].z, pe: p[3].y }; });
  const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3(), X = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), pisou = [true, true, true, true];
  /** Aponta o osso para uma direção do mundo, pelo caminho mais curto. */
  function aponta(b, filho, dir, w = 1) { b.updateWorldMatrix(true, false); filho.updateWorldMatrix(false, false); B.setFromMatrixPosition(filho.matrixWorld).sub(C.setFromMatrixPosition(b.matrixWorld)); if (B.lengthSq() < 1e-10) return;
    q.setFromUnitVectors(B.normalize(), dir); if (w < 1) q.slerp(q2.identity(), 1 - w); b.getWorldQuaternion(q2); q.multiply(q2); b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(q)); b.updateMatrixWorld(true); }
  /** Gira o osso em torno do eixo lateral do cavalo (+ = para baixo/para a frente). */
  function vira(b, eixo, ang) { if (!b || !ang) return; b.updateWorldMatrix(true, false); q.setFromAxisAngle(eixo, ang); b.getWorldQuaternion(q2); q.multiply(q2); b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(q)); b.updateMatrixWorld(true); }
  /** Primeiro osso de um par que alcança `alvo`; s = para que lado a junta dobra (-1 = para trás). */
  function junta(b, filho, a, c, s) { a *= est.escala; c *= est.escala; b.updateWorldMatrix(true, false); A.setFromMatrixPosition(b.matrixWorld); D.copy(alvo).sub(A); const d = Math.max(Math.abs(a - c) + .02, Math.min(D.length(), a + c - .008)); D.normalize(); const co = Math.max(-1, Math.min(1, (a * a + d * d - c * c) / (2 * a * d)));
    X.crossVectors(lado, D).normalize(); if ((X.dot(frente) > 0) !== (s > 0)) X.negate(); X.multiplyScalar(Math.sqrt(1 - co * co)).addScaledVector(D, co).normalize(); aponta(b, filho, X); }
  const D2 = new T.Vector3(), lado = new T.Vector3(), cima = new T.Vector3(), frente = new T.Vector3(), alvo = new T.Vector3(), est = { t: 0, fase: 0, vel: 0, salto: 0, assentoY: CAVALO.assento, assentoP: 0, visivel: 0, cauda: 0, rot: 0, escala: 1, empina: 0, asas: 0, arco: 0, queda: 0, pousoT: 9, pousoF: 0, noAr: false, cai: 0 };

  /** e: { dt, vel, curva (-1..1), ar (0..1 no salto), sobe (vel. vertical), inclinacao (rad, + = descendo) } */
  function quadro(e) {
    const dt = e.dt, t = est.t += dt; est.vel += (e.vel / est.escala - est.vel) * (1 - Math.exp(-14 * dt)); const vel = Math.max(0, est.vel), p = passada(vel), anda = Math.min(1, vel / .9);
    est.fase = (est.fase + dt * p.ciclo * (vel > .05 ? 1 : 0)) % 1; est.salto += ((e.ar || 0) - est.salto) * (1 - Math.exp(-12 * dt)); est.rot += ((e.inclinacao || 0) - est.rot) * (1 - Math.exp(-9 * dt));
    for (const o of base) { o.b.quaternion.copy(o.q); o.b.position.copy(o.p); }
    /* Mod 527: o salto tem fases. Subindo, o peito vai na frente com as mãos dobradas e as patas de trás empurram esticadas; no alto, tudo se recolhe;
       descendo, as mãos se estendem para receber o chão. Ao tocar, o corpo afunda e volta (absorve a queda). */
    est.arco += (Math.max(-1, Math.min(1, (e.sobe || 0) / 5.5)) - est.arco) * (1 - Math.exp(-16 * dt)); const noAr = (e.ar || 0) > .5; if (noAr) est.queda = Math.min(0, e.sobe || 0); else if (est.noAr) { est.pousoT = 0; est.pousoF = Math.min(1, -est.queda / 8); } est.noAr = noAr; est.pousoT += dt;
    const sub = Math.max(0, est.arco), des = Math.max(0, -est.arco), alto = 1 - Math.abs(est.arco), amorte = est.pousoT < .42 ? Math.sin(Math.PI * Math.pow(est.pousoT / .42, .62)) * est.pousoF : 0;
    const sal = est.salto, chao = 1 - sal, f = est.fase * Math.PI * 2, galopa = Math.max(0, Math.min(1, (vel - 5.2) / 4)), respira = Math.sin(t * 1.7) * (1 - anda);
    // trote sobe duas vezes por ciclo; galope, uma
    const sobe = (Math.sin(f * 2 + .6) * (1 - galopa) + Math.sin(f + 2.5) * galopa) * p.balanco * anda * chao + respira * .004 - amorte * .17, incl = amorte * .13 + Math.sin(f + 1.1) * p.inclina * galopa * anda * chao - est.empina * chao - Math.max(-.32, Math.min(.32, (e.sobe || 0) * .045)) * sal;
    raiz.rotation.set(est.rot * chao, raiz.rotation.y, -(e.curva || 0) * Math.min(.17, vel * .016) * chao + est.cai * 1.42, 'YXZ');
    H.position.y = hp.y; raiz.updateMatrixWorld(true); lado.setFromMatrixColumn(raiz.matrixWorld, 0).normalize(); cima.setFromMatrixColumn(raiz.matrixWorld, 1).normalize(); frente.setFromMatrixColumn(raiz.matrixWorld, 2).normalize();
    // o tronco sobe e desce no eixo vertical do cavalo, seja qual for o eixo do esqueleto
    H.getWorldPosition(A).addScaledVector(cima, (sobe - .03 * anda) * est.escala); H.position.copy(H.parent.worldToLocal(A)); vira(H, lado, incl);
    // pescoço: estica no galope e bate na contramão do corpo; parado, olha em volta
    const pesc = galopa * .2 + Math.sin(f + 3.6) * (.05 * galopa + .012) * anda + (-.16 * sub + .2 * alto - .04 * des) * sal + amorte * .16; vira(ossos.chest, lado, pesc * .42 - incl * .3); vira(ossos.head, lado, pesc * .55 - galopa * .28 + Math.sin(f * 2) * .03 * anda * (1 - galopa) + respira * .02 + Math.max(0, Math.sin(t * .23) - .75) * 1.6 * (1 - anda) * (est.cabeca ? 0 : 1)); if (est.cabeca) { /* Mod 505: 1 = cabeça alta de susto, -1 = pastando */ vira(ossos.chest, lado, -est.cabeca * (est.cabeca > 0 ? .2 : .62)); vira(ossos.head, lado, -est.cabeca * (est.cabeca > 0 ? .22 : .5)); }
    vira(ossos.head, cima, (e.curva || 0) * .3 + Math.sin(t * .41) * Math.sin(t * .17) * .28 * (1 - anda));
    for (const [n, s] of [['earend', 1], ['R_earend', -1]]) if (ossos[n]) { vira(ossos[n], cima, Math.max(0, Math.sin(t * 1.3 + s)) ** 8 * .5 * s); if (est.cabeca > .05) vira(ossos[n], lado, -est.cabeca * .7); }
    // cauda: levanta com a velocidade e atrasa na curva
    est.cauda += ((e.curva || 0) - est.cauda) * (1 - Math.exp(-3 * dt)); ['tailstart', 'tail1', 'tail2'].forEach((n, i) => { vira(ossos[n], lado, (galopa * .42 + anda * .08) * (i ? .55 : 1) + Math.sin(f - i * .9) * .09 * anda); vira(ossos[n], frente, Math.sin(t * (1.4 + anda * 2.2) - i * .8) * (.1 + .05 * galopa) + est.cauda * .3); });
    pernas.forEach((P, n) => {
      const c = casco(p, n, est.fase, vel, anda), O = P.o, tr = P.tras; if (!tr && est.empina > .08) c.apoio = false;
      if (c.apoio !== pisou[n]) { pisou[n] = c.apoio; if (c.apoio && chao > .8 && anda > .6 && aoPisar) aoPisar(raiz.localToWorld(alvo.set(P.x, 0, P.z + c.z)), n, vel); }
      // no salto as da frente se recolhem e as de trás ficam para trás
      const z = P.z + c.z * chao + (tr ? -.78 * sub - .42 * alto - .16 * des : .3 * sub + .26 * alto + .6 * des) * sal, y = c.y * chao + (tr ? .06 * sub + .34 * alto + .46 * des : .62 * sub + .56 * alto + .14 * des + (n % 2 ? .07 : 0)) * sal + (tr ? 0 : Math.max(0, est.empina) * (1.55 + .12 * Math.sin(t * 9 + n)));
      if (tr) { // coxa e canela: o jarrete aponta para trás; no ar a quartela fica para trás
        alvo.set(P.x * (1 - .2 * anda), y + P.pe, z); raiz.localToWorld(alvo); junta(O[0], O[1], P.a, P.b, -1);
        A.setFromMatrixPosition(O[1].matrixWorld); X.copy(alvo).sub(A).normalize(); vira(O[1], lado, Math.asin(Math.max(-1, Math.min(1, B.setFromMatrixPosition(O[3].matrixWorld).sub(A).normalize().cross(X).dot(lado)))));
      } else { // ombro e antebraço: o cotovelo aponta para trás, e do joelho para baixo a perna dobra para trás enquanto está no ar
        const dob = c.apoio ? Math.max(0, c.u - .8) * 1.6 : 1.25 * Math.sin(Math.PI * Math.min(1, c.u * 1.12)), g = dob * anda * chao * Math.min(1, p.sobe / .3) + sal * (1.5 * sub + 1.35 * alto + .2 * des) + Math.max(0, est.empina) * 2.2, inc = c.apoio ? -c.z * .35 : 0;
        X.copy(cima).multiplyScalar(-Math.cos(g + inc)).addScaledVector(frente, -Math.sin(g + inc)).normalize(); alvo.set(P.x * (1 - .2 * anda), y + P.pe, z); raiz.localToWorld(alvo); alvo.addScaledVector(X, -P.c * est.escala); const fim = D2.copy(X);
        junta(O[0], O[1], P.a, P.b, -1); A.setFromMatrixPosition(O[1].matrixWorld); X.copy(alvo).sub(A).normalize(); aponta(O[1], O[2], X); aponta(O[2], O[3], fim);
      }
    });
    raiz.updateMatrixWorld(true); est.assentoY = (CAVALO.assento + sobe - .03 * anda) * est.escala + Math.sin(Math.max(0, est.empina)) * .32 * est.escala; est.assentoP = incl * .6 + est.rot * chao - est.empina; veste(e);
  }
  /** 0 = sumido, 1 = inteiro. Pontilhado, para não brigar com a transparência do mundo. */
  function aparece(o) { if (o === est.visivel) return; est.visivel = o; raiz.visible = o > .01; fogo.uSome.value = 1 - o; asas.grupo.visible = asas.grupo.visible && o > .5; for (const m of mats) { const parcial = o < .995; if (m.alphaHash !== parcial) { m.alphaHash = parcial; m.needsUpdate = true; } m.opacity = o; } }
  function pinta(p) { tinta.uMarca.value.set(p.pelo ? 1 : 0, p.faixa || 0, p.rodado || 0); if (p.pelo) { tinta.uPelo.value.set(p.pelo); tinta.uCrina.value.set(p.crina); } tinta.uMeias.value.fromArray(p.meias || [0, 0, 0, 0]); }
  /** O modelo brilha sozinho; de noite esse brilho baixa junto com o céu. */
  function clareia(k) { for (const m of mats) m.emissiveIntensity = k; }
  /* ---------- Mod 504: a evolução ---------- */
  const fogo = { uTempo: tinta.uTempo, uF1: tinta.uF1, uF2: tinta.uF2, uF3: tinta.uF3, uFogo: { value: 0 }, uVento: { value: 0 }, uSome: { value: 1 } }, pecas = {}, chamas = [], ev = { n: 1, alvo: etapaN(1), pico: 0, forca: 0, brasa: 0, veia: 0, fogo: 0, esc: 1 };
  const asas = { grupo: new T.Group(), corpo: null, some: 1.02, abre: .2, luz: 0 }; asas.grupo.visible = false; raiz.add(asas.grupo);
  /** Peças e fitas de fogo do CavaloEvolucao.glb, ligadas aos ossos deste cavalo. */
  function equipa(g) {
    g.scene.updateMatrixWorld(true); const L = []; g.scene.traverse(o => { if (o.isSkinnedMesh) L.push(o); });
    for (const o of L) { const nome = /^(Peitoral|Manta|Correia|Garupa|Testeira|Crina|Cauda|Cascos)/.exec(o.name)?.[1] || /^(Peitoral|Manta|Correia|Garupa|Testeira|Crina|Cauda|Cascos)/.exec(o.parent?.name || '')?.[1]; if (!nome) continue;
      const esk = new T.Skeleton(o.skeleton.bones.map(b => ossos[b.name]), o.skeleton.boneInverses.map(m => m.clone())), chama = nome === 'Crina' || nome === 'Cauda' || nome === 'Cascos'; if (chama && !o.geometry.userData.virou) { /* o arquivo guarda a fita de cabeça para baixo */ const a = o.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, 1 - a.getY(i)); o.geometry.userData.virou = true; } if (!esk.bones.every(Boolean)) { console.warn('Arreio sem osso', nome); continue; }
      const m = chama ? materialFogo(T, fogo, { uRep: { value: nome === 'Crina' ? 7 : nome === 'Cauda' ? 3 : 5 }, uAlt: { value: nome === 'Cauda' ? 1.5 : 1 }, uBorda: { value: nome === 'Cascos' ? 0 : 1 }, uTam: { value: (nome === 'Cascos' ? .35 : 1) * (bb.max.y - bb.min.y) / 2.3 } }) : o.material.clone(); if (!chama) { armadura(T, m, tinta); m.metalness *= .72; m.side = T.DoubleSide; mats.push(m); }
      const x = new T.SkinnedMesh(o.geometry, m); x.name = nome; x.frustumCulled = false; x.castShadow = !chama && sombra; x.receiveShadow = !chama; x.renderOrder = chama ? 6 : 0; pele.parent.add(x); x.position.copy(pele.position); x.quaternion.copy(pele.quaternion); x.scale.copy(pele.scale); x.bind(esk, pele.bindMatrix.clone()); x.visible = false; if (chama) chamas.push(x); else (pecas[nome] ??= []).push(x); }
    evolui(ev.n, true); const o = Math.max(0, est.visivel); est.visivel = -1; aparece(o);
  }
  function poeAsas(obj) { asas.corpo = createAsasJuizo(T, asas.grupo, TINTAS.voo); asas.corpo.poe(obj); asas.grupo.position.set(0, 1.62, .22); asas.grupo.scale.setScalar(3.5); }
  /** Passa para a etapa n; de uma vez só ou crescendo aos olhos do jogador. */
  function evolui(n, ja = false) { ev.n = n; const a = ev.alvo = etapaN(n), c = CORES_FOGO[ev.cor || a.cor || 'fogo']; [tinta.uF1, tinta.uF2, tinta.uF3].forEach((q, i) => q.value.fromArray(c[i])); for (const k in pecas) for (const o of pecas[k]) o.visible = a.pecas.includes(k); if (ja) { Object.assign(ev, { forca: a.forca, brasa: a.brasa, veia: a.veia, esc: a.altura / ALTURA }); } else ev.pico = 1; }
  function veste(e) {
    const dt = e.dt, a = ev.alvo, k = 1 - Math.exp(-2.4 * dt), corre = Math.min(1, est.vel / 9); tinta.uTempo.value += dt; ev.pico = Math.max(0, ev.pico - dt * .42);
    for (const [p, v] of [['forca', a.forca], ['brasa', a.brasa], ['veia', a.veia], ['esc', a.altura / ALTURA]]) ev[p] += (v - ev[p]) * k; const fg = a.fogo * (a.fogo < 1 ? .35 + .65 * corre : .82 + .18 * corre) * (e.fogo ?? 1); ev.fogo += (fg - ev.fogo) * (1 - Math.exp(-4 * dt));
    tinta.uForca.value = ev.forca + ev.pico * .25; tinta.uBrasa.value = Math.min(1.6, ev.brasa + ev.pico * 1.2); tinta.uVeia.value = ev.veia + ev.pico * 1.6; fogo.uFogo.value = Math.min(1.25, ev.fogo + (a.fogo ? ev.pico * .5 : 0)); fogo.uVento.value += (corre * 1.3 - fogo.uVento.value) * (1 - Math.exp(-5 * dt));
    for (const c of chamas) c.visible = fogo.uFogo.value > .03 && est.visivel > .3; est.escala = ev.esc; raiz.scale.setScalar(ev.esc);
    const w = asas; if (w.corpo) { const v = !!e.asas; w.some = v ? Math.max(0, w.some - dt * 2.2) : Math.min(1.02, w.some + dt * 1.7); w.luz = Math.max(0, w.luz - dt * 1.4); w.grupo.visible = w.some < 1.02 && est.visivel > .5; if (w.grupo.visible) w.corpo.posa({ dt, t: est.t, abre: v ? 1 : .2, bate: v && !e.mergulho ? .22 : 0, ritmo: .9, mergulho: e.mergulho ? 1 : 0, curva: e.curva || 0, plano: .6, some: Math.min(1, w.some), luz: w.luz, brilho: w.some > 0 && w.some < 1 ? .6 : .1 }); }
  }
  aparece(0); quadro({ dt: 0, vel: 0 });
  return { raiz, quadro, aparece, pinta, clareia, est, ossos, pernas, equipa, poeAsas, evolui, ev, bateAsas() { asas.corpo?.bater(1); asas.luz = 1; }, get armado() { return chamas.length > 0; }, solta() { for (const m of mats) m.dispose(); raiz.removeFromParent(); } };
}

/** Poeira dos cascos: um punhado de pontos macios, um desenho só. */
export function criaPoeira(T, cena, { max = 72 } = {}) {
  const pos = new Float32Array(max * 3), dado = new Float32Array(max * 2), cor = new Float32Array(max * 3), vel = new Float32Array(max * 3), g = new T.BufferGeometry(); let prox = 0, vivos = 0;
  for (const [n, a, i] of [['position', pos, 3], ['aD', dado, 2], ['aC', cor, 3]]) g.setAttribute(n, new T.BufferAttribute(a, i).setUsage(T.DynamicDrawUsage));
  const pts = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } },
    vertexShader: 'attribute vec2 aD; attribute vec3 aC; uniform float uH; varying float vA; varying vec3 vC; void main(){ vC=aC; float k=1.-aD.x; vA=smoothstep(0.,.12,k)*aD.x*aD.x; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aD.x<=0.?0.:min(160.,uH*aD.y*(.5+k*1.5)/max(.5,-m.z)); }',
    fragmentShader: 'varying float vA; varying vec3 vC; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard; gl_FragColor=vec4(vC,(1.-r)*(1.-r)*vA*.5); }' }));
  pts.frustumCulled = false; pts.visible = false; cena.add(pts);
  return {
    pts, solta(p, forca, rgb) { const n = forca > .7 ? 3 : 2; for (let i = 0; i < n; i++) { const k = prox++ % max; pos.set([p.x + (Math.random() - .5) * .3, p.y + .06, p.z + (Math.random() - .5) * .3], k * 3); vel.set([(Math.random() - .5) * 1.1, .35 + Math.random() * .8 * forca, (Math.random() - .5) * 1.1], k * 3); cor.set(rgb, k * 3); dado[k * 2] = 1; dado[k * 2 + 1] = .28 + Math.random() * .34 * forca; } vivos = 1; pts.visible = true; g.attributes.aC.needsUpdate = true; },
    quadro(dt, altura) { if (!vivos) return; vivos = 0; pts.material.uniforms.uH.value = altura; for (let k = 0; k < max; k++) { if (dado[k * 2] <= 0) continue; vivos = 1; dado[k * 2] = Math.max(0, dado[k * 2] - dt * 1.25); for (let a = 0; a < 3; a++) pos[k * 3 + a] += vel[k * 3 + a] * dt; vel[k * 3] *= 1 - dt * 1.8; vel[k * 3 + 2] *= 1 - dt * 1.8; vel[k * 3 + 1] *= 1 - dt * 1.4; } pts.visible = !!vivos; g.attributes.position.needsUpdate = g.attributes.aD.needsUpdate = true; }
  };
}
