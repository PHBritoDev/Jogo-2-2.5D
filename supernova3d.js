/**
 * Mod 456 — SUPERNOVA: explosão de estrela em volume de verdade (itens G7 e G10 da FILA).
 *
 * Pedido do criador: "uma explosão de uma estrela, uma supernova", nunca "cilíndrica, com forma geométrica, pontiaguda
 * ou efeito fumaça sem núcleo". Por isso não há esfera, cone, anel ou cilindro aqui: cada explosão é um volume percorrido
 * raio a raio no shader (ruído 3D guardado numa textura pequena, técnica das explosões volumétricas de jogos), com
 *   1. implosão  — a luz em volta é puxada para um ponto;
 *   2. clarão    — curto, branco, sem riscos;
 *   3. casca     — a frente de choque abre rápido e freia, rasgada em filamentos, quente por dentro e fria por fora;
 *   4. núcleo    — fica aceso no centro até o fim (a estrela que sobrou);
 *   5. nebulosa  — a casca se desfaz aos pedaços.
 * Também há a ESTRELA que viaja (o projétil, com cauda) e o CASULO (energia que gira para dentro do corpo).
 *
 * Custo: 1 retângulo + 1 lote de brasas + 1 brilho no chão por explosão; nenhuma luz nova, nada alocado por quadro.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, suave = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

/** Cores por efeito: miolo, quente, filamento, poeira fria. */
export const PALETAS = Object.freeze({
  abismo: [[1, .95, .88], [1, .47, .16], [.86, .03, .14], [.2, .05, .58]],
  usura: [[1, .95, .97], [1, .42, .7], [.66, .07, .86], [.12, .02, .42]],
  juizo: [[1, .97, 1], [1, .76, .42], [.56, .16, .95], [.07, .03, .34]],
  astro: [[.98, .99, 1], [.5, .8, 1], [.12, .32, .98], [.04, .04, .3]],
  eclipse: [[1, .95, .97], [1, .32, .38], [.72, .02, .16], [.15, .02, .36]],
  tormenta: [[1, 1, 1], [.74, .86, 1], [.26, .35, .54], [.05, .07, .13]],
  solar: [[1, .98, .9], [1, .72, .24], [1, .26, .04], [.3, .02, .05]]
});
/** Tempos da explosão, em segundos. */
export const SUPERNOVA = Object.freeze({ implosao: .14, clarao: .16, abre: .95, dura: 2.1 });

/** Estado de cada parte em um instante da explosão (pura: os testes leem daqui). */
export function supernovaEm(t, dura = SUPERNOVA.dura) {
  const S = SUPERNOVA, e = t - S.implosao, f = clamp(e / (dura - S.implosao), 0, 1);
  if (e < 0) { const k = clamp(t / S.implosao, 0, 1); return { casca: .02, miolo: 1.1 * k, clarao: .35 * k, densidade: 0, rasgo: 0, brasa: -1 + k, chao: .5 * k, frente: 0 }; }
  return { casca: .06 + .78 * (1 - Math.exp(-e * 3.6 / S.abre)), miolo: 1.5 * (1 - suave((f - .25) / .7)) + .25 * (1 - suave(f)),
    clarao: Math.exp(-e / (S.clarao * .55)) * 1.7, densidade: suave(e / .05) * (1 - suave((f - .72) / .28)), rasgo: clamp(1.1 * Math.pow(f, .72) - .16, 0, 1), brasa: e, chao: (1 - suave(f * 1.15)) * 1.2, frente: 1 - Math.exp(-e * 2.6) };
}

