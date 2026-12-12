/**
 * BISPO 4 (VÉRAXION) · ULTIMATE — O DEVORADOR LUNAR a partir do modelo Meshy (DevoradorLunarMeshy.glb).
 * Pedido do criador (12/12/2026): o bicho tem de ficar igual à folha de conceito (frente/costas/lados, cabeça, anel
 * cósmico, tentáculos, olho cósmico, escala 30 m+, paleta preto → violeta → lilás). O GLB foi gerado no Meshy e
 * preparado por tools/glb/bake-devorador-lunar.mjs (COLOR_0: R parte, G peso de tentáculo, B fase, A altura).
 * Sem esqueleto: tudo procedural, no vertex shader (tentáculos ondulam, abrem na carga, anel gira) e no grupo
 * (flutua, empina para carregar, investe no arremesso). Estilo de gravura: corpo quase preto, traços violeta que só
 * acendem onde a luz/borda pega, contorno lilás forte, chifres com anéis de crescimento, anel e olho emissivos.
 */
export const DEVORADOR_BUILD = 'devorador-meshy-1';
/** pontos do enquadramento no espaço local do grupo `monster` de veraxion-lunar-cosmos3d.js (escala 3,65) */
export const DEVORADOR_SCALE = 4.74, DEVORADOR_HOVER = 5.0;
export const DEVORADOR_ANCHORS = { rev1: [0, 6.4, .4], rev2: [0, 6.7, 1.3], haunt: [0, 6.6, 0], mouth: [0, 6.9, 1.6], up: [0, 9.6, 1.2], eye: [0, 6.9, 1.5] };

const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}`;

export const DEVORADOR_V = `attribute vec4 color; uniform float time,uSway,uCharge,uRingSpin; varying vec4 vC; varying vec3 vN,vW,vO;
void main(){ vC=color; float part=color.r, tent=color.g, ph=color.b*6.2832; vec3 p=position, n=normal;
 float w=pow(tent,1.45);
 /* tentáculos: onda que desce até a ponta, cada um na sua fase; na carga abrem para fora */
 p.x+=sin(time*1.15+ph*2.+tent*5.2)*.085*w*uSway; p.z+=cos(time*.93+ph*3.+tent*4.4)*.085*w*uSway; p.y+=sin(time*1.4+ph*2.)*.025*w*uSway;
 vec2 rd=p.xz/max(length(p.xz),1e-3); p.xz+=rd*w*.2*uCharge; p.y+=w*.06*uCharge;
 /* chifres: as pontas respiram e abrem na carga */
 float horn=step(.2,part)*step(part,.5); p.x+=sign(p.x)*horn*smoothstep(.5,.95,p.y)*(.025*sin(time*.7)+.07*uCharge);
 /* anel cósmico gira em volta do tronco */
 float ring=step(.5,part); float a=time*uRingSpin*ring, ca=cos(a), sa=sin(a); p.xz=mat2(ca,-sa,sa,ca)*p.xz; n.xz=mat2(ca,-sa,sa,ca)*n.xz;
 vO=p; vec4 wp=modelMatrix*vec4(p,1.); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*wp; }`;

export const DEVORADOR_F = `${NOISE} uniform float time,uGlow,uReveal,uCharge; uniform vec3 uKey,uRim; varying vec4 vC; varying vec3 vN,vW,vO;
void main(){ if(vW.y>uReveal) discard;
 float part=vC.r, tent=vC.g, hgt=vC.a; vec3 N=normalize(vN), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
 float ndv=clamp(dot(N,V),0.,1.), fres=pow(1.-ndv,2.1), key=clamp(dot(N,normalize(uKey))*.5+.5,0.,1.), rimL=pow(clamp(dot(N,normalize(uRim)),0.,1.),2.);
 vec3 c;
 if(part<.2){ /* corpo e tentáculos: gravura — traços que seguem o comprimento, cruzados só nas sombras médias */
  float wv=fbm(vO.xy*5.+vO.z*3.), wv2=fbm(vO.yz*13.+7.);
  float along=dot(vO,normalize(vec3(.25,1.,.15)))*430.+wv*26.+sin(vO.x*21.+vO.z*17.)*7.;
  float hatch=smoothstep(.74,.97,sin(along)*.5+.5)*(.45+.55*wv2);
  float cross2=smoothstep(.84,1.,sin(dot(vO,vec3(1.,.2,.6))*560.+wv*14.)*.5+.5)*.6;
  float crack=smoothstep(.66,.72,fbm(vO.xz*22.+vO.y*9.));
  float lit=pow(key,2.)*.8+pow(fres,1.15)*1.25+rimL*.9;
  float lines=(hatch*.95+cross2*.35*smoothstep(.2,.6,lit)*(1.-smoothstep(.75,1.,lit)))*smoothstep(.1,.85,lit)+crack*.35*lit;
  c=vec3(.012,.005,.035)+vec3(.10,.04,.28)*pow(key,2.)*.45;
  c+=mix(vec3(.34,.15,1.),vec3(.88,.7,1.),clamp(fres*1.3,0.,1.))*lines*(.6+.9*fres)*1.25;
  c+=vec3(.62,.36,1.)*pow(fres,2.2)*.75+vec3(.95,.8,1.)*pow(fres,6.)*.6;
  c+=vec3(.55,.3,1.)*smoothstep(.85,1.,tent)*(.25+.5*uCharge); /* pontas dos tentáculos acendem */
 } else if(part<.5){ /* chifres: escuros, anéis de crescimento, contorno lilás quase branco como no conceito */
  float rg=smoothstep(.55,1.,sin(hgt*260.+fbm(vO.xz*8.)*4.)*.5+.5); float lit=pow(key,2.)*.55+pow(fres,1.);
  c=vec3(.05,.02,.11)+vec3(.45,.26,.9)*lit*.55+vec3(.7,.45,1.)*rg*.16*lit;
  c+=vec3(1.,.82,1.)*pow(fres,1.05)*1.3+vec3(.95,.8,1.)*smoothstep(.9,1.,hgt)*.7;
 } else { /* anel cósmico: luz própria */
  c=mix(vec3(.42,.2,1.),vec3(.96,.86,1.),pow(ndv,2.2))*(1.05+.2*sin(time*3.+vO.x*9.));
 }
 c*=1.+.45*uGlow+.25*uCharge; float grain=h1(gl_FragCoord.xy*.73+time)*.07; gl_FragColor=vec4(c+grain*vec3(.5,.3,.85),1.); }`;

/* olho cósmico: espiral de galáxia que nasce no rosto e cresce na carga */
const EYE_V = `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const EYE_F = `${NOISE} uniform float time,uA; varying vec2 vU;
void main(){ float r=length(vU); if(r>1.) discard; float a=atan(vU.y,vU.x);
 float arms=sin(a*2.-log(r+.02)*6.-time*1.8)*.5+.5; float dust=fbm(vec2(a*2.,r*6.-time*.4)*1.5);
 float core=exp(-r*r*28.), halo=exp(-r*r*4.)*(1.-r);
 vec3 c=vec3(.45,.22,1.)*arms*dust*halo*1.6+vec3(1.,.9,1.)*core*2.2+vec3(.6,.35,1.)*halo*.35;
 gl_FragColor=vec4(c*uA,1.); }`;

