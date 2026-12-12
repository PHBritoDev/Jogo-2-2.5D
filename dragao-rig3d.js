/**
 * Mod 423 — O DRAGÃO (modelo do criador feito no Tripo: 32 mil triângulos, textura reamostrada de 8192 → 4096/2048 sem
 * perda visível). O GLB veio SEM esqueleto. O rig é montado aqui no carregamento, sem tocar na malha:
 *  • 31 ossos medidos na própria nuvem de vértices (tools/visual-lab: projeções frente/lado/topo e linhas médias):
 *    quadril → lombo → peito → pescoço → cabeça (+ mandíbula), cauda em 6 elos, asas em 3 elos (ombro, cotovelo,
 *    pulso), as duas caudas laterais em 4 elos e as quatro patas em 2 elos.
 *  • Pesos por PROJEÇÃO na cadeia (dois ossos vizinhos, transição linear na junta) e pertença SUAVE por região
 *    (smoothstep nas fronteiras asa/corpo, cauda/quadril, cabeça/pescoço): nada rasga na raiz da asa nem na cauda.
 *  • A pose é PROCEDURAL por quadro (dragonPose): batida de asa com fase/amplitude ligadas ao voo, planar, sopro,
 *    rugido, mordida, chicote de cauda, açoite das caudas laterais, patas recolhidas no voo, golpe sofrido e queda.
 * Espaço do GLB (altura 0,878): +Z = frente (focinho), +X = lado ESQUERDO do dragão, +Y = cima.
 */
export const DRAGAO_FILE = './Dragao.glb?v=mod423', DRAGAO_FILE_HI = './Dragao-4k.glb?v=mod423';
export const DRAGAO_HEIGHT = 0.878;

/** Ossos: nome, pai, posição da junta no espaço do GLB. A ordem é a do esqueleto (pai antes do filho). */
export const DG_BONES = Object.freeze([
  ['pelvis', null, [0, 0.27, 0.08]],
  ['spine', 'pelvis', [0, 0.38, 0.2]],
  ['chest', 'spine', [0, 0.48, 0.3]],
  ['neck', 'chest', [0, 0.56, 0.33]],
  ['head', 'neck', [0, 0.63, 0.38]],
  ['jaw', 'head', [0, 0.61, 0.35]],
  ['tail0', 'pelvis', [0, 0.25, -0.06]],
  ['tail1', 'tail0', [0, 0.21, -0.17]],
  ['tail2', 'tail1', [0, 0.15, -0.24]],
  ['tail3', 'tail2', [0, 0.08, -0.31]],
  ['tail4', 'tail3', [0, 0.07, -0.37]],
  ['tail5', 'tail4', [0, 0.12, -0.43]],
  ['wingL0', 'chest', [0.15, 0.5, 0.29]], ['wingL1', 'wingL0', [0.3, 0.66, 0.27]], ['wingL2', 'wingL1', [0.4, 0.82, 0.27]],
  ['wingR0', 'chest', [-0.15, 0.5, 0.29]], ['wingR1', 'wingR0', [-0.3, 0.66, 0.27]], ['wingR2', 'wingR1', [-0.4, 0.82, 0.27]],
  ['whipL0', 'pelvis', [0.13, 0.24, 0.08]], ['whipL1', 'whipL0', [0.2, 0.18, 0.01]], ['whipL2', 'whipL1', [0.27, 0.26, -0.03]], ['whipL3', 'whipL2', [0.33, 0.26, -0.07]],
  ['whipR0', 'pelvis', [-0.13, 0.24, 0.08]], ['whipR1', 'whipR0', [-0.2, 0.18, 0.01]], ['whipR2', 'whipR1', [-0.27, 0.26, -0.03]], ['whipR3', 'whipR2', [-0.33, 0.26, -0.07]],
  ['hindL0', 'pelvis', [0.1, 0.22, 0.05]], ['hindL1', 'hindL0', [0.1, 0.12, 0.05]],
  ['hindR0', 'pelvis', [-0.13, 0.22, 0.07]], ['hindR1', 'hindR0', [-0.14, 0.12, 0.07]],
  ['foreL0', 'chest', [0.075, 0.3, 0.33]], ['foreL1', 'foreL0', [0.073, 0.22, 0.34]],
  ['foreR0', 'chest', [-0.07, 0.3, 0.34]], ['foreR1', 'foreR0', [-0.06, 0.22, 0.37]]
]);
export const DG_INDEX = Object.freeze(Object.fromEntries(DG_BONES.map((b, i) => [b[0], i])));

