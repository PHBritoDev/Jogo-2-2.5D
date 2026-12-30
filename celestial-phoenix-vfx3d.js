import { createChamas, createFaixas, vesteFogo, ruidoFogo, FOGOS } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
import { PHOENIX } from './celestial-phoenix3d.js';
/**
 * Mod 458 (G14) — Tornado da Fênix, refeito. Pedido do criador: "essa fênix está muito feia e muito genérica [...] pode fazer o
 * modelo 3D [...] colocar uns efeitos de fogo nela". A fênix agora é um corpo de verdade: o pássaro de lava que já existia no
 * jogo (PassaroLava.glb), posto em voo, com as asas de penas do AsasHeroi.glb e cinco plumas de fogo na cauda, tudo vestido
 * de brasa viva (chamas3d.js).
 *  • Forma-se de brasas na mão do herói, sobe em espiral e levanta o tornado; as asas batem com atraso da raiz até a ponta.
 *  • Nas voltas ela deita na curva e deixa um anel de fogo no ar; no alto abre as asas, recolhe e mergulha.
 *  • A pancada é uma supernova em volume (supernova3d.js), com penas em brasa que caem devagar.
 * Só desenha: o dano e os tempos continuam em celestial-phoenix3d.js.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, GRAU = Math.PI / 180;
const FUNIL_V = `uniform float uT,uR,uA,uGiro;varying vec2 v;varying float vB;void main(){v=uv;float y=uv.y,r=uR*(.16+.1*sin(y*9.-uT*5.)*y+.95*pow(y,1.25));float a=uv.x*6.2831853;
 vec3 p=vec3(cos(a)*r+sin(uT*2.7+y*4.2)*.34*y*uR,y*uA,sin(a)*r+cos(uT*2.1+y*3.6)*.34*y*uR);vec4 m=modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*vec3(cos(a),-.35,sin(a)));vB=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`;
const FUNIL_F = `uniform sampler2D uN;uniform float uT,uK,uGiro,uDentro;uniform vec3 c0,c1,c2,c3;varying vec2 v;varying float vB;
vec3 rampa(float h){return h<.33?mix(c3,c2,h*3.):h<.66?mix(c2,c1,(h-.33)*3.):mix(c1,c0,min(1.,(h-.66)*3.));}
void main(){float u=v.x*uGiro,y=v.y;float n=texture2D(uN,vec2(u+y*.85-uT*.95,y*1.25-uT*.3)).r,m=texture2D(uN,vec2(u*2.+y*1.9-uT*1.5,y*2.6-uT*.55)).g;
 float de=n*.72+m*.42,co=.5+.34*smoothstep(.55,1.,y)+.3*smoothstep(.09,0.,y)-.16*uDentro+(1.-uK)*.7,a=smoothstep(co,co+.15,de)*(.35+.65*smoothstep(0.,.45,vB));if(a<.01)discard;
 float h=clamp((de-co)*2.1+.16*(1.-y),0.,1.)*(1.-.35*uDentro);gl_FragColor=vec4(rampa(h)*a*1.1,a*mix(.62,.9,uDentro));}`;

/** Deixa o pássaro parado em pose de voo: bico em +Z, costas em +Y, sem pernas. Puro (os testes usam). */
export function poseDeVoo(p, saida) {
  const s = Math.sin(.6), c = Math.cos(.6), y = p.y - .44, z = -p.x; let Y = y * c - z * s, Z = y * s + z * c;
  const k = suave((Z - .14) / .2) * -.72, sk = Math.sin(k), ck = Math.cos(k), ay = Y - .02, az = Z - .16; Y = .02 + ay * ck - az * sk; Z = .16 + ay * sk + az * ck; saida.x = p.z; saida.y = Y; saida.z = Z; return saida;
}
export const ehPerna = p => p.y < .3 && p.x < .1;