/** gltf = GLTFLoader de DevoradorLunarMeshy.glb · opts {low} → { root, mat, eye, play(name), update(dt,time), eyeWorld(v) } */
export function createMeshyDevorador(T, gltf, opts = {}) {
  const root = new T.Group(); root.name = 'devorador-meshy'; const pose = new T.Group(); root.add(pose);
  const mat = new T.ShaderMaterial({ vertexShader: DEVORADOR_V, fragmentShader: DEVORADOR_F, toneMapped: false, fog: false, side: T.DoubleSide,
    uniforms: { time: { value: 0 }, uGlow: { value: 0 }, uReveal: { value: 999 }, uSway: { value: 1 }, uCharge: { value: 0 }, uRingSpin: { value: .35 },
      uKey: { value: new T.Vector3(.4, .6, .7) }, uRim: { value: new T.Vector3(-.3, .4, -.9) } } });
  const body = gltf.scene; body.traverse(o => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } });
  pose.add(body); root.scale.setScalar(DEVORADOR_SCALE); root.position.y = DEVORADOR_HOVER;
  const eyeU = { time: { value: 0 }, uA: { value: .65 } };
  const eye = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ vertexShader: EYE_V, fragmentShader: EYE_F, uniforms: eyeU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  eye.position.set(0, .41, .3); eye.scale.setScalar(.2); eye.renderOrder = 3; eye.frustumCulled = false; pose.add(eye);
  eye.onBeforeRender = (r, s, cam) => { eye.quaternion.copy(pose.getWorldQuaternion(Q1).invert()).multiply(cam.quaternion); };
  const Q1 = new T.Quaternion();
  let clip = 'lunar_idle', clipT = 0, charge = 0, lean = 0, push = 0;
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  return {
    root, mat, eye, get clip() { return clip; },
    play(name) { if (name !== clip) { clip = name; clipT = 0; } },
    update(dt, time) {
      clipT += dt; mat.uniforms.time.value = time; eyeU.time.value = time;
      const tgtCharge = clip === 'jaw_charge' ? Math.min(1, clipT / 3.2) : clip === 'launch' ? 1 : clip === 'recoil' ? Math.max(0, 1 - clipT / 1.4) : 0;
      const tgtLean = clip === 'jaw_charge' ? -.2 * Math.min(1, clipT / 2.5) : clip === 'launch' ? .3 : clip === 'recoil' ? .05 : 0;
      const tgtPush = clip === 'launch' ? .16 : 0;
      charge = damp(charge, tgtCharge, 3, dt); lean = damp(lean, tgtLean, clip === 'launch' ? 14 : 2.6, dt); push = damp(push, tgtPush, clip === 'launch' ? 12 : 2, dt);
      pose.rotation.x = lean; pose.rotation.z = Math.sin(time * .45) * .03; pose.position.y = Math.sin(time * .8) * .035; pose.position.z = push;
      mat.uniforms.uCharge.value = charge; mat.uniforms.uSway.value = 1 + .6 * charge; mat.uniforms.uRingSpin.value = .35 + 2.2 * charge;
      eyeU.uA.value = .6 + .9 * charge; eye.scale.setScalar(.2 + .16 * charge);
    },
    eyeWorld(v) { eye.updateWorldMatrix(true, false); return eye.getWorldPosition(v); }
  };
}