/** Cadeias para a projeção dos pesos: juntas (a última é só a ponta) e os ossos de cada trecho. */
const P = n => DG_BONES[DG_INDEX[n]][2];
export const DG_CHAINS = Object.freeze({
  body: { joints: [P('pelvis'), P('spine'), P('chest'), P('neck'), P('head')], bones: ['pelvis', 'spine', 'chest', 'neck'] },
  tail: { joints: [P('tail0'), P('tail1'), P('tail2'), P('tail3'), P('tail4'), P('tail5'), [-0.03, 0.1, -0.5]], bones: ['tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'] },
  wingL: { joints: [P('wingL0'), P('wingL1'), P('wingL2'), [0.5, 0.87, 0.21]], bones: ['wingL0', 'wingL1', 'wingL2'] },
  wingR: { joints: [P('wingR0'), P('wingR1'), P('wingR2'), [-0.5, 0.87, 0.21]], bones: ['wingR0', 'wingR1', 'wingR2'] },
  whipL: { joints: [P('whipL0'), P('whipL1'), P('whipL2'), P('whipL3'), [0.42, 0.27, -0.11]], bones: ['whipL0', 'whipL1', 'whipL2', 'whipL3'] },
  whipR: { joints: [P('whipR0'), P('whipR1'), P('whipR2'), P('whipR3'), [-0.42, 0.27, -0.11]], bones: ['whipR0', 'whipR1', 'whipR2', 'whipR3'] },
  hindL: { joints: [P('hindL0'), P('hindL1'), [0.1, 0.02, 0.06]], bones: ['hindL0', 'hindL1'] },
  hindR: { joints: [P('hindR0'), P('hindR1'), [-0.14, 0.02, 0.07]], bones: ['hindR0', 'hindR1'] },
  foreL: { joints: [P('foreL0'), P('foreL1'), [0.07, 0.14, 0.36]], bones: ['foreL0', 'foreL1'] },
  foreR: { joints: [P('foreR0'), P('foreR1'), [-0.055, 0.14, 0.39]], bones: ['foreR0', 'foreR1'] }
});

const ss = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Projeta p na cadeia: devolve [[osso, peso], …] com transição linear de meia-largura em cada junta. */
export function chainWeights(chain, x, y, z) {
  const J = chain.joints, n = J.length - 1; let best = 0, bu = 0, bd = Infinity;
  for (let i = 0; i < n; i++) {
    const a = J[i], b = J[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], L2 = ex * ex + ey * ey + ez * ez || 1e-9;
    let u = ((x - a[0]) * ex + (y - a[1]) * ey + (z - a[2]) * ez) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
    const dx = a[0] + ex * u - x, dy = a[1] + ey * u - y, dz = a[2] + ez * u - z, d = dx * dx + dy * dy + dz * dz;
    if (d < bd) { bd = d; best = i; bu = u; }
  }
  const B = chain.bones;
  if (bu < .5 && best > 0) return [[B[best], .5 + bu], [B[best - 1], .5 - bu]];
  if (bu >= .5 && best < n - 1) return [[B[best], 1.5 - bu], [B[best + 1], bu - .5]];
  return [[B[best], 1]];
}

