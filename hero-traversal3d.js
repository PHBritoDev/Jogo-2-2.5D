/**
 * MOD 394 — Travessia do herói: NADO, QUEDA e câmera de queda.
 *
 * Antes: a água funda era só visual. Quem pulava num lago afundava até o leito (8 m abaixo da superfície), ficava preso
 * entre células bloqueadas e, em alguns pontos, andava "dentro do chão". Quedas altas deixavam a câmera para trás
 * (o foco subia a 6/s e a câmera a 8/s: a 30 m/s o herói saía do quadro por baixo).
 *
 * Aqui ficam as REGRAS puras (testadas em node) e as POSES procedurais (ossos apontados em espaço de mundo, como o
 * sistema de poses do Marco 11: não depende dos eixos locais do rig). Nenhum GLB novo, nenhum download.
 */

import { pontoRedondo } from './ponto-redondo3d.js';
export const SWIM = Object.freeze({
  depth: 1.45,      // lâmina mínima (m) para nadar; abaixo disso é vau (wadeMul)
  float: 1.22,      // pés abaixo da superfície ao nadar (cabeça e ombros fora d'água)
  speed: 2.35,      // m/s nadando
  sprint: 3.45,     // m/s com CORRER
  exit: .95,        // quando o leito sobe a ponto de os pés tocarem (lâmina < float - folga), volta a andar
  hopOut: 6.2,      // impulso do pulo para sair d'água
  bobAmp: .055, bobHz: .6
});
export const FALL = Object.freeze({
  poseAfter: .38,   // s no ar antes da pose de queda
  poseSpeed: -5.2,  // m/s descendo para começar a pose
  heavy: -16,       // pouso pesado (tremor + poeira)
  terminal: -44     // velocidade terminal (m/s)
});

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Água sob o herói: `surface` e `floor` em Y de mundo (ou null). */
export function waterAt(surface, floor) {
  if (!Number.isFinite(surface) || !Number.isFinite(floor)) return null;
  const depth = surface - floor;
  return depth > .02 ? { surface, floor, depth, deep: depth >= SWIM.depth } : null;
}

/**
 * Decide o estado de nado.
 * @param {object} s  { swimming, water (waterAt), feetY, supportY (deque/ponte/telhado sob os pés, ou -Infinity), vy }
 * @returns 'enter' | 'stay' | 'exit' | 'none'
 */
export function swimDecision({ swimming, water, feetY, supportY = -Infinity, vy = 0 }) {
  // Um deque/ponte acima da linha d'água sustenta o herói: não é nado.
  const onDeck = water && supportY > water.surface - .35 && feetY >= supportY - .2;
  if (swimming) {
    if (!water || onDeck) return 'exit';
    if (water.depth < SWIM.float + .2) return 'exit';             // o leito subiu: anda para fora
    if (feetY > water.surface + .25 && vy > 0) return 'exit';     // saltou para fora d'água
    return 'stay';
  }
  if (!water || !water.deep || onDeck) return 'none';
  // Entra quando os pés cruzam a linha de flutuação (caindo, pulando ou andando para o fundo).
  return feetY <= water.surface - SWIM.float + .06 ? 'enter' : 'none';
}

/** Mola de flutuação: mergulha com o embalo da queda e volta à superfície sem quicar. */
export function buoyancyStep(y, vy, targetY, dt) {
  const k = 26, c = 9.5;                         // ~criticamente amortecido
  vy += ((targetY - y) * k - vy * c) * dt;
  vy = clamp(vy, -9, 5);
  return [y + vy * dt, vy];
}

/** Velocidade de entrada → força do respingo (0..1). */
export function splashStrength(vy) { return clamp((-vy - 1.5) / 18, .12, 1); }

/** Peso da pose de queda (0..1): só em queda de verdade, não no topo de um pulo comum. */
export function fallWeight(airT, vy) { return smooth(FALL.poseAfter, FALL.poseAfter + .35, airT) * smooth(FALL.poseSpeed, FALL.poseSpeed - 6, vy); }

/**
 * Foco vertical da câmera: acompanha quedas (atraso limitado a ~1,4 m e um pouco de "olhar para baixo"), mas continua
 * suave em pulos curtos e degraus.
 */
