/**
 * Mod 469 (R3) — o corpo e os efeitos do voo: asas presas às costas, pose de planeio/batida/mergulho, penas soltas e o ar que sai
 * da ponta das asas. O movimento vem de voo3d.js; aqui só se desenha.
 */
import { createAsasJuizo, TINTAS } from './asas-juizo3d.js';
import { createPenas, createRastroAsa } from './penas3d.js';

const mola = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));

/**
 * Prende o grupo das asas no osso das costas pela pose de descanso do esqueleto (a matriz de ligação da malha), e não pela pose do
 * quadro: assim elas nascem sempre retas, seja correndo, ajoelhado, no pulo ou no meio de um giro do corpo. O modelo olha para +z.
 */
export function prendeAsas(T, grupo, modelo, osso, { escala = .56, tam = 1.62, atras = .05, sobe = 0 } = {}) {
  let inv = null; modelo.traverse(o => { if (!inv && o.isSkinnedMesh) { const i = o.skeleton.bones.indexOf(osso); if (i >= 0) inv = o.skeleton.boneInverses[i]; } }); if (!inv) return null;
  const s = modelo.getWorldScale(new T.Vector3()).x || 1, p = new T.Vector3().setFromMatrixPosition(inv.clone().invert());
  const M = new T.Matrix4().compose(new T.Vector3(p.x, p.y + sobe / s, p.z - atras / s), new T.Quaternion(), new T.Vector3().setScalar(tam * escala / .56 / s)); M.premultiply(inv);
  osso.add(grupo); M.decompose(grupo.position, grupo.quaternion, grupo.scale); modelo.updateMatrixWorld(true); return grupo;
}