/** Pertença suave de um vértice a cada região (soma ≤ 1; o resto é corpo). */
export function regionOf(x, y, z) {
  const ax = Math.abs(x), side = x >= 0 ? 'L' : 'R';
  const head = ss(.535, .585, y) * ss(.06, .12, z) * (1 - ss(.15, .19, ax));
  const wing = ss(.145, .2, ax) * ss(.4, .47, y);
  const whip = ss(.14, .19, ax) * (1 - ss(.4, .47, y));
  const tail = ss(.07, .13, -z) * (1 - ss(.15, .19, ax)) * (1 - ss(.33, .38, y));
  const leg = (1 - ss(.18, .25, y)) * (1 - ss(.15, .19, ax)) * ss(-.14, -.09, z);
  // mandíbula de baixo + língua (perfil medido: abaixo da linha da boca, à frente da articulação)
  const jaw = ss(.34, .38, z) * (1 - ss(.585, .61, y)) * ss(.45, .5, y) * (1 - ss(.1, .13, ax));
  let sum = head + wing + whip + tail + leg; const k = (sum > 1 ? 1 / sum : 1) * (1 - jaw); sum = Math.min(1, sum) * (1 - jaw);
  return { side, jaw, head: head * k, wing: wing * k, whip: whip * k, tail: tail * k, leg: leg * k, body: 1 - sum - jaw };
}

/** Pesos de skin (4 por vértice) para as posições do GLB. Puro: o teste confere soma 1 e ossos certos por região. */
export function dragonWeights(pos) {
  const n = pos.length / 3, idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4), C = DG_CHAINS;
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], r = regionOf(x, y, z), acc = new Map();
    const add = (list, m) => { if (m <= 1e-4) return; for (const [b, w] of list) acc.set(b, (acc.get(b) || 0) + w * m); };
    add(chainWeights(C.body, x, y, z), r.body);
    add([['head', 1]], r.head);
    add([['jaw', 1]], r.jaw);
    add(chainWeights(C['wing' + r.side], x, y, z), r.wing);
    add(chainWeights(C['whip' + r.side], x, y, z), r.whip);
    add(chainWeights(C.tail, x, y, z), r.tail);
    const fore = ss(.17, .25, z); // patas da frente (peito) × de trás (quadril)
    add(chainWeights(C['hind' + r.side], x, y, z), r.leg * (1 - fore));
    add(chainWeights(C['fore' + r.side], x, y, z), r.leg * fore);
    const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((q, e) => q + e[1], 0) || 1;
    for (let k = 0; k < 4; k++) { const e = top[k]; idx[v * 4 + k] = e ? DG_INDEX[e[0]] : 0; wt[v * 4 + k] = e ? e[1] / s : 0; }
  }
  return { skinIndex: idx, skinWeight: wt };
}

/** Monta o SkinnedMesh no lugar do Mesh do GLB. Devolve { root, mesh, bones, rest }. */
export function buildDragonRig(T, gltfScene) {
  let src = null; gltfScene.traverse(o => { if (!src && o.isMesh) src = o; });
  if (!src) throw new Error('Dragão: GLB sem malha');
  const g = src.geometry, pos = g.attributes.position.array, { skinIndex, skinWeight } = dragonWeights(pos);
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndex, 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeight, 4));
  const bones = {}, list = [];
  for (const [name, parent, p] of DG_BONES) {
    const b = new T.Bone(); b.name = 'DG_' + name; const pp = parent ? DG_BONES[DG_INDEX[parent]][2] : [0, 0, 0];
    b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]); if (parent) bones[parent].add(b); bones[name] = b; list.push(b);
  }
  const mat = src.material; mat.side = T.DoubleSide; // asas são cascas finas (o GLB já pede dupla face)
  const mesh = new T.SkinnedMesh(g, mat); mesh.name = 'Dragao'; mesh.castShadow = true; mesh.frustumCulled = false;
  mesh.add(bones.pelvis); mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(list));
  const root = new T.Group(); root.name = 'dragao-root'; root.add(mesh);
  const rest = list.map(b => b.position.clone());
  return { root, mesh, bones, rest };
}

