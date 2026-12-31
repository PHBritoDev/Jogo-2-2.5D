/**
 * Mod 557 (E2) — a forma final do herói: veias acesas no corpo, olhos, capa rasgada e a aura de fitas.
 * Tudo nasce do próprio modelo do herói: o material dele ganha as veias e os rasgos, e as fitas sobem em volta do corpo.
 * Sem fumaça, sem bola de energia e sem pontas (pedido do criador). Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md.
 */
export const FORMA = Object.freeze({ cor: 0xff2a22, fitas: 8 });
export const RUIDO = `float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 fh2(vec2 p){return vec2(fh(p),fh(p+19.7));}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return fn(p)*.55+fn(p*2.1+7.)*.3+fn(p*4.3+3.)*.15;}`;
/** Distância até a rachadura mais próxima: o encontro de duas células. */
export const RACHA = `float racha(vec2 p){vec2 n=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+fh2(n+g)*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`;

function vesteMaterial(THREE, m, U) {
  const c = m.clone(), antes = m.onBeforeCompile, chave = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; c.side = THREE.DoubleSide;
  c.onBeforeCompile = (sh, r) => {
    antes && antes.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBind;uniform float uFogo,uSome,uVeia,uRasgo,uOlho,uFT;uniform vec3 uCorF;${RUIDO}
${RACHA}`).replace('#include <map_fragment>', `#include <map_fragment>
float fBrasaS=0.;float fLuz=dot(diffuseColor.rgb,vec3(.3,.59,.11)),fMax=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),fMin=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
if(uSome>.001){float fs=length((vBind-vec3(0.,1.2,.05))*vec3(1.,.85,1.))+(fbm(vBind.xy*9.+vBind.zz*7.)-.5)*.34-uSome*1.55;if(fs<0.)discard;fBrasaS=smoothstep(.1,0.,fs);}
float fPano=smoothstep(.14,.3,fLuz)*(1.-smoothstep(.3,.55,(fMax-fMin)/max(fMax,.02)));float fAng=atan(vBind.x,vBind.z);float fBrasa=0.;
if(uRasgo>.001&&vBind.y<1.2){vec2 tira=vec2(fAng*3.4,vBind.y*1.3);float barra=.2+.62*pow(fbm(tira+3.),1.25)+.16*(fn(vec2(fAng*15.,vBind.y*3.))-.5);float furo=fbm(vec2(fAng*5.+9.,vBind.y*4.2));
float some=max(barra*uRasgo-vBind.y,(furo-.7)*.8*uRasgo*smoothstep(1.15,.85,vBind.y));if(fPano>.35&&some>0.)discard;fBrasa=fPano*smoothstep(-.045,0.,some);diffuseColor.rgb*=1.-.8*fPano*smoothstep(-.09,0.,some);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float dist=length((vBind-vec3(0.,1.15,.05))*vec3(1.,.8,1.));float cresce=smoothstep(0.,.22,uVeia*1.5-dist);vec2 q=vec2(vBind.x*8.+vBind.z*5.,vBind.y*7.+vBind.z*4.);q+=(vec2(fn(q*1.7),fn(q*1.7+11.))-.5)*.75;
float r=racha(q),galho=smoothstep(.47,.64,fbm(q*.55+4.));float fino=smoothstep(.045,.008,r)*galho,halo=smoothstep(.2,0.,r)*galho;float pulso=.78+.22*sin(uFT*2.6-dist*7.);float corpo=(1.-fPano)*cresce*pulso*(1.-smoothstep(1.34,1.4,vBind.y));
totalEmissiveRadiance+=(uCorF*(fino*2.2+halo*.13)+vec3(1.,.72,.5)*fino*fino*.5)*corpo;
float beira=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.2);totalEmissiveRadiance+=uCorF*beira*.2*uVeia;totalEmissiveRadiance+=uCorF*fBrasa*uFogo;totalEmissiveRadiance+=(uCorF*2.2+vec3(1.,.5,.2))*fBrasaS*fBrasaS;}`);
  };
  c.customProgramCacheKey = () => chave + '|forma557'; return c;
}

/** Fita de luz inteira na placa: cada uma sobe girando em volta do corpo, larga no meio e solta nas duas pontas. */
function criaFitas(THREE, n, U) {
  const S = 40, pos = [], ix = []; let base = 0;
  for (let f = 0; f < n; f++) { for (let i = 0; i <= S; i++) { pos.push(i / S, -1, f, i / S, 1, f); if (i) { const q = base + i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } } base += (S + 1) * 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false,
    vertexShader: `uniform float uFT,uAura,uSolta;varying vec3 vF;varying float vD;
