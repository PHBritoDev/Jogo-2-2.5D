/**
 * Mod 458 — fogo do herói (fênix, dragão e estrelas). Três peças que trabalham juntas:
 *  • createChamas: línguas de fogo que nascem, sobem e se rasgam até virar fuligem. Cada uma é um retângulo virado para a
 *    câmera com ruído corroendo a borda; a placa de vídeo calcula a idade, então o jogo só escreve quando uma chama nasce.
 *  • createFaixas: caudas contínuas (plumas, rastros, estrelas cadentes) com a mesma borda rasgada.
 *  • vesteFogo: transforma um modelo do jogo em criatura de fogo — brasa por dentro, penas e escamas lidas da textura dele,
 *    formação e sumiço por ruído e uma segunda pele de labaredas que fica para trás no voo.
 * Nenhuma luz nova e nenhum objeto criado por quadro.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/** Cores por efeito: miolo, quente, médio, fuligem. */
export const FOGOS = Object.freeze({
  fogo: [[1, .95, .74], [1, .58, .1], [.82, .13, .015], [.1, .025, .02]],
  astro: [[.97, .99, 1], [.5, .8, 1], [.13, .3, .95], [.03, .035, .16]],
  ouro: [[1, .98, .88], [1, .8, .36], [.86, .42, .07], [.12, .06, .03]],
  carmim: [[1, .93, .88], [1, .24, .17], [.62, .015, .07], [.055, .002, .035]],
  vazio: [[.97, .93, 1], [.64, .38, 1], [.27, .05, .72], [.035, .01, .1]],
  prata: [[1, 1, 1], [.8, .85, .95], [.27, .3, .38], [.012, .012, .02]],
  flor: [[1, .97, .98], [1, .52, .74], [.8, .1, .4], [.09, .01, .05]]
});
export const ORDEM = Object.keys(FOGOS);

let RUIDO = null;
/** Ruído 2D que se repete sem emenda (128², dois canais). Feito uma vez. */
export function ruidoFogo(T) {
  if (RUIDO) return RUIDO; const N = 128, d = new Uint8Array(N * N * 4), liso = x => x * x * (3 - 2 * x);
  const h = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const canal = (per, s0, c) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, w = .53;
    for (let o = 0; o < 4; o++) { const P = per << o, fx = x / N * P, fy = y / N * P, X = fx | 0, Y = fy | 0, a = liso(fx - X), b = liso(fy - Y), q = (i, j) => h((X + i) % P, (Y + j) % P, s0 + o); v += w * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b); w *= .5; }
    d[(y * N + x) * 4 + c] = clamp((v - .5) * 1.7 + .5, 0, 1) * 255; } };
  canal(4, 1, 0); canal(8, 11, 1); for (let i = 0; i < N * N; i++) d[i * 4 + 3] = 255;
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return RUIDO = t;
}
export const RAMPA = 'vec3 rampa(float h,vec3 a,vec3 b,vec3 c,vec3 d){return h<.33?mix(d,c,h*3.):h<.66?mix(c,b,(h-.33)*3.):mix(b,a,min(1.,(h-.66)*3.));}';
export const premult = T => ({ transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation });
export const cores = T => ({ value: ORDEM.flatMap(k => FOGOS[k].map(c => new T.Vector3(...c))) });

const CH_V = `attribute vec4 aP,aV,aS,aC;uniform float uT;varying vec2 vU;varying vec4 vD;varying float vF,vG;
void main(){float e=uT-aP.w,k=e/aV.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float f=(1.-exp(-2.4*e))/2.4;vec3 w=aP.xyz+aV.xyz*f;w.y+=aC.y*e*e*.5;w.x+=sin(e*2.1+aS.w*40.)*.12*aS.y*k;
 float s=mix(aS.x,aS.y,sqrt(k));vec3 vel=(viewMatrix*vec4(aV.xyz*exp(-2.4*e)+vec3(0.,aC.y*e+.6,0.),0.)).xyz;
 vec2 up=aC.z>1.01?normalize(vel.xy+vec2(0.,1e-4)):vec2(sin(aS.z),cos(aS.z)),q=position.xy*s*vec2(1.,aC.z);
 vec4 m=viewMatrix*vec4(w,1.);m.xy+=vec2(up.y,-up.x)*q.x+up*q.y;vec3 wp=w+transpose(mat3(viewMatrix))*vec3(vec2(up.y,-up.x)*q.x+up*q.y,0.);
 vU=position.xy*2.;vD=vec4(k,aS.w,e,floor(aC.x+.5));vF=wp.y-aC.w;vG=s;gl_Position=projectionMatrix*m;}`;
