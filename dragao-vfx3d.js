/**
 * Mod 423 — VFX de GASPAR, O QUE FICOU (só desenho; dragao-boss3d.js decide tempos, posições e acertos).
 * Identidade: OURO DERRETIDO, pesado, que escorre, esfria e prende. Nada é luz pura nem fogo:
 *  • SOPRO DE LASTRO: um jorro grosso de metal líquido que sai da boca num arco de queda (curva de Bézier no vertex
 *    shader, sem alocar), com crosta escura correndo no fluxo, respingos que caem com gravidade e coroa de gotas no chão.
 *  • POÇAS: discos de borda irregular; MOLES = laranja-ouro borbulhando; ENDURECIDAS = ouro metálico com relevo, brilho
 *    especular e rachaduras que ainda guardam calor. Ao fim afundam na terra.
 *  • NÚCLEO: coração de ouro em brasa no peito com veias brancas; as poças correm até ele em filetes (partículas guiadas).
 *  • DERRAME: anel de ouro líquido que corre pelo chão (toro reconstruído no shader: raio cresce, espessura fixa).
 *  • RASANTE: a linha da cobrança marcada no chão (chevrons que enchem), poeira levantada no voo baixo.
 *  • ASA DE FOLE: leques de vento e poeira; AÇOITE: arco varrido no chão; POUSO/QUEDA: anel de poeira e lascas.
 * Mod 439 — o criador pediu FOGO de verdade ("parece nem me acertar, tudo cortado, não deixa fogo no mapa"): o sopro vira
 * OURO EM BRASA — jato aditivo de chama com centenas de línguas de fogo (partículas que saem da boca, voam até o chão,
 * escorrem e viram fumaça), as poças ardem em chamas enquanto estão moles, o herói atingido pega fogo, o BRADO solta uma
 * onda de choque e as garras deixam três riscos de luz.
 * Pools fixos, uniforms de tempo, sem luzes dinâmicas, sem alocação por quadro.
 */
const NOISE = `float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}`;
/* metal derretido: fluxo (n), crosta escura, brilho onde encara a câmera */
const MOLTEN = `vec3 molten(float n,float f,float hot){vec3 c=mix(vec3(.55,.2,.02),vec3(1.,.66,.16),smoothstep(.28,.7,n));c=mix(c,vec3(1.,.93,.62),smoothstep(.62,.85,n)*pow(f,1.4)*hot);c*=mix(.42,1.,smoothstep(.22,.4,n));return c;}`;

