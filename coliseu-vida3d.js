/**
 * Mod 455 (D6 + G12) — o Coliseu por dentro: a plateia dos que perderam (gente de ouro, cada um na sua), braseiros com fogo de
 * verdade, pedra e areia com material, a aura fluida dos contratados e a transformação de gente em demônio.
 *
 * Referências: arquibancadas por instâncias com movimento no vertex shader e "ola" calculada pela posição (GPU Gems 3, cap. 2);
 * auras de anime feitas de ruído que sobe com máscara de silhueta, sem anel nem cilindro.
 */
const RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
const VIRA = `vec3 centro=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 olha=cameraPosition-centro;olha.y=0.;olha=normalize(olha);vec3 lado=vec3(olha.z,0.,-olha.x);`;
const rng = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);

/** Junta peças [geometria, cor, braço, tom]: braço = -1/0/1 (lado que levanta), tom = 1 quando a cor vem da roupa da cópia. */
function junta(THREE, partes) {
  const pos = [], nor = [], cor = [], br = [];
  for (const [g0, c, b = 0, tom = 0] of partes) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, k = new THREE.Color(c); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); cor.push(k.r, k.g, k.b); br.push(b, tom); } }
  const o = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['color', cor, 3], ['aPeca', br, 2]]) o.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); return o;
}

/* ---------- Plateia ---------- */
const PERFIL = [[.27, 0], [.23, .3], [.19, .75], [.2, 1.0], [.235, 1.2], [.2, 1.33], [.07, 1.4]];
/** Uma pessoa de túnica (altura 1,7). tipo: 0 cabelo curto, 1 cabelo comprido, 2 capuz. */
export function geoPessoa(THREE, tipo = 0) {
  const V = a => new THREE.Vector2(...a), pele = 0xe6bd78, P = [];
  P.push([new THREE.LatheGeometry(PERFIL.map(V), 8).scale(1, 1, .72), 0xffffff, 0, 1], [new THREE.SphereGeometry(.125, 8, 6).scale(.88, 1.12, .95).translate(0, 1.54, .01), pele]);
  P.push([new THREE.CylinderGeometry(.2, .215, .07, 8, 1, true).scale(1, 1, .74).translate(0, .93, 0), 0x8a5a24]);
  for (const s of [-1, 1]) P.push([new THREE.BoxGeometry(.034, .013, .02).translate(s * .045, 1.555, .112), 0x2c1608]); P.push([new THREE.BoxGeometry(.02, .045, .03).translate(0, 1.525, .118), 0xd2a460], [new THREE.BoxGeometry(.045, .01, .02).translate(0, 1.478, .104), 0x7a4420]);
  if (tipo === 0) P.push([new THREE.SphereGeometry(.137, 8, 5, 0, Math.PI * 2, 0, 1.45).scale(.92, 1.1, 1).rotateX(-.35).translate(0, 1.56, -.01), 0x6a4318]);
  if (tipo === 1) P.push([new THREE.SphereGeometry(.142, 8, 5, 0, Math.PI * 2, 0, 1.5).scale(.95, 1.12, 1).rotateX(-.4).translate(0, 1.56, -.015), 0x7a4a1a], [new THREE.BoxGeometry(.2, .34, .07).translate(0, 1.4, -.12), 0x7a4a1a]);
  if (tipo === 2) P.push([new THREE.SphereGeometry(.185, 9, 6, Math.PI / 2 + .8, Math.PI * 2 - 1.6, 0, 2.3).scale(.95, 1.14, 1.05).translate(0, 1.55, -.02), 0xd0d0d0, 0, 1], [new THREE.ConeGeometry(.27, .24, 9, 1, true).scale(1, 1, .8).translate(0, 1.34, 0), 0xdedede, 0, 1]);
  for (const s of [-1, 1]) P.push([new THREE.CylinderGeometry(.06, .075, .36, 5).translate(s * .235, 1.12, 0), 0xe6e6e6, s, 1], [new THREE.CylinderGeometry(.034, .042, .3, 5).translate(s * .235, .82, 0), pele, s], [new THREE.SphereGeometry(.045, 5, 4).translate(s * .235, .65, 0), pele, s]);
  return junta(THREE, P);
}
export const ROUPAS = Object.freeze([0xb9924e, 0xa67c3c, 0xcdb37c, 0x8f6a35, 0x86593c, 0x6b362c, 0x4a5364, 0x7f735c]);
/**
 * lugares: [{a, r, h}] (ângulo, raio, altura do degrau). time e excite são uniforms do jogo ({value}); excite 0..1 põe de pé quem torce;
 * ouro 1 = estátuas paradas (a Ganância manda no Coliseu), 0 = gente viva de novo.
 * Devolve as malhas (3 tipos × 4 setores: o setor fora da tela não é desenhado).
 */
