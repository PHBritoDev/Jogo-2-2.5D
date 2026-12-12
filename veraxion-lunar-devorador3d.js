/**
 * BISPO 4 (VÉRAXION) · ULTIMATE — O DEVORADOR LUNAR a partir do modelo Meshy (DevoradorLunarMeshy.glb).
 * Pedido do criador (12/12/2026): o bicho tem de ficar IGUAL à referência a nanquim — quadrúpede de pernas longas e
 * finas com cotovelos para fora, dorso curvado, cabeça baixa entre as patas da frente, focinho pontudo com mandíbula
 * de agulhas, olhos pequenos acesos, dois chifres enormes em meia-lua que quase fecham um círculo, com uma pequena
 * lua de anel entre as pontas, cauda longa enrolada; gravura em violeta/rosa. A referência foi limpa no Meshy (image-to-image) e
 * virou geometria (image-to-3d, sem textura); tools/glb/bake-devorador-lunar.mjs grava em COLOR_0:
 *   R parte (0 corpo, 85 chifre) · G peso da cauda · B peso da mandíbula · A peso da cabeça.
 * Sem esqueleto: tudo procedural no vertex shader (respira, cabeça acena, mandíbula abre, cauda balança) e no grupo
 * (ergue o peito para carregar, estoca no arremesso). Rosto em +Z, patas em y = 0.
 */
export const DEVORADOR_BUILD = 'devorador-meshy-3';
/** tamanho no grupo `monster` de veraxion-lunar-cosmos3d.js (escala 3,65): ~13 de altura × ~18 de comprimento (≈47 m) */
export const DEVORADOR_SCALE = 9.5, DEVORADOR_HOVER = 0;
/* pontos medidos no modelo (unidades do GLB preparado) */
const MOUTH = [-.01, .578, .665], MOON = [-.035, 1.39, .46], NECK = [0, .7, .3], HINGE = [0, .6, .5];
const EYE_L = [-.052, .648, .652], EYE_R = [.026, .65, .66]; /* a cabeça do modelo vem levemente virada (pose 3/4 da referência) */
const S = v => v.map(c => +(c * DEVORADOR_SCALE).toFixed(3));
/** pontos do enquadramento no espaço local do grupo `monster` */
export const DEVORADOR_ANCHORS = { rev1: S([.3, .95, .1]), rev2: S([.12, .82, .3]), haunt: S([0, 1, .25]), mouth: S(MOUTH), up: S([0, 1.35, .45]), eye: S(MOON) };

