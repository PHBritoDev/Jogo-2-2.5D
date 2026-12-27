/**
 * Mod 484 — a tela de entrada: os quatro Bispos no campo e a Ganância no ar, todos vivos, numa volta que não tem emenda.
 *
 * Cada um respira, olha em volta e segura a arma do seu jeito; de tempos em tempos um deles se mexe de verdade. Tudo que é
 * corpo, câmera e relâmpago é função pura do segundo da volta (dá um número inteiro de ciclos em VOLTA segundos), então o
 * último quadro encosta no primeiro. Brasa, névoa e nuvem não têm volta: exporta.mjs dissolve o fim no começo.
 */
export const VOLTA = 32;
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const volta = (t, n, fase = 0) => Math.sin(TAU * (t * n / VOLTA + fase));

/** Clipe que emenda em si mesmo: os últimos `b` segundos já vão virando o começo. */
function emenda(T, clip, b = .7) {
  const D = clip.duration, N = Math.round((D - b) * 30), dur = N / 30, a = new T.Quaternion(), q = new T.Quaternion();
  const tracks = clip.tracks.map(tr => { const it = tr.createInterpolant(), n = tr.getValueSize(), v = new Float32Array((N + 1) * n), ts = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) { const t = ts[i] = i / 30, k = suave(t / b), A = Array.from(it.evaluate(Math.min(t, D))); let R = A;
      if (k < 1) { const B = Array.from(it.evaluate(Math.min(D, dur + t))); if (n === 4) { a.fromArray(B); q.fromArray(A); R = a.slerp(q, k).toArray(); } else R = A.map((x, j) => B[j] + (x - B[j]) * k); }
      v.set(R, i * n); }
    return new tr.constructor(tr.name, ts, v); });
  return new T.AnimationClip(clip.name + '_volta', dur, tracks);
}
/** Passa um clipe de um corpo para outro do mesmo autor (mesmos nomes de osso) pela deformação de cada osso no mundo. */
function traduz(T, clip, de, para, nome) {
  const pele = m => { let s; m.traverse(o => { if (!s && o.isSkinnedMesh) s = o; }); return s.skeleton; }, S = pele(de), D = pele(para), inv = (K, b) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(K.boneInverses[K.bones.indexOf(b)]));
  const src = new Map(S.bones.map(b => [b.name, [b, inv(S, b)]])), pai = para.parent, guarda = [para.position.clone(), D.bones.map(b => [b, b.quaternion.clone(), b.position.clone()])]; if (pai) pai.remove(para);
  const mx = new T.AnimationMixer(de); mx.clipAction(clip).play(); const N = Math.round(clip.duration * 30), ts = new Float32Array(N + 1), out = new Map(), q = new T.Quaternion(), p = new T.Quaternion();
  const alvo = D.bones.filter(b => src.has(b.name)).map(b => [b, inv(D, b).invert(), src.get(b.name)]); for (const [b] of alvo) out.set(b, new Float32Array((N + 1) * 4));
  const ordem = []; para.traverse(o => { const a = alvo.find(x => x[0] === o); if (a) ordem.push(a); });
  for (let i = 0; i <= N; i++) { ts[i] = i / 30; mx.setTime(Math.min(ts[i], clip.duration - 1e-3)); de.updateMatrixWorld(true);
    for (const [b, bi, [s, si]] of ordem) { s.getWorldQuaternion(q).multiply(si).multiply(bi); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(p).invert(); b.quaternion.copy(p.multiply(q)); b.updateMatrixWorld(true); b.quaternion.toArray(out.get(b), i * 4); } }
  mx.stopAllAction(); for (const [b, a, c] of guarda[1]) { b.quaternion.copy(a); b.position.copy(c); } if (pai) pai.add(para);
  return new T.AnimationClip(nome, clip.duration, ordem.map(([b]) => new T.QuaternionKeyframeTrack(b.name + '.quaternion', ts, out.get(b))));
}

