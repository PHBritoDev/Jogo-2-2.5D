/**
 * Erupção do vulcão de Cinzária (Mod 520): coluna que sobe e abre em guarda-chuva com raios dentro, onda de choque,
 * bombas de lava com rastro que estouram onde caem, rios de lava descendo a encosta e fogo na cidade.
 * Tudo em três desenhos. O relógio só anda em `quadro(dt)`; antes de `explode()` só há fumaça e brilho.
 */
const G = 13;
const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Voo de uma bomba: velocidade inicial para sair de `de` e bater em `ate` em `f` segundos. */
export function voo(de, ate, f) { return [(ate[0] - de[0]) / f, (ate[1] - de[1] + .5 * G * f * f) / f, (ate[2] - de[2]) / f]; }

const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.28+n(p*4.3+3.)*.15+n(p*8.7+11.)*.07;}`;
const ROLO_V = `attribute vec4 aA,aB,aC;uniform float uT,uAbre;varying vec2 vU;varying vec4 vK;varying vec2 vR;varying float vL;
void main(){float t=uT,tipo=aA.x,s=aA.w;vec3 c=vec3(0.);float e=0.,q=0.,o=0.,gl=0.;
if(tipo<.5){ /* coluna */ float L=13.;t+=min(t,4.)*2.2*step(.5,uAbre);float d=t-aA.y*L;float i=mod(d,L);if(d>0.||uAbre<.5){float y=250.*(1.-exp(-i*.3))*mix(.32,1.,uAbre);float u=smoothstep(.5,1.,y/250.);float r=(7.+y*.1+u*i*8.5)*sqrt(s);c=vec3(cos(aA.z)*r+i*i*.22,y,sin(aA.z)*r);e=(20.+y*.2+u*14.)*mix(.6,1.,uAbre);q=exp(-i*.55)*1.12*uAbre+.12*exp(-i);o=smoothstep(0.,.35,i)*smoothstep(L,L-3.,i)*mix(.55,1.,uAbre);gl=exp(-y*.016)*uAbre;}}
else if(tipo<1.5){ /* bomba e rastro */ float P=aC.w,d=t-aA.y;float i=mod(d,P);float a=i-aA.z*.95;float F=aB.w;if(uAbre>.5&&d>0.&&a>0.&&i<F+.9){float k=min(a,F);c=aB.xyz*k-vec3(0.,.5*${G.toFixed(1)}*k*k,0.);c.y+=aA.z*2.5;float cab=1.-aA.z;e=mix(5.6,2.6,aA.z)*(.8+.5*s);q=pow(cab,1.5)*1.05;o=cab*(1.-smoothstep(F,F+.9,i))*(i<F||aA.z>.06?1.:0.);gl=.6;}}
else if(tipo<2.5){ /* estouro no chão */ float P=aC.w,d=t-aA.y;float i=mod(d,P)-aB.w;if(uAbre>.5&&d>0.&&i>0.&&i<2.6){float x=1.-exp(-i*3.2);c=aC.xyz+vec3(cos(aA.z)*x*13.*s,x*(4.+11.*(1.-s))+i*1.6,sin(aA.z)*x*13.*s);e=(4.+9.*x)*(.75+.5*s);q=exp(-i*2.9)*1.35;o=smoothstep(2.6,.9,i);gl=.5*exp(-i);}}
else { /* incêndio */ float i=fract(t*.42+aA.y);c=aC.xyz+vec3(cos(aA.z)*1.6*s+i*i*3.,i*(9.+6.*s),sin(aA.z)*1.6*s);e=(4.2+i*7.);q=exp(-i*3.4)*1.1;o=uAbre*smoothstep(0.,.08,i)*(1.-i);gl=.4;}
vU=position.xy*2.;vK=vec4(q,o,s,gl);vL=c.y;vR=vec2(aA.y*37.+s*11.,uT*.35);float g=aA.z*3.+t*(s-.5)*.5;mat2 R=mat2(cos(g),-sin(g),sin(g),cos(g));
vec4 m=modelViewMatrix*vec4(c,1.);m.xy+=position.xy*e*step(.001,o);gl_Position=projectionMatrix*m;}`;
export const ROLO_F = `uniform float uRaio,uRy;varying vec2 vU;varying vec4 vK;varying vec2 vR;varying float vL;${RUIDO}
void main(){float r=length(vU);if(r>1.||vK.y<.01)discard;float w=fb(vU*1.9+vR),w2=fb(vU*4.6+vR.yx*1.7+3.);
float corpo=1.-r+(w-.5)*.95+(w2-.5)*.3;float a=smoothstep(.12,.42,corpo)*vK.y;if(a<.01)discard;
vec3 nn=normalize(vec3(vU+vec2(w-.5,w2-.5)*1.5,sqrt(max(0.,1.-r*r))+.25));
float ceu=clamp(dot(nn,normalize(vec3(.75,.45,.4))),0.,1.),baixo=clamp(-nn.y*.75+.35,0.,1.);
vec3 c=mix(vec3(.028,.022,.026),vec3(.21,.13,.115),ceu*(.45+w));c+=vec3(1.,.27,.05)*baixo*vK.w*.95*(.4+w2);
float dr=vL-uRy;c+=vec3(.75,.8,1.)*uRaio*exp(-dr*dr*.0011)*(.25+w*w*1.5);
float q=clamp(vK.x*(.45+1.1*w)*(.6+corpo),0.,1.6);vec3 f=vec3(1.,.2,.025)*smoothstep(.12,.6,q)*1.35+vec3(1.,.62,.16)*smoothstep(.5,1.05,q)*1.5+vec3(1.,.9,.65)*smoothstep(1.,1.5,q)*1.6;
float fogo=smoothstep(.12,.6,q);c=mix(c,vec3(0.),fogo*.7)+f;c=pow(max(c,0.),vec3(1.55))*.92;gl_FragColor=vec4(c*a,a*(1.-fogo*.25));
#include <colorspace_fragment>
}`;

/** `centro` {x,y,z} da cratera; `altura(x,z)` do chão; `cidade` {x,z}; `fogos` [[x,z]]. */
export function criaErupcao(T, { centro, altura, cidade, fogos = [], leve = false, quieta = false } = {}) {
  const raiz = new T.Group(); raiz.name = 'erupcao-mod520'; raiz.position.set(centro.x, centro.y - 12, centro.z);
  const k = sorte(97), A = [], B = [], C = [], NC = leve ? 150 : 300, NB = leve ? 18 : 34, RAS = leve ? 9 : 16, base = raiz.position;
  const poe = (a, b = [0, 0, 0, 0], c = [0, 0, 0, 0]) => { A.push(...a); B.push(...b); C.push(...c); };
  for (let i = 0; i < NC; i++) poe([0, i / NC, i * 2.39996, k()]);
  const dir = Math.atan2(cidade.z - centro.z, cidade.x - centro.x), longe = Math.hypot(cidade.x - centro.x, cidade.z - centro.z);
  for (let i = 0; i < NB; i++) {
    const naCidade = i % 3 === 0, a = naCidade ? 0 : dir + (k() - .5) * 3.4, r = 90 + k() * 130;
    const x = naCidade ? cidade.x + (k() - .5) * 74 : centro.x + Math.cos(a) * r, z = naCidade ? cidade.z + (k() - .5) * 64 : centro.z + Math.sin(a) * r;
    const alvo = [x - base.x, altura(x, z) - base.y + 1, z - base.z], F = (naCidade ? 5.2 : 3.6) + k() * 1.6, v = voo([0, 0, 0], alvo, F), nasce = i < NB * .7 ? k() * 2.6 : 3 + k() * 6, P = 9.5 + k() * 3;
    for (let j = 0; j < RAS; j++) poe([1, nasce, j / RAS, k()], [...v, F], [...alvo, P]);
    for (let j = 0; j < (leve ? 6 : 11); j++) poe([2, nasce, j * 2.4 + k(), k()], [0, 0, 0, F], [...alvo, P]);
  }
  for (const [x, z] of fogos) for (let j = 0; j < (leve ? 4 : 7); j++) poe([3, j / 7 + k() * .1, k() * 6.28, k()], undefined, [x - base.x, altura(x, z) - base.y + .4, z - base.z, 0]);
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = A.length / 4;
  for (const [n, v] of [['aA', A], ['aB', B], ['aC', C]]) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(v), 4));
  const u = { uT: { value: quieta ? 6 : 30 }, uAbre: { value: quieta ? 0 : 1 }, uRaio: { value: 0 }, uRy: { value: 90 } };
  const rolos = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: ROLO_V, fragmentShader: ROLO_F, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); rolos.frustumCulled = false; rolos.renderOrder = 3; raiz.add(rolos);
  // Rios de lava: seguem a descida do próprio terreno.
  const P = [], U = [], I = [], rios = leve ? 3 : 5;
  for (let i = 0; i < rios; i++) {
    let a = dir + (i - (rios - 1) / 2) * .42, x = centro.x + Math.cos(a) * 64, z = centro.z + Math.sin(a) * 64, d = 0; const n0 = P.length / 3; let q = 0;
    for (let s = 0; s < 46 && d < longe - 120; s++, q++) {
      const w = (2.6 + s * .09) * (.8 + .4 * k()), nx = -Math.sin(a), nz = Math.cos(a);
      for (const l of [-1, 0, 1]) { const px = x + nx * l * w, pz = z + nz * l * w; P.push(px - base.x, Math.max(altura(px, pz), altura(x, z) - 1.5) - base.y + 1.9, pz - base.z); U.push(l, d); }
      const E = 3, gx = altura(x + E, z) - altura(x - E, z), gz = altura(x, z + E) - altura(x, z - E), m = Math.hypot(gx, gz) || 1; let alvo = Math.atan2(-gz / m, -gx / m), dif = Math.atan2(Math.sin(alvo - a), Math.cos(alvo - a)); a += Math.max(-.3, Math.min(.3, dif * .5)) + Math.sin(s * .8 + i * 2) * .1; x += Math.cos(a) * 5; z += Math.sin(a) * 5; d += 5;
    }
    for (let s = 0; s < q - 1; s++) for (let l = 0; l < 2; l++) { const b = n0 + s * 3 + l; I.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); }
  }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); rg.setIndex(I);
  const rio = new T.Mesh(rg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT,uAbre;varying vec2 vU;${RUIDO} void main(){float anda=mix(uT*.0+14.,8.+uT*24.,uAbre);float w=fb(vec2(vU.x*1.6+9.,vU.y*.13-uT*.55)),c=fb(vec2(vU.x*3.5,vU.y*.4-uT*.9));float b=1.-abs(vU.x)+(w-.5)*.9;float a=smoothstep(.12,.4,b)*smoothstep(anda,anda-9.,vU.y);if(a<.02)discard;float q=clamp(b*1.1+(c-.45)*1.5,0.,1.5);vec3 k=mix(vec3(.05,.012,.008),vec3(1.,.16,.015),smoothstep(.2,.6,q))+vec3(1.,.55,.12)*smoothstep(.65,1.1,q)*1.2+vec3(1.,.85,.5)*smoothstep(1.1,1.5,q);k+=vec3(1.,.5,.1)*smoothstep(12.,0.,anda-vU.y)*uAbre;gl_FragColor=vec4(k,a);
#include <colorspace_fragment>
}` })); rio.frustumCulled = false; rio.renderOrder = 1; raiz.add(rio);
  // Onda de choque: casca fina que cresce.
  const cu = { uK: { value: 0 } }, onda = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ uniforms: cu, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending, vertexShader: 'varying float vF;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=1.-abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float uK;varying float vF;void main(){gl_FragColor=vec4(vec3(1.,.72,.5)*pow(vF,7.)*(1.-uK)*(1.-uK)*1.1,1.);}' })); onda.visible = false; raiz.add(onda);
  let raioEm = 1.6;
  return { raiz, get explodiu() { return u.uAbre.value > .5; },
    explode() { u.uAbre.value = 1; u.uT.value = 0; cu.uK.value = 0; onda.visible = true; raioEm = .8; },
    quadro(dt) { u.uT.value += dt; if (onda.visible) { const q = cu.uK.value = Math.min(1, cu.uK.value + dt / 1.7); onda.scale.setScalar(12 + 330 * (1 - (1 - q) ** 2)); if (q >= 1) onda.visible = false; }
      u.uRaio.value = Math.max(0, u.uRaio.value - dt * 5); if (u.uAbre.value > .5 && (raioEm -= dt) < 0) { raioEm = Math.random() < .4 ? .12 : .9 + Math.random() * 2.2; u.uRaio.value = .8 + Math.random() * .5; u.uRy.value = 50 + Math.random() * 130; } },
    solta() { for (const o of [rolos, rio, onda]) { o.geometry.dispose(); o.material.dispose(); } } };
}