const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}`;

const v3 = a => `vec3(${a.map(c => c.toFixed(3)).join(',')})`;
/* giro em X em volta de um pivô, igual a Object3D.rotation.x do three (y' = y·c − z·s, z' = y·s + z·c) */
const rotX = (n, piv, ang) => `{ vec3 q=${n}-${piv}; float c=cos(${ang}),s=sin(${ang}); ${n}=${piv}+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); }`;

export const DEVORADOR_V = `attribute vec4 color; uniform float time,uBreath,uNod,uYaw,uOpen,uTail,uCharge; varying vec4 vC; varying vec3 vN,vW,vO;
void main(){ vC=color; float tail=color.g, jaw=color.b, head=color.a; vec3 p=position, n=normal;
 /* respiração: o tórax incha (nada abaixo dos joelhos se mexe) */
 float chest=(1.-head)*(1.-tail)*smoothstep(.42,.75,p.y); p+=(p-vec3(.3,.82,.05))*chest*(.018*sin(time*1.25)*uBreath+.03*uCharge);
 /* mandíbula de agulhas: gira na dobradiça e desce */
 ${rotX('p', v3(HINGE), 'jaw*uOpen*.5')} ${rotX('n', 'vec3(0.)', 'jaw*uOpen*.5')}
 /* cabeça + chifres acenam e viram em volta do pescoço (mesma ordem do grupo da cabeça no JS) */
 ${rotX('p', v3(NECK), 'head*uNod')} ${rotX('n', 'vec3(0.)', 'head*uNod')}
 { vec3 q=p-${v3(NECK)}; float a=head*uYaw, c=cos(a), s=sin(a); p=${v3(NECK)}+vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c); }
 /* cauda: onda que corre até a ponta enrolada */
 float w=tail*tail; p.z+=sin(time*1.1-tail*3.2)*.07*w*uTail; p.y+=sin(time*.8-tail*2.4)*.035*w*uTail; p.x+=cos(time*1.1-tail*3.)*.03*w*uTail;
 vO=p; vec4 wp=modelMatrix*vec4(p,1.); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*wp; }`;

export const DEVORADOR_F = `${NOISE} uniform float time,uGlow,uReveal,uCharge; uniform vec3 uKey,uRim; varying vec4 vC; varying vec3 vN,vW,vO;
void main(){ if(vW.y>uReveal) discard;
 float part=vC.r, jaw=vC.b; vec3 N=normalize(vN), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
 float ndv=clamp(dot(N,V),0.,1.), fres=pow(1.-ndv,2.1), key=clamp(dot(N,normalize(uKey))*.5+.5,0.,1.), rimL=pow(clamp(dot(N,normalize(uRim)),0.,1.),2.);
 vec3 c;
 if(part<.2){ /* corpo: gravura a nanquim — traços que seguem o corpo, cruzados nas sombras médias */
  float wv=fbm(vO.xy*6.+vO.z*4.), wv2=fbm(vO.yz*15.+7.);
  float along=dot(vO,normalize(vec3(.35,1.,.2)))*520.+wv*24.+sin(vO.x*25.+vO.z*19.)*6.;
  float hatch=smoothstep(.86,.98,sin(along)*.5+.5)*(.4+.6*wv2);
  float cross2=smoothstep(.9,1.,sin(dot(vO,vec3(1.,.25,.7))*700.+wv*14.)*.5+.5);
  float scl=smoothstep(.62,.7,fbm(vO.xz*34.+vO.y*12.));
  float dif=clamp(dot(N,normalize(uKey)),0.,1.), lit=dif*.8+pow(fres,1.15)*1.1+rimL*.8;
  /* nanquim: corpo violeta escuro com forma; traços claros onde a luz pega, cruzados nas meias-sombras */
  c=mix(vec3(.025,.01,.06),vec3(.2,.09,.42),pow(dif,1.3))+vec3(.06,.02,.12)*wv;
  float lines=hatch*smoothstep(.05,.7,lit)+cross2*.5*smoothstep(.15,.5,lit)*(1.-smoothstep(.6,.95,lit))+scl*.22*lit;
  c+=mix(vec3(.45,.2,1.),vec3(.95,.7,1.),clamp(fres*1.3,0.,1.))*lines*(.35+.6*fres);
  c+=vec3(.7,.38,1.)*pow(fres,2.4)*.65+vec3(1.,.82,1.)*pow(fres,6.)*.5;
  c+=vec3(.9,.4,1.)*jaw*uCharge*.3*(.7+.3*sin(time*9.)); /* a boca acende por dentro na carga */
 } else { /* chifres: lisos, violeta-rosa claro, anéis finos de crescimento e contorno quase branco (como no nanquim) */
  float rg=smoothstep(.6,1.,sin(vO.y*170.+fbm(vO.xz*9.)*5.)*.5+.5); float lit=pow(key,1.6)*.7+pow(fres,1.);
  c=vec3(.16,.05,.3)+vec3(.72,.4,1.)*lit*.6-vec3(.1,.05,.15)*rg*(1.-lit);
  c+=vec3(1.,.8,1.)*pow(fres,1.2)*1.1+vec3(.9,.55,1.)*pow(max(dot(reflect(-V,N),normalize(uKey)),0.),18.)*.8;
 }
 c*=1.+.45*uGlow+.2*uCharge; float grain=h1(gl_FragCoord.xy*.73+time)*.06; gl_FragColor=vec4(c+grain*vec3(.5,.3,.85),1.); }`;

const SPR_V = `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
/* olho aceso: fenda violeta-branca com halo */
const SLIT_F = `uniform float uA; varying vec2 vU; void main(){ vec2 q=vU*vec2(1.,2.4); float r=length(q); if(r>1.) discard;
 float core=exp(-pow(vU.y*6.,2.))*exp(-pow(vU.x*1.5,2.)), halo=exp(-r*r*3.)*(1.-r);
 gl_FragColor=vec4((vec3(1.,.85,1.)*core*2.2+vec3(.75,.32,1.)*halo)*uA,1.); }`;