let RUIDO = null;
/** Ruído 3D que se repete sem emenda (32³, um canal). Feito uma vez, ~30 KB. */
function ruido3D(T) {
  if (RUIDO) return RUIDO; const N = 32, d = new Uint8Array(N * N * N);
  const h = (x, y, z, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const oit = [[4, .56], [8, .29], [16, .15]].map(([P, w], s) => { const g = new Float32Array(P * P * P); for (let z = 0; z < P; z++) for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) g[x + P * (y + P * z)] = h(x, y, z, s + 1); return { P, w, g }; });
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { let v = 0;
    for (const { P, w, g } of oit) { const fx = x / N * P, fy = y / N * P, fz = z / N * P, x0 = fx | 0, y0 = fy | 0, z0 = fz | 0, a = suave(fx - x0), b = suave(fy - y0), c = suave(fz - z0), x1 = (x0 + 1) % P, y1 = (y0 + 1) % P, z1 = (z0 + 1) % P, q = (X, Y, Z) => g[X + P * (Y + P * Z)], m = (p, r, k) => p + (r - p) * k;
      v += w * m(m(m(q(x0, y0, z0), q(x1, y0, z0), a), m(q(x0, y1, z0), q(x1, y1, z0), a), b), m(m(q(x0, y0, z1), q(x1, y0, z1), a), m(q(x0, y1, z1), q(x1, y1, z1), a), b), c); }
    d[i] = clamp((v - .5) * 1.55 + .5, 0, 1) * 255; }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return RUIDO = t;
}

/* Retângulo virado para a câmera que cobre a esfera de raio uR; chega para a frente do volume (o chão não o corta em linha
   reta) e vira tela cheia quando a câmera está dentro. vDir é a direção do raio de visão. */
const VOL_V = `uniform float uR;varying vec3 vDir;
void main(){vec3 C=modelMatrix[3].xyz,V=C-cameraPosition;float d=length(V);
 if(d>uR*1.12){vec3 f=V/d,r=normalize(cross(f,vec3(0.,1.,.0001))),u=cross(r,f);float s=uR*d/sqrt(d*d-uR*uR);vDir=f*d+(r*position.x+u*position.y)*s;
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+vDir*((d-uR*.9)/d),1.);}
 else{vDir=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);gl_Position=vec4(position.xy,-.98,1.);}}`;
