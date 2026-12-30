/**
 * Mod 509 — o desenho da travessia do Ato VI (regras em travessia6.js; pedras modeladas em TravessiaKit.glb).
 * O corpo do verme segue exatamente a curva que decide a batida: o que se vê é o que machuca.
 */
import { TRAV, EVENTOS, corpoDoSalto, alturaDoBote, alturaDoSalto, avisoDe, ondeTornado } from './travessia6.js';
import { createWormRig } from './verme-rig3d.js?v=mod464';
import { areiaMaterial } from './guardador3d.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
const RUIDO = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.6+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.12;}';

/** Um floco macio de areia. */
function grao64(T) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.45, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); }
/** Ar quente: fitas douradas que sobem girando, com a boca acesa na areia. */
function arQuente(T) {
  const g = new T.Group(), u = { t: { value: 0 }, k: { value: 1 } };
  const luz = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false,
    vertexShader: 'varying vec2 q;varying float fr,lj;void main(){q=uv;vec3 p=position;float b=1.+.35*pow(1.-uv.y,3.);p.xz*=b;vec4 m=modelViewMatrix*vec4(p,1.);fr=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));lj=length(m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float t,k;varying vec2 q;varying float fr,lj;${RUIDO}
void main(){float a=q.x*6.28318+q.y*3.4-t*.9;float fita=pow(.5+.5*sin(a*3.),7.)+.7*pow(.5+.5*sin(a*5.+2.),12.);float n=fb(vec2(q.x*14.,q.y*9.-t*2.6));
float f=(fita*(.35+n)+smoothstep(.62,.9,n)*.5)*smoothstep(1.,.35,q.y)*smoothstep(0.,.09,q.y)*smoothstep(0.,.55,fr);f*=smoothstep(3.,30.,lj);gl_FragColor=vec4(mix(vec3(.95,.36,.05),vec3(1.,.66,.26),n),clamp(f*.62*k,0.,.72));
#include <colorspace_fragment>
}` });
  const c = new T.CylinderGeometry(6.4, 6.4, 46, 40, 10, true); c.translate(0, 23, 0); const m = new T.Mesh(c, luz); m.renderOrder = 6; g.add(m); g.userData.u = u; return g;
}
/** O aviso na areia: o chão afunda e gira onde a boca vai sair. `beira` acende quando a mira trava. */
function sumidouro(T) {
  const u = { t: { value: 0 }, k: { value: 0 }, trava: { value: 0 } };
  const g = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,k,trava;varying vec2 p;${RUIDO}
void main(){float r=length(p),a=atan(p.y,p.x);float e=fb(vec2(a*1.9+log(r+.06)*3.4+t*2.,r*3.));float fundo=smoothstep(1.,.12,r);float beira=smoothstep(.13,.02,abs(r-.88+(e-.5)*.08));
vec3 c=mix(vec3(.34,.19,.09),vec3(.07,.035,.02),fundo)*(.6+.7*e);c=mix(c,mix(vec3(.95,.62,.28),vec3(1.,.24,.08),trava),beira);gl_FragColor=vec4(c,k*max(fundo*(.6+.4*e),beira*(.75+.25*sin(t*14.)*trava)));
#include <colorspace_fragment>
}` })); m.renderOrder = 3; m.visible = false; m.frustumCulled = false; return { m, u };
}