/* ---------------- pose procedural ---------------- */
const D = Math.PI / 180, S = Math.sin, TAU = Math.PI * 2;
/**
 * Estado de pose (todos opcionais, 0..1 salvo indicado):
 *  flap (fase em voltas), flapAmp, glide (asas abertas e paradas), fold (asas recolhidas, no chão), breath (sopro: peito
 *  incha, pescoço estica, mandíbula abre), roar, bite, tailWhip (−1..1 lado), whip (açoite das caudas laterais), tuck
 *  (patas recolhidas no voo), hit, dead (corpo mole), lookYaw/lookPitch (rad, cabeça segue o herói), bank (rad), t (s).
 */
export function dragonPose(bones, s) {
  const t = s.t || 0, ph = (s.flap || 0) * TAU, amp = s.flapAmp ?? 1, glide = s.glide || 0, fold = s.fold || 0, dead = s.dead || 0;
  const live = 1 - dead, beat = S(ph), lag = S(ph - .9), lag2 = S(ph - 1.6);
  const flapK = amp * (1 - glide) * (1 - fold) * live;
  for (const side of ['L', 'R']) {
    const m = side === 'L' ? 1 : -1, w0 = bones['wing' + side + '0'], w1 = bones['wing' + side + '1'], w2 = bones['wing' + side + '2'];
    // batida: ombro sobe/desce (eixo da frente), cotovelo e pulso seguem com atraso (onda que dobra a membrana)
    // recolher (no chão): o braço gira para TRÁS ao longo do dorso (+Y leva +X para −Z) e o antebraço dobra por cima
    const z0 = (beat * 38 * flapK + glide * 6 - fold * 18 - dead * 40) * D, z1 = (lag * 26 * flapK + fold * 28 + glide * 4) * D, z2 = (lag2 * 20 * flapK - fold * 30) * D;
    w0.rotation.set((beat * 9 * flapK - fold * 10) * D, (fold * 58 - beat * 10 * flapK) * D * m, z0 * m);
    w1.rotation.set(0, (fold * 62 + Math.max(0, -lag) * 18 * flapK) * D * m, z1 * m);
    w2.rotation.set(0, (fold * 48) * D * m, z2 * m);
  }
  // corpo: sobe na descida da asa (sustentação), inclina com a curva
  const breath = s.breath || 0, roar = s.roar || 0, bite = s.bite || 0, hit = s.hit || 0;
  bones.pelvis.rotation.set((-beat * 3 * flapK + dead * 25 - (s.tuck || 0) * 8) * D, 0, (s.bank || 0) * .6);
  bones.spine.rotation.set((S(ph + .6) * 2.5 * flapK + breath * -6 + roar * -8 + hit * 10) * D, 0, (s.bank || 0) * .25);
  bones.chest.rotation.set((breath * -8 + roar * -10 + bite * 8 + hit * 8) * D, 0, 0);
  const ly = Math.max(-1.2, Math.min(1.2, s.lookYaw || 0)) * live, lp = Math.max(-.7, Math.min(.6, s.lookPitch || 0)) * live;
  bones.neck.rotation.set((-lp * 22 * D) + (breath * 14 + roar * -18 + bite * 22 + S(t * 1.3) * 2 + dead * 30) * D, ly * .45, 0);
  bones.head.rotation.set((-lp * 28 * D) + (breath * 16 + roar * -12 + bite * 14) * D, ly * .55, S(t * .9) * 2 * D);
  bones.jaw.rotation.set((breath * 18 + roar * 24 + bite * (bite > .6 ? -8 : 20) + dead * 10) * D, 0, 0);
  // cauda: onda que corre da raiz à ponta + chicote lateral
  const tw = s.tailWhip || 0;
  for (let i = 0; i < 6; i++) {
    const b = bones['tail' + i], k = (i + 1) / 6, wave = S(t * 2.1 - i * .7 + ph * .25) * (6 + k * 10) * live;
    b.rotation.set((S(t * 1.4 - i * .6) * 4 * live + dead * 6 + (s.tuck || 0) * -4) * D, (wave + tw * 22 * k) * D, 0);
  }
  // caudas laterais: enrolam e desenrolam; no açoite, varrem para a frente
  const wh = s.whip || 0;
  for (const side of ['L', 'R']) {
    const m = side === 'L' ? 1 : -1;
    for (let i = 0; i < 4; i++) { const b = bones['whip' + side + i], k = (i + 1) / 4;
      b.rotation.set(S(t * 1.7 + i * .8 + m) * 7 * live * D, (S(t * 1.1 - i * .9) * 9 * live + wh * 34 * k) * D * m, (S(t * 1.5 - i) * 6 * live - wh * 12 * k) * D * m); }
  }
  // patas: recolhidas no voo, soltas no chão; golpe de garra usa a da frente
  const tuck = s.tuck || 0, claw = s.claw || 0;
  for (const side of ['L', 'R']) {
    const m = side === 'L' ? 1 : -1;
    bones['hind' + side + '0'].rotation.set((-tuck * 35 + dead * 20) * D, 0, 0); bones['hind' + side + '1'].rotation.set((tuck * 60) * D, 0, 0);
    const c = side === 'R' ? claw : claw * .3;
    bones['fore' + side + '0'].rotation.set((-tuck * 28 - c * 70 + S(t * 2 + m) * 3 * live) * D, 0, 0); bones['fore' + side + '1'].rotation.set((tuck * 45 + c * 30) * D, 0, 0);
  }
}