const CH_F = `uniform sampler2D uN;uniform vec3 uC[${ORDEM.length * 4}];varying vec2 vU;varying vec4 vD;varying float vF,vG;${RAMPA}
void main(){float k=vD.x;vec2 p=vU,q=p;q.x=(q.x+sin(p.y*2.6+vD.y*30.-vD.z*7.)*.2*smoothstep(-.6,1.,p.y))*(1.05+1.5*smoothstep(-.55,1.,p.y));q.y=p.y<-.25?(p.y+.25)*1.5:(p.y+.25)*.78;float r=length(q);if(r>1.25)discard;
 vec2 o=vec2(vD.y*7.3,vD.y*3.1);float n=texture2D(uN,p*vec2(.21,.12)+o+vec2(0.,-vD.z*.4)).r,m=texture2D(uN,p*vec2(.4,.2)+o*1.7+vec2(.05,-vD.z*.75)).g;
 float de=1.-r+(n-.5)*1.15+(m-.5)*.6,co=mix(.2,1.02,k*k*.75+k*.25),a=smoothstep(co,co+.2,de)*smoothstep(1.25,.8,r)*smoothstep(-.05,.1+.22*vG,vF)*min(1.,vD.z*22.);
 if(a<.01)discard;float h=clamp((de-co)*1.35,0.,1.)*(1.-k*.72)+.12*(1.-k);int i=int(vD.w+.5)*4;vec3 c=rampa(h,uC[i],uC[i+1],uC[i+2],uC[i+3]);
 gl_FragColor=vec4(c*a*1.12,a*mix(.5,.85,k));}`;
/** Línguas de fogo. solta(...) acende uma; a mais velha cede o lugar quando a lista enche. */
export function createChamas(T, pai, { max = 700 } = {}) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position);
  const at = n => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }, P = at('aP'), V = at('aV'), S = at('aS'), C = at('aC'); for (let i = 0; i < max; i++) P.array[i * 4 + 3] = -1e6, V.array[i * 4 + 3] = 1;
  g.instanceCount = max; const u = { uT: { value: 0 }, uN: { value: ruidoFogo(T) }, uC: cores(T) };
  const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: CH_V, fragmentShader: CH_F, ...premult(T) }), mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.name = 'Chamas'; mesh.visible = false; pai.add(mesh);
  let i = 0, t = 0, fim = -1, sujo = false, sem = .13;
  return { mesh, get tempo() { return t; },
    solta(x, y, z, { vx = 0, vy = 0, vz = 0, vida = .8, de = .5, ate = 1.2, cor = 'fogo', sobe = 2, estica = 1, gira = 0, chao = -1e5 } = {}) {
      const o = i * 4; i = (i + 1) % max; sem = (sem + .61803) % 1; P.array[o] = x; P.array[o + 1] = y; P.array[o + 2] = z; P.array[o + 3] = t; V.array[o] = vx; V.array[o + 1] = vy; V.array[o + 2] = vz; V.array[o + 3] = vida;
      S.array[o] = de; S.array[o + 1] = ate; S.array[o + 2] = gira; S.array[o + 3] = sem; C.array[o] = Math.max(0, ORDEM.indexOf(cor)); C.array[o + 1] = sobe; C.array[o + 2] = estica; C.array[o + 3] = chao; fim = Math.max(fim, t + vida); sujo = true; },
    update(dt) { t += dt; u.uT.value = t; mesh.visible = t < fim; if (sujo) { P.needsUpdate = V.needsUpdate = S.needsUpdate = C.needsUpdate = true; sujo = false; } },
    clear() { for (let k = 0; k < max; k++) P.array[k * 4 + 3] = -1e6; P.needsUpdate = true; fim = -1; mesh.visible = false; },
    dispose() { pai.remove(mesh); g.dispose(); q.dispose(); mat.dispose(); } };
}

