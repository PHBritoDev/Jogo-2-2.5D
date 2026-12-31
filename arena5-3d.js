/**
 * Mod 508 — o desenho das cinco lutas do Coliseu (regras em arena5.js; peças modeladas em ArenaKit.glb).
 * Tudo em coordenadas da arena: o grupo `pai` fica no centro dela, com o chão em y = 0.
 */
import { JAULA, TAMPAS, FOGO, BRASEIROS5, FRIO, ECO } from './arena5.js';
import { copiasDoKit } from './provas-torre3d.js';
import { buildBraseiros } from './coliseu-vida3d.js';

const RUIDO = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+7.)*.15;}';
const suave = k => k * k * (3 - 2 * k), sombra = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
/** Solta só o que este módulo criou: geometria e material do kit são divididos entre as lutas. */
function limpa(g) { g.parent && g.parent.remove(g); g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (!o.userData.minha) return; o.geometry && o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose(); }); }
/** Mancha de luz no chão. vazio = 0 cheia, 1 só a beira; `k` é a força. */
function mancha(T, raio, cor, vazio = 0) {
  const u = { k: { value: 0 }, t: { value: Math.random() * 9 }, c: { value: new T.Color(cor) }, v: { value: vazio } };
  const m = new T.Mesh(new T.PlaneGeometry(raio * 2.3, raio * 2.3).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 p;void main(){p=(uv-.5)*2.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float k,t,v;uniform vec3 c;varying vec2 p;${RUIDO}
void main(){float r=length(p),n=fb(p*3.2+vec2(t*.35,-t*.28)),e=r+(n-.5)*.16;float cheio=smoothstep(1.,.2,e)*(.45+.75*n),beira=smoothstep(.2,.02,abs(e-.92));gl_FragColor=vec4(c*(mix(cheio,0.,v)+beira*mix(.55,1.1,v)+smoothstep(1.,0.,e)*v*.14)*k,1.);
#include <colorspace_fragment>
}` })); m.userData.minha = true; m.renderOrder = 2; m.position.y = .07; return { m, u };
}
/** Correntes esticadas entre pares de pontos, todas numa chamada de desenho por material do elo. */
function correntes(T, elo, pares, s = 2.4) {
  const L = [], d = new T.Object3D(), a = new T.Vector3(), b = new T.Vector3(), g = new T.Group(), M = new T.Matrix4();
  for (const [p, q] of pares) { a.set(...p); b.set(...q); const n = Math.max(2, Math.round(a.distanceTo(b) / (.235 * s))), barriga = a.distanceTo(b) * .035; for (let i = 0; i < n; i++) L.push([p, q, i / (n - 1), i, barriga]); }
  elo.updateMatrixWorld(true); const inv = elo.matrixWorld.clone().invert(), malhas = [];
  elo.traverse(m => { if (!m.isMesh) return; const im = new T.InstancedMesh(m.geometry, m.material, L.length); im.frustumCulled = false; malhas.push([im, inv.clone().multiply(m.matrixWorld)]); g.add(im); });
  g.userData.poe = cai => { L.forEach(([p, q, k, i, ba], j) => { a.set(...p); b.set(...q); d.position.copy(a).lerp(b, k); d.position.y -= Math.sin(k * Math.PI) * ba + cai * cai * 9 * (1 - k * .5); d.up.set(0, 1, 0); d.lookAt(b.x, b.y - cai * 14, b.z); d.rotateX(Math.PI / 2); d.rotateY(i % 2 ? 1.35 : -.2); d.scale.setScalar(s * Math.max(.001, 1 - Math.max(0, cai - .9) * 3)); d.updateMatrix(); for (const [im, base] of malhas) im.setMatrixAt(j, M.multiplyMatrices(d.matrix, base)); }); for (const [im] of malhas) im.instanceMatrix.needsUpdate = true; };
  g.userData.poe(0); return g;
}

/* ---------- 1 · as jaulas ---------- */
const ALTO = .34;
export function criaJaulas3D(T, kit, pai, L) {
  const g = new T.Group(); pai.add(g); g.add(copiasDoKit(T, kit.Poco, L.js.map((j, i) => ({ x: j.x, z: j.z, yaw: i }))));
  const fundoG = new T.CircleGeometry(1.36, 30).rotateX(-Math.PI / 2), fundoM = new T.MeshBasicMaterial({ color: 0x050303 });
  const js = L.js.map(j => {
    const f = new T.Mesh(fundoG, fundoM); f.userData.minha = true; f.position.set(j.x, .045, j.z); g.add(f);
    const o = new T.Group(), dentro = Math.atan2(-j.x, -j.z); o.position.set(j.x, ALTO, j.z); o.rotation.y = dentro; g.add(o); o.add(sombra(kit.Jaula.clone(true)));
    const c = sombra(kit.Cadeado.clone(true)); c.position.set(0, .98, 1.1); c.scale.setScalar(1.25); o.add(c);
    const r = Math.hypot(j.x, j.z), ux = j.x / r, uz = j.z / r, co = correntes(T, kit.Elo, [-1, 1].map(s => [[0, 2.6, 0], [s * 15, 23, -17]])); o.add(co);
    const luz = mancha(T, 1.9, 0xff5a2a, 1); luz.m.position.set(j.x, .24, j.z); g.add(luz.m); return { j, o, c, co, luz, bate: 0, sobe: 0, cadV: null, fora: { x: j.x - ux * 1.9, z: j.z - uz * 1.9 } };
  });
  return { g, js, solta: () => limpa(g), bateu(j) { const q = js.find(x => x.j === j); if (q) q.bate = 1; }, soltou(j) { const q = js.find(x => x.j === j); if (q) { q.bate = 1; q.cadV = { y: 2.2, r: 0 }; } },
    /** Altura do fundo da jaula: quem está dentro fica de pé ali. */
    piso: i => js[i].o.position.y + .17,
    /** A jaula em cima da câmera some, para não tapar o herói. */
    perto(x, z) { for (const q of js) q.o.visible = Math.hypot(x - q.j.x, z - q.j.z) > (q.o.visible ? 2.1 : 2.6); },
    quadro(dt, L2, t) { for (const q of js) {
      q.bate = Math.max(0, q.bate - dt * 2.6); const tremor = Math.sin(t * 46) * .035 * q.bate; q.o.rotation.z = tremor + Math.sin(t * 1.3 + q.j.x) * .012; q.o.rotation.x = tremor * .7;
      if (q.j.solta) { q.sobe += dt; q.o.position.y += ((ALTO + 3.6) - q.o.position.y) * Math.min(1, dt * 2.4) * Math.min(1, q.sobe * 2); if (q.cadV) { q.cadV.y -= 12 * dt; q.cadV.r += dt * 9; q.c.position.y += q.cadV.y * dt; q.c.position.z += dt * 1.2; q.c.rotation.x = q.cadV.r; if (q.sobe > 1) { q.c.visible = false; q.cadV = null; } } }
      else { const alvo = ALTO - L2.fundo(q.j), y = q.o.position.y; q.o.position.y += (alvo - y) * Math.min(1, dt * (alvo > y ? 1.8 : 6)); q.c.rotation.z = Math.sin(t * 5) * .12 + q.bate * Math.sin(t * 38) * .5; }
      const k = q.j.solta ? 0 : q.j.t / JAULA.desce; q.luz.u.t.value = t; q.luz.u.k.value += ((q.j.solta ? 0 : .35 + k * (.7 + .5 * Math.sin(t * (3 + k * 8)))) - q.luz.u.k.value) * Math.min(1, dt * 6); } } };
}

/* ---------- 2 · o chão de fogo ---------- */
export function criaFogo3D(T, kit, pai) {
  const g = new T.Group(); pai.add(g); g.add(copiasDoKit(T, kit.Tampa, TAMPAS.map(([x, z], i) => ({ x, z, y: -.02, yaw: i * 1.3 }))));
  const N = TAMPAS.length, uF = { value: new Array(N).fill(0) }, uB = { value: new Array(N).fill(0) }, uT = { value: 0 }, POR = 7, seg = TAMPAS.flatMap(([x, z], i) => Array.from({ length: POR }, (_, k) => { const a = k / (POR - 1) * 6.283, r = k ? 1.12 : 0; return [x + Math.cos(a) * r, z + Math.sin(a) * r, i, k * 2.7 + i * 1.9]; }));
  const pl = new T.PlaneGeometry(1, 1), fg = new T.InstancedBufferGeometry(); fg.index = pl.index; fg.setAttribute('position', pl.attributes.position); fg.setAttribute('uv', pl.attributes.uv); fg.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(seg.flat()), 4)); fg.instanceCount = seg.length;
  const fogo = new T.Mesh(fg, new T.ShaderMaterial({ uniforms: { uF, uT }, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `uniform float uF[${N}];attribute vec4 aP;varying vec2 vUv;varying float vS,vK;void main(){vUv=uv;vS=aP.w;vK=uF[int(aP.z+.5)];vec3 c=(modelMatrix*vec4(aP.x,0.,aP.y,1.)).xyz;vec3 o=cameraPosition-c;o.y=0.;o=normalize(o);vec3 l=vec3(o.z,0.,-o.x);vec3 p=c+l*position.x*2.6*(.5+.5*vK)+vec3(0.,uv.y*(1.2+4.*vK),0.);gl_Position=vK<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float uT;varying vec2 vUv;varying float vS,vK;${RUIDO}
void main(){vec2 u=vUv;float t=uT*1.5+vS;float x=(u.x-.5)*2.;x+=(fb(vec2(u.y*2.6-t*1.9,vS))-.5)*1.2*u.y;float larg=mix(.62,.12,smoothstep(0.,.95,u.y))*(.8+.4*fb(vec2(x*2.+vS,u.y*2.6-t*2.4)));float n=fb(vec2(x*3.+vS,u.y*3.2-t*2.9));
float corpo=smoothstep(larg,larg*.3,abs(x))*smoothstep(1.02,.2,u.y+(.5-n)*.9)*smoothstep(0.,.04,u.y);float nuc=smoothstep(.35,1.,corpo*(1.25-u.y)+n*.15);vec3 c=mix(vec3(.7,.08,.01),vec3(1.,.36,.05),smoothstep(.08,.6,corpo));c=mix(c,vec3(1.,.8,.34),nuc*.9);
gl_FragColor=vec4(c*corpo*1.35,corpo*.8)*min(1.,vK*1.4);
#include <colorspace_fragment>
}` })); fogo.frustumCulled = false; fogo.renderOrder = 4; fogo.userData.minha = true; g.add(fogo);
  const quente = TAMPAS.map(([x, z]) => { const m = mancha(T, FOGO.raio, 0xff4a10); m.m.position.set(x, .17, z); g.add(m.m); return m; });
  return { g, solta: () => limpa(g), quadro(dt, L, t) { uT.value = t; for (let i = 0; i < N; i++) { const on = L.acesas.includes(i), queima = on && L.fase === 'queima', av = on && L.fase === 'avisa', p = av ? 1 - L.t / FOGO.avisa : 0; uF.value[i] += ((queima ? 1 : 0) - uF.value[i]) * Math.min(1, dt * (queima ? 14 : 5)); const q = quente[i].u; q.t.value = t; q.k.value += ((queima ? 1.5 : av ? .35 + p * (.8 + .5 * Math.sin(t * (8 + p * 18))) : 0) - q.k.value) * Math.min(1, dt * 12); quente[i].m.visible = q.k.value > .01; } } };
}

/* ---------- 3 · o frio ---------- */
export function criaFrio3D(T, kit, pai, leve) {
  const g = new T.Group(); pai.add(g); const tempo = { value: 0 };
  const fs = BRASEIROS5.map(([x, z]) => { const b = buildBraseiros(T, [{ x: 0, y: 0, z: 0 }], tempo); b.position.set(x, 0, z); b.children.forEach(o => { o.userData.minha = true; o.castShadow = o === b.children[0]; }); g.add(b); const c = mancha(T, FRIO.raio, 0xff8a30); c.m.position.set(x, .08, z); c.u.k.value = .5; g.add(c.m); return { b, c, k: 1 }; });
  const N = leve ? 260 : 620, pos = new Float32Array(N * 3), v = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 16; pos.set([Math.cos(a) * r, Math.random() * 9, Math.sin(a) * r], i * 3); v.push(1.2 + Math.random() * 1.6); }
  const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.BufferAttribute(pos, 3)); const neve = new T.Points(ng, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: 'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(52./-p.z,1.5,7.);gl_Position=projectionMatrix*p;}', fragmentShader: 'void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.86,.94,1.,smoothstep(.5,.1,r)*.75);\n#include <colorspace_fragment>\n}' })); neve.frustumCulled = false; neve.userData.minha = true; g.add(neve);
  const geada = mancha(T, 15.4, 0x4a86c8); geada.m.position.y = .05; g.add(geada.m);
  return { g, solta: () => limpa(g), quadro(dt, L, t) { tempo.value = t; geada.u.t.value = t * .15; geada.u.k.value = .1 + .16 * L.frio; for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= v[i] * dt; pos[i * 3] += Math.sin(t * .7 + i) * dt * .5; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 9; } ng.attributes.position.needsUpdate = true;
    fs.forEach((f, i) => { const on = L.aceso(L.fogos[i]), fim = on && L.fogos[i].t < 4; f.k += ((on ? fim ? .55 + .25 * Math.sin(t * 11) : 1 : 0) - f.k) * Math.min(1, dt * 5); const [, brasas, chama] = f.b.children; chama.visible = f.k > .04; brasas.material.color.setHex(0xff6a1c).multiplyScalar(.12 + .88 * f.k); f.c.u.t.value = t; f.c.u.k.value = f.k * .42; }); } };
}

/* ---------- 4 · o escudo de ouro ---------- */
export function criaEscudo3D(T, kit, pai) {
  const g = new T.Group(); pai.add(g); const es = Array.from({ length: 3 }, () => { const o = sombra(kit.Escudo.clone(true)); o.visible = false; g.add(o); const c = mancha(T, 1.15, 0xffc23a, 1); g.add(c.m); return { o, c, p: new T.Vector3(), on: 0 }; });
  const alvo = mancha(T, 1.7, 0xff1e1e, 1); g.add(alvo.m); let bate = 0;
  return { g, solta: () => limpa(g), barrou() { bate = 1; },
    /** vivos = [{ id, x, z, y, alto }] na arena; h = herói. O escudo fica entre o demônio e o herói. */
    quadro(dt, L, t, vivos, h) { bate = Math.max(0, bate - dt * 4); const prot = vivos.filter(v => L.protegido(v.id));
      es.forEach((e, i) => { const v = prot[i]; e.o.visible = e.c.m.visible = !!v; if (!v) { e.on = 0; return; } const a = Math.atan2(h.x - v.x, h.z - v.z) + Math.sin(t * 1.6 + i * 2) * .16, r = 1.05 * v.alto; if (!e.on) e.p.set(v.x, 6, v.z); e.on = 1; e.p.lerp(_v(T).set(v.x + Math.sin(a) * r, v.y + 1.15 * v.alto + Math.sin(t * 2 + i) * .06, v.z + Math.cos(a) * r), 1 - Math.exp(-9 * dt)); e.o.position.copy(e.p); e.o.rotation.set(0, a, bate * Math.sin(t * 40) * .15); e.o.scale.setScalar((.95 + bate * .25) * v.alto); e.c.m.position.set(v.x, v.y + .09, v.z); e.c.u.t.value = t; e.c.u.k.value = .55; });
      const m = vivos.find(v => v.id === L.marcado); alvo.m.visible = !!m; if (m) { alvo.m.position.set(m.x, m.y + .1, m.z); alvo.u.t.value = t * 2; alvo.u.k.value = 1.1 + .4 * Math.sin(t * 5); alvo.m.scale.setScalar(m.alto); } } };
}
let tmp = null; const _v = T => tmp || (tmp = new T.Vector3());

/* ---------- 5 · o eco ---------- */
export function criaEco3D(T, kit, pai) {
  const g = new T.Group(); pai.add(g); const ms = Array.from({ length: 6 }, () => { const a = mancha(T, ECO.raio, 0xffb83a, 1), b = mancha(T, ECO.raio, 0x7a4a08); a.m.visible = b.m.visible = false; g.add(a.m, b.m); return { a, b }; });
  return { g, solta: () => limpa(g), quadro(dt, L, t) { ms.forEach((q, i) => { const e = L.ecos[i]; q.a.m.visible = q.b.m.visible = !!e; if (!e) return; const k = 1 - e.t / ECO.espera; for (const o of [q.a, q.b]) { o.m.position.x = e.x; o.m.position.z = e.z; o.u.t.value = t * 3; } q.a.u.k.value = .55; q.b.u.k.value = .25 + k * .75; q.b.m.scale.setScalar(.15 + .85 * suave(k)); }); } };
}

/* ---------- as asas presas em cima da arena ---------- */
/** asas = grupo já pronto (createAsasJuizo) pendurado na trava. `desce(k)` 0 no alto, 1 na altura do herói; `quebra()` solta tudo. */
export function criaPresas3D(T, kit, pai, asas) {
  const g = new T.Group(); pai.add(g); const o = new T.Group(), trava = sombra(kit.Trava.clone(true)); trava.scale.setScalar(1.5); o.add(trava); asas.position.set(0, -.25, .1); o.add(asas); g.add(o);
  const co = correntes(T, kit.Elo, [[[-1.05, .3, 0], [-23, 15, -25]], [[1.05, .3, 0], [23, 15, -25]]], 2.6); o.add(co); let desce = 0, k = 0, cai = -1;
  return { g, o, desce(v) { desce = v; }, quebra() { cai = 0; asas.visible = false; }, get livre() { return cai >= 0; }, solta: () => limpa(g),
    quadro(dt, t) { k += (desce - k) * (1 - Math.exp(-1.5 * dt)); o.position.y = 8.6 - 6.1 * k + Math.sin(t * .9) * .08; o.rotation.y = -Math.PI / 2 + Math.sin(t * .35) * .12; if (cai >= 0 && cai < 1.3) { cai += dt; co.userData.poe(cai); trava.position.y -= cai * 9 * dt; trava.rotation.z += dt * 2; if (cai > .8) trava.visible = false; if (cai >= 1.3) co.visible = false; } } };
}
export const VISUAL5 = { jaulas: criaJaulas3D, fogo: criaFogo3D, frio: criaFrio3D, escudo: criaEscudo3D, eco: criaEco3D };