vec3 onde(float s,float f){float a=f*2.39996+s*(2.7+.5*sin(f*3.1))+uFT*(.75+.13*f);float r=.36+.13*sin(f*1.9+uFT*.6)+.2*s*s+.08*sin(s*7.+uFT*1.7+f*2.);r*=1.+uSolta*1.5;float y=.08+s*(1.75+.3*sin(f*2.3))+.09*sin(uFT*1.3+f*4.+s*5.);return vec3(sin(a)*r,y,cos(a)*r);}
void main(){float s=position.x,f=position.z;vec3 p=onde(s,f),q=onde(s+.02,f);vec4 v=modelViewMatrix*vec4(p,1.),w=modelViewMatrix*vec4(q,1.);vec2 d=normalize(w.xy-v.xy+vec2(1e-5));float larga=(.03+.075*sin(s*3.14159))*(.75+.45*sin(f*5.+uFT))*(.5+.5*uAura)*(1.+uSolta);v.xy+=vec2(-d.y,d.x)*position.y*larga;vF=vec3(s,position.y,f);vD=smoothstep(-.35,.25,modelViewMatrix[3].z-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float uFT,uAura;uniform vec3 uCorF;varying vec3 vF;varying float vD;${RUIDO}
void main(){float s=vF.x,y=vF.y,b=abs(y);float n=fbm(vec2(s*5.-uFT*1.3+vF.z*9.,y*.9)),q=y+(n-.5)*.9;float ponta=smoothstep(0.,.4,s)*smoothstep(1.,.5,s);float passa=.25+.75*smoothstep(.5,0.,abs(fract(s-uFT*.33-vF.z*.37)-.5));
/* fios de seda correndo dentro da fita: finos, desiguais, nunca uma faixa cheia */
float f1=smoothstep(.09,0.,abs(q-.42*sin(s*5.+vF.z))),f2=smoothstep(.06,0.,abs(q+.5*sin(s*4.+vF.z*2.+1.))),f3=smoothstep(.05,0.,abs(q-.12-.3*sin(s*7.-vF.z)));float fio=(f1+f2*.8+f3*.7)*smoothstep(1.,.75,b);float veu=(1.-b*b)*smoothstep(.35,.7,n)*.2;
float k=ponta*passa*uAura*mix(.3,1.,vD);/* na frente do corpo a fita quase some: o herói nunca fica tapado */vec3 c=(uCorF*(veu+fio*.6)+vec3(1.,.5,.32)*fio*fio*.32)*k;float a=(veu*.6+fio*.5)*k;gl_FragColor=vec4(c,a*.5);
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 4; m.name = 'forma-final-fitas'; return m;
}

/** Pedaços da capa: tiras de pano com a borda desfiada que saem voando e queimam até sumir. */
function criaTrapos(THREE, n, U) {
  const g = new THREE.PlaneGeometry(1, 1, 3, 9), u = { uT: { value: 0 }, uCorF: U.uCorF }, I = new THREE.InstancedBufferGeometry(); I.index = g.index; I.setAttribute('position', g.attributes.position); I.setAttribute('uv', g.attributes.uv);
  const a = [], b = []; for (let i = 0; i < n; i++) { a.push(i / n * 6.283 + Math.random() * .5, .35 + Math.random() * .95, .05 + Math.random() * .3, Math.random() * 40); b.push(.1 + Math.random() * .13, .28 + Math.random() * .42, 1.3 + Math.random() * 1.7, .5 + Math.random() * 1.5); }
  I.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); I.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); I.instanceCount = n;
  const m = new THREE.Mesh(I, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, fog: false,
    vertexShader: `uniform float uT;attribute vec4 aA,aB;varying vec2 vUv;varying vec3 vN;varying float vK,vS;
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
void main(){float t=max(0.,uT-aA.z);vUv=uv;vS=aA.w;vK=clamp(t/(1.5+aB.z*.35),0.,1.);vec3 p=vec3(position.x*aB.x,position.y*aB.y,0.);float o=uv.y*4.+t*9.+aA.w;p.z=sin(o)*.05*(1.+uv.y);p.x+=sin(o*.7)*.03;vec3 nn=normalize(vec3(-cos(o*.7)*.3,-cos(o)*.7,1.));
float g1=t*aB.w*2.4+aA.w,g2=t*aB.w*1.7;p.yz=rot(g1)*p.yz;nn.yz=rot(g1)*nn.yz;p.xz=rot(aA.x+g2)*p.xz;nn.xz=rot(aA.x+g2)*nn.xz;
float r=.24+aB.z*(1.-exp(-t*1.7));vec3 c=vec3(sin(aA.x+t*.5)*r,aA.y+t*.95*aB.w-.55*t*t*.35,cos(aA.x+t*.5)*r);vN=normalize((modelMatrix*vec4(nn,0.)).xyz);float nasce=smoothstep(0.,.12,uT-aA.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p*nasce+c,1.);}`,
    fragmentShader: `uniform vec3 uCorF;varying vec2 vUv;varying vec3 vN;varying float vK,vS;${RUIDO}
void main(){vec2 p=vUv;float n=fbm(vec2(p.x*3.+vS,p.y*5.+vS)),d=min(min(p.x,1.-p.x)*1.1,min(p.y,1.-p.y)*2.);float f=d-(n-.28)*.42-(fbm(p*vec2(4.,7.)+vS)*.25+.95)*smoothstep(.25,1.,vK)*.62;if(f<0.||vK>=1.)discard;float luz=.42+.5*abs(dot(vN,normalize(vec3(.4,.8,.45))));vec3 c=vec3(.78,.73,.66)*luz*(.82+.3*n);c*=smoothstep(0.,.09,f);c+=uCorF*smoothstep(.045,0.,f)*1.5;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.name = 'forma-final-trapos'; return { m, u };
}

/** Os dois olhos acesos dentro do capuz: pregados no osso da cabeça, medidos na pose de repouso do modelo. */
function criaOlhos(THREE, malha, U) {
  const osso = malha.skeleton && malha.skeleton.bones.find(b => /^Head$/i.test(b.name)); if (!osso) return null; const inv = malha.skeleton.boneInverses[malha.skeleton.bones.indexOf(osso)], g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(.062, .034); const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 uCorF;uniform float uOlho;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float y=p.y+p.x*p.x*.35;float a=smoothstep(1.,.2,abs(p.x))*smoothstep(.75,0.,abs(y)*1.4);float m=smoothstep(.55,.1,abs(p.x))*smoothstep(.34,0.,abs(y));gl_FragColor=vec4((uCorF*a*2.4+vec3(1.,.8,.65)*m*1.3)*uOlho,1.);\n#include <colorspace_fragment>\n}' });
  for (const s of [-1, 1]) { const o = new THREE.Mesh(geo, mat); o.position.set(s * OLHO.x, OLHO.y, OLHO.z); o.rotation.set(0, s * .3, s * .22); o.scale.x = -s; o.renderOrder = 5; o.frustumCulled = false; g.add(o); }
  g.applyMatrix4(inv.clone().multiply(malha.bindMatrix)); osso.add(g); g.name = 'forma-final-olhos'; return g;
}
export const OLHO = { x: .031, y: 1.545, z: .128 };

/**
 * malhas: o modelo do herói (com a malha animada dentro) · cena: onde as fitas ficam · leve: aparelho fraco.
 * liga(k) deixa pronta de uma vez; veias/rasga/olhos/solta(…) contam a transformação aos poucos; tick(dt, {x,y,z}).
 */
export function criaFormaFinal(THREE, { malhas, cena, leve = false }) {
  const U = { uVeia: { value: 0 }, uRasgo: { value: 0 }, uOlho: { value: 0 }, uFogo: { value: 0 }, uSome: { value: 0 }, uFT: { value: 0 }, uAura: { value: 0 }, uSolta: { value: 0 }, uCorF: { value: new THREE.Color(FORMA.cor) } }, alvo = { veia: 0, rasgo: 0, olho: 0, aura: 0 }, vel = { veia: 1.4, rasgo: .75, olho: 3, aura: 1.2 };
  const antes = new Map(); malhas.traverse(o => { if (o.isSkinnedMesh && !o.userData.semForma) { antes.set(o, o.material); o.material = Array.isArray(o.material) ? o.material.map(m => vesteMaterial(THREE, m, U)) : vesteMaterial(THREE, o.material, U); } });
  const malha = [...antes.keys()][0], olhos = malha ? criaOlhos(THREE, malha, U) : null, fitas = criaFitas(THREE, leve ? 3 : FORMA.fitas, U); fitas.visible = false; cena.add(fitas); let trapos = null;
  const passa = (nome, u, dt) => { const d = alvo[nome] - u.value, p = vel[nome] * dt; u.value = Math.abs(d) <= p ? alvo[nome] : u.value + Math.sign(d) * p; };
  return {
    U, fitas, liga(k = 1) { alvo.veia = alvo.rasgo = alvo.olho = alvo.aura = k; U.uVeia.value = U.uRasgo.value = U.uOlho.value = U.uAura.value = k; },
    veias(k) { alvo.veia = k; }, olhos(k) { alvo.olho = k; }, aura(k) { alvo.aura = k; },
    rasga() { alvo.rasgo = 1; U.uFogo.value = 2.2; if (trapos) return; trapos = criaTrapos(THREE, leve ? 14 : 30, U); cena.add(trapos.m); },
    /** o corpo novo já está no lugar: daqui em diante só as fitas (veias e olhos são da pintura dele) */ soFitas() { if (olhos) olhos.visible = false; alvo.rasgo = U.uRasgo.value = 0; },
    solta() { U.uSolta.value = 1; alvo.aura = 1; U.uAura.value = 1; },
    tick(dt, p, visivel = true) {
      U.uFT.value += dt; passa('veia', U.uVeia, dt); passa('rasgo', U.uRasgo, dt); passa('olho', U.uOlho, dt); passa('aura', U.uAura, dt); U.uFogo.value *= Math.exp(-dt * .7); U.uSolta.value *= Math.exp(-dt * 1.6);
      fitas.visible = visivel && U.uAura.value > .01; if (p) { fitas.position.set(p.x, p.y, p.z); if (trapos && !trapos.posto) { trapos.posto = true; trapos.m.position.set(p.x, p.y, p.z); } }
      if (trapos) { trapos.u.uT.value += dt; if (trapos.u.uT.value > 3.6) { cena.remove(trapos.m); trapos.m.geometry.dispose(); trapos.m.material.dispose(); trapos = { m: null, u: { uT: { value: -1e9 } }, posto: true }; } }
    },
    desliga() { for (const [o, m] of antes) { for (const x of [].concat(o.material)) x.dispose(); o.material = m; } if (olhos) olhos.removeFromParent(); cena.remove(fitas); fitas.geometry.dispose(); fitas.material.dispose(); if (trapos && trapos.m) cena.remove(trapos.m); }
  };
}