export function createVooVisual(T, cena, { aimBone, turnBone, poseRig, leve = false }) {
  const grupo = new T.Group(), asas = createAsasJuizo(T, grupo, TINTAS.voo), penas = createPenas(T, cena, { quantas: leve ? 16 : 40 }), rastros = [createRastroAsa(T, cena), createRastroAsa(T, cena)];
  let preso = null, peso = 0, some = 1.02, pitch = 0, roll = 0, tempo = 0, prox = 2, pernas = null, luz = 0, perna = 0, tMostra = 0, tronco = []; const qM = new T.Quaternion(), qP = new T.Quaternion(), qT = new T.Quaternion(); const D = new T.Vector3(), bu = new T.Vector3(), bf = new T.Vector3(), lado = new T.Vector3(), W = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0), pontas = [new T.Vector3(), new T.Vector3()];
  const dir = (r, u, f) => D.set(0, 0, 0).addScaledVector(lado, r).addScaledVector(bu, u).addScaledVector(bf, f).normalize();
  function garante(modelo, yaw) { const rig = poseRig(modelo); if (!asas.pronta || !rig) return null; if (preso !== modelo) { prendeAsas(T, grupo, modelo, rig.upper || rig.chest); preso = modelo; tronco = troncoReto(modelo, rig.upper || rig.chest); pernas = ['LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot', 'RightUpperLeg', 'RightLowerLeg', 'RightFoot'].map((n, i) => modelo.getObjectByName(n) || modelo.getObjectByName(['mixamorigLeftUpLeg', 'mixamorigLeftLeg', 'mixamorigLeftFoot', 'mixamorigRightUpLeg', 'mixamorigRightLeg', 'mixamorigRightFoot'][i])); } return rig; }
  /** Quadril e coluna na pose de descanso: o clipe que toca por baixo (guarda de luta, corrida) deixava o peito virado de lado e uma asa mais alta que a outra. */
  function troncoReto(modelo, osso) { const L = []; let esq = null; modelo.traverse(o => { if (!esq && o.isSkinnedMesh && o.skeleton.bones.includes(osso)) esq = o.skeleton; }); for (let b = osso; esq && b && b.isBone; b = b.parent) { const i = esq.bones.indexOf(b); if (i >= 0) L.unshift([b, new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(esq.boneInverses[i].clone().invert()))]); } return L; }
  function endireita(modelo, w) { modelo.getWorldQuaternion(qM); for (const [b, q] of tronco) { b.parent.getWorldQuaternion(qP).invert(); b.quaternion.slerp(qT.copy(qP).multiply(qM).multiply(q), w); b.updateMatrixWorld(true); } }
  /** Penas em volta do corpo: abrir, fechar e bater. */
  function solta(p, n, forca = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = .4 + Math.random() * 1.1; penas.solta(p.x + Math.cos(a) * r, p.y + .7 + Math.random() * 1.1, p.z + Math.sin(a) * r, { v: { x: Math.cos(a) * 2.2 * forca, y: (Math.random() - .3) * 2.4 * forca, z: Math.sin(a) * 2.2 * forca }, vida: 2.6 + Math.random() * 2.4 }); } }
  /**
   * q: { dt, modelo, yaw, on, vel, vy, mergulho, curva, cansado, pos, camera, chao, inclina(modelo,pitch,lift), mostra }
   * mostra: 0 = nada; 1 = asas à vista com o herói em pé, sem mexer na pose dele (cenas): nascem dobradas e depois abrem.
   */
  function quadro(q) {
    const dt = q.dt; tempo += dt; penas.update(dt, q.chao); peso = mola(peso, q.on ? 1 : 0, q.on ? 7 : 9, dt); const vivo = q.on || !!q.mostra; tMostra = q.mostra ? tMostra + dt : 0; some = vivo ? Math.max(0, some - dt * (q.mostra ? .62 : 2.4)) : Math.min(1.02, some + dt * (q.modoCena ? .7 : 2.6)); luz = Math.max(q.on ? .05 : 0, luz - dt * 1.5);
    if (peso < .004 && !vivo) { peso = 0; if (some >= 1.02) grupo.visible = false; }
    const rig = (vivo || grupo.visible) && q.modelo ? garante(q.modelo, q.yaw) : null; if (!rig) { for (const r of rastros) r.update(dt, pontas[0], q.camera, 0); return false; }
    grupo.visible = some < 1.02; const rapido = Math.min(1, q.vel / 12), alvoP = q.on ? q.mergulho ? 1.95 : (.12 + 1.0 * rapido - Math.max(0, q.vy) * .055 - (q.cansado ? .1 : 0)) : 0;
    pitch = mola(pitch, alvoP, q.on ? 4.2 : 9, dt); roll = mola(roll, q.on ? q.curva * .62 : 0, 4, dt);
    if (peso > 0) { q.inclina(q.modelo, pitch, Math.sin(tempo * 1.5) * .05 * peso); q.modelo.rotation.z = roll; q.modelo.updateMatrixWorld(true); endireita(q.modelo, peso);
      const cp = Math.cos(pitch), sp = Math.sin(pitch), fx = Math.sin(q.yaw), fz = Math.cos(q.yaw); bu.set(fx * sp, cp, fz * sp); bf.set(fx * cp, -sp, fz * cp); lado.set(fz, 0, -fx); /* esquerda do herói (o modelo olha para +z) */
      bu.applyAxisAngle(W.set(fx, 0, fz), -roll); lado.applyAxisAngle(W, -roll); bf.applyAxisAngle(W, -roll);
      const m = q.mergulho ? 1 : 0, g = rapido * (1 - m), p = 1 - Math.max(g, m), o = Math.sin(tempo * 1.9) * .05, w = peso;
      turnBone(rig.chest, lado, -.12 * g * w); if (rig.head) turnBone(rig.head, lado, -(.62 * g + .5 * m) * w);
      /* planando os braços abrem para trás; parado eles descem soltos; no mergulho colam no corpo */
      for (const [ua, la, h, s] of [[rig.lua, rig.lla, rig.lh, 1], [rig.rua, rig.rla, rig.rh, -1]]) { aimBone(ua, la, dir(s * (.62 * g + .42 * p + .2 * m), -.62 * g - .86 * p - .95 * m + o, -.34 * g + .1 * p - .2 * m), w); aimBone(la, h, dir(s * (.42 * g + .2 * p + .06 * m), -.86 * g - .84 * p - .97 * m, .05 * g + .42 * p - .12 * m), w); }
      perna = mola(perna, q.vy > 2 ? 1 : 0, 6, dt); if (pernas.every(Boolean)) for (const [i, s, d] of [[0, 1, 0], [3, -1, 1]]) { const dobra = (d ? .5 : .14) * (1 - m) + .35 * perna, bal = Math.sin(tempo * 1.6 + d * 1.7) * .05; aimBone(pernas[i], pernas[i + 1], dir(s * .09, -1, .1 * p + dobra * .55 + bal), w); aimBone(pernas[i + 1], pernas[i + 2], dir(s * .05, -1, -dobra * 1.1 - .12 - bal), w); aimBone(pernas[i + 2], pernas[i + 2].children.find(c => c.isBone) || pernas[i + 2], dir(0, -1, .22), w * .8); } }
    asas.posa({ dt, t: tempo, abre: q.on ? 1 : q.mostra ? (tMostra < 1.5 ? .02 : .86) : .2, bate: q.on && !q.mergulho && rapido < .25 ? .42 : q.cansado ? .3 : 0, ritmo: 1.15, mergulho: q.mergulho ? 1 : 0, curva: q.curva, plano: q.on ? .3 + .7 * rapido : 0, some: Math.min(1, some), luz, brilho: some > 0 && some < 1 ? .5 : 0 });
    grupo.updateMatrixWorld(true); ['WingL_FrontB', 'WingR_FrontB'].forEach((n, i) => { const b = asas.osso(n); if (b) { b.getWorldPosition(pontas[i]); W.set(i ? -1 : 1, 0, 0); } rastros[i].update(dt, pontas[i], q.camera, q.on && some < .3 ? Math.max(0, Math.min(1, (q.vel - 9) / 8)) * (q.mergulho ? 1 : .62) : 0, q.mergulho ? .06 : .035); });
    if (q.on) { prox -= dt; if (prox <= 0) { prox = 1.6 + Math.random() * 2.6; solta(q.pos, 1, .3); } }
    return peso > .5;
  }
  /** Compila os materiais antes do primeiro salto, para o jogo não engasgar bem na hora de abrir as asas. */
  function aquece(renderer, camera) { const v = grupo.visible; cena.add(grupo); grupo.visible = true; try { (renderer.compileAsync ? renderer.compileAsync(cena, camera) : Promise.resolve(renderer.compile(cena, camera))).catch(() => {}); } catch (e) { /* compila no primeiro uso */ } grupo.visible = v; if (!preso) cena.remove(grupo); }
  return { aquece, poe: o => asas.poe(o), get pronta() { return asas.pronta; }, quadro, solta, /** Cena: a asa que nasceu dobrada abre de uma vez. */ estala(p) { asas.bater(.8); luz = 1; solta(p, leve ? 10 : 26, 1.6); }, bateu(p) { asas.bater(1); luz = .4; if (Math.random() < .7) solta(p, leve ? 1 : 2, .5); }, abre(p) { some = Math.min(some, .98); asas.bater(1); luz = 1; solta(p, leve ? 6 : 14, 1.2); }, fecha(p) { solta(p, leve ? 5 : 10, .9); }, get peso() { return peso; }, asas, penas };
}