export function followFocusY(focusY, wantY, vy, grounded, dt) {
  const falling = !grounded && vy < -4;
  const rate = falling ? 6 + Math.min(30, -vy * 1.1) : 6;
  const lead = falling ? clamp(vy * .07, -2.4, 0) : 0;
  const goal = wantY + lead;
  let y = focusY + (goal - focusY) * Math.min(1, dt * rate);
  if (falling) y = clamp(y, goal - 1.4, goal + 1.4);
  else if (Math.abs(y - wantY) > 6) y = wantY + Math.sign(y - wantY) * 6; // teleportes/resgates
  return y;
}
/** Posição vertical da câmera: em quedas, nunca fica mais de `gap` metros longe do braço desejado. */
export function followCameraY(camY, wantY, vy, grounded, dt) {
  if (grounded || vy > -4) return camY;
  const gap = 2.2, y = camY + (wantY - camY) * (1 - Math.exp(-(10 + Math.min(26, -vy)) * dt));
  return clamp(y, wantY - gap, wantY + gap);
}

/* ===================== POSES PROCEDURAIS ===================== */
const BONES = {
  hips: ['Hips', 'mixamorigHips'], chest: ['Chest', 'mixamorigSpine1'], head: ['Head', 'mixamorigHead'],
  lua: ['LeftUpperArm', 'mixamorigLeftArm'], lla: ['LeftLowerArm', 'mixamorigLeftForeArm'], lh: ['LeftHand', 'mixamorigLeftHand'],
  rua: ['RightUpperArm', 'mixamorigRightArm'], rla: ['RightLowerArm', 'mixamorigRightForeArm'], rh: ['RightHand', 'mixamorigRightHand'],
  lul: ['LeftUpperLeg', 'mixamorigLeftUpLeg'], lll: ['LeftLowerLeg', 'mixamorigLeftLeg'], lf: ['LeftFoot', 'mixamorigLeftFoot'],
  rul: ['RightUpperLeg', 'mixamorigRightUpLeg'], rll: ['RightLowerLeg', 'mixamorigRightLeg'], rf: ['RightFoot', 'mixamorigRightFoot']
};

/** Ciclo do nado de peito (fase 0..1): direções dos braços/pernas no referencial do CORPO (f frente, u cima, r direita). */
export function breaststroke(phase) {
  const p = ((phase % 1) + 1) % 1;
  // 0–.38 puxada (braços abrem e descem), .38–.55 recuperação (mãos sob o queixo), .55–1 deslize (braços estendidos)
  const pull = smooth(0, .38, p) * (1 - smooth(.38, .55, p)), tuck = smooth(.3, .5, p) * (1 - smooth(.55, .72, p)), glide = 1 - Math.max(pull, tuck);
  const kick = smooth(.36, .52, p) * (1 - smooth(.6, .82, p)); // pernas encolhem na recuperação e chutam no deslize
  return { pull, tuck, glide, kick };
}