/* núcleo na boca: brasa violeta em espiral que cresce na carga (de onde sai o golpe) */
const CORE_F = `uniform float time,uA; varying vec2 vU; void main(){ float r=length(vU); if(r>1.) discard; float a=atan(vU.y,vU.x);
 float arms=sin(a*3.-log(r+.02)*5.-time*2.6)*.5+.5, core=exp(-r*r*24.), halo=exp(-r*r*3.5)*(1.-r);
 gl_FragColor=vec4((vec3(.55,.2,1.)*arms*halo*1.4+vec3(1.,.88,1.)*core*2.4+vec3(.7,.35,1.)*halo*.4)*uA,1.); }`;
const MAW_F = `uniform float time,uOpen,uC; varying vec2 vU; void main(){ float r=length(vU); if(r>1.) discard; float deep=pow(1.-r,1.3);
 gl_FragColor=vec4(vec3(.02,0.,.05)+vec3(.6,.2,1.)*deep*(.2+1.4*uC)*(.85+.15*sin(time*9.))+vec3(1.,.85,1.)*pow(deep,5.)*uC*1.4,1.); }`;
/* a pequena lua entre os chifres: gravada, com crateras e luz própria fraca */
const MOON_V = `varying vec3 vN,vP; void main(){ vN=normalize(normalMatrix*normal); vP=position*13.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const MOON_F = `${NOISE} uniform float uA; varying vec3 vN,vP; void main(){ vec3 N=normalize(vN); float ndv=abs(N.z);
 float cr=smoothstep(.55,.62,fbm(vP.xy*3.+vP.z*2.))*.5+smoothstep(.6,.66,fbm(vP.yz*5.+3.))*.4;
 float hatch=smoothstep(.7,.95,sin(dot(vP,vec3(.4,1.,.3))*14.+fbm(vP.xz*4.)*6.)*.5+.5);
 vec3 c=mix(vec3(.5,.32,.85),vec3(.95,.86,1.),ndv)*(.75-cr*.45)+vec3(.3,.12,.6)*hatch*(1.-ndv)*.6+vec3(1.,.85,1.)*pow(1.-ndv,3.)*.8;
 gl_FragColor=vec4(c*uA,1.); }`;
const RING_F = `uniform float uA; varying vec2 vU; void main(){ float r=length(vU); if(r>1.||r<.62) discard;
 float bands=.55+.45*sin(r*60.), e=smoothstep(.62,.68,r)*(1.-smoothstep(.94,1.,r));
 gl_FragColor=vec4(mix(vec3(.55,.3,1.),vec3(1.,.85,1.),bands)*e*uA*.9,1.); }`;

/** gltf = GLTFLoader de DevoradorLunarMeshy.glb · opts {low} → { root, mat, eye, eyes, moon, play(name), update(dt,time), eyeWorld(v) } */
export function createMeshyDevorador(T, gltf, opts = {}) {
  const root = new T.Group(); root.name = 'devorador-meshy'; const pose = new T.Group(); root.add(pose);
  const u = { time: { value: 0 }, uGlow: { value: 0 }, uReveal: { value: 999 }, uBreath: { value: 1 }, uNod: { value: 0 }, uYaw: { value: 0 }, uOpen: { value: 0 }, uTail: { value: 1 }, uCharge: { value: 0 },
    uKey: { value: new T.Vector3(.4, .6, .7) }, uRim: { value: new T.Vector3(-.3, .4, -.9) } };
  const mat = new T.ShaderMaterial({ vertexShader: DEVORADOR_V, fragmentShader: DEVORADOR_F, toneMapped: false, fog: false, side: T.DoubleSide, uniforms: u });
  const body = gltf.scene; body.traverse(o => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } });
  /* o peito ergue a partir das patas de trás: o pivô da pose fica atrás do quadril */
  const PIV = -.45; pose.position.z = PIV; body.position.z = -PIV; pose.add(body);
  root.scale.setScalar(DEVORADOR_SCALE); root.position.y = DEVORADOR_HOVER;
  /* tudo que acompanha a cabeça (olhos, núcleo da boca, lua) mora em grupos que giram igual ao shader */
  const neck = new T.Group(), headG = new T.Group(), hinge = new T.Group(), jawG = new T.Group();
  body.add(neck); neck.position.set(...NECK); neck.add(headG); headG.position.set(-NECK[0], -NECK[1], -NECK[2]);
  headG.add(hinge); hinge.position.set(...HINGE); hinge.add(jawG); jawG.position.set(-HINGE[0], -HINGE[1], -HINGE[2]);
  const add = (m, par, at, ro = 3) => { m.position.set(...at); m.renderOrder = ro; m.frustumCulled = false; par.add(m); return m; };
  const plane = new T.PlaneGeometry(1, 1), Q1 = new T.Quaternion();
  const sprite = (vs, fs, uniforms) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const slitU = { uA: { value: 1 } }, slitM = sprite(SPR_V, SLIT_F, slitU);
  const eyes = [EYE_L, EYE_R].map((at, i) => { const sd = i ? 1 : -1, m = add(new T.Mesh(plane, slitM), headG, [at[0], at[1], at[2] + .03]); m.rotation.set(-.15, sd * .3, sd * .3); m.scale.set(.045, .045, 1); return m; });
  /* as órbitas são fundas (a testa as cobre): os olhos desenham por cima e somem quando a câmera passa para trás da cabeça */
  slitM.depthTest = false; let eyeBase = 1; const V1 = new T.Vector3(), V2 = new T.Vector3();
  eyes[0].onBeforeRender = (r, sc, cam) => { headG.getWorldDirection(V1);
    const dist = cam.position.distanceTo(eyes[0].getWorldPosition(V2)) || 1; V2.subVectors(cam.position, V2).divideScalar(dist);
    slitU.uA.value = eyeBase * Math.min(1, Math.max(0, (V1.dot(V2) - .1) / .35));
    const k = Math.max(.045, dist * .011 / headG.getWorldScale(V2).x); for (const e of eyes) e.scale.set(k, k, 1); }; /* de longe continuam legíveis */
  const coreU = { time: u.time, uA: { value: 0 } };
  const gap = new T.Group(); headG.add(gap); gap.position.set(...HINGE); const gapIn = new T.Group(); gap.add(gapIn); gapIn.position.set(-HINGE[0], -HINGE[1], -HINGE[2]);
  const eye = add(new T.Mesh(plane, sprite(SPR_V, CORE_F, coreU)), headG, [MOUTH[0], MOUTH[1], MOUTH[2] + .05], 4); eye.material.depthTest = false; /* entre as duas fileiras de dentes */
  /* goela: fundo escuro com brasa violeta atrás das agulhas, aparece quando a boca abre */
  const mawU = { time: u.time, uOpen: { value: 0 }, uC: { value: 0 } };
  const maw = add(new T.Mesh(new T.CircleGeometry(1, 32), new T.ShaderMaterial({ vertexShader: SPR_V, fragmentShader: MAW_F, uniforms: mawU, toneMapped: false, side: T.DoubleSide })), gapIn, [MOUTH[0], MOUTH[1] - .008, MOUTH[2] - .075], 2);
  eye.onBeforeRender = (r, s, cam) => { eye.parent.getWorldQuaternion(Q1); eye.quaternion.copy(Q1.invert()).multiply(cam.quaternion); };
  const moonU = { uA: { value: 1 } }, moon = new T.Group(); moon.position.set(...MOON); headG.add(moon);
  const ball = new T.Mesh(new T.IcosahedronGeometry(.045, opts.low ? 3 : 4), new T.ShaderMaterial({ vertexShader: MOON_V, fragmentShader: MOON_F, uniforms: moonU, toneMapped: false, fog: false })); ball.frustumCulled = false; moon.add(ball);
  const ring = new T.Mesh(plane, sprite(SPR_V, RING_F, moonU)); ring.material.side = T.DoubleSide;
  ring.scale.setScalar(.15); ring.rotation.set(-1.25, .25, .35); ring.frustumCulled = false; ring.renderOrder = 3; moon.add(ring);
  let clip = 'lunar_idle', clipT = 0, charge = 0, lean = 0, push = 0, nod = 0, open = 0;
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  return {
    root, mat, eye, eyes, moon, get clip() { return clip; },
    play(name) { if (name !== clip) { clip = name; clipT = 0; } },
    update(dt, time) {
      clipT += dt; u.time.value = time;
      const tgtCharge = clip === 'jaw_charge' ? Math.min(1, clipT / 3.2) : clip === 'launch' ? 1 : clip === 'recoil' ? Math.max(0, 1 - clipT / 1.4) : 0;
      /* carga: ergue o peito e a cabeça (olha para a Terra) e escancara a boca; arremesso: estoca a cabeça para a frente */
      const tgtLean = clip === 'jaw_charge' ? -.1 * Math.min(1, clipT / 2.5) : clip === 'launch' ? .06 : clip === 'recoil' ? -.03 : 0;
      const tgtNod = clip === 'jaw_charge' ? -.32 * Math.min(1, clipT / 2.8) : clip === 'launch' ? .12 : clip === 'recoil' ? -.08 : .04 * Math.sin(time * .55);
      const tgtOpen = clip === 'jaw_charge' ? Math.min(1, clipT / 2.2) : clip === 'launch' ? 1 : clip === 'recoil' ? Math.max(.1, 1 - clipT / 1.2) : .06 + .05 * Math.sin(time * .9);
      const fast = clip === 'launch';
      charge = damp(charge, tgtCharge, 3, dt); lean = damp(lean, tgtLean, fast ? 14 : 2.6, dt); push = damp(push, fast ? .06 : 0, fast ? 12 : 2, dt);
      nod = damp(nod, tgtNod, fast ? 16 : 2.4, dt); open = damp(open, tgtOpen, fast ? 18 : 3.5, dt);
      pose.rotation.x = lean; pose.rotation.z = Math.sin(time * .45) * .012; pose.position.y = Math.sin(time * 1.25) * .004; pose.position.z = PIV + push;
      const yaw = .07 * Math.sin(time * .37) * (1 - charge);
      u.uCharge.value = charge; u.uNod.value = nod; u.uYaw.value = yaw; u.uOpen.value = open; u.uTail.value = 1 + .8 * charge; u.uBreath.value = 1 + charge;
      neck.rotation.set(0, 0, 0); neck.rotateY(yaw); neck.rotateX(nod); hinge.rotation.x = .5 * open; gap.rotation.x = .25 * open; /* mesma ordem do shader: aceno, depois giro */
      coreU.uA.value = Math.min(1, charge * 1.4); eye.scale.setScalar(.03 + .2 * charge); maw.scale.set(.065, .008 + .045 * open, 1); eye.position.y = MOUTH[1] - .045 * open; mawU.uOpen.value = open; mawU.uC.value = charge;
      eyeBase = .8 + .7 * charge + .12 * Math.sin(time * 2.3);
      /* na revelação (o corpo nasce de baixo para cima) os enfeites só aparecem quando o corte passa por eles */
      const cut = u.uReveal.value; moon.visible = moon.getWorldPosition(V2).y < cut; eyes[0].visible = eyes[1].visible = eyes[0].getWorldPosition(V2).y < cut; eye.visible = maw.visible = eye.getWorldPosition(V2).y < cut;
      moon.rotation.y = time * .25; moonU.uA.value = .72 + .3 * charge;
    },
    eyeWorld(v) { eye.updateWorldMatrix(true, false); return eye.getWorldPosition(v); }
  };
}