export function criaCorpo(T, grupo, passaro, asas) {
  const ave = new T.Group(), v = new T.Vector3(); grupo.add(ave); let src = null; passaro.updateMatrixWorld(true); passaro.traverse(o => { if (!src && o.isMesh) src = o; }); if (src.skeleton) src.skeleton.update();
  const g0 = src.geometry, n = g0.attributes.position.count, P = new Float32Array(n * 3), perna = new Uint8Array(n);
  for (let i = 0; i < n; i++) { src.getVertexPosition(i, v).applyMatrix4(src.matrixWorld); perna[i] = ehPerna(v) ? 1 : 0; poseDeVoo({ x: v.x, y: v.y, z: v.z }, v); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
  const ix = [], I = g0.index; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (perna[a] + perna[b] + perna[c] < 2) ix.push(a, b, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', g0.attributes.uv); g.setIndex(ix); g.computeVertexNormals();
  const corpo = new T.Mesh(g, new T.MeshBasicMaterial({ map: src.material.map })); ave.add(corpo); const fogos = [vesteFogo(T, corpo, { onda: 2.4, pele: .045, ganho: 3.4, cauda: true })];
  /* asas: o plano delas é deitado para o voo; abrem no eixo Z da asa e batem no eixo Y */
  const ga = new T.Group(); ave.add(ga); ga.add(asas); const osso = {}; let ma = null; asas.traverse(o => { if (o.isBone) osso[o.name] = o; if (o.isSkinnedMesh) ma = o; }); asas.updateMatrixWorld(true);
  const raiz = osso.WingL_Root.getWorldPosition(new T.Vector3()).add(osso.WingR_Root.getWorldPosition(v)).multiplyScalar(.5); asas.position.sub(raiz);
  const lados = ['R', 'L'].map((L, i) => { const o = { s: i ? -1 : 1 }; for (const p of ['Root', 'Arm', 'Fore', 'Hand', 'FrontA', 'FrontB', 'BackA', 'BackB']) { const b = osso['Wing' + L + '_' + p], q = b.getWorldQuaternion(new T.Quaternion()).invert(); o[p] = { b, q0: b.quaternion.clone(), z: new T.Vector3(0, 0, 1).applyQuaternion(q), y: new T.Vector3(0, 1, 0).applyQuaternion(q) }; } return o; });
  ga.rotation.x = Math.PI / 2; ga.position.set(0, .07, .1); ga.scale.setScalar(1.05); /* só depois de medir os eixos acima */
  fogos.push(vesteFogo(T, ma, { onda: 1.7, pele: .05, ganho: 13 }));
  const qa = new T.Quaternion(), qb = new T.Quaternion(), gira = (o, p, z, y) => { const b = o[p]; b.b.quaternion.copy(b.q0).multiply(qa.setFromAxisAngle(b.z, o.s * z * GRAU)).multiply(qb.setFromAxisAngle(b.y, o.s * y * GRAU)); };
  return { ave, fogos, lados,
    /** abre 0..1, bate = fase (rad), forca = quanto bate, recolhe 0..1 no mergulho */
    asas(abre, fase, forca, recolhe) { const w = (8 + 74 * abre) * (1 - .8 * recolhe), b = d => Math.sin(fase - d + .4 * Math.sin(fase - d)) * forca;
      for (const o of lados) { gira(o, 'Root', w * .08, -8 * b(0)); gira(o, 'Arm', w * .22, -26 * b(0) - 6); gira(o, 'Fore', w * .62, -22 * b(.55)); for (const [p, d, k] of [['Hand', .9, 18], ['FrontA', 1.2, 13], ['FrontB', 1.6, 13], ['BackA', 1.1, 11], ['BackB', 1.5, 11]]) gira(o, p, (p === 'Hand' ? 10 : p[0] === 'F' ? 5 : -4) * abre * (1 - recolhe), -k * b(d)); } },
    ponta(i, out) { return lados[i].FrontB.b.getWorldPosition(out); } };
}

export function createPhoenixVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'TornadoFenix'; root.visible = false; scene.add(root);
  const chamas = createChamas(T, root, { max: 620 }), faixas = createFaixas(T, root, { faixas: 7, segs: 20 }), nova = createSupernova(T, root, { vagas: 2, leve: () => leve }); let leve = false;
  /* ---- tornado: duas paredes de fogo rasgadas ---- */
  const gf = new T.CylinderGeometry(1, 1, 1, 44, 18, true), cor = {}; FOGOS.fogo.forEach((c, i) => { cor['c' + i] = { value: new T.Vector3(...c) }; }); const tempo = { value: 0 };
  const funis = [[2, 1, 1], [3, .74, 0]].map(([giro, larg, fora], i) => { const u = { ...cor, uN: { value: ruidoFogo(T) }, uT: tempo, uR: { value: 1 }, uA: { value: 1 }, uK: { value: 0 }, uGiro: { value: giro }, uDentro: { value: 1 - fora } };
    const m = new T.Mesh(gf, new T.ShaderMaterial({ uniforms: u, vertexShader: FUNIL_V, fragmentShader: FUNIL_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation })); m.frustumCulled = false; m.renderOrder = i ? 8 : 9; m.visible = false; root.add(m); return { m, u, larg }; });
  /* ---- fênix ---- */
  const fenix = new T.Group(); fenix.visible = false; root.add(fenix); let corpo = null;
  const NP = 5, NN = 16, plumas = Array.from({ length: NP }, () => new Float32Array(NN * 3)), RASTRO = 46, rastro = new Float32Array(RASTRO * 3); let nr = 0, tr = 0, solto = false;
  const pos = new T.Vector3(), ant = new T.Vector3(), vel = new T.Vector3(0, 0, 1), dir = new T.Vector3(0, 0, 1), alvo = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), qr = new T.Quaternion(), cima = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), m4 = new T.Matrix4(), O = new T.Vector3();
  let t0 = 0, fase = 0, rola = 0, fim = 0, ultima = 'idle', conta = 0, sorte = .37; const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  function setCorpo(passaro, asas) { if (!corpo) { corpo = criaCorpo(T, fenix, passaro, asas); fenix.scale.setScalar(2.5); } }

  function update(state, camera, quality = 2) {
    if (!state.active && fim <= 0) { root.visible = false; ultima = 'idle'; return; } leve = quality === 0; root.visible = true;
    const t = state.active ? state.time : t0 + 1 / 60; if (t < t0) { t0 = 0; nr = 0; solto = false; chamas.clear(); nova.clear(); } const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; tempo.value = t; if (!state.active) fim -= dt;
    const { phase, age: A, p, bird, aim } = state, novo = phase !== ultima; ultima = phase; const H = innerHeight || 720, qt = leve ? .5 : 1; conta += dt * 60 * qt; let k = conta | 0; conta -= k; k = Math.min(3, k);
    const gy = ground(p.x, p.z), voando = ['cast', 'form', 'flight', 'capture', 'burst', 'orbit', 'ascend', 'dive'].includes(phase) && state.active;
    /* tornado */
    const forma = phase === 'form' ? suave(A / .8) : phase === 'flight' || phase === 'capture' ? 1 : phase === 'burst' ? 1 - suave(A / .28) : 0, aperta = phase === 'capture' ? suave(A / (state.prende || PHOENIX.capture)) : 0;
    for (const f of funis) { f.m.visible = forma > .02; f.m.position.set(p.x, Math.min(p.y, p.y), p.z); f.u.uR.value = f.larg * (2.5 + .5 * aperta) * (.4 + .6 * forma) * (phase === 'burst' ? 1 + 1.4 * suave(A / .25) : 1); f.u.uA.value = 6.6 * (.25 + .75 * forma); f.u.uK.value = forma; }
    if (forma > .2) for (let i = 0; i < k * 2; i++) { const g = al() * 6.283, y = al() * al(), r = .6 + y * 2.3; chamas.solta(p.x + Math.cos(g) * r, p.y + .25 + y * 5.6, p.z + Math.sin(g) * r, { vx: -Math.sin(g) * 5.5, vz: Math.cos(g) * 5.5, vy: 1.4, vida: .4 + al() * .35, de: .35, ate: .8 + y * .8, sobe: 3, estica: 1.7, chao: gy }); }
    if (phase === 'burst' && novo) { nova.explode({ x: p.x, y: p.y + 1.6, z: p.z, gy, raio: 5, paleta: 'solar', energia: 'magic3', dura: 1.7, pronta: true }); for (let i = 0; i < 34 * qt; i++) { const g = al() * 6.283, s = 5 + al() * 9; chamas.solta(p.x, p.y + .8, p.z, { vx: Math.cos(g) * s, vz: Math.sin(g) * s, vy: 1 + al() * 6, vida: .6 + al() * .7, de: .5, ate: 1.5, estica: 1.5, chao: gy }); } }
    /* corpo da fênix */
    fenix.visible = voando && !!corpo; pos.set(bird.x, bird.y, bird.z); if (!solto) { ant.copy(pos); solto = true; for (const w of plumas) for (let i = 0; i < NN; i++) { w[i * 3] = pos.x; w[i * 3 + 1] = pos.y; w[i * 3 + 2] = pos.z; } nr = 0; }
    if (voando) { if (dt > 0) { vel.subVectors(pos, ant).divideScalar(dt); ant.copy(pos); } const v = vel.length();
      const apice = phase === 'ascend' ? suave((A - .55) / .4) : 0, mergulho = phase === 'dive' ? suave(A / .16) : 0;
      alvo.copy(v > .5 ? a.copy(vel).divideScalar(v) : dir); if (apice > 0) { b.set(aim.x || p.x, bird.y - 1.2, aim.z || p.z); b.set(camera.position.x - pos.x, 0, camera.position.z - pos.z).normalize(); alvo.lerp(b, apice * .9).normalize(); } const ant_ = Math.atan2(dir.x, dir.z); dir.lerp(alvo, 1 - Math.exp(-dt * (mergulho ? 26 : 10))).normalize();
      const vira = Math.atan2(Math.sin(Math.atan2(dir.x, dir.z) - ant_), Math.cos(Math.atan2(dir.x, dir.z) - ant_)) / Math.max(dt, .004); rola += (Math.max(-.95, Math.min(.95, -vira * .17)) * (1 - apice) * (1 - mergulho) - rola) * (1 - Math.exp(-dt * 6));
      m4.lookAt(dir, O, cima); q.setFromRotationMatrix(m4); if (apice > 0) q.multiply(qr.setFromAxisAngle(a.set(1, 0, 0), -.75 * apice)); if (mergulho > 0) q.multiply(qr.setFromAxisAngle(Z, A * 9)); fenix.position.copy(pos); fenix.quaternion.copy(q).multiply(qr.setFromAxisAngle(Z, rola));
      const nasce = suave(state.time / 1.15), tam = 2.5 * (.35 + .65 * nasce) * (1 + .5 * apice) * (phase === 'dive' ? 1.5 : 1); fenix.scale.setScalar(tam);
      const ritmo = phase === 'ascend' ? 2.9 - 1.9 * apice : phase === 'orbit' ? 1.5 : 1.9; fase += dt * 6.283 * ritmo;
      if (corpo) { corpo.asas(.35 * nasce + .65, fase, (phase === 'ascend' ? 1.25 : .85) * (1 - .6 * apice), mergulho); const forca = .09 + .03 * Math.min(1, v / 10); for (const f of corpo.fogos) { f.u.uT.value = t; f.u.uForma.value = nasce; f.u.uBrilho.value = 1.05 + .5 * apice + .5 * mergulho; f.u.uPele.value = .05; f.u.uTras.value.copy(dir).multiplyScalar(-(forca * 5 + mergulho * 1.5)); f.u.uTras.value.y += .18; if (f.pele) f.pele.visible = !leve; } }
      fenix.updateMatrixWorld(true); const cauda = a.set(0, -.05, -.42).applyMatrix4(fenix.matrixWorld); if (dt > 0) tr += dt; const cx = cauda.x, cy = cauda.y, cz = cauda.z;
      /* plumas: cada nó segue o da frente e abre em leque */
      faixas.comeca(camera, t); const seg = .19 * tam / 2.5 * 1.25; for (let j = 0; j < NP; j++) { const w = plumas[j], le = (j - (NP - 1) / 2) / 2; b.set(le * .16, 0, -.4).applyMatrix4(fenix.matrixWorld); w[0] = b.x; w[1] = b.y; w[2] = b.z; b.set(le * .5, .08 * Math.sin(t * 2.4 + j), -1).applyQuaternion(fenix.quaternion);
        for (let i = 1; i < NN; i++) { const o = i * 3, u = i / NN, wv = Math.sin(t * 4.2 - i * .55 + j * 1.3) * .035 * u; let dx = w[o] - w[o - 3] + b.x * seg * .55 * (1 - u) + wv, dy = w[o + 1] - w[o - 2] + b.y * seg * .55 * (1 - u) - .012 * u + wv, dz = w[o + 2] - w[o - 1] + b.z * seg * .55 * (1 - u) - wv; const l = Math.hypot(dx, dy, dz) || 1, r = seg / l; w[o] = w[o - 3] + dx * r; w[o + 1] = w[o - 2] + dy * r; w[o + 2] = w[o - 1] + dz * r; }
        faixas.poe(w, NN, .19 * tam / 2.5 * (j === 2 ? 1.25 : 1), nasce, j % 2 ? 'fogo' : 'ouro', j * .21, u => .5 + .9 * Math.sin(Math.min(1, u * 1.15) * 2.7)); }
      /* rastro do caminho */
      if (tr > .03) { tr = 0; rastro.copyWithin(3, 0, (RASTRO - 1) * 3); nr = Math.min(RASTRO, nr + 1); } rastro[0] = cx; rastro[1] = cy; rastro[2] = cz; if (!nr) nr = 1; if (phase === 'orbit' || phase === 'ascend' || phase === 'dive') faixas.poe(rastro, phase === 'orbit' ? nr : Math.min(nr, 18), phase === 'dive' ? .85 : .5, .95, 'fogo', .7, u => Math.min(1, .25 + u * 5) * (1 - .5 * u)); faixas.termina();
      if (corpo) for (let i = 0; i < k; i++) { const s = i + (al() > .5 ? 1 : 0) & 1; corpo.ponta(s, b); chamas.solta(b.x, b.y, b.z, { vx: vel.x * .12, vy: vel.y * .12, vz: vel.z * .12, vida: .35 + al() * .35, de: .34, ate: .12, sobe: 1.2, estica: 1.4 }); const r = al(); chamas.solta(cx + (al() - .5) * .5, cy + (al() - .5) * .4, cz + (al() - .5) * .5, { vx: vel.x * .2 * r, vy: vel.y * .2 * r, vz: vel.z * .2 * r, vida: .45 + r * .5, de: phase === 'dive' ? 1.1 : .5, ate: phase === 'dive' ? .5 : .16, sobe: 1.5, estica: 1.5 }); }
      if (phase === 'cast') for (let i = 0; i < k * 2; i++) { const g = al() * 6.283, r = 1.6 + al(); chamas.solta(pos.x + Math.cos(g) * r, pos.y + (al() - .5) * 2, pos.z + Math.sin(g) * r, { vx: -Math.cos(g) * r * 2.6, vz: -Math.sin(g) * r * 2.6, vida: .42, de: .16, ate: .34, sobe: 0, estica: 2 }); }
    } else { faixas.clear(); solto = false; }
    /* pancada, queimadura e cinzas */
    if (phase === 'impact' && novo) { const g = ground(aim.x, aim.z); nova.explode({ x: aim.x, y: aim.y + .3, z: aim.z, gy: g, raio: 7.6, paleta: 'solar', energia: 'magic3', dura: 1.9, pronta: true });
      for (let i = 0; i < 46 * qt; i++) { const w = al() * 6.283, s = 3 + al() * 10; chamas.solta(aim.x, g + .4, aim.z, { vx: Math.cos(w) * s, vz: Math.sin(w) * s, vy: 2 + al() * 8, vida: .7 + al() * .9, de: .7, ate: 1.9, sobe: 1, estica: 1.5, chao: g }); }
      for (let i = 0; i < 30 * qt; i++) { const w = al() * 6.283, s = 2 + al() * 6; chamas.solta(aim.x, aim.y + 1, aim.z, { vx: Math.cos(w) * s, vz: Math.sin(w) * s, vy: 6 + al() * 7, vida: 1.8 + al() * 1.4, de: .3, ate: .1, sobe: -2.6, estica: 2.6, chao: g, cor: i % 3 ? 'fogo' : 'ouro' }); } }
    if (phase === 'burn' || phase === 'impact') { const g = ground(aim.x, aim.z), f = phase === 'burn' ? 1 - .6 * suave(A / PHOENIX.burn) : 1; for (let i = 0; i < k * 2; i++) { const w = al() * 6.283, r = Math.sqrt(al()) * (phase === 'burn' ? 1.5 : 2.4); chamas.solta(aim.x + Math.cos(w) * r, g + .1 + al() * .5, aim.z + Math.sin(w) * r, { vida: .55 + al() * .5, de: .45 * f, ate: 1.1 * f, sobe: 4.5, vy: 1.4, estica: 1.35, chao: g }); } }
    if (state.active) fim = 1.6; chamas.update(dt); nova.update(dt, camera, H);
  }
  return { root, update, setCorpo, get corpo() { return corpo; }, chamas, clear() { root.visible = false; fim = 0; t0 = 0; solto = false; chamas.clear(); faixas.clear(); nova.clear(); fenix.visible = false; },
    dispose() { scene.remove(root); chamas.dispose(); faixas.dispose(); nova.dispose(); gf.dispose(); for (const f of funis) f.m.material.dispose(); if (corpo) for (const f of corpo.fogos) f.dispose(); } };
}