export function criaTravessia3D(T, cena, { rota, base, chao, kit, verme, leve = false }) {
  const g = new T.Group(); g.name = 'travessia-ato6'; cena.add(g); const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const noMundo = (s, u, h, out = V()) => { const p = rota.em(s, u); return out.set(p.x, base(s) + h, p.z); };
  // pedras: o grão fino vem do próprio lugar no mundo, para não parecer massa lisa de perto
  const grao = m => { const q = m.clone(); q.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;' + RUIDO).replace('#include <color_fragment>', '#include <color_fragment>\n{float l=fb(vec2(vPW.y*5.5+fb(vPW.xz*.35)*2.,vPW.x*.22+vPW.z*.19)),g2=fb(vPW.xz*2.3+vPW.y*1.7);diffuseColor.rgb*=(.74+.34*l)*(.84+.3*g2);}'); }; return q; };
  const mat = {}, pedra = nome => { const o = kit[nome].clone(true); o.traverse(m => { if (m.isMesh) { m.material = mat[m.material.uuid] ??= grao(m.material); m.castShadow = !leve; m.receiveShadow = true; } }); return o; };
  const quentes = [], furacoes = [];
  EVENTOS.forEach((e, i) => { const p = rota.em(e.s, e.u || 0);
    if (e.tipo === 'arco' || e.tipo === 'agulha') { const o = pedra(e.tipo === 'arco' ? 'Arco' : i % 2 ? 'AgulhaA' : 'AgulhaB'); o.position.set(p.x, Math.min(chao(p.x, p.z), base(e.s)) - (e.tipo === 'arco' ? .6 : 1.2), p.z); o.rotation.y = p.yaw + (e.tipo === 'arco' ? 0 : i * 1.7); g.add(o); }
    else if (e.tipo === 'quente') { const o = arQuente(T); o.position.set(p.x, chao(p.x, p.z) - .4, p.z); g.add(o); quentes.push({ o, e }); }
    else if (e.tipo === 'tornado') { const o = new T.Mesh(new T.CylinderGeometry(6.6, 2.1, 44, 26, 12, true), areiaMaterial(T)); o.renderOrder = 5; g.add(o); furacoes.push({ o, e }); } });
  /* --- areia no ar: um só conjunto de pontos para tudo (saída, queda, rastro das asas) --- */
  const N = leve ? 420 : 900, pp = new Float32Array(N * 3).fill(-1e4), pv = new Float32Array(N * 3), pl = new Float32Array(N), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const pts = new T.Points(pg, new T.PointsMaterial({ map: grao64(T), color: 0xb98348, size: 2.6, transparent: true, opacity: .8, depthWrite: false })); pts.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_PointSize=min(gl_PointSize,64.);'); }; pts.frustumCulled = false; g.add(pts); let pi = 0;
  const solta = (x, y, z, n, sobe, abre, vida = 2.6) => { for (let k = 0; k < n; k++) { const i = pi++ % N, a = Math.random() * 6.283, r = abre * Math.sqrt(Math.random()); pp[i * 3] = x + Math.cos(a) * r * .5; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z + Math.sin(a) * r * .5; pv[i * 3] = Math.cos(a) * r; pv[i * 3 + 1] = sobe * (.35 + Math.random()); pv[i * 3 + 2] = Math.sin(a) * r; pl[i] = vida * (.6 + Math.random() * .7); } };
  /* --- riscos de vento: dão a velocidade --- */
  const NR = leve ? 26 : 54, rg = new T.BufferGeometry(), rp = new Float32Array(NR * 6), risco = Array.from({ length: NR }, () => ({ s: Math.random() * 80, u: 0, h: 0, l: 0 })); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  const riscos = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xfff0d2, transparent: true, opacity: .3, depthWrite: false })); riscos.frustumCulled = false; g.add(riscos);
  const novoRisco = (r, longe) => { r.s = longe; const a = Math.random() * 6.283, d = 5 + Math.random() * 17; r.u = Math.cos(a) * d; r.h = Math.sin(a) * d * .7; r.l = 2.5 + Math.random() * 4; };
  risco.forEach(r => novoRisco(r, Math.random() * 90 - 10));
  /* --- o verme --- */
  const rig = createWormRig(T, verme.scene, { scale: 54 }), W = rig.root; W.name = 'verme-da-travessia'; W.visible = false; g.add(W);
  const furo = sumidouro(T), furos = [furo, sumidouro(T)]; for (const f of furos) g.add(f.m);
  /** A curva de poeira que mostra onde o corpo vai passar. */
  const NA = 90, ap = new Float32Array(NA * 3), ag = new T.BufferGeometry(); ag.setAttribute('position', new T.BufferAttribute(ap, 3)); const arco = new T.Points(ag, new T.PointsMaterial({ map: pts.material.map, color: 0xffb35a, size: 2.4, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); arco.frustumCulled = false; arco.renderOrder = 7; g.add(arco);
  const L = Array.from({ length: 40 }, () => V()), curva = [], face = V(), dorso = V(); let fecha = 0, boca = null, fora = false, relogio = 0;
  const poeFuro = (f, s, u, r, k, trava, t) => { const p = rota.em(s, u); f.m.visible = k > .01; f.m.position.set(p.x, Math.max(chao(p.x, p.z), base(s) - 1.5) + .5, p.z); f.m.scale.setScalar(r); f.u.k.value = k; f.u.trava.value = trava; f.u.t.value = t; };
  function estouro(s, u, forca = 1) { const p = rota.em(s, u); solta(p.x, chao(p.x, p.z), p.z, Math.round((leve ? 110 : 240) * forca), 21 * forca, 13); }
  /** Um quadro. S = estado de travessia6.js; heroi = posição no mundo. */
  function quadro(dt, S, heroi, cineOlha) {
    relogio += dt; const t = relogio, s = S.s; let vivo = false; for (const f of furos) f.m.visible = false; arco.material.opacity *= Math.exp(-6 * dt);
    for (const q of quentes) { q.o.visible = Math.abs(q.e.s - s) < 420; q.o.userData.u.t.value = t; q.o.userData.u.k.value += ((q.e.s < s - 1 ? .12 : 1) - q.o.userData.u.k.value) * Math.min(1, dt * 3); }
    for (const f of furacoes) { const d = f.e.s - s; f.o.visible = d < 300 && d > -90; if (!f.o.visible) continue; const p = rota.em(f.e.s, ondeTornado(f.e, s)); f.o.position.set(p.x, chao(p.x, p.z) + 21, p.z); f.o.material.uniforms.t.value = t * 1.6 + f.e.s; f.o.rotation.y -= dt * 2.4; if (Math.random() < dt * 26) solta(p.x, chao(p.x, p.z) + .5, p.z, 3, 6, 7, 1.5); }
    EVENTOS.forEach((e, i) => { const d = e.s - s, av = avisoDe(e); if (!av || d > av || d < -58) return; const k = suave((av - d) / 12);
      if (e.tipo === 'bote') { const u = S.mira[i] ?? S.u, H = alturaDoBote(e, s), p = rota.em(e.s, u); if (d > -30) poeFuro(furo, e.s, u, TRAV.boteR * 1.35, k * (d > 0 ? 1 : lim(1 + d / 30, 0, 1)), d < 24 ? 1 : 0, t); if (d > 0 && Math.random() < dt * 60) solta(p.x, chao(p.x, p.z), p.z, d < 24 ? 5 : 2, d < 24 ? 15 : 7, 7, 1.4);
        if (H > -14) { vivo = true; curva.length = 0; const y0 = base(e.s); for (let j = 0; j < 34; j++) { const h = H - j * 2.7, o = Math.sin(j * .28 + t * 1.8) * lim(j * .16, 0, 1.6); curva.push(L[j].set(p.x + p.dx * o, y0 + h, p.z + p.dz * o)); } face.set(-p.dx * .22, 1, -p.dz * .22).normalize(); dorso.set(p.dx, .2, p.dz); fecha += ((H > 24 ? .85 : -.16) - fecha) * Math.min(1, dt * 9); rig.pose(curva, { face, dorsal: dorso, close: fecha }); boca = { e, u, s: e.s }; } }
      else if (e.tipo === 'salto') { const sai = -e.lado * 39, entra = e.lado * 39; if (d > -20) { poeFuro(furos[0], e.s, sai, 9, k, d < 32 ? 1 : 0, t); poeFuro(furos[1], e.s, entra, 9, k * .9, d < 32 ? 1 : 0, t + 5); }
        if (d > 26) { arco.material.opacity = Math.min(.85, arco.material.opacity + dt * 5); for (let j = 0; j < NA; j++) { const x = ((j / NA + t * .22) % 1) * 78 - 39; noMundo(e.s, x * e.lado, alturaDoSalto(e, x) + Math.sin(j * 5.1) * 1.4, L[39]); ap[j * 3] = L[39].x + Math.sin(j * 9.7) * 1.2; ap[j * 3 + 1] = L[39].y; ap[j * 3 + 2] = L[39].z + Math.cos(j * 7.3) * 1.2; } ag.attributes.position.needsUpdate = true; }
        const C = corpoDoSalto(e, s, 80, 32); if (C.length) { vivo = true; curva.length = 0; C.forEach((c, j) => curva.push(noMundo(e.s, c.u, c.h, L[j]))); face.subVectors(curva[0], curva[2]).normalize(); const p = rota.em(e.s); dorso.set(p.dz * -e.lado * -face.y, Math.sqrt(Math.max(.05, 1 - face.y * face.y)), -p.dx * -e.lado * -face.y); fecha += ((C[0].h < 6 && C[0].u * e.lado > 20 ? .5 : -.16) - fecha) * Math.min(1, dt * 8); rig.pose(curva, { dorsal: dorso, close: fecha }); boca = { e, u: C[0].u, s: e.s };
          if (Math.random() < dt * 60) { const q = curva[6 + Math.floor(Math.random() * 16)]; solta(q.x, q.y - 4, q.z, 3, .5, 5, 1.6); } } } });
    if (!vivo && cineOlha > .02) { // de frente para ele: vem atrás, com o peito fora da areia
      vivo = true; const longe = 25 - 6 * cineOlha + Math.sin(t * 1.3) * 1.5; curva.length = 0; for (let j = 0; j < 34; j++) { const a = j * 2.6; curva.push(noMundo(s - longe - a * .82, S.u * .6 + Math.sin(a * .06 - t * 3.2) * a * .1, S.h * .7 + 3 + Math.sin(t * 2.1) * 1.4 - a * a * .022, L[j])); }
      face.subVectors(heroi, curva[0]).normalize(); fecha += ((Math.sin(t * 2.4) > .75 ? .55 : -.16) - fecha) * Math.min(1, dt * 7); rig.pose(curva, { face, close: fecha }); const q = curva[12]; if (Math.random() < dt * 80) solta(q.x, chao(q.x, q.z), q.z, 7, 13, 12, 1.8); }
    W.visible = vivo; if (vivo && !fora) fecha = -.1; fora = vivo;
    if (S.areia > .25 && Math.random() < dt * 60 * S.areia) solta(heroi.x, heroi.y + 1, heroi.z, 1, .4, 2.4, .8); // a areia que escorre das asas
    for (let i = 0; i < N; i++) { if (pl[i] <= 0) continue; pl[i] -= dt; pv[i * 3 + 1] -= 15 * dt; for (let c = 0; c < 3; c++) pp[i * 3 + c] += pv[i * 3 + c] * dt; if (pl[i] <= 0) pp[i * 3 + 1] = -1e4; } pg.attributes.position.needsUpdate = true;
    const v = S.vel + 26; risco.forEach((r, i) => { r.s -= v * dt; if (r.s < -14) novoRisco(r, 70 + Math.random() * 25); noMundo(s + r.s, S.u + r.u, Math.max(1, S.h + r.h), L[38]); noMundo(s + r.s + r.l, S.u + r.u, Math.max(1, S.h + r.h), L[39]); rp.set([L[38].x, L[38].y, L[38].z, L[39].x, L[39].y, L[39].z], i * 6); }); rg.attributes.position.needsUpdate = true; riscos.material.opacity = .2 + S.imp * .4;
  }
  function fim() { cena.remove(g); rig.dispose(); g.traverse(o => { if (o === rig.mesh || !o.isMesh && !o.isPoints && !o.isLineSegments) return; if (!Object.values(mat).includes(o.material)) { o.geometry.dispose(); o.material.dispose(); } }); for (const m of Object.values(mat)) m.dispose(); pts.material.map.dispose(); }
  return { g, quadro, estouro, solta, fim, rig, curva, L, get boca() { return boca; }, noMundo };
}

/** O último salto: ele erra o herói e entra de cabeça na porta da Ganância. de/ate = [x, z] no mundo. Devolve quadro(t) → 'bateu' | 'fim' | ''. */
export function criaSaltoFinal(T, cena, { verme, de, ate, chao, topo = 34 }) {
  const rig = createWormRig(T, verme.scene, { scale: 54 }); cena.add(rig.root); const L = Array.from({ length: 36 }, () => new T.Vector3()), face = new T.Vector3(), dx = ate[0] - de[0], dz = ate[1] - de[1], D = Math.hypot(dx, dz), ux = dx / D, uz = dz / D, y0 = chao(de[0], de[1]), y1 = chao(ate[0], ate[1]) + 5, up = new T.Vector3(); let bateu = false;
  const NP = 520, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const po = new T.Points(pg, new T.PointsMaterial({ map: grao64(T), color: 0xb98348, size: 4.2, transparent: true, opacity: 0, depthWrite: false })); po.frustumCulled = false; cena.add(po);
  for (let i = 0; i < NP; i++) { const a = Math.random() * 6.283, r = 6 + Math.random() * 17; pp.set([ate[0] + Math.cos(a) * 3, chao(ate[0], ate[1]) + Math.random() * 7, ate[1] + Math.sin(a) * 3], i * 3); pv.set([Math.cos(a) * r - ux * 7, 5 + Math.random() * 17, Math.sin(a) * r - uz * 7], i * 3); }
  let antes = 0;
  const em = (q, o) => { const k = q / D; const y = q < 0 ? y0 + q * 2.4 - 6 : y0 - 6 + (y1 - y0 + 6) * k + Math.sin(Math.min(1, k) * Math.PI) * topo; return o.set(de[0] + ux * (q < 0 ? q * .35 : q), y, de[1] + uz * (q < 0 ? q * .35 : q)); };
  return { rig, quadro(t) { const TB = 1.7, q = Math.min(1, t / TB) * D, desce = Math.max(0, t - TB - .7); if (t > TB + 3) { cena.remove(rig.root, po); rig.dispose(); pg.dispose(); po.material.map.dispose(); po.material.dispose(); return 'fim'; }
    const dt = Math.min(.05, t - antes); antes = t; if (t > TB) { const s = t - TB; po.material.opacity = .8 * Math.max(0, 1 - s / 2.9); for (let i = 0; i < NP; i++) { pv[i * 3 + 1] -= 11 * dt; for (let c = 0; c < 3; c++) { pv[i * 3 + c] *= 1 - 1.1 * dt; pp[i * 3 + c] += pv[i * 3 + c] * dt; } } pg.attributes.position.needsUpdate = true; }
    let c = q; for (let i = 0; i < L.length; i++) { em(c, L[i]); L[i].y -= desce * desce * 16; if (i) { const e = L[i - 1].distanceTo(L[i]); if (e > 3.2) L[i].lerpVectors(L[i - 1], L[i], 3 / e); } c -= 1.7; }
    face.subVectors(L[0], L[1]).normalize(); up.set(-ux * face.y, Math.max(.2, Math.hypot(face.x, face.z)), -uz * face.y); rig.pose(L, { face, dorsal: up, close: t > TB ? .5 : -.16 }); if (!bateu && t >= TB) { bateu = true; return 'bateu'; } return ''; } };
}