const BEAM_V = `uniform vec3 uA,uC,uB;uniform float uR0,uR1,uLen,uT;varying float vU,vAng;varying vec3 vW,vN;${NOISE}
void main(){float u=position.y*uLen;vec3 P=(1.-u)*(1.-u)*uA+2.*(1.-u)*u*uC+u*u*uB;vec3 D=normalize(2.*(1.-u)*(uC-uA)+2.*u*(uB-uC));
vec3 N=normalize(cross(D,abs(D.y)>.95?vec3(1,0,0):vec3(0,1,0)));vec3 Bn=cross(N,D);float a=atan(position.z,position.x);
float r=mix(uR0,uR1,pow(u,1.4))*(1.+.16*sin(u*26.-uT*17.)+.12*(vn(vec3(a*1.5,u*9.-uT*6.,uT))-.5));vec3 off=N*position.x+Bn*position.z;
vec3 w=P+off*r;vU=u;vAng=a;vW=w;vN=normalize(off);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const BEAM_F = `uniform float uT,uK;varying float vU,vAng;varying vec3 vW,vN;${NOISE}${MOLTEN}
void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(vN,V));float n=fbm(vec3(vAng*1.6,vU*16.-uT*11.,uT*.7));
vec3 c=molten(n,f,1.);c+=vec3(1.,.55,.1)*pow(1.-f,2.)*.35;gl_FragColor=vec4(c*uK,1.);}`;
const HAZE_F = `uniform float uT,uK;varying float vU,vAng;varying vec3 vW,vN;${NOISE}void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(vN,V));
float n=vn(vec3(vAng*2.,vU*10.-uT*8.,uT));float a=pow(f,1.5)*(.35+.65*n)*uK*.32;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.6,.18)*a,a);}`;

/* jato de chama (aditivo): núcleo branco-dourado que esquenta para laranja e brasa nas bordas, línguas correndo no fluxo */
const FIRE_F = `uniform float uT,uK;varying float vU,vAng;varying vec3 vW,vN;${NOISE}void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(vN,V));
float n=fbm(vec3(vAng*1.4,vU*9.-uT*14.,uT*1.3)),tong=smoothstep(.35,.75,n+f*.35-vU*.25);float a=pow(f,1.6)*tong*uK*smoothstep(0.,.04,vU)*(1.-smoothstep(.86,1.,vU));if(a<.01)discard;
vec3 c=mix(vec3(.9,.18,.02),vec3(1.,.62,.12),smoothstep(.2,.6,n*f+.25));c=mix(c,vec3(1.,.95,.7),smoothstep(.62,.9,n*f+.2-vU*.3));gl_FragColor=vec4(c*a*1.6,a);}`;
/* língua de fogo (partícula voltada para a câmera): aLife 0..1 esfria do branco ao vermelho e some; aSeed varia o recorte */
const FLAME_V = `attribute float aLife,aSeed;varying vec2 vUv;varying float vL,vS;void main(){vUv=uv;vL=aLife;vS=aSeed;vec4 c=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float sc=length(instanceMatrix[0].xyz);
float a=aSeed*6.28+aLife*2.;vec2 q=vec2(cos(a)*position.x-sin(a)*position.y,sin(a)*position.x+cos(a)*position.y);c.xy+=q*sc;gl_Position=projectionMatrix*c;}`;
const FLAME_F = `varying vec2 vUv;varying float vL,vS;${NOISE}void main(){if(vL<=0.)discard;vec2 p=vUv*2.-1.;float n=vn(vec3(p*2.6+vec2(0.,-vL*3.),vS*9.+vL*4.));float r=length(p)+n*.55-.12;
float a=smoothstep(1.,.15,r)*smoothstep(0.,.07,vL)*pow(1.-vL,1.3);if(a<.01)discard;vec3 c=mix(vec3(1.,.95,.72),vec3(1.,.66,.14),smoothstep(.0,.22,vL));c=mix(c,vec3(.95,.3,.04),smoothstep(.22,.55,vL));c=mix(c,vec3(.45,.07,.02),smoothstep(.55,.95,vL));
c*=1.+(1.-r)*.6;gl_FragColor=vec4(c*a*1.25,a);}`;
/* onda de choque do BRADO: casca que cresce, só a borda (fresnel) aparece */
const SHELL_V = 'varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const SHELL_F = `uniform float uK,uT;varying vec3 vN,vW;${NOISE}void main(){vec3 V=normalize(cameraPosition-vW);float f=1.-abs(dot(vN,V));float n=vn(vW*.6+uT*2.);float a=pow(f,3.)*(1.-uK)*(.6+.4*n)*.9;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.8,.45)*a,a);}`;
/* riscos da garra: três arcos finos que acendem e somem */
const SLASH_F = `uniform float uK;varying vec2 vUv;varying vec3 vW;void main(){float x=vUv.x;float band=fract(vUv.y*3.);float line=smoothstep(.5,.0,abs(band-.5)*2.-.55);float head=smoothstep(uK-.35,uK,x)*(1.-smoothstep(uK,uK+.04,x));
float a=line*(head+.35*step(x,uK)*(1.-uK))*(1.-uK*.6);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.55,.15),vec3(1.,.97,.85),head)*a*1.6,a);}`;

const UV = 'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const POOL_F = `uniform float uT,uAge,uMolten,uSeed,uFade,uFlow;varying vec2 vUv;varying vec3 vW;${NOISE}${MOLTEN}
float hgt(vec2 p){return fbm(vec3(p*4.2,uSeed));}
void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);float edge=(.8+.15*vn(vec3(cos(an)*1.8+uSeed,sin(an)*1.8,uSeed)))*(1.-uFlow*.85);
float m=smoothstep(edge,edge-.07,r);if(m<.01)discard;float hard=smoothstep(uMolten,uMolten+.7,uAge),warm=1.-smoothstep(uMolten,uMolten+4.,uAge);
float n=fbm(vec3(p*3.,uT*.55+uSeed)),bub=smoothstep(.72,.9,vn(vec3(p*8.,uT*1.8+uSeed)));vec3 cm=molten(n+bub*.25,1.,1.)*vec3(1.08,.82,.62)*1.25+vec3(1.,.75,.3)*bub*.5;
float e=.015,h0=hgt(p);vec3 Nn=normalize(vec3(-(hgt(p+vec2(e,0.))-h0)/e*.06,1.,-(hgt(p+vec2(0.,e))-h0)/e*.06));vec3 L=normalize(vec3(.35,.85,.25)),V=normalize(cameraPosition-vW);
float lip=smoothstep(edge-.22,edge-.04,r)*(1.-smoothstep(edge-.04,edge,r));float sp=pow(max(dot(reflect(-L,Nn),V),0.),26.);
float env=.5+.5*Nn.x*.7+.35*vn(vec3(p*2.5+vec2(Nn.x,Nn.z)*3.,uSeed));vec3 ch=vec3(.95,.76,.32)*(.28+.5*max(dot(Nn,L),0.))*(.55+.6*env)+vec3(1.,.96,.8)*sp*1.6+vec3(1.,.88,.5)*lip*.5;
float cr=abs(vn(vec3(p*6.5,uSeed*3.))-.5);ch=mix(ch,vec3(.18,.09,.02),smoothstep(.05,.0,cr)*.8);ch+=vec3(1.,.45,.05)*smoothstep(.06,.0,cr)*warm*1.2;
vec3 c=mix(cm,ch,hard);float a=m*uFade;gl_FragColor=vec4(c*mix(1.,.55,1.-uFade),a);}`;
const MARK_F = `uniform float uT,uK,uLen;varying vec2 vUv;varying vec3 vW;${NOISE}void main(){float x=abs(vUv.x-.5)*2.;float y=vUv.y;if(y>uK)discard;
float chev=smoothstep(.12,.0,abs(fract(y*uLen*.35-x*.35-uT*1.6)-.5)-.28);float side=smoothstep(.08,.0,abs(x-.9));float n=vn(vec3(vUv*vec2(4.,uLen),uT*2.));
float a=(chev*.55*(1.-x)+side*.9+(1.-x)*.12)*(.65+.35*n)*smoothstep(0.,.03,uK-y+.03);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.32,.04),vec3(1.,.78,.25),chev)*a*1.4,a);}`;
const RING_F = `uniform float uT,uK,uMode;varying vec2 vUv;varying vec3 vW;${NOISE}void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
float a;vec3 c;if(uMode<.5){float rr=.25+.7*uK;a=smoothstep(.16,0.,abs(r-rr))*(1.-uK)*(.6+.4*vn(vec3(an*5.,r*6.,uT)));c=vec3(.42,.34,.24);}
else if(uMode<1.5){float sw=fract(an/6.2832-uK*1.2);a=smoothstep(.08,0.,abs(r-.86))*smoothstep(.0,.6,sw)*(1.-smoothstep(.95,1.,sw))*(1.-uK*.6);c=mix(vec3(1.,.45,.06),vec3(1.,.85,.4),sw);}
else{a=smoothstep(.1,0.,abs(r-.88))*.55*(.6+.4*sin(uT*6.));c=vec3(1.,.6,.12);}if(a<.01)discard;gl_FragColor=vec4(c*a*(uMode<.5?1.:1.5),a);}`;
const FAN_F = `uniform float uT,uK;varying vec2 vUv;varying vec3 vW;${NOISE}void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.x,-p.y);float n=vn(vec3(an*22.,r*2.5-uT*5.,uT*.5));
float a=smoothstep(.45,.8,n)*smoothstep(.12,.35,r)*(1.-smoothstep(.75,1.,r))*(1.-smoothstep(.55,.85,abs(an)))*(1.-uK*uK)*.95;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.97,.9)*a,a);}`;
const WAVE_V = `uniform float uR,uW,uH,uT;varying vec3 vW,vN;varying float vA;${NOISE}void main(){vec2 d=normalize(position.xz+1e-5);vec2 off=position.xz-d;vec2 q=d*uR+off*uW;vec3 p=vec3(q.x,max(0.,position.y)*uH*(1.+.25*vn(vec3(d*6.,uT*3.))),q.y);
vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(off.x,position.y*2.,off.y));vA=atan(d.y,d.x);gl_Position=projectionMatrix*viewMatrix*w;}`;
const WAVE_F = `uniform float uT,uK;varying vec3 vW,vN;varying float vA;${NOISE}${MOLTEN}void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(normalize(vN),V));
float n=fbm(vec3(vA*5.,vW.y*3.-uT*4.,uT));gl_FragColor=vec4(molten(n,f,1.)*uK,1.);}`;
const CORE_V = `uniform float uT;varying vec3 vP,vN,vW;${NOISE}void main(){vec3 p=position*(1.+(vn(position*3.+uT*1.5)-.5)*.12);vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const CORE_F = `uniform float uT,uK,uCrack;varying vec3 vP,vN,vW;${NOISE}void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(normalize(vN),V));vec3 q=vP*2.4+vec3(0.,uT*.5,0.);
float n=fbm(q),cr=abs(vn(q*1.6)-.5)*2.;float vein=smoothstep(.12,.0,cr);vec3 c=mix(vec3(.6,.25,.02),vec3(1.,.72,.2),smoothstep(.3,.75,n));c=mix(c,vec3(1.,.97,.82),vein*(.6+.4*sin(uT*5.)));
c+=vec3(1.,.95,.75)*smoothstep(.2,.0,cr)*uCrack*1.5;c*=.75+.35*pow(f,1.2);gl_FragColor=vec4(c*uK*1.3,1.);}`;
const HALO_F = `uniform float uT,uK;varying vec2 vUv;varying vec3 vW;void main(){float r=length(vUv*2.-1.);float a=pow(max(0.,1.-r),2.2)*uK*(.8+.2*sin(uT*4.));if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.68,.22)*a,a);}`;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function createDragonVFX(T, scene, opt = {}) {
  const root = new T.Group(); root.name = 'DragaoVFX'; scene.add(root); const mats = [], geos = []; let time = 0, low = !!opt.low;
  const ground = opt.ground || (() => 0);
  const keep = m => (mats.push(m), m), keepG = g => (geos.push(g), g);
  const sm = (V, F, U, mode) => keep(new T.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F, transparent: mode !== 'solid', depthWrite: mode === 'solid', blending: mode === 'add' ? T.AdditiveBlending : T.NormalBlending, toneMapped: false, side: mode === 'solid' ? T.FrontSide : T.DoubleSide }));
  const uT = { value: 0 };
  const _v = new T.Vector3(), _w = new T.Vector3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _e = new T.Euler();

  /* ---------- partículas: gotas de ouro (luz) e poeira/lascas (opacas) ---------- */
  function partSet(n, mat, geo) { const im = new T.InstancedMesh(geo, mat, n); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; im.count = n;
    _m.makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, _m); root.add(im);
    return { im, n, c: 0, P: Array.from({ length: n }, () => ({ on: false, p: new T.Vector3(), v: new T.Vector3(), age: 0, life: 1, s: .1, g: 0, drag: 1, home: null, stretch: 1, floor: -1e9 })) }; }
  const drops = partSet(320, keep(new T.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false })), keepG(new T.OctahedronGeometry(1, 0)));
  // poeira: quadrados virados para a câmera com borda macia (cresce e some), lascas usam o mesmo conjunto com borda dura
  const DUST_V = `attribute float aFade;varying vec2 vUv;varying float vF;varying vec3 vC;void main(){vUv=uv;vF=aFade;vC=instanceColor;vec4 c=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float sc=length(instanceMatrix[0].xyz);c.xy+=position.xy*sc;gl_Position=projectionMatrix*c;}`;
  const DUST_F = `varying vec2 vUv;varying float vF;varying vec3 vC;${NOISE}void main(){vec2 p=vUv*2.-1.;float r=length(p);float n=vn(vec3(p*2.5,vF*3.));float a=smoothstep(1.,.25,r+n*.35)*abs(vF);if(vF<0.)a=step(r,.7)*-vF;if(a<.01)discard;gl_FragColor=vec4(vC,a*.7);}`;
  const dustG = keepG(new T.PlaneGeometry(2, 2)); dustG.setAttribute('aFade', new T.InstancedBufferAttribute(new Float32Array(160), 1));
  const dust = partSet(160, keep(new T.ShaderMaterial({ vertexShader: DUST_V, fragmentShader: DUST_F, transparent: true, depthWrite: false })), dustG); dust.soft = true;
  drops.im.renderOrder = 12; dust.im.renderOrder = 11;
  // chamas: línguas de fogo aditivas (sopro, brasas no chão, herói em chamas)
  const FN = low ? 360 : 720, flameG = keepG(new T.PlaneGeometry(2, 2));
  flameG.setAttribute('aLife', new T.InstancedBufferAttribute(new Float32Array(FN), 1)); flameG.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(FN).map(() => Math.random()), 1));
  const flames = partSet(FN, keep(new T.ShaderMaterial({ vertexShader: FLAME_V, fragmentShader: FLAME_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })), flameG);
  flames.im.renderOrder = 14; flames.im.geometry.attributes.aLife.setUsage(T.DynamicDrawUsage);
  function flame(p, v, life, size, o = {}) { const q = emit(flames, p, v, life, size, PALE, o.g ?? -2.5, o.drag ?? .97, { floor: o.floor ?? -1e9 }); q.grow = o.grow ?? 2.2; q.slide = o.slide ?? .55; q.follow = o.follow || null; return q; }
  function stepFlames(dt) {
    const L = flames.im.geometry.attributes.aLife.array; let any = false;
    for (let i = 0; i < flames.n; i++) { const q = flames.P[i]; if (!q.on) { if (L[i] !== 0) { L[i] = 0; any = true; } continue; } q.age += dt; any = true;
      if (q.age >= q.life) { q.on = false; L[i] = 0; _m.makeScale(0, 0, 0); flames.im.setMatrixAt(i, _m); continue; }
      q.v.y -= q.g * dt; q.v.multiplyScalar(Math.pow(q.drag, dt * 60)); q.p.addScaledVector(q.v, dt);
      if (q.follow) q.p.addScaledVector(q.follow, 1); // gruda no corpo que está pegando fogo
      if (q.p.y < q.floor) { q.p.y = q.floor; q.v.y = Math.abs(q.v.y) * .15 + .6; q.v.x *= q.slide; q.v.z *= q.slide; } // bate no chão e escorre
      const u = q.age / q.life, sz = q.s * (.45 + q.grow * u); L[i] = Math.max(.001, u); _m.makeScale(sz, sz, sz); _m.setPosition(q.p); flames.im.setMatrixAt(i, _m); }
    if (any) { flames.im.instanceMatrix.needsUpdate = true; flames.im.geometry.attributes.aLife.needsUpdate = true; }
  }
  const SMOKE = [.13, .1, .085];
  function emit(S, p, v, life, s, col, g = 0, drag = 1, o = {}) { const q = S.P[S.c]; S.im.instanceColor.setXYZ(S.c, col[0], col[1], col[2]); S.im.instanceColor.needsUpdate = true; S.c = (S.c + 1) % S.n;
    q.on = true; q.p.copy(p); q.v.copy(v); q.age = 0; q.life = life; q.s = s; q.g = g; q.drag = drag; q.home = o.home || null; q.stretch = o.stretch || 1; q.floor = o.floor ?? -1e9; return q; }
  const GOLD = [1, .7, .2], HOT = [1, .5, .08], PALE = [1, .9, .6], DUST = [.5, .43, .33], ROCK = [.28, .22, .16];
  function stepParts(S, dt, home) {
    let any = false;
    for (let i = 0; i < S.n; i++) { const q = S.P[i]; if (!q.on) continue; q.age += dt; any = true;
      if (q.age >= q.life) { q.on = false; _m.makeScale(0, 0, 0); S.im.setMatrixAt(i, _m); continue; }
      if (q.home && home) { _v.copy(home).sub(q.p); const d = _v.length(); if (d < .5) { q.on = false; _m.makeScale(0, 0, 0); S.im.setMatrixAt(i, _m); continue; } q.v.lerp(_v.multiplyScalar(Math.min(22, 4 + q.age * 14) / d), Math.min(1, dt * 5)); }
      else { q.v.y -= q.g * dt; q.v.multiplyScalar(Math.pow(q.drag, dt * 60)); }
      q.p.addScaledVector(q.v, dt); if (q.p.y < q.floor) { q.p.y = q.floor; q.v.set(0, 0, 0); q.g = 0; }
      const k = q.home ? 1 : 1 - q.age / q.life, sp = q.v.length(), st = 1 + Math.min(3, sp * .06) * q.stretch;
      if (S.soft) { const u = q.age / q.life, sz = q.stretch === 0 ? q.s : q.s * (1 + 2.4 * u); S.im.geometry.attributes.aFade.array[i] = q.stretch === 0 ? -(1 - u * u) : Math.min(1, u * 6) * (1 - u); _m.makeScale(sz, sz, sz); _m.setPosition(q.p); S.im.setMatrixAt(i, _m); continue; }
      if (sp > .1) _q.setFromUnitVectors(_w.set(0, 1, 0), _v.copy(q.v).divideScalar(sp)); else _q.identity();
      _s.set(q.s * k, q.s * k * st, q.s * k); _m.compose(q.p, _q, _s); S.im.setMatrixAt(i, _m); }
    if (any) { S.im.instanceMatrix.needsUpdate = true; if (S.soft) S.im.geometry.attributes.aFade.needsUpdate = true; }
  }

  /* ---------- SOPRO DE LASTRO ---------- */
  const BU = { uA: { value: new T.Vector3() }, uB: { value: new T.Vector3() }, uC: { value: new T.Vector3() }, uR0: { value: .35 }, uR1: { value: 1 }, uLen: { value: 0 }, uT, uK: { value: 1 } };
  const tubeG = keepG(new T.CylinderGeometry(1, 1, 1, low ? 8 : 12, low ? 18 : 30, true).translate(0, .5, 0));
  const beam = new T.Mesh(tubeG, sm(BEAM_V, FIRE_F, BU, 'add')), haze = new T.Mesh(tubeG, sm(BEAM_V, HAZE_F, { ...BU, uR0: { value: .55 }, uR1: { value: 1.9 } }, 'add')); beam.renderOrder = 10; // Mod 439: jato de chama (aditivo, bordas macias) — não é mais um cano sólido
  for (const m of [beam, haze]) { m.frustumCulled = false; m.visible = false; root.add(m); } haze.renderOrder = 9;
  const mouthGlow = new T.Mesh(keepG(new T.PlaneGeometry(2, 2)), sm(UV, HALO_F, { uT, uK: { value: 0 } }, 'add')); mouthGlow.visible = false; mouthGlow.renderOrder = 13; root.add(mouthGlow);
  const beamS = { len: 0, on: false, splashT: 0, crownT: 0 };

  /* ---------- FILETES do núcleo: o ouro das poças sobe em arco até o peito (mesmo tubo do sopro, fino) ---------- */
  const streams = Array.from({ length: 8 }, () => { const U = { uA: { value: new T.Vector3() }, uB: { value: new T.Vector3() }, uC: { value: new T.Vector3() }, uR0: { value: .3 }, uR1: { value: .1 }, uLen: { value: 0 }, uT, uK: { value: 1 } };
    const m = new T.Mesh(tubeG, sm(BEAM_V, BEAM_F, U, 'solid')); m.frustumCulled = false; m.visible = false; root.add(m); return { m, U }; });
  /* ---------- POÇAS ---------- */
  const poolG = keepG(new T.CircleGeometry(1, low ? 28 : 44).rotateX(-Math.PI / 2));
  const POOLN = 24, poolMs = Array.from({ length: POOLN }, (_, i) => { const U = { uT, uAge: { value: 0 }, uMolten: { value: 1.6 }, uSeed: { value: i * 1.73 }, uFade: { value: 1 }, uFlow: { value: 0 } };
    const m = new T.Mesh(poolG, sm(UV, POOL_F, U, 'blend')); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.renderOrder = 3; m.visible = false; root.add(m); return { m, U, id: -1, seen: false }; });

  /* ---------- MARCA DO RASANTE (fita deitada que acompanha o terreno) ---------- */
  const MSEG = 40, markG = keepG(new T.PlaneGeometry(1, 1, 1, MSEG)); const MU = { uT, uK: { value: 0 }, uLen: { value: 30 } };
  const mark = new T.Mesh(markG, sm(UV, MARK_F, MU, 'add')); mark.frustumCulled = false; mark.visible = false; mark.renderOrder = 5; root.add(mark); let markKey = '';
  function layMark(line, w) { const [ax, az, bx, bz] = line, L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, px = -dz * w, pz = dx * w, pos = markG.attributes.position;
    for (let i = 0; i < pos.count; i++) { const uv = markG.attributes.uv; const u = uv.getX(i), v = uv.getY(i), cx = ax + dx * L * v, cz = az + dz * L * v, x = cx + px * (u - .5) * 2, z = cz + pz * (u - .5) * 2; pos.setXYZ(i, x, ground(x, z) + .07, z); }
    pos.needsUpdate = true; markG.computeBoundingSphere(); MU.uLen.value = L; }

  /* ---------- anéis no chão (poeira, açoite, aviso) e leques de vento ---------- */
  const flat = keepG(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
  const rings = Array.from({ length: 6 }, () => { const U = { uT, uK: { value: 0 }, uMode: { value: 0 } }; const m = new T.Mesh(flat, sm(UV, RING_F, U, 'blend')); m.visible = false; m.renderOrder = 4; root.add(m); return { m, U, t: 0, dur: 1, r0: 1, r1: 4, on: false, follow: false }; });
  let rc = 0;
  function ring(x, z, r0, r1, dur, mode = 0, add = false) { const R = rings[rc++ % rings.length]; R.m.material.blending = add ? T.AdditiveBlending : T.NormalBlending; R.U.uMode.value = mode; R.on = true; R.t = 0; R.dur = dur; R.r0 = r0; R.r1 = r1; R.m.position.set(x, ground(x, z) + .09, z); R.m.visible = true; return R; }
  const fanG = keepG(new T.RingGeometry(.15, 1, 18, 1, -0.85 - Math.PI / 2, 1.7).rotateX(-Math.PI / 2));
  const fans = Array.from({ length: 3 }, () => { const U = { uT, uK: { value: 0 } }; const m = new T.Mesh(fanG, sm(UV, FAN_F, U, 'add')); m.visible = false; m.renderOrder = 6; root.add(m); return { m, U, t: 0, on: false, range: 16 }; });
  let fc = 0;

  /* ---------- BRADO (onda de choque) e GARRAS (riscos) ---------- */
  const shellG = keepG(new T.SphereGeometry(1, low ? 18 : 28, low ? 12 : 18));
  const shells = Array.from({ length: 2 }, () => { const U = { uK: { value: 0 }, uT }; const m = new T.Mesh(shellG, sm(SHELL_V, SHELL_F, U, 'add')); m.visible = false; m.renderOrder = 15; root.add(m); return { m, U, t: 0, on: false, r: 15, follow: null }; });
  let shc = 0;
  const slashG = keepG(new T.RingGeometry(2.2, 3.6, 24, 3, -1.1, 2.2));
  const slashes = Array.from({ length: 3 }, () => { const U = { uK: { value: 0 } }; const m = new T.Mesh(slashG, sm(UV, SLASH_F, U, 'add')); m.visible = false; m.renderOrder = 15; root.add(m); return { m, U, t: 0, on: false }; });
  let slc = 0;

  /* ---------- DERRAME (anéis de ouro) ---------- */
  const waveG = keepG(new T.TorusGeometry(1, .5, 8, low ? 64 : 110).rotateX(-Math.PI / 2));
  const waves = Array.from({ length: 3 }, () => { const U = { uT, uR: { value: 1 }, uW: { value: 1.4 }, uH: { value: .75 }, uK: { value: 1 } }; const m = new T.Mesh(waveG, sm(WAVE_V, WAVE_F, U, 'solid')); m.visible = false; m.frustumCulled = false; root.add(m); return { m, U }; });

  /* ---------- NÚCLEO ---------- */
  const CU = { uT, uK: { value: 0 }, uCrack: { value: 0 } };
  const core = new T.Mesh(keepG(new T.IcosahedronGeometry(1, low ? 2 : 3)), sm(CORE_V, CORE_F, CU, 'solid')); core.visible = false; root.add(core);
  const HU = { uT, uK: { value: 0 } }, halo = new T.Mesh(keepG(new T.PlaneGeometry(2, 2)), sm(UV, HALO_F, HU, 'add')); halo.visible = false; halo.renderOrder = 13; root.add(halo);
  let coreK = 0, coreCrack = 0;

  /* ---------- prisão no ouro (crosta nos pés) ---------- */
  const shackle = new T.Mesh(keepG(new T.CylinderGeometry(.55, .7, .5, 14, 1, true).translate(0, .22, 0)), poolMs[0].m.material.clone());
  shackle.material.uniforms = { uT, uAge: { value: 9 }, uMolten: { value: 0 }, uSeed: { value: 7.7 }, uFade: { value: 1 }, uFlow: { value: 0 } }; shackle.visible = false; root.add(shackle); let shackleT = 0;

  const st = { rumbleT: 0, dripT: 0, low: () => low, fAcc: 0, sAcc: 0, pAcc: 0, hAcc: 0, smAcc: 0 };
  const _f = new T.Vector3(), _t = new T.Vector3();

  /* ---------------- eventos da lógica ---------------- */
  function event(e, s, info = {}) {
    const g = (x, z) => ground(x, z);
    switch (e.type) {
      case 'landSlam': ring(e.x, e.z, 1, e.r * 1.7, 1.1); burstDust(e.x, e.z, low ? 14 : 30, 7); break;
      case 'takeoff': ring(e.x, e.z, 2, 9, 1.2); burstDust(e.x, e.z, low ? 10 : 22, 9); break;
      case 'crash': ring(e.x, e.z, 1.5, 11, 1.4); burstDust(e.x, e.z, low ? 16 : 36, 9); for (let i = 0; i < (low ? 8 : 20); i++) { _v.set(Math.random() - .5, .8 + Math.random(), Math.random() - .5).multiplyScalar(5 + Math.random() * 5); emit(dust, _w.set(e.x, g(e.x, e.z) + .3, e.z), _v, 1.4, .18 + Math.random() * .2, ROCK, 18, .99, { floor: g(e.x, e.z) + .1, stretch: 0 }); }
        if (e.death || e.core) for (let i = 0; i < (low ? 16 : 40); i++) { _v.set(Math.random() - .5, .7 + Math.random(), Math.random() - .5).multiplyScalar(6 + Math.random() * 6); emit(drops, _w.set(e.x, g(e.x, e.z) + 2, e.z), _v, 1.2 + Math.random() * .6, .12 + Math.random() * .1, Math.random() < .5 ? GOLD : HOT, 16, .99, { floor: g(e.x, e.z) + .05 }); } break;
      case 'gustBeat': { const F = fans[fc++ % fans.length]; F.on = true; F.t = 0; F.range = 16; F.m.position.set(s.x, g(s.x, s.z) + .15, s.z); F.m.rotation.y = s.yaw; F.m.visible = true;
        for (let i = 0; i < (low ? 10 : 26); i++) { const a = s.yaw + (Math.random() - .5) * 1.6, r = 3 + Math.random() * 10; const x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; _v.set(Math.sin(a) * 12, 1 + Math.random() * 2, Math.cos(a) * 12); emit(dust, _w.set(x, g(x, z) + .5, z), _v, 1.1, .6 + Math.random() * .5, DUST, 1, .95); } break; }
      case 'strafeDive': break;
      case 'roar': { for (let k = 0; k < 2; k++) { const S = shells[shc++ % shells.length]; S.on = true; S.t = -k * .18; S.r = e.r * (1 - k * .25); S.follow = info.chest || null; S.m.visible = false; }
        ring(e.x, e.z, 2, e.r * 1.1, 1.1); burstDust(e.x, e.z, low ? 12 : 28, 10); break; }
      case 'clawSwipe': { const S = slashes[slc++ % slashes.length], fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), px = s.x + fx * 3.2, pz = s.z + fz * 3.2;
        S.on = true; S.t = 0; S.m.visible = true; S.m.position.set(px, g(px, pz) + 1.6 + s.alt, pz); S.m.rotation.set(0, 0, 0); S.m.rotateY(s.yaw); S.m.rotateZ((e.side || 1) * .9); S.m.rotateX(-.25); break; }
      case 'heroGrab': if (info.hero) burstDust(info.hero.x, info.hero.z, low ? 8 : 18, 6); break;
      case 'heroThrow': break;
      case 'coreOpen': coreCrack = 0; ring(s.x, s.z, 4, 14, 1.6, 2, true); break;
      case 'coreBreak': coreCrack = 1; if (info.chest) for (let i = 0; i < (low ? 24 : 60); i++) { _v.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(6 + Math.random() * 10); emit(drops, info.chest, _v, .8 + Math.random() * .7, .1 + Math.random() * .12, Math.random() < .4 ? PALE : GOLD, 9, .97); } break;
      case 'coreWave': for (let i = 0; i < (low ? 12 : 30); i++) { const a = Math.random() * Math.PI * 2; _v.set(Math.sin(a) * 9, 3 + Math.random() * 3, Math.cos(a) * 9); emit(drops, _w.set(s.x, g(s.x, s.z) + .6, s.z), _v, .9, .14, HOT, 14, .99, { floor: g(s.x, s.z) }); } break;
      case 'wingDown': break;
      case 'death': for (let i = 0; i < (low ? 20 : 50); i++) { const x = s.x + (Math.random() - .5) * 8, z = s.z + (Math.random() - .5) * 8; _v.set(0, -2 - Math.random() * 3, 0); emit(drops, _w.set(x, g(x, z) + 3 + Math.random() * 4, z), _v, 1.6, .1 + Math.random() * .08, GOLD, 12, 1, { floor: g(x, z) + .03 }); } break;
    }
  }
  function burstDust(x, z, n, sp) { const gy = ground(x, z); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; _v.set(Math.sin(a) * sp * (.6 + Math.random() * .6), .6 + Math.random() * 2, Math.cos(a) * sp * (.6 + Math.random() * .6)); emit(dust, _w.set(x + Math.sin(a) * 2, gy + .3, z + Math.cos(a) * 2), _v, 1.2 + Math.random() * .8, .8 + Math.random() * .8, DUST, .6, .94); } }
  function rootAt(x, y, z, t) { shackle.position.set(x, y, z); shackle.visible = true; shackleT = t; shackle.scale.set(1, 0, 1); for (let i = 0; i < 8; i++) { _v.set(Math.random() - .5, 1.5 + Math.random() * 2, Math.random() - .5); emit(drops, _w.set(x, y + .2, z), _v, .6, .07, GOLD, 9, 1, { floor: y }); } }
  function rootBreak() { if (!shackle.visible) return; shackleT = 0; for (let i = 0; i < 10; i++) { _v.set(Math.random() - .5, 1 + Math.random() * 2, Math.random() - .5).multiplyScalar(3); emit(dust, _w.copy(shackle.position).add(_v.clone().setY(.3).normalize().multiplyScalar(.5)), _v, .7, .08 + Math.random() * .06, [.75, .55, .16], 12, .99, { floor: shackle.position.y, stretch: 0 }); } shackle.visible = false; }

  /* ---------------- quadro ---------------- */
  /** s = estado da lógica; info = { mouth: Vector3, chest: Vector3, camera } (mundo). */
  function update(dt, s, info = {}) {
    time += dt; uT.value = time; const cam = info.camera;
    // ----- sopro
    const B = s && s.beam, wind = s && s.act && s.act.type === 'breath' && s.act.t < 1.15 && !s.dead;
    if (B && info.mouth) {
      beamS.len = Math.min(1, beamS.len + dt * 3.2); const A = info.mouth, gx = B.to[0], gz = B.to[1], gy = ground(gx, gz) + .1;
      BU.uA.value.copy(A); BU.uB.value.set(gx, gy, gz); const hx = gx - A.x, hz = gz - A.z; BU.uC.value.set(A.x + hx * .55, A.y - (A.y - gy) * .05, A.z + hz * .55);
      const bw = Number(B.width) || 2.4; BU.uR1.value = bw * .38; BU.uLen.value = beamS.len; beam.visible = haze.visible = true;
      // respingos e coroa onde o jorro bate (só quando já chegou ao chão)
      if (beamS.len >= 1) { beamS.splashT -= dt; if (beamS.splashT <= 0) { beamS.splashT = low ? .06 : .03; for (let i = 0; i < (low ? 2 : 4); i++) { const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 4; _v.set(Math.sin(a) * sp, 3 + Math.random() * 4, Math.cos(a) * sp); emit(drops, _w.set(gx, gy + .2, gz), _v, .7 + Math.random() * .4, .07 + Math.random() * .07, Math.random() < .3 ? PALE : GOLD, 16, .99, { floor: gy - .05 }); } }
        beamS.crownT -= dt; if (beamS.crownT <= 0) { beamS.crownT = .5; ring(gx, gz, .6, 3, .55, 1, true); } }
      // línguas de fogo: saem da boca em leque, voam até o chão seguindo o jato, escorrem e sobem em brasa
      st.fAcc += dt * (low ? 95 : 190); const wd = bw * .45;
      while (st.fAcc >= 1) { st.fAcc -= 1; const tof = .38 + Math.random() * .16, a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * wd;
        const tx = gx + Math.cos(a) * r, tz = gz + Math.sin(a) * r, ty = ground(tx, tz) + .15, gr = 7;
        _f.copy(A).add(_t.set((Math.random() - .5) * .3, (Math.random() - .5) * .3, (Math.random() - .5) * .3));
        _v.set((tx - _f.x) / tof, (ty - _f.y) / tof + gr * tof * .5, (tz - _f.z) / tof);
        flame(_f, _v, tof + .3 + Math.random() * .35, .3 + Math.random() * .28, { g: gr, drag: .995, floor: ty, slide: .5, grow: 2.6 }); }
      if (beamS.len >= 1) { st.sAcc += dt * (low ? 14 : 28); while (st.sAcc >= 1) { st.sAcc -= 1; const a = Math.random() * Math.PI * 2; _v.set(Math.cos(a) * 1.6, 2.2 + Math.random() * 2.4, Math.sin(a) * 1.6); flame(_w.set(gx + Math.cos(a) * .8, gy + .2, gz + Math.sin(a) * .8), _v, .6 + Math.random() * .3, .4 + Math.random() * .3, { g: -2.5, grow: 2 }); }
        st.smAcc += dt * (low ? 3 : 7); while (st.smAcc >= 1) { st.smAcc -= 1; _v.set((Math.random() - .5) * 1.5, 2 + Math.random() * 1.5, (Math.random() - .5) * 1.5); emit(dust, _w.set(gx, gy + 1.2, gz), _v, 1.8, .9 + Math.random() * .6, SMOKE, -.6, .985); } }
    } else { beamS.len = Math.max(0, beamS.len - dt * 6); if (beamS.len <= 0) beam.visible = haze.visible = false; else BU.uLen.value = beamS.len; }
    // carga do sopro e do brado: brasas escapando entre os dentes
    if (wind && info.mouth) { st.fAcc += dt * (low ? 10 : 22); while (st.fAcc >= 1) { st.fAcc -= 1; _v.set((Math.random() - .5) * .8, .6 + Math.random() * .8, (Math.random() - .5) * .8); flame(info.mouth, _v, .5 + Math.random() * .3, .12 + Math.random() * .1, { g: -1.5, grow: 1.6 }); } }
    // herói em chamas (a lógica conta o tempo; o dash apaga)
    if (s && s.burn > 0 && info.hero) { st.hAcc += dt * (low ? 14 : 30); while (st.hAcc >= 1) { st.hAcc -= 1; const a = Math.random() * Math.PI * 2, r = .15 + Math.random() * .25;
      _v.set(Math.cos(a) * .3, 1.4 + Math.random() * 1.2, Math.sin(a) * .3); flame(_w.set(info.hero.x + Math.cos(a) * r, info.hero.y + .15 + Math.random() * 1.3, info.hero.z + Math.sin(a) * r), _v, .4 + Math.random() * .3, .16 + Math.random() * .14, { g: -2, grow: 1.8 }); } }
    // brilho e gotejar na boca (carga do sopro, e sempre um pouco quando ferido)
    if (info.mouth && s && !s.dead) { const k = wind ? Math.min(1, s.act.t / 1.15) : B ? .7 : 0;
      if (k > 0.01) { mouthGlow.visible = true; mouthGlow.position.copy(info.mouth); if (cam) mouthGlow.quaternion.copy(cam.quaternion); mouthGlow.scale.setScalar(.6 + k * 1.4); mouthGlow.material.uniforms.uK.value = k; } else mouthGlow.visible = false;
      st.dripT -= dt; const rate = wind ? .05 : (s.hp / s.maxHp < .66 ? .45 : 1.2); if (st.dripT <= 0) { st.dripT = rate * (.6 + Math.random() * .8); _v.set((Math.random() - .5) * .4, -.5, (Math.random() - .5) * .4); emit(drops, info.mouth, _v, 1.4, .07 + Math.random() * .05, GOLD, 14, 1, { floor: ground(info.mouth.x, info.mouth.z) + .02 }); }
    } else mouthGlow.visible = false;
    // ----- poças (casam por id com a lógica)
    const pools = s ? s.pools : [];
    for (const P of poolMs) P.seen = false;
    for (const p of pools) { let P = poolMs.find(q => q.id === p.id); if (!P) { P = poolMs.find(q => q.id === -1 || !q.m.visible); if (!P) continue; P.id = p.id; P.U.uSeed.value = (p.id * 1.73) % 50; }
      P.seen = true; P.m.visible = true; P.m.position.set(p.x, ground(p.x, p.z) + .06, p.z); P.m.scale.setScalar(p.r * 1.12);
      P.U.uAge.value = p.age; P.U.uMolten.value = info.molten || 4.5;
      if (p.age < (info.molten || 4.5) && !(p.flow > 0)) { const k = 1 - p.age / (info.molten || 4.5); st.pAcc += dt * (low ? 4 : 9) * (.4 + k); while (st.pAcc >= 1) { st.pAcc -= 1; const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * p.r * .8; _v.set((Math.random() - .5) * .6, 1.8 + Math.random() * 1.6 * (.5 + k), (Math.random() - .5) * .6); flame(_w.set(p.x + Math.cos(a) * r, ground(p.x, p.z) + .1, p.z + Math.sin(a) * r), _v, .5 + Math.random() * .45, (.3 + Math.random() * .3) * (.6 + k * .6), { g: -2.2, grow: 1.9 }); } } P.U.uFlow.value = p.flow || 0; P.U.uFade.value = clamp((p.life - p.age) / 2.5, 0, 1) * (1 - (p.flow || 0) * .3);
      if (p.flow > 0 && info.chest && Math.random() < (low ? .08 : .18)) { const a = Math.random() * Math.PI * 2, r = Math.random() * p.r * (1 - p.flow); emit(drops, _w.set(p.x + Math.sin(a) * r, ground(p.x, p.z) + .15, p.z + Math.cos(a) * r), _v.set(0, 3 + Math.random() * 2, 0), 3, .07 + Math.random() * .04, Math.random() < .5 ? HOT : GOLD, 0, 1, { home: true, stretch: 3 }); } }
    for (const P of poolMs) if (!P.seen) { P.m.visible = false; P.id = -1; }
    let si = 0; if (info.chest) for (const p of pools) { if (!(p.flow > 0) || si >= streams.length) continue; const S = streams[si++], gy = ground(p.x, p.z) + .1, A = S.U.uA.value.set(p.x, gy, p.z), B = S.U.uB.value.copy(info.chest);
      S.U.uC.value.set((A.x + B.x) / 2, Math.max(A.y, B.y) + 3.5, (A.z + B.z) / 2); S.U.uLen.value = Math.min(1, p.flow * 3); S.U.uR0.value = .38 * (1 - p.flow * .7); S.U.uR1.value = .12; S.m.visible = true; }
    for (; si < streams.length; si++) streams[si].m.visible = false;
    // ----- marca do rasante
    if (s && s.mark) { const key = s.mark.line.join(','); if (key !== markKey) { markKey = key; layMark(s.mark.line, 1.5); } MU.uK.value = s.mark.k; mark.visible = true; } else { mark.visible = false; markKey = ''; }
    // poeira do voo rasante (barriga perto do chão)
    if (s && s.act && s.act.type === 'strafe' && s.act.phase === 'dive' && Math.random() < (low ? .5 : 1)) { for (let i = 0; i < (low ? 1 : 3); i++) { const a = s.yaw + Math.PI + (Math.random() - .5) * 1.4, x = s.x + Math.sin(a) * 2, z = s.z + Math.cos(a) * 2; _v.set(Math.sin(a) * 5 + (Math.random() - .5) * 4, 1 + Math.random() * 2, Math.cos(a) * 5 + (Math.random() - .5) * 4); emit(dust, _w.set(x, ground(x, z) + .4, z), _v, 1.1, .7 + Math.random() * .6, DUST, .4, .95); } }
    // ----- açoite (arco varrido sob ele)
    if (s && s.lashOn) { let R = rings.find(q => q.follow && q.on); if (!R) { R = ring(s.x, s.z, s.lashOn.r, s.lashOn.r, .7, 1, true); R.follow = true; } R.m.position.set(s.x, ground(s.x, s.z) + .1, s.z); R.U.uK.value = s.lashOn.k; R.m.scale.setScalar(s.lashOn.r); R.t = 0; }
    else for (const R of rings) if (R.follow) { R.follow = false; R.on = false; R.m.visible = false; }
    for (const R of rings) { if (!R.on || R.follow) continue; R.t += dt; const k = R.t / R.dur; if (k >= 1) { R.on = false; R.m.visible = false; continue; } R.U.uK.value = R.U.uMode.value === 1 ? k : k; R.m.scale.setScalar(R.r0 + (R.r1 - R.r0) * (1 - Math.pow(1 - k, 2))); }
    for (const S of shells) { if (!S.on) continue; S.t += dt; const k = S.t / .7; if (k < 0) continue; if (k >= 1) { S.on = false; S.m.visible = false; continue; }
      S.m.visible = true; if (S.follow) S.m.position.copy(S.follow); S.m.scale.setScalar(1.5 + S.r * (1 - Math.pow(1 - k, 2.2))); S.U.uK.value = k; }
    for (const S of slashes) { if (!S.on) continue; S.t += dt; const k = S.t / .3; if (k >= 1) { S.on = false; S.m.visible = false; continue; } S.U.uK.value = k; }
    for (const F of fans) { if (!F.on) continue; F.t += dt; const k = F.t / .7; if (k >= 1) { F.on = false; F.m.visible = false; continue; } F.U.uK.value = k; F.m.scale.setScalar(2 + F.range * k); }
    // ----- derrame
    const W = s ? s.wave : []; waves.forEach((w, i) => { const q = W[i]; if (q && q.r > 0 && s) { w.m.visible = true; w.m.position.set(s.x, ground(s.x, s.z) - .05, s.z); w.U.uR.value = q.r; w.U.uW.value = 1.4; w.U.uH.value = .75; w.U.uK.value = 1; } else w.m.visible = false; });
    // ----- núcleo
    const open = !!(s && s.coreOpen) || (s && s.act && s.act.type === 'downed' && s.act.core);
    coreK += ((open ? 1 : 0) - coreK) * Math.min(1, dt * (open ? 2.5 : 4)); CU.uK.value = coreK; CU.uCrack.value = coreCrack; HU.uK.value = coreK * (s && s.coreOpen ? 1 : .5);
    if (coreK > .02 && info.chest) { core.visible = halo.visible = true; core.position.copy(info.chest); const sc = (info.coreScale || 1.1) * (.85 + .15 * Math.sin(time * 6)) * coreK; core.scale.setScalar(sc);
      halo.position.copy(info.chest); if (cam) halo.quaternion.copy(cam.quaternion); halo.scale.setScalar(sc * 3.2); } else core.visible = halo.visible = false;
    if (!open) coreCrack = Math.max(0, coreCrack - dt * .3);
    // ----- prisão
    if (shackle.visible) { shackleT -= dt; shackle.scale.y = Math.min(1, shackle.scale.y + dt * 8); if (shackleT <= 0) rootBreak(); }
    stepParts(drops, dt, info.chest); stepParts(dust, dt, null); stepFlames(dt);
  }
  function setLow(v) { low = !!v; }
  function clear() { for (const S of streams) S.m.visible = false; beam.visible = haze.visible = mark.visible = core.visible = halo.visible = mouthGlow.visible = shackle.visible = false; for (const P of poolMs) { P.m.visible = false; P.id = -1; } for (const w of waves) w.m.visible = false; for (const R of rings) { R.on = false; R.m.visible = false; } for (const F of fans) { F.on = false; F.m.visible = false; }
    for (const S of shells) { S.on = false; S.m.visible = false; } for (const S of slashes) { S.on = false; S.m.visible = false; }
    for (const S of [drops, dust, flames]) { for (let i = 0; i < S.n; i++) { S.P[i].on = false; _m.makeScale(0, 0, 0); S.im.setMatrixAt(i, _m); } S.im.instanceMatrix.needsUpdate = true; } }
  function dispose() { clear(); scene.remove(root); for (const m of mats) m.dispose(); for (const g of geos) g.dispose(); }
  return { root, update, event, rootAt, rootBreak, setLow, clear, dispose, _parts: { drops, dust }, get busy() { return beam.visible || core.visible; } };
}