/** Monta a cena sobre o campo da abertura. `api` vem de loading-battle3d.js. */
export async function criaChefesVivos(api) {
  const { T, B, byId, loader, url, wings, stage, updateWeapons, cam, state, espadas, hash } = api;
  const clipe = (a, n) => a.gltf.animations.find(c => c.name === n), V = byId.bispo1, G1 = byId.ganancia, G2 = B.g2;
  // jeito de cada um ficar parado
  const REPOUSO = {
    bispo1: emenda(T, clipe(V, '_01a1b3e4_6f0c_705b_82f5_e9447d85cbef')),
    bispo2: emenda(T, traduz(T, clipe(V, 'Axe_Breathe_and_Look_Around'), V.model, byId.bispo2.model, 'machado')),
    bispo3: emenda(T, traduz(T, clipe(V, '_01a1b3e4_6f0c_705b_82f5_e9447d85cbef'), V.model, byId.bispo3.model, 'foice')),
    bispo4: emenda(T, T.AnimationUtils.subclip(clipe(byId.bispo4, 'Idle_14'), 'laminas', 0, 100, 30)), // depois disso o clipe vira de costas
  };
  const LUGAR = { bispo1: [-3.4, .3, .12], bispo2: [-1.15, 0, .05], bispo3: [1.15, 0, -.05], bispo4: [3.4, .3, -.12] };
  const CICLOS = { bispo1: 7, bispo2: 3, bispo3: 6, bispo4: 8 }, FASE = { bispo1: .1, bispo2: .35, bispo3: .55, bispo4: 0 };
  // o gesto de cada um: [clipe, entra em, começo do trecho, fim do trecho, velocidade]; nunca dois ao mesmo tempo
  const GESTO = { bispo1: ['mage_soell_cast_7', 4, 0, 2.6, .8], bispo3: ['Charged_Upward_Slash', 10, 0, 3.1, .85], bispo2: ['Attack', 17, 0, 2.7, .75], bispo4: ['Weapon_Combo', 24, 0, 3.6, .9] };
  const pt = new T.Vector3(), qt = new T.Quaternion(), giro = new T.Euler();
  const RAIOS = [[8, .7], [16, 1], [28, .8]];
  // brasas acesas subindo do campo: cada uma dá um número inteiro de subidas por volta, então também emendam
  const NB = 150, bp = new Float32Array(NB * 3), bs = new Float32Array(NB * 3); for (let i = 0; i < NB; i++) { bp.set([hash(i) * 20 - 10, 0, 4.4 - hash(i + 200) * 17], i * 3); bs.set([hash(i + 400), 3 + Math.floor(hash(i + 600) * 4), .5 + hash(i + 800)], i * 3); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('aS', new T.BufferAttribute(bs, 3));
  const brasas = new T.Points(bg, new T.ShaderMaterial({ uniforms: { uV: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    vertexShader: 'attribute vec3 aS; uniform float uV; varying float vA; varying float vQ; void main(){ float k=fract(aS.x+uV*aS.y); vec3 p=position; p.y=k*(3.4+aS.z*2.6); float w=6.28318*uV*aS.y; p.x+=sin(w+aS.x*40.)*.35+k*1.1; p.z+=cos(w*2.+aS.x*20.)*.2; vA=smoothstep(0.,.08,k)*pow(1.-k,1.3)*(.7+.3*sin(6.28318*uV*floor(60.+aS.x*50.)+aS.x*9.)); vQ=k; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(aS.z*66./-m.z,2.,26.); }',
    fragmentShader: 'varying float vA; varying float vQ; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; vec3 c=mix(vec3(1.,.72,.32),vec3(1.,.2,.04),vQ); gl_FragColor=vec4(c*(pow(1.-r,2.)*2.4+smoothstep(.35,0.,r)),vA); }' }));
  brasas.frustumCulled = false; api.field.add(brasas);
  // luz só para a Ganância, que fica longe da luz do chão
  const foco = new T.PointLight(0xffc49a, 46, 7.5, 1.6); foco.position.set(1.6, 4.6, -1.2); api.field.add(foco);
  const atos = {}, gestos = {}, empunha = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
  function poe() {
    G1.holder.visible = false; for (const e of espadas) { e.m.visible = true; e.m.scale.setScalar(1.15); }
    for (const id in LUGAR) { const [x, z, yaw] = LUGAR[id], a = stage(id, x, z, yaw, null); const ac = a.mixer.clipAction(REPOUSO[id]); ac.reset().play(); atos[id] = ac; gestos[id] = a.mixer.clipAction(clipe(a, GESTO[id][0])); gestos[id].reset().play();
      for (const w of a.weapons) w.boneWant = w.bone = w.pose === 'shoulder' ? 0 : 1; }
    G2.holder.visible = true; G2.holder.position.set(0, 2.6, -3.9); G2.holder.rotation.set(0, 0, 0); G2.model.rotation.set(0, 0, 0); for (const w of G1.weapons) { w.hand = G2.bones[w.side + 'Hand']; w.root.visible = true; w.boneWant = w.bone = 1; }
    G2.mixer.stopAllAction(); atos.g = G2.mixer.clipAction(G2.clips.GK_cast); gestos.g = G2.mixer.clipAction(G2.clips.Left_Slash); atos.g.reset().play(); gestos.g.reset().play();
  }
  /** Um quadro da volta: `t` em segundos (pode começar antes do zero, para o preparo). */
  function quadro(t, dt) {
    const u = ((t % VOLTA) + VOLTA) % VOLTA;
    let naMao = 0;
    for (const id in LUGAR) { const c = atos[id].getClip().duration, ac = atos[id]; ac.paused = true; ac.time = ((u * CICLOS[id] / VOLTA + FASE[id]) % 1) * c;
      const [, em, de, ate, vel] = GESTO[id], G = gestos[id], x = de + (u - em) * vel, g = suave((x - de) / .45) * suave((ate - x) / .6); G.paused = true; G.time = clamp(x, de, ate); G.setEffectiveWeight(g); ac.setEffectiveWeight(1 - g); byId[id].mixer.update(0);
      for (const w of byId[id].weapons) if (w.pose === 'shoulder') w.boneWant = w.bone = g; if (id === 'bispo4') naMao = g; }
    byId.bispo4.model.updateMatrixWorld(true); espadas.forEach((e, i) => { const h = byId.bispo4.bones[i ? 'LeftHand' : 'RightHand']; const lado = i ? 1 : -1;
      // paradas no ar, uma de cada lado, com a ponta para baixo; no gesto elas voltam para as mãos
      e.m.position.set(LUGAR.bispo4[0] + lado * .98, 1.95 + volta(u, 6, i * .5) * .09, LUGAR.bispo4[1] - .35).lerp(h.getWorldPosition(pt), naMao); e.m.quaternion.setFromEuler(giro.set(Math.PI, volta(u, 3, i * .3) * .5, lado * (.1 + volta(u, 5, i * .4) * .05))).slerp(h.getWorldQuaternion(qt).multiply(empunha), naMao); });
    const flut = volta(u, 8); G2.holder.position.y = 2.6 + flut * .16 + volta(u, 3) * .06; G2.holder.position.x = volta(u, 2) * .12; G2.model.rotation.z = volta(u, 2, .25) * .025;
    G2.flapPh = TAU * u * 32 / VOLTA; wings(G2, 0, 'calmo'); G2.blob.position.y = -G2.holder.position.y + .012; { const x = (u - 28) * .85, D = atos.g.getClip().duration - .02, g = suave(x / .4) * suave((3 - x) / .6); atos.g.paused = gestos.g.paused = true; atos.g.time = D * (.5 - .5 * Math.cos(TAU * u * 8 / VOLTA)); gestos.g.time = clamp(x, 0, 3); gestos.g.setEffectiveWeight(g); atos.g.setEffectiveWeight(1 - g); G2.mixer.update(0); } if (G2.bones.Hips && G2.hips0) G2.bones.Hips.quaternion.copy(G2.hips0); G2.model.updateMatrixWorld(true); updateWeapons(G1, dt); for (const e of G2.eyes) e.material.uniforms.uT.value = state.real;
    // relâmpago atrás das nuvens, na batida da música; brasas subindo do chão
    let raio = 0; for (const [em, k] of RAIOS) { const x = u - em; if (x >= 0 && x < 1.4) raio = Math.max(raio, k * (Math.exp(-x * 5) * .7 + (x > .16 ? Math.exp(-(x - .16) * 3.2) : 0))); } state.flash = raio; api.contra.intensity = 2.6 + raio * 5;
    brasas.material.uniforms.uV.value = u / VOLTA;
    cam.pos.set(volta(u, 1) * .55, .72 + volta(u, 1, .25) * .08, 7.5 - volta(u, 1, .3) * .3); cam.look.set(volta(u, 1) * .12, 2.45, -1); cam.fov = 45;
  }
  return { poe, quadro, atos };
}