const FX_V = `attribute vec4 aD;attribute float aK;varying vec4 vD;varying float vK;void main(){vD=aD;vK=aK;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const FX_F = `uniform sampler2D uN;uniform float uT;uniform vec3 uC[${ORDEM.length * 4}];varying vec4 vD;varying float vK;${RAMPA}
void main(){float x=abs(vD.x),y=vD.y;float n=texture2D(uN,vec2(vD.x*.16+vD.z*5.,y*.9-uT*.9+vD.z)).r,m=texture2D(uN,vec2(vD.x*.3-vD.z*3.,y*2.1-uT*1.7)).g;
 float de=(1.-x)*(1.12-.75*y)+((n-.5)*.95+(m-.5)*.5)*(.22+.9*y),a=smoothstep(.16,.42,de)*smoothstep(1.,.86,x)*smoothstep(1.,.9,y)*vD.w;if(a<.008)discard;
 float h=clamp((de-.1)*1.25*(1.-.55*y),0.,1.);int i=int(vK+.5)*4;vec3 c=rampa(h,uC[i],uC[i+1],uC[i+2],uC[i+3]);gl_FragColor=vec4(c*a*1.15,a*.62);}`;
/** Faixas de fogo: poe(i, pontos, n, largura, força, cor, semente); pontos = xyz em sequência, da cabeça para a cauda. */
export function createFaixas(T, pai, { faixas = 8, segs = 16 } = {}) {
  const por = segs + 1, nv = faixas * por * 2, g = new T.BufferGeometry(), P = new T.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(T.DynamicDrawUsage), D = new T.BufferAttribute(new Float32Array(nv * 4), 4).setUsage(T.DynamicDrawUsage), K = new T.BufferAttribute(new Float32Array(nv), 1).setUsage(T.DynamicDrawUsage), ix = [];
  for (let f = 0; f < faixas; f++) for (let s = 0; s < segs; s++) { const a = (f * por + s) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(ix); g.setAttribute('position', P); g.setAttribute('aD', D); g.setAttribute('aK', K); const u = { uT: { value: 0 }, uN: { value: ruidoFogo(T) }, uC: cores(T) };
  const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: FX_V, fragmentShader: FX_F, ...premult(T) }), mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.visible = false; mesh.name = 'FaixasDeFogo'; pai.add(mesh);
  let usadas = 0; const c = new T.Vector3();
  const some = f => { for (let s = 0; s < por * 2; s++) D.array[(f * por * 2 + s) * 4 + 3] = 0; };
  return { mesh,
    comeca(camera, t) { c.copy(camera.position); u.uT.value = t; usadas = 0; },
    poe(pts, n, larg, forca = 1, cor = 'fogo', sem = 0, perfil = null) { if (usadas >= faixas || n < 2 || forca <= .003) return; const f = usadas++, k = Math.max(0, ORDEM.indexOf(cor));
      for (let s = 0; s < por; s++) { const w = s / segs, fi = w * (n - 1), a = Math.min(n - 2, fi | 0), b = fi - a, i = a * 3, x = pts[i] + (pts[i + 3] - pts[i]) * b, y = pts[i + 1] + (pts[i + 4] - pts[i + 1]) * b, z = pts[i + 2] + (pts[i + 5] - pts[i + 2]) * b;
        const a0 = Math.max(0, a - (b < .5 ? 1 : 0)) * 3, a1 = Math.min(n - 1, a + 1 + (b >= .5 ? 1 : 0)) * 3; let dx = pts[a1] - pts[a0], dy = pts[a1 + 1] - pts[a0 + 1], dz = pts[a1 + 2] - pts[a0 + 2]; const ex = c.x - x, ey = c.y - y, ez = c.z - z;
        let sx = dy * ez - dz * ey, sy = dz * ex - dx * ez, sz = dx * ey - dy * ex; const l = Math.hypot(sx, sy, sz) || 1, W = larg * (perfil ? perfil(w) : Math.min(1, .35 + w * 6) * (1 - .55 * w)) / l; sx *= W; sy *= W; sz *= W;
        const v = (f * por + s) * 2; for (let e = 0; e < 2; e++) { const q = v + e, j = e ? 1 : -1; P.array[q * 3] = x + sx * j; P.array[q * 3 + 1] = y + sy * j; P.array[q * 3 + 2] = z + sz * j; D.array[q * 4] = j; D.array[q * 4 + 1] = w; D.array[q * 4 + 2] = sem; D.array[q * 4 + 3] = forca; K.array[q] = k; } } },
    termina() { g.setDrawRange(0, usadas * segs * 6); mesh.visible = usadas > 0; P.needsUpdate = D.needsUpdate = K.needsUpdate = true; },
    clear() { usadas = 0; for (let f = 0; f < faixas; f++) some(f); mesh.visible = false; }, dispose() { pai.remove(mesh); g.dispose(); mat.dispose(); } };
}

const CORPO_V = `#include <common>
#include <skinning_pars_vertex>
uniform float uT,uPele,uOnda;uniform vec3 uTras;uniform sampler2D uN;varying vec2 vU;varying vec3 vO,vN,vE;varying float vA;
void main(){vU=(uMapa*vec3(uv,1.)).xy;vec3 objectNormal=normal,transformed=position;vO=position;vA=0.;
 #ifdef USE_SKINNING
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #endif
 #ifdef CAUDA
 {float q=smoothstep(-.02,-.62,transformed.z);transformed.x+=sin(uT*3.1+transformed.z*5.)*.07*q;transformed.y+=sin(uT*2.3+transformed.z*4.+1.)*.06*q;}
 #endif
 vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);
 #ifdef PELE
 float r=texture2DLodEXT_(uN,position.xy*uOnda*.55+position.z*uOnda*.31+vec2(0.,-uT*.5)).r;vA=r;w.xyz+=n*uPele*(.25+r)+uTras*r*r*(.4+.6*max(0.,dot(n,normalize(uTras+1e-5))));
 #endif
 vec4 m=viewMatrix*w;vN=normalize(mat3(viewMatrix)*n);vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