export function createTraversalPoses(THREE) {
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
  const UP = new THREE.Vector3(0, 1, 0);
  function rigOf(root) {
    if (root.userData.travRig !== undefined) return root.userData.travRig;
    const r = {};
    for (const k in BONES) for (const n of BONES[k]) { const b = root.getObjectByName(n); if (b && b.isBone) { r[k] = b; break; } }
    root.userData.travRig = r.lua && r.lla && r.lh && r.rua && r.rla && r.rh && r.lul && r.lll && r.lf && r.rul && r.rll && r.rf ? r : null;
    return root.userData.travRig;
  }
  function aim(b, child, dir, w) {
    if (!b || !child || w <= 0) return;
    b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    const cur = _b.setFromMatrixPosition(child.matrixWorld).sub(_a.setFromMatrixPosition(b.matrixWorld)); if (cur.lengthSq() < 1e-8) return; cur.normalize();
    _q.setFromUnitVectors(cur, dir); _q2.identity().slerp(_q, w);
    b.getWorldQuaternion(_q3); _q2.multiply(_q3); b.parent.getWorldQuaternion(_q3).invert(); b.quaternion.copy(_q3.multiply(_q2)); b.updateMatrixWorld(true);
  }
  function turn(b, axis, ang) {
    if (!b || !ang) return; b.updateWorldMatrix(true, false); _q.setFromAxisAngle(axis, ang); b.getWorldQuaternion(_q3); _q.multiply(_q3);
    b.parent.getWorldQuaternion(_q3).invert(); b.quaternion.copy(_q3.multiply(_q)); b.updateMatrixWorld(true);
  }
  const base = new WeakMap();
  /** Inclina o modelo em torno do quadril (nado horizontal). pitch > 0 = cabeça para a frente. */
  function tilt(model, pitch, lift = 0) {
    if (!base.has(model)) base.set(model, { x: model.rotation.x, y: model.position.y, z: model.position.z });
    const b = base.get(model), H = .95;
    model.rotation.x = b.x + pitch;
    model.position.y = b.y + H - H * Math.cos(pitch) + lift;
    model.position.z = b.z - H * Math.sin(pitch);
  }
  function untilt(model) { const b = base.get(model); if (!b) return; model.rotation.x = b.x; model.position.y = b.y; model.position.z = b.z; base.delete(model); }

  /**
   * Aplica a pose do quadro (depois do mixer). state: { mode:'swim'|'fall'|null, t (s), speed (m/s), weight 0..1, yaw }
   */
  function apply(model, state) {
    const R = rigOf(model); if (!R) return;
    const w = clamp(state.weight ?? 1, 0, 1); if (w <= .001) return;
    const yaw = state.yaw, f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), r = new THREE.Vector3().crossVectors(f, UP).normalize();
    if (state.mode === 'swim') {
      const moving = clamp((state.speed || 0) / 1.4, 0, 1), pitch = state.pitch ?? .92 * moving;
      // referencial do corpo inclinado: bu = "para a cabeça", bf = "para onde o peito olha"
      const bu = UP.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(f, Math.sin(pitch)), bf = f.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(UP, -Math.sin(pitch));
      const D = (x, y, z) => new THREE.Vector3().addScaledVector(bf, x).addScaledVector(bu, y).addScaledVector(r, z).normalize();
      const s = breaststroke(state.t * (.62 + .32 * moving)), tread = 1 - moving, osc = Math.sin(state.t * 4.2);
      for (const [ua, la, hd, sg] of [[R.rua, R.rla, R.rh, 1], [R.lua, R.lla, R.lh, -1]]) {
        // nado de peito (em movimento) misturado ao "pedalar" de quem boia parado (braços varrendo à altura do peito)
        const swimU = D(.15 * s.glide + .55 * s.pull + .9 * s.tuck, .95 * s.glide + .25 * s.pull - .2 * s.tuck, sg * (.12 * s.glide + .95 * s.pull + .25 * s.tuck));
        const swimL = D(.05 * s.glide + .2 * s.pull + .1 * s.tuck, 1 * s.glide + .2 * s.pull + .85 * s.tuck, sg * (.05 * s.glide + .5 * s.pull - .45 * s.tuck));
        const treadU = D(.35 + .25 * osc * sg, -.25, sg * .9), treadL = D(.75 - .35 * osc * sg, .05, sg * .35);
        aim(ua, la, swimU.multiplyScalar(moving).add(treadU.multiplyScalar(tread)).normalize(), w);
        aim(la, hd, swimL.multiplyScalar(moving).add(treadL.multiplyScalar(tread)).normalize(), w);
      }
      for (const [ul, ll, ft, sg, ph] of [[R.rul, R.rll, R.rf, 1, 0], [R.lul, R.lll, R.lf, -1, Math.PI]]) {
        const egg = Math.sin(state.t * 3.4 + ph);
        const swimUL = D(.25 * s.kick, -1, sg * (.12 + .45 * s.kick)), swimLL = D(-.85 * s.kick, -1 + .6 * s.kick, sg * (.1 + .35 * s.kick));
        const treadUL = D(.35 + .25 * egg, -1, sg * .25), treadLL = D(-.45 + .3 * egg, -1, sg * .2);
        aim(ul, ll, swimUL.multiplyScalar(moving).add(treadUL.multiplyScalar(tread)).normalize(), w);
        aim(ll, ft, swimLL.multiplyScalar(moving).add(treadLL.multiplyScalar(tread)).normalize(), w);
      }
      turn(R.head, r, -.55 * moving * w); // olha para a frente, não para o fundo
      return;
    }
    if (state.mode === 'fall') {
      const D = (x, y, z) => new THREE.Vector3().addScaledVector(f, x).addScaledVector(UP, y).addScaledVector(r, z).normalize();
      const fl = state.t * 7.5, a = Math.sin(fl), b = Math.sin(fl * 1.31 + 1.7);
      turn(R.chest, r, .18 * w);
      aim(R.rua, R.rla, D(.15 + .2 * a, .55 + .15 * b, .85), w);
      aim(R.rla, R.rh, D(.35, .75 + .2 * a, .45), w);
      aim(R.lua, R.lla, D(.15 - .2 * b, .55 + .15 * a, -.85), w);
      aim(R.lla, R.lh, D(.35, .75 + .2 * b, -.45), w);
      aim(R.rul, R.rll, D(.55 + .2 * a, -.85, .15), w);
      aim(R.rll, R.rf, D(-.25, -1, .1), w);
      aim(R.lul, R.lll, D(-.15 - .2 * a, -1, -.15), w);
      aim(R.lll, R.lf, D(-.75, -.75, -.1), w);
      turn(R.head, r, -.28 * w);
    }
  }
  return { apply, tilt, untilt, rigOf };
}