export function buildPlateia(THREE, { centro, y, lugares, time, excite, ouro = { value: 0 }, semente = 455 }) {
  const r = rng(semente), geos = [0, 1, 2].map(t => geoPessoa(THREE, t)), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => {
    s.uniforms.uTime = time; s.uniforms.uExcite = excite; s.uniforms.uOuro = ouro;
    s.vertexShader = ('attribute vec2 aPeca;uniform float uTime,uExcite,uOuro;varying vec3 vTom;varying float vAlt;\n' + s.vertexShader)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
float sd=fract(float(gl_InstanceID)*.61803+instanceMatrix[3].x*.137);float an0=atan(instanceMatrix[3].z,instanceMatrix[3].x);
float ola=pow(max(0.,sin(an0-uTime*1.1)),10.);float anima=step(sd,.12+uExcite*.78);
float bate=sin(uTime*(5.+sd*3.5)+sd*40.);float ergue=clamp(anima*uExcite*(1.15+.35*bate)+ola*uExcite*.9,0.,1.5);float vivo=1.-uOuro;ergue=mix(step(.8,sd)*(.35+sd*.9),ergue,vivo);
float gira=aPeca.x*(.1+ergue*1.75+.05*vivo*sin(uTime*1.3+sd*30.))*step(.5,abs(aPeca.x));float cg=cos(gira),sg=sin(gira);mat2 RB=mat2(cg,sg,-sg,cg);
objectNormal.xy=RB*objectNormal.xy;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
if(abs(aPeca.x)>.5){vec2 q=transformed.xy-vec2(aPeca.x*.21,1.27);transformed.xy=RB*q+vec2(aPeca.x*.21,1.27);}
transformed.y+=abs(bate)*ergue*.11*vivo;transformed.x+=sin(uTime*(.7+sd)*vivo+sd*20.)*.035*transformed.y;transformed.z+=sin(uTime*.5*vivo+sd*50.)*.03*transformed.y+ergue*.04;
vTom=vec3(atan(position.x,position.z),aPeca.y*step(abs(aPeca.x),.5),sd);vAlt=position.y;`)
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.xyz=mix(color,color*instanceColor,aPeca.y);');
    s.fragmentShader = ('uniform float uOuro;varying vec3 vTom;varying float vAlt;\n' + s.fragmentShader).replace('#include <opaque_fragment>', `float beira=pow(1.-abs(normalize(vNormal).z),2.2);float dobra=.5+.5*sin(vTom.x*(8.+floor(vTom.z*4.))+vAlt*1.3+vTom.z*20.);outgoingLight*=mix(1.,.66+.46*dobra,vTom.y*smoothstep(1.3,.55,vAlt));outgoingLight*=mix(.55,1.1,smoothstep(0.,1.3,vAlt));outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.34)*(beira*.34+.07);
{vec3 N=normalize(vNormal);float lum=dot(outgoingLight,vec3(.3,.59,.11));float brilho=pow(max(0.,N.y*.55+N.x*.35+.45),9.);vec3 metal=vec3(.92,.6,.17)*(.3+lum*1.35)+vec3(1.,.8,.42)*brilho*.55;outgoingLight=mix(outgoingLight,metal,uOuro);}
#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'mod508-plateia';
  const grupos = Array.from({ length: 12 }, () => []), d = new THREE.Object3D(), cor = new THREE.Color();
  for (const l of lugares) { const setor = Math.floor((((l.a % 6.2832) + 6.2832) % 6.2832) / 1.5708) % 4; grupos[setor * 3 + Math.floor(r() * 3)].push(l); }
  return grupos.map((L, k) => {
    const m = new THREE.InstancedMesh(geos[k % 3], mat, Math.max(1, L.length)); m.count = L.length; m.name = 'plateia-mod455';
    L.forEach((l, i) => { d.position.set(Math.cos(l.a) * l.r, l.h, Math.sin(l.a) * l.r); d.rotation.set(0, Math.atan2(-Math.cos(l.a), -Math.sin(l.a)) + (r() - .5) * .5, 0); const s = .98 + r() * .24; d.scale.set(s * (.94 + r() * .16), s, s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, cor.setHex(ROUPAS[Math.floor(r() ** 1.5 * ROUPAS.length)]).multiplyScalar(.8 + r() * .35)); });
    m.position.set(centro.x, y, centro.z); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); return m;
  });
}