/* ---------------- no mundo: posição, inclinação e pontos de efeito ---------------- */
const _mouthL = [0, -0.012, 0.125], _chestL = [0, -0.07, 0.085];
/**
 * Coloca o dragão no mundo a partir do estado da luta (s.x, s.z, s.alt, s.yaw, s.vx, s.vz) e aplica a pose.
 * scale = metros por unidade do GLB. Inclina no voo (nariz para baixo no rasante, rola na curva). Devolve { mouth, chest }
 * em coordenadas do mundo (vetores do próprio rig, reaproveitados a cada quadro).
 */
export function placeDragon(T, rig, s, gy, scale, dt = 1 / 60) {
  const r = rig.root, st = rig._st || (rig._st = { pitch: 0, bank: 0, yaw: s.yaw, mouth: new T.Vector3(), chest: new T.Vector3() });
  const dive = s.act && s.act.type === 'strafe' && s.act.phase === 'dive', fly = s.airborne || (s.act && /takeoff|land/.test(s.act.type));
  const yawRate = Math.atan2(Math.sin(s.yaw - st.yaw), Math.cos(s.yaw - st.yaw)) / Math.max(dt, 1e-3); st.yaw = s.yaw;
  const k = Math.min(1, dt * 4), speed = Math.hypot(s.vx || 0, s.vz || 0);
  st.pitch += ((dive ? .22 : fly ? Math.min(.12, speed * .012) : 0) - st.pitch) * k;
  st.bank += ((fly ? Math.max(-.45, Math.min(.45, -yawRate * .18)) : 0) - st.bank) * k;
  r.position.set(s.x, gy + s.alt, s.z); r.rotation.set(0, s.yaw, 0, 'YXZ'); r.rotation.x = st.pitch; r.rotation.z = st.bank; r.scale.setScalar(scale);
  const pose = s.pose || {}; pose.bank = st.bank; dragonPose(rig.bones, pose);
  r.updateMatrixWorld(true);
  rig.bones.jaw.localToWorld(st.mouth.set(..._mouthL)); rig.bones.chest.localToWorld(st.chest.set(..._chestL));
  return { mouth: st.mouth, chest: st.chest };
}