const CORPO_F = `uniform sampler2D uMap,uN;uniform float uT,uForma,uOnda,uBrasa,uBrilho,uGanho;uniform vec3 c0,c1,c2,c3;varying vec2 vU;varying vec3 vO,vN,vE;varying float vA;${RAMPA}
void main(){vec2 q=vO.xy*uOnda+vO.z*uOnda*.57;float n=texture2D(uN,q*.5+vec2(uT*.05,-uT*.22)).r,m=texture2D(uN,q*1.3+vec2(-uT*.09,-uT*.4)).g,fr=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.);
 float some=n*.75+m*.25-(uForma*1.35-.18);if(some>0.)discard;float bord=smoothstep(-.14,0.,some)*step(uForma,.995);
 #ifdef PELE
 float a=smoothstep(.5,.82,m*.45+n*.4+fr*.3+vA*.18)*uForma*.85;if(a<.01)discard;vec3 c=rampa(clamp(n*.55+m*.5+bord*.4,0.,1.),c0,c1,c2,c3);gl_FragColor=vec4(c*a*uBrilho,a*.25);
 #else
 vec3 x=texture2D(uMap,vU).rgb;float l=clamp(dot(x,vec3(.45,.4,.15))*uGanho,0.,1.),veia=pow(1.-abs(n*2.-1.),5.)*(.5+m),quente=clamp(dot(x,vec3(1.,-.55,-.4))*3.,0.,1.);
 float vivo=.17+l*.62+quente*.3+(n-.4)*.3+fr*.22,brasa=l*.24+veia*.62+quente*.42+fr*.34,h=mix(vivo,brasa,uBrasa)+bord*.7;vec3 c=rampa(clamp(h,0.,1.),c0,c1,c2,c3);
 c*=mix(.72+.5*l,.55+.75*smoothstep(.2,.7,h),uBrasa);gl_FragColor=vec4(c*uBrilho,1.);
 #endif
}`;
/** Veste a malha de fogo. Devolve { u, pele } — u.uForma 0→1 forma a criatura; u.uTras empurra as labaredas para trás. */
export function vesteFogo(T, malha, { cor = 'fogo', onda = 3, brasa = 0, pele = .05, ganho = 2.2, cauda = false, comPele = true } = {}) {
  const map = malha.material.map, u = { uMap: { value: map }, uN: { value: ruidoFogo(T) }, uT: { value: 0 }, uForma: { value: 1 }, uOnda: { value: onda }, uBrasa: { value: brasa }, uBrilho: { value: 1 }, uGanho: { value: ganho }, uPele: { value: pele }, uTras: { value: new T.Vector3() } };
  FOGOS[cor].forEach((c, i) => { u['c' + i] = { value: new T.Vector3(...c) }; }); if (map) map.updateMatrix(); const M = { value: map ? map.matrix : new T.Matrix3() }; u.uMapa = M;
  const vert = 'uniform mat3 uMapa;\n' + CORPO_V.replace('texture2DLodEXT_', 'texture2D'), defs = cauda ? { CAUDA: 1 } : {};
  malha.material = new T.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: CORPO_F, defines: { ...defs }, side: T.DoubleSide, toneMapped: false, fog: false }); malha.castShadow = false; malha.frustumCulled = false;
  let casca = null; if (comPele) { const mp = new T.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: CORPO_F, defines: { ...defs, PELE: 1 }, ...premult(T) });
    casca = malha.isSkinnedMesh ? new T.SkinnedMesh(malha.geometry, mp) : new T.Mesh(malha.geometry, mp); if (malha.isSkinnedMesh) casca.bind(malha.skeleton, malha.bindMatrix); casca.position.copy(malha.position); casca.quaternion.copy(malha.quaternion); casca.scale.copy(malha.scale); casca.frustumCulled = false; casca.castShadow = false; casca.renderOrder = 10; malha.parent.add(casca); }
  return { u, pele: casca, dispose() { malha.material.dispose(); if (casca) { casca.removeFromParent(); casca.material.dispose(); } } };
}