/* ---------- Fogo ---------- */
/** Braseiros de ferro com brasas e labaredas (todas em duas chamadas de desenho). pontos: [{x,y,z}] relativos ao grupo. */
export function buildBraseiros(THREE, pontos, time) {
  const g = new THREE.Group(), V = a => new THREE.Vector2(...a), pe = a => new THREE.CylinderGeometry(.035, .05, .95, 5).rotateZ(.28).translate(-.42, .42, 0).rotateY(a); g.name = 'braseiros-mod455';
  const ferro = 0x241d1a, bronze = 0x7a5226, geo = junta(THREE, [[new THREE.LatheGeometry([[.1, .62], [.34, .68], [.56, .86], [.66, 1.08], [.71, 1.1], [.69, 1.16], [.6, 1.12], [.5, .98]].map(V), 16), ferro], [new THREE.TorusGeometry(.69, .035, 6, 22).rotateX(Math.PI / 2).translate(0, 1.13, 0), bronze], [pe(0), ferro], [pe(2.094), ferro], [pe(4.189), ferro], [new THREE.TorusGeometry(.36, .02, 5, 16).rotateX(Math.PI / 2).translate(0, .3, 0), bronze]]), m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .25, side: THREE.DoubleSide }), pontos.length);
  const brasaG = new THREE.IcosahedronGeometry(.17, 0), bm = new THREE.InstancedMesh(brasaG, new THREE.MeshBasicMaterial({ color: 0xff6a1c, toneMapped: false }), pontos.length * 7), o = new THREE.Object3D(), r = rng(71), c = new THREE.Color();
  pontos.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, r() * 6, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); for (let k = 0; k < 7; k++) { const a = k * .9, d = k ? .34 : 0; o.position.set(p.x + Math.cos(a) * d, p.y + 1.04 + r() * .06, p.z + Math.sin(a) * d); o.rotation.set(r() * 6, r() * 6, 0); o.scale.setScalar(.7 + r() * .6); o.updateMatrix(); bm.setMatrixAt(i * 7 + k, o.matrix); bm.setColorAt(i * 7 + k, c.setHex([0xff5a14, 0x8a1c08, 0xffa03c][k % 3])); } });
  const fg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); fg.index = pl.index; fg.setAttribute('position', pl.attributes.position); fg.setAttribute('uv', pl.attributes.uv); fg.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(pontos.flatMap((p, i) => [p.x, p.y, p.z, i * 3.7])), 4)); fg.instanceCount = pontos.length;
  const f = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: { uT: time }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute vec4 aP;varying vec2 vUv;varying float vS;void main(){vUv=uv;vS=aP.w;vec3 c=(modelMatrix*vec4(aP.xyz,1.)).xyz;vec3 o=cameraPosition-c;o.y=0.;o=normalize(o);vec3 l=vec3(o.z,0.,-o.x);vec3 p=c+l*position.x*2.5+vec3(0.,1.02+uv.y*2.7,0.)+o*.12;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float uT;varying vec2 vUv;varying float vS;${RUIDO}
void main(){vec2 u=vUv;float t=uT*1.15+vS;float x=(u.x-.5)*2.;x+=(fb(vec2(u.y*2.4-t*1.7,vS))-.5)*1.1*u.y;
float larg=mix(.52,.1,smoothstep(0.,.95,u.y))*(.82+.36*fb(vec2(x*2.+vS,u.y*2.6-t*2.3)));float n=fb(vec2(x*3.4+vS,u.y*3.-t*2.7));
float corpo=smoothstep(larg,larg*.35,abs(x))*smoothstep(1.02,.25,u.y+(.5-n)*.85)*smoothstep(0.,.05,u.y);
float nuc=smoothstep(.35,1.,corpo*(1.25-u.y*1.1)+n*.15);vec3 c=mix(vec3(.75,.1,.015),vec3(1.,.4,.06),smoothstep(.08,.6,corpo));c=mix(c,vec3(1.,.78,.3),nuc*.9);
float fa=step(.986,h2(floor(vec2(x*11.+sin(t+u.y*5.)*.6,u.y*15.-t*4.))))*smoothstep(.95,.3,u.y)*smoothstep(.9,.2,abs(x));float halo=exp(-dot(vec2(x,(u.y-.22)*1.7),vec2(x,(u.y-.22)*1.7))*4.2)*.2;
gl_FragColor=vec4(c*corpo*1.45+vec3(1.,.5,.12)*fa+vec3(1.,.42,.1)*halo*smoothstep(1.,.6,abs(u.x-.5)*2.),corpo*.82);
#include <colorspace_fragment>
}` })); f.frustumCulled = false; f.renderOrder = 4; f.name = 'labaredas-mod455';
  g.add(m, bm, f); return g;
}

/* ---------- Pedra e areia ---------- */
/** Blocos de travertino com junta, mancha de chuva e desgaste; areia riscada de ancinho e batida no meio. Sem textura baixada. */
export function pedraColiseu(mat, { arena = 16, instancia = false } = {}) {
  mat.onBeforeCompile = s => {
    s.vertexShader = ('varying vec3 vPc;varying vec3 vNc;\n' + s.vertexShader).replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vPc=(instanceMatrix*vec4(position,1.)).xyz;vNc=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
#else
vPc=position;vNc=normal;
#endif`);
    s.fragmentShader = ('varying vec3 vPc;varying vec3 vNc;\n' + RUIDO + '\n' + s.fragmentShader).replace('#include <color_fragment>', `#include <color_fragment>
if(vColor.r<vColor.b*2.2){vec3 q=vPc,n=abs(normalize(vNc));float rr=length(q.xz);vec2 rd=q.xz/max(rr,.01);float ar=atan(q.z,q.x);float px=length(fwidth(q));
if(rr<${arena.toFixed(2)}&&n.y>.7){float an=rr*5.4+fb(q.xz*.35)*5.;float risco=.5+.5*sin(an);float g=fb(q.xz*1.1);float pis=fb(q.xz*4.5);
diffuseColor.rgb*=mix(1.,.86+.2*risco,smoothstep(3.,9.,rr)*(1.-smoothstep(.05,.22,px))*smoothstep(.3,.6,g))*(.78+.34*g)*(.88+.2*pis);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.56,.5),smoothstep(.62,.8,fb(q.xz*.42+9.))*.55);diffuseColor.rgb*=mix(.62,1.,smoothstep(${arena.toFixed(2)},${(arena - 2.2).toFixed(2)},rr));}
else{float radial=abs(dot(normalize(vNc.xz+1e-4),rd));vec2 b=n.y>.7?vec2(ar*rr/1.5,rr/.9):vec2(mix(rr,ar*24.,step(.6,radial))/1.35,q.y/.62);float fila=floor(b.y);b.x+=.5*mod(fila,2.)+h2(vec2(fila,3.))*.3;vec2 id=floor(b),f=fract(b);
vec2 e=min(f,1.-f)*vec2(1.35,.62);float j=1.-smoothstep(.012,.035+px,min(e.x,e.y));float perto=1.-smoothstep(.06,.3,px);
float t=h2(id);diffuseColor.rgb*=mix(1.,.84+.3*t,.35+.65*perto);diffuseColor.rgb*=1.-j*.5*perto;diffuseColor.rgb*=.8+.36*fb(q.xy*1.7+q.zx*1.3);
if(n.y<.7){float esc=fb(vec2((ar*rr+q.x)*1.3,q.y*.22));diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.5,.43),smoothstep(.52,.8,esc)*.7);}else diffuseColor.rgb*=.88+.2*fb(q.xz*2.3);}}`);
  };
  mat.customProgramCacheKey = () => 'mod455-pedra-' + arena + (instancia ? 'i' : ''); return mat;
}