/* ===================== RESPINGO / ONDULAÇÃO (pool fixo, sem alocação por quadro) ===================== */
export function createWaterFx(THREE, scene) {
  const ringGeo = new THREE.RingGeometry(.84, 1, 40); ringGeo.rotateX(-Math.PI / 2);
  const rings = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xe6f2ff, transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); rings.push({ m, t: 9, life: 1, size: 1, a: .5 });
  }
  const N = 64, pos = new Float32Array(N * 3).fill(-1e4), vel = new Float32Array(N * 3), life = new Float32Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: pontoRedondo(THREE), color: 0xf4f9ff, size: .15, transparent: true, opacity: .85, depthWrite: false }));
  pts.frustumCulled = false; scene.add(pts);
  let ri = 0, di = 0, alive = 0;
  function ring(x, y, z, size, lifeS, a = .5) { const r = rings[ri++ % rings.length]; r.m.position.set(x, y + .03, z); r.t = 0; r.life = lifeS; r.size = size; r.a = a; r.m.visible = true; r.m.scale.setScalar(size * .3); }
  function splash(x, y, z, k) {
    ring(x, y, z, 1.4 + 2.6 * k, 1.2, .55); ring(x, y, z, .7 + 1.3 * k, .85, .45);
    const n = Math.round(10 + 30 * k);
    for (let i = 0; i < n; i++) {
      const j = di++ % N, a = Math.random() * 6.283, s = (.5 + Math.random() * 1.7) * (.6 + k);
      pos[j * 3] = x + Math.cos(a) * .3; pos[j * 3 + 1] = y + .1; pos[j * 3 + 2] = z + Math.sin(a) * .3;
      vel[j * 3] = Math.cos(a) * s; vel[j * 3 + 1] = (1.6 + Math.random() * 3.2) * (.55 + k); vel[j * 3 + 2] = Math.sin(a) * s; life[j] = 1;
    }
    alive = N;
  }
  /** Esteira/ondulação discreta ao nadar. */
  function wake(x, y, z, k) { ring(x, y, z, .9 + .8 * k, .9, .22 + .15 * k); }
  function update(dt) {
    for (const r of rings) {
      if (!r.m.visible) continue; r.t += dt; const u = r.t / r.life;
      if (u >= 1) { r.m.visible = false; continue; }
      r.m.scale.setScalar(r.size * (.3 + u * 1.3)); r.m.material.opacity = r.a * (1 - u) ** 1.6;
    }
    if (!alive) return;
    let any = 0;
    for (let j = 0; j < N; j++) {
      if (life[j] <= 0) continue; any = 1;
      vel[j * 3 + 1] -= 9.8 * dt; pos[j * 3] += vel[j * 3] * dt; pos[j * 3 + 1] += vel[j * 3 + 1] * dt; pos[j * 3 + 2] += vel[j * 3 + 2] * dt;
      life[j] -= dt * 1.15; if (life[j] <= 0) pos[j * 3 + 1] = -1e4;
    }
    geo.attributes.position.needsUpdate = true; if (!any) alive = 0;
  }
  return { splash, wake, update };
}