const VOL_F = `precision highp sampler3D;
uniform sampler3D uN;uniform float uR,uT,uCasca,uMiolo,uClarao,uDens,uRasgo,uGiro,uChao,uPassos,uSem;uniform vec3 uC,c0,c1,c2,c3;varying vec3 vDir;
float nz(vec3 p){return texture(uN,p).r;}
void main(){vec3 ro=(cameraPosition-uC)/uR,rd=normalize(vDir);float b=dot(ro,rd),h=b*b-dot(ro,ro)+1.;if(h<=0.)discard;h=sqrt(h);
 float t0=max(0.,-b-h),t1=-b+h;if(rd.y<0.){float g=(uChao-ro.y)/rd.y;if(g>0.)t1=min(t1,g);}else if(ro.y<uChao)discard;if(t1<=t0)discard;
 float dt=(t1-t0)/uPassos,j=fract(sin(dot(gl_FragCoord.xy+fract(uT*3.7)*61.,vec2(12.9898,78.233)))*43758.5453),tr=1.;vec3 col=vec3(0.);
 for(int i=0;i<34;i++){if(float(i)>=uPassos||tr<.03)break;vec3 p=ro+rd*(t0+(float(i)+.12+j*.76)*dt);float r=length(p)+1e-4;vec3 q=p;
  float n,m;
  if(uGiro>0.){float a=2.3/(r+.32)+uT*1.1,s=sin(a),c=cos(a);q=vec3(p.x*c-p.z*s,p.y*.8,p.x*s+p.z*c);
   /* queda para o centro: duas cópias do desenho encolhendo, uma entra enquanto a outra sai (sem risco esticado) */
   float f=fract(uT*.55),g=fract(f+.5),w=abs(f*2.-1.);vec3 q1=q*(.55+f*.75),q2=q*(.55+g*.75)+.37;
   n=mix(nz(q1*.62),nz(q2*.62),w);m=mix(nz(q1*1.35+n*.3),nz(q2*1.35+n*.3),w);}
  else{q=p/(uCasca*.55+.45)-p/r*uT*.1;n=nz(q*.46+uSem);m=nz(q*1.15+n*.35+uSem*1.7);}
  float fio=1.-abs(m*2.-1.);fio*=fio;fio*=fio;
  float D,quente;
  if(uGiro>0.){D=smoothstep(.5,.82,n*.6+m*.5)*(.2+1.7*fio)*exp(-r*r*2.2)*smoothstep(.05,.3,r)*uDens;quente=exp(-r*3.)*.9+fio*.28;}
  else{float s=uCasca*(.5+.92*n),w=.05+.11*uCasca,x=(r-s)/w,cs=exp(-x*x),dentro=smoothstep(s,s*.2,r)*(1.-uRasgo);
   D=(cs*(.1+2.5*fio)*smoothstep(.2,.55,n+fio*.4)+dentro*(.04+.8*m*m*m))*smoothstep(uRasgo-.2,uRasgo+.12,n*.55+m*.45+.08)*uDens;
   quente=clamp((1.-r/(s+.02))*1.35+fio*.5-.06,0.,1.)*(1.-uRasgo*.55)+uClarao*.22;}
  D*=smoothstep(1.,.8,r);if(D<.002)continue;
  vec3 c=mix(c3,c2,smoothstep(.0,.3,quente));c=mix(c,c1,smoothstep(.26,.66,quente));c=mix(c,c0,smoothstep(.68,1.1,quente));
  float ab=1.-exp(-D*dt*(uGiro>0.?9.:7.));col+=tr*c*ab*(.42+2.1*quente*quente+.5*quente);tr*=1.-ab*.86;}
 vec3 pe=ro+rd*clamp(-b,0.,max(0.,t1));float dc=length(pe),gr=.82+.36*nz(pe*1.6+uT*.25);
 col+=(c0*exp(-dc*dc*(uGiro>0.?60.:95.))*2.4+c1*exp(-dc*9.)*gr*.95+c2*exp(-dc*4.2)*.28*gr)*uMiolo*(.35+.65*tr);
 col+=mix(c1,c0,.75)*exp(-dc*dc*5.)*uClarao;
 float ac=smoothstep(1.,.9,dc);gl_FragColor=vec4(col*ac,(1.-tr)*ac);}`;

/* Estrela que viaja: superfície em plasma com manchas escuras e coroa que sai dela em línguas. */
const EST_F = `precision highp sampler3D;
uniform sampler3D uN;uniform float uR,uT,uK;uniform vec3 uC,c0,c1,c2,c3;varying vec3 vDir;
float nz(vec3 p){return texture(uN,p).r;}
void main(){vec3 ro=(cameraPosition-uC)/uR,rd=normalize(vDir);float b=dot(ro,rd);vec3 pe=ro-rd*b;float dc=length(pe);if(dc>1.)discard;
 const float S=.5;vec3 col=vec3(0.);float al=0.;
 float bo=S*(.93+.16*nz(pe*1.7+uT*.2)),dentro=1.-smoothstep(bo-.08,bo,dc);
 if(dc<S*1.1){vec3 n=normalize(pe-rd*sqrt(max(0.,S*S-dc*dc)));float lim=sqrt(max(0.,1.-dc*dc/(S*S)));
  float a=nz(n*.5+vec3(0.,uT*.14,uT*.06)),m=nz(n*1.3+a*.7-uT*.11),g=nz(n*2.9-m*.5+uT*.17),v=1.-abs(m*2.-1.);v*=v*v*v;
  float q=a*.5+m*.35+g*.28+v*.22;vec3 s=mix(c2*.1,c2*.8,smoothstep(.36,.52,q));s=mix(s,mix(c2,c1,.75)*1.15,smoothstep(.5,.68,q));s=mix(s,c1*1.5+c0*.35,smoothstep(.66,.84,q));s=mix(s,c0*1.7,smoothstep(.84,1.02,q));
  col=(s*(.7+.5*lim)+mix(c2,c1,.6)*pow(1.-lim,2.5)*1.1)*dentro;al=dentro;}
 /* línguas largas e curvas que sobem da borda: o desenho cresce para fora em duas cópias que se revezam */
 float x=max(0.,(dc-bo+.05)/(1.-bo)),f1=fract(uT*.6),f2=fract(f1+.5),w=abs(f1*2.-1.);vec3 g=pe*1.5+vec3(0.,0.,uT*.1);
 float f=mix(nz(g*(1.35-f1*.7))*.6+nz(g*(2.7-f1*1.4)+.3)*.45,nz(g*(1.35-f2*.7)+.37)*.6+nz(g*(2.7-f2*1.4)+.67)*.45,w);
 float lg=smoothstep(x*.75+.3,x*.75+.62,f)*smoothstep(1.,.45,x),hl=exp(-max(x,0.)*5.5)*.8;
 col+=(1.-dentro)*(mix(c2,c1,clamp(f*1.5-x*1.4,0.,1.))*lg*1.5+mix(c2,c1,.45)*hl*smoothstep(1.,.5,x));
 gl_FragColor=vec4(col*uK,al);}`;