/* ---------- Aura ---------- */
/**
 * Aura fluida: línguas de energia que nascem do corpo e se desfazem no ar, atrás da silhueta, com um sopro no chão e fagulhas.
 * Nada de anel, runa ou cilindro. forca (0..1) deixa discreta; `tick(dt)`.
 */
export function criaAura(THREE, { cor = 0xffc23a, forca = .62, pontoMap = null, leve = false } = {}) {
  const g = new THREE.Group(), uC = { value: new THREE.Color(cor) }, uT = { value: Math.random() * 50 }, uF = { value: forca }, mistura = { transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }; g.name = 'aura-fluida-mod455';
  const corpo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...mistura, uniforms: { uC, uT, uF },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;${VIRA}float e=length(modelMatrix[1].xyz);vec3 p=centro+(lado*position.x*3.3+vec3(0.,uv.y*3.5-.12,0.)-olha*.28)*e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 uC;uniform float uT,uF;varying vec2 vUv;${RUIDO}
void main(){vec2 u=vUv;float x=(u.x-.5)*2.;float y=u.y;float t=uT;vec2 w=vec2(fb(vec2(x*1.6+4.,y*1.5-t*.75)),fb(vec2(x*1.6-9.,y*1.5-t*.6)))-.5;x+=w.x*(.25+y*1.05);float yy=y+w.y*.22;
float larg=mix(.36,.05,smoothstep(.15,1.,yy))*(.75+.6*fb(vec2(x*2.3,yy*2.2-t*1.25)));larg+=.09*smoothstep(.22,0.,yy);
float d=abs(x)/max(larg,.02);float lingua=fb(vec2(x*4.2+w.x*3.,yy*2.1-t*1.5));float a=smoothstep(1.35,.35,d)*smoothstep(.98,.3,yy+(.5-lingua)*.62)*smoothstep(.07,.36,y);
float fio=smoothstep(.16,0.,abs(lingua-.52))*smoothstep(1.5,.6,d);a*=.1+1.05*smoothstep(.4,.66,lingua);float beira=smoothstep(.25,1.05,d);
vec3 c=mix(uC*uC*.7,uC*1.1,lingua);c=mix(c,mix(uC,vec3(1.),.35)*1.2,fio*(.3+.5*beira));a=clamp(a*(.3+.7*beira),0.,1.)*uF;gl_FragColor=vec4(c*a,a*.5);
#include <colorspace_fragment>
}` })); corpo.frustumCulled = false; corpo.renderOrder = 3; g.add(corpo);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...mistura, uniforms: { uC, uT, uF }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uC;uniform float uT,uF;varying vec2 vUv;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float n=fb(p*2.3+vec2(fb(p*1.7+uT*.22),fb(p*1.7-uT*.19))*1.7-p/(r+.2)*uT*.32);float a=smoothstep(.95,.1,r+(.5-n)*.75)*smoothstep(.3,.72,n)*uF*.6;gl_FragColor=vec4(uC*a,a*.3);
#include <colorspace_fragment>
}` })); chao.position.y = .05; chao.renderOrder = 2; g.add(chao);
  const N = leve ? 8 : 16, pos = new Float32Array(N * 3), S = Array.from({ length: N }, () => ({ a: Math.random() * 6.28, r: .25 + Math.random() * .6, v: .5 + Math.random() * .9, y: Math.random() * 2.6 })), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: pontoMap, color: new THREE.Color(cor).lerp(new THREE.Color(0xffffff), .35), size: .085, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; g.add(pts);
  return { group: g, forca(v) { uF.value = v; }, tick(dt) { uT.value += dt; const t = uT.value; for (let i = 0; i < N; i++) { const s = S[i]; s.y += dt * s.v; if (s.y > 2.8) { s.y = 0; s.a = Math.random() * 6.28; } pos[i * 3] = Math.cos(s.a + Math.sin(t * .9 + i) * .5) * s.r; pos[i * 3 + 1] = s.y; pos[i * 3 + 2] = Math.sin(s.a + Math.sin(t * .8 + i) * .5) * s.r; } pg.attributes.position.needsUpdate = true; }, dispose() { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } };
}

/* ---------- Transformação ---------- */
export const TRANSFORMA = Object.freeze({ dura: 1.9, troca: 1.15 });
/**
 * O contrato toma o corpo: a energia sobe dos pés, cobre a pessoa e, quando baixa, quem está ali é o demônio.
 * passo(t) → true enquanto dura; aoTrocar() roda uma vez, com o corpo todo coberto.
 */
export function criaTransformacao(THREE, { cor, escala = 1, pontoMap = null, aoTrocar = () => {} }) {
  const aura = criaAura(THREE, { cor, forca: 0, pontoMap }), uC = { value: new THREE.Color(cor) }, uK = { value: 0 }, uT = { value: 0 }; let trocou = false;
  const manto = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uC, uK, uT }, vertexShader: `varying vec2 vUv;void main(){vUv=uv;${VIRA}float e=length(modelMatrix[1].xyz);vec3 p=centro+(lado*position.x*3.2+vec3(0.,uv.y*3.7-.1,0.)+olha*.75)*e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform vec3 uC;uniform float uK,uT;varying vec2 vUv;${RUIDO}
void main(){vec2 u=vUv;float x=(u.x-.5)*2.;x+=(fb(vec2(x*2.,u.y*2.-uT*1.6))-.5)*.7;float n=fb(vec2(x*3.,u.y*2.6-uT*2.4));float topo=uK*.98;float a=smoothstep(.0,.16,topo-u.y-(n-.5)*.5)*smoothstep(.5,.2,abs(x)*(.85+u.y*.8)+(n-.5)*.36)*smoothstep(.04,.2,u.y)*smoothstep(1.,.82,u.y);float b=smoothstep(.2,.0,abs(topo-u.y-(n-.5)*.5-.06));vec3 c=mix(vec3(.035,.02,.03),uC*.5,smoothstep(.45,.75,n))+uC*b*1.6+vec3(1.,.9,.7)*b*b*.5;gl_FragColor=vec4(c,clamp(a+b*a,0.,1.));
#include <colorspace_fragment>
}` })); manto.frustumCulled = false; manto.renderOrder = 5; aura.group.add(manto); aura.group.scale.setScalar(escala);
  return { group: aura.group, passo(t, dt) { const T = TRANSFORMA; uT.value = t; aura.tick(dt); uK.value = t < T.troca ? Math.min(1, t / (T.troca * .86)) : Math.max(0, 1 - (t - T.troca) / (T.dura - T.troca)); aura.forca(Math.min(.8, t * 1.1) * (t > T.troca ? Math.max(.4, 1 - (t - T.troca)) : 1)); if (!trocou && t >= T.troca) { trocou = true; aoTrocar(); } return t < T.dura; }, dispose() { if (!trocou) { trocou = true; aoTrocar(); } aura.dispose(); } };
}