const CAU_V = `uniform vec3 uC,uV;uniform float uL,uW;varying vec2 v;void main(){vec3 a=normalize(uV),cam=normalize(cameraPosition-uC),s=normalize(cross(a,cam));v=uv;
 vec3 p=uC-a*uv.y*uL+s*(uv.x-.5)*2.*uW*(1.-.35*uv.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const CAU_F = `precision highp sampler3D;
uniform sampler3D uN;uniform float uT,uK;uniform vec3 c0,c1,c2,c3;varying vec2 v;
void main(){float x=abs(v.x-.5)*2.,y=v.y,n=texture(uN,vec3(v.x*.8,y*1.1-uT*1.5,uT*.2)).r*.6+texture(uN,vec3(v.x*2.1,y*2.4-uT*2.9,.4)).r*.5;
 float w=1.-y*.75,f=smoothstep(.28+.75*y,.62+.6*y,n+(1.-x/w)*.55-.12)*smoothstep(w,w*.25,x)*smoothstep(1.,.35,y);
 vec3 c=mix(c3,c2,smoothstep(.1,.5,f));c=mix(c,c1,smoothstep(.45,.95,f*(1.2-y)));c=mix(c,c0,smoothstep(.75,1.2,f*(1.4-y*1.8)));gl_FragColor=vec4(c*f*1.5*uK,0.);}`;

/* Brasas: posição inteira no shader. Antes do estouro vêm de fora para o centro; depois saem, freiam e esfriam. */
const BRA_V = `attribute vec4 a;uniform float uE,uR,uG,uPx;uniform vec3 uC;varying float vQ,vA;
void main(){vec3 d=normalize(position);float l=.55+.45*a.y,r;vec3 p;
 if(uE<0.){float k=1.-fract(1.+uE+a.y);r=uR*(.1+.8*a.x)*k*k;p=uC+d*r;p.y=max(p.y,uG+.06);vA=smoothstep(0.,.3,1.-k)*smoothstep(0.,.12,k)*.9;vQ=1.;}
 else{float q=uE/(uR*.11+.9)/l;r=uR*(.25+1.05*a.x*a.x)*(1.-exp(-uE*3.1));p=uC+d*r+vec3(sin(a.z*40.+uE*3.),cos(a.w*31.+uE*2.4),sin(a.w*53.-uE*2.7))*uE*.22*uR*.16;p.y-=uE*uE*(1.1+a.z);p.y=max(p.y,uG+.06);vA=1.-smoothstep(.45,1.,q);vQ=1.-q;}
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(26.,uPx*uR*(.012+.02*a.w)*(.5+.5*clamp(vQ,0.,1.))/max(.4,-m.z));if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
const BRA_F = `uniform vec3 c0,c1,c2;varying float vQ,vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;vec3 c=mix(c2,c1,smoothstep(.1,.55,vQ));c=mix(c,c0,smoothstep(.7,1.,vQ));gl_FragColor=vec4(c*(exp(-r*r*5.)*1.6+exp(-r*2.5)*.4)*(1.-r)*vA,0.);}`;
/* Brilho no chão: luz da explosão e frente de choque rasgada (não é um anel certinho). */
const CHA_F = `precision highp sampler3D;
uniform sampler3D uN;uniform float uK,uF,uT,uSem;uniform vec3 c0,c1,c2;varying vec2 v;
void main(){vec2 p=v*2.-1.;float r=length(p),n=texture(uN,vec3(p*.9,uSem)).r,m=texture(uN,vec3(p*2.6,uSem+uT*.05)).r,rr=r+(n-.5)*.34;
 float luz=exp(-r*3.6)*.8*(.7+.6*m),fr=exp(-pow((rr-uF*.82)/(.035+.07*uF),2.))*smoothstep(.42,.75,m*.6+n*.5)*(1.-uF*.75);
 float al=(luz+fr*.9)*uK*smoothstep(1.,.7,r);gl_FragColor=vec4((mix(c2,c1,clamp(luz*1.6+fr*.4,0.,1.))+c0*pow(luz,3.))*al,0.);}`;
const UVV = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

/** Mod 547: quem passa `energia` no explode() estoura com o corpo de energia (energia3d.js) no lugar da nuvem em volume. */
// O arquivo principal entra com ?v= e os poderes sem: são duas cópias deste módulo. Por isso o estouro fica num lugar só, no globalThis.
const CHAVE = Symbol.for('sete-pecados.energia');
export function ligaEnergia(E) { globalThis[CHAVE] = E; }
export function createSupernova(T, scene, { vagas = 3, leve = () => false } = {}) {
  const root = new T.Group(); root.name = 'Supernova'; scene.add(root); const N = ruido3D(T), geos = [], mats = []; let time = 0;
  const G = g => (geos.push(g), g), quad = G(new T.PlaneGeometry(2, 2)), chao = G(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
  const mat = (u, v, f) => { const m = new T.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation }); mats.push(m); return m; };
  const cores = () => ({ c0: { value: new T.Vector3() }, c1: { value: new T.Vector3() }, c2: { value: new T.Vector3() }, c3: { value: new T.Vector3() } }), pinta = (u, p) => (PALETAS[p] || PALETAS.abismo).forEach((c, i) => u['c' + i].value.fromArray(c));
  const mesh = (g, m, o, pai = root) => { const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; x.visible = false; pai.add(x); return x; };
  const NB = 170, bra = G(new T.BufferGeometry()); { const p = new Float32Array(NB * 3), a = new Float32Array(NB * 4); const sorte = k => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < NB; i++) { const g = i % 23, y = clamp(2 * sorte(g) - 1 + (sorte(i + 300) - .5) * .7, -1, 1), r = Math.sqrt(1 - y * y), f = sorte(g + 60) * 6.283 + (sorte(i + 600) - .5) * 1.3; p.set([Math.cos(f) * r, y * .8 + .16, Math.sin(f) * r], i * 3); a.set([sorte(i + 900), sorte(i + 1200), sorte(i + 1500), sorte(i + 1800)], i * 4); } bra.setAttribute('position', new T.BufferAttribute(p, 3)); bra.setAttribute('a', new T.BufferAttribute(a, 4)); }
  const uVol = C => ({ uN: { value: N }, uR: { value: 1 }, uT: { value: 0 }, uCasca: { value: 0 }, uMiolo: { value: 0 }, uClarao: { value: 0 }, uDens: { value: 0 }, uRasgo: { value: 0 }, uGiro: { value: 0 }, uChao: { value: -2 }, uPassos: { value: 20 }, uSem: { value: 0 }, uC: { value: new T.Vector3() }, ...C });
  function vaga() { const C = cores(), u = uVol(C), ub = { ...C, uC: u.uC, uR: u.uR, uE: { value: -1 }, uG: { value: 0 }, uPx: { value: 600 } }, uc = { ...C, uN: u.uN, uT: u.uT, uSem: u.uSem, uK: { value: 0 }, uF: { value: 0 } };
    const vol = mesh(quad, mat(u, VOL_V, VOL_F), 15), p = new T.Points(bra, mat(ub, BRA_V, BRA_F)), ch = mesh(chao, mat(uc, UVV, CHA_F), 11); p.frustumCulled = false; p.visible = false; p.renderOrder = 16; root.add(p); ch.material.polygonOffset = true; ch.material.polygonOffsetFactor = -2;
    return { C, u, ub, uc, vol, p, ch, t: 0, dura: 0, gy: 0, on: false, mostra(v) { this.on = v; vol.visible = p.visible = ch.visible = v; } }; }
  /* ---- poeira rente ao chão (decolar, pousar): a mesma frente rasgada, em cor de pó ---- */
  const PO = Array.from({ length: 3 }, () => { const u = { c0: { value: new T.Vector3(.2, .18, .17) }, c1: { value: new T.Vector3(.34, .3, .28) }, c2: { value: new T.Vector3(.24, .21, .2) }, uN: { value: N }, uT: { value: 0 }, uSem: { value: 0 }, uK: { value: 0 }, uF: { value: 0 } }, m = mesh(chao, mat(u, UVV, CHA_F), 11); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; return { u, m, t: 9 }; }); let pv = 0;
  function poeira(x, y, z, raio = 3) { const p = PO[pv]; pv = (pv + 1) % PO.length; p.t = 0; p.u.uSem.value = (x * .31 + z * .17) % 1; p.m.position.set(x, y + .06, z); p.m.scale.setScalar(raio); p.m.visible = true; }
  const V = Array.from({ length: vagas }, vaga); let prox = 0;
  function poe(S, x, y, z, gy, raio) { S.u.uC.value.set(x, y, z); S.vol.position.set(x, y, z); S.u.uR.value = raio; S.u.uChao.value = (gy - y) / raio; S.ub.uG.value = gy; S.ch.position.set(x, gy + .05, z); S.ch.scale.setScalar(raio * 1.5); }
  /** Explosão. raio = até onde a casca chega (metros). */
  function explode({ x, y, z, gy = y - 1, raio = 6, paleta = 'abismo', dura = SUPERNOVA.dura, pronta = false, energia = null, cor = null }) {
    if (energia && globalThis[CHAVE]) { globalThis[CHAVE].estoura(x, z, { tipo: energia, cor, raio, y, base: gy }); return null; }
    let S = V.find(s => !s.on); if (!S) { S = V[prox]; prox = (prox + 1) % V.length; }
    pinta(S.C, paleta); poe(S, x, y, z, gy, raio / .84); S.t = pronta ? SUPERNOVA.implosao * .6 : 0; S.dura = dura; S.u.uGiro.value = 0; S.u.uSem.value = (x * .37 + z * .61 + prox * .23) % 1; S.mostra(true); return S; }

  /* ---- casulo: energia girando para dentro de um corpo, controlado de fora (0 a 1) ---- */
  let cas = null; const casulo = {
    poe(x, y, z, gy, raio, paleta = 'abismo') { if (!cas) cas = vaga(); pinta(cas.C, paleta); poe(cas, x, y, z, gy, raio); cas.u.uGiro.value = 1; cas.mostra(true); },
    nivel(k, t) { if (!cas || !cas.on) return; const e = suave(k); cas.u.uT.value = t; cas.u.uDens.value = .35 + 1.1 * e; cas.u.uMiolo.value = .05 + 1.2 * e * e * e * (1 + .06 * Math.sin(t * 23)); /* o corpo se vê no meio até a estrela acender */ cas.u.uClarao.value = .5 * Math.max(0, k - .86) / .14; cas.ub.uE.value = -1 + (t * 1.35 % 1); cas.uc.uK.value = .25 + .75 * e; cas.uc.uF.value = 0; },
    solta() { if (cas) cas.mostra(false); }, get ativo() { return !!(cas && cas.on); } };

  /* ---- estrela que viaja ---- */
  const estrelas = [];
  function criaEstrela(paleta = 'abismo', semente = 0) {
    const C = cores(), uE = { ...C, uN: { value: N }, uR: { value: 1 }, uT: { value: 0 }, uK: { value: 1 }, uC: { value: new T.Vector3() } }, uA = { ...C, uN: uE.uN, uT: uE.uT, uK: uE.uK, uC: uE.uC, uV: { value: new T.Vector3(0, 0, 1) }, uL: { value: 1 }, uW: { value: 1 } };
    const est = mesh(quad, mat(uE, VOL_V, EST_F), 14), cau = mesh(quad, mat(uA, CAU_V, CAU_F), 13); pinta(C, paleta); estrelas.push(() => { uE.uT.value = time + semente; });
    return {
      poe(x, y, z, raio, k = 1) { est.visible = raio > .02; est.position.set(x, y, z); uE.uC.value.set(x, y, z); uE.uR.value = raio * 2; uE.uK.value = k; },
      cauda(vx, vy, vz, comp) { cau.visible = est.visible && comp > .1; uA.uV.value.set(vx, vy, vz + 1e-5); uA.uL.value = comp; uA.uW.value = uE.uR.value * .62; },
      some() { est.visible = cau.visible = false; }, get ativa() { return est.visible; } }; }
  const estrela = criaEstrela('abismo');

  return { root, explode, poeira, casulo, estrela, criaEstrela,
    update(dt, camera, altura = 720) { time += dt; const lv = leve(), passos = lv ? 13 : 30, px = altura / (2 * Math.tan(((camera && camera.fov) || 50) * Math.PI / 360)); for (const f of estrelas) f();
      if (cas) { cas.u.uPassos.value = passos; cas.ub.uPx.value = px; }
      for (const p of PO) { if (!p.m.visible) continue; p.t += dt; const k = p.t / .75; if (k >= 1) { p.m.visible = false; continue; } p.u.uT.value = p.t * 3; p.u.uF.value = .12 + .82 * (1 - (1 - k) * (1 - k)); p.u.uK.value = 1 - suave(k); }
      for (const S of V) { if (!S.on) continue; S.t += dt; if (S.t >= S.dura) { S.mostra(false); continue; } const e = supernovaEm(S.t, S.dura), u = S.u, perto = camera ? clamp((camera.position.distanceTo(u.uC.value) / u.uR.value - .25) / 1.3, 0, 1) : 1, luz = .16 + .84 * perto; /* estourou na cara da câmera: o clarão não pode cegar quem está jogando */
        u.uPassos.value = passos; u.uT.value = S.t; u.uCasca.value = e.casca; u.uMiolo.value = e.miolo * luz; u.uClarao.value = e.clarao * luz * luz; u.uDens.value = e.densidade * (.14 + .86 * perto); u.uRasgo.value = e.rasgo; S.ub.uE.value = e.brasa; S.ub.uPx.value = px; S.uc.uK.value = e.chao * (.3 + .7 * perto); S.uc.uF.value = e.frente; } },
    stats() { return { ativas: V.filter(s => s.on).length, casulo: casulo.ativo, estrela: estrela.ativa }; },
    clear() { for (const S of V) S.mostra(false); for (const p of PO) p.m.visible = false; casulo.solta(); estrela.some(); },
    dispose() { scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); } };
}
