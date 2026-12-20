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
export const DRAGAO_FILE = './Dragao.glb?v=mod439', DRAGAO_FILE_HI = './Dragao-4k.glb?v=mod439'; // Mod 439: pesos do Blender gravados no GLB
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
  const g = src.geometry;
  // Mod 439: o GLB já traz os pesos do Blender (calor dos ossos, tools/dragao/) como JOINTS_0/WEIGHTS_0; a projeção por
  // código fica só de reserva para um GLB sem eles.
  if (!g.attributes.skinIndex || !g.attributes.skinWeight) { const { skinIndex, skinWeight } = dragonWeights(g.attributes.position.array);
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndex, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeight, 4)); }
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
const D = Math.PI / 180, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
const sat = v => v < 0 ? 0 : v > 1 ? 1 : v, bell = u => S(Math.PI * sat(u)); // 0 → 1 → 0
/** Mandíbula fechada em repouso: o modelo do Tripo veio esculpido de boca escancarada (medido no laboratório: −0,42 rad
 *  encosta os dentes). Abrir é sempre a partir daqui, então a boca só abre no sopro, no rugido e na mordida. */
export const JAW_REST = -0.42;
/**
 * Mod 439 — pose procedural refeita (antes: asa quase parada, patas congeladas, boca sempre aberta). Estado, 0..1 salvo
 * indicado (todos opcionais):
 *  t (s) · flap (fase em voltas) · flapAmp · glide · fold (asas recolhidas no chão) · tuck (patas recolhidas no voo)
 *  walk (passada no chão, 0..1) + gait (fase da passada em voltas) · crouch (agachar antes de decolar) · land (patas
 *  estendidas para o pouso) · breath (−1..0 inspira, 0..1 cospe) · roar · biteU (0..1 do golpe: recua, abre, crava)
 *  clawU (0..1 do golpe de garra) + clawSide (1 direita, −1 esquerda) · grab (garras para a frente no rasante)
 *  tailWhip (−1..1 lado) · whip (açoite das caudas laterais) · hit · dead · lookYaw/lookPitch (rad) · bank (rad).
 * Referência de movimento: morcego/ave grande (batida para baixo rápida com a asa aberta, subida com cotovelo e pulso
 * dobrados), quadrúpede em passo lateral (pata de trás puxa a da frente do mesmo lado) e onda que corre pela cauda.
 */
export function dragonPose(bones, s) {
  const t = s.t || 0, ph = (s.flap || 0) * TAU, amp = s.flapAmp ?? 1, glide = s.glide || 0, fold = s.fold || 0, dead = s.dead || 0;
  const live = 1 - dead, breath = s.breath || 0, inhale = Math.max(0, -breath), spit = Math.max(0, breath), roar = s.roar || 0, hit = s.hit || 0;
  const walk = (s.walk || 0) * (1 - dead), gp = (s.gait || 0) * TAU, crouch = s.crouch || 0, landK = s.land || 0, grab = s.grab || 0;
  // batida assimétrica: desce rápido (asa aberta), sobe devagar (asa dobrando) — beat 1 = asa no alto
  const beat = S(ph + .3 * C(ph)), dBeat = C(ph + .3 * C(ph)), up = Math.max(0, dBeat); // up > 0 enquanto sobe
  const foldW = fold * (1 - roar * .8), flapK = amp * (1 - glide) * (1 - fold) * live, idle = live * (1 - Math.min(1, walk * 1.5));
  const breathe = S(t * 1.5) * live; // respiração (peito e asas recolhidas acompanham)
  // ---- asas
  for (const side of ['L', 'R']) {
    const m = side === 'L' ? 1 : -1, w0 = bones['wing' + side + '0'], w1 = bones['wing' + side + '1'], w2 = bones['wing' + side + '2'];
    const fold = foldW; // asas dobradas como capa ao longo do corpo (medido no laboratório); o rugido abre mesmo no chão
    const flut = S(t * 7.3 + m) * glide * 2.2; // a membrana treme no planar
    const spread = roar * .9 + grab * .2; // rugido abre tudo; rasante varre para trás
    const z0 = (beat * 50 * flapK + glide * 9 + flut - fold * 45 + fold * breathe * 2.5 + spread * 26 - grab * 8 - dead * 40 + crouch * 30) * D;
    const y0 = (fold * 50 - beat * 8 * flapK + up * 10 * flapK - spread * 14 + grab * 34) * D;
    const x0 = (dBeat * 12 * flapK - fold * 10 + grab * 8) * D;
    const z1 = (C(ph - 1.1) * 30 * flapK - fold * 20 + glide * 4 - spread * 10 + grab * 12) * D;
    const y1 = (fold * 70 + up * 34 * flapK + grab * 20) * D; // cotovelo dobra na subida
    const z2 = (C(ph - 2) * 24 * flapK - fold * 35 + flut * .8) * D, y2 = (fold * 40 + up * 26 * flapK - spread * 8 + grab * 16) * D;
    w0.rotation.set(x0, y0 * m, z0 * m); w1.rotation.set(0, y1 * m, z1 * m); w2.rotation.set(0, y2 * m, z2 * m);
  }
  // ---- corpo: sustentação na batida, ginga do passo, golpes
  const cu = s.clawU || 0, cs = s.clawSide || 1, cRaise = cu < .55 ? sat(cu / .55) : 0, cStrike = cu >= .55 ? 1 - sat((cu - .55) / .45) : 0; // braço segue o corte e volta
  const cSw = cu >= .55 ? sat((cu - .55) / .2) * (1 - sat((cu - .8) / .2)) : 0; // pico do corte
  const bu = s.biteU || 0, bBack = bu < .5 ? sat(bu / .5) : 1 - sat((bu - .5) / .15), bLunge = bu >= .5 ? bell((bu - .5) / .5) : 0, bOpen = bu < .62 ? sat(bu / .45) : 1 - sat((bu - .62) / .08);
  const tw = s.tailWhip || 0, bank = s.bank || 0;
  const sway = S(gp) * walk, sway2 = S(gp * 2) * walk;
  bones.pelvis.rotation.set((-beat * 4 * flapK + dead * 25 - (s.tuck || 0) * 8 + crouch * 6 - landK * 10 + grab * 12 + sway2 * 2) * D, (tw * 14 + sway * 5) * D, bank * .6 + sway * 4 * D);
  bones.spine.rotation.set((S(ph + .6) * 3.5 * flapK + inhale * -8 + spit * 4 + roar * -9 + hit * 10 + crouch * 8 + breathe * 1.2) * D, (-sway * 4 - tw * 6) * D, bank * .25);
  bones.chest.rotation.set((inhale * -10 + spit * 5 + roar * -12 + bLunge * 8 + hit * 8 - cRaise * 6 + cSw * 10 + breathe * 1.5) * D, (cs * (-cRaise * 10 + cSw * 18) - sway * 3) * D, (cs * cRaise * 5) * D);
  // ---- pescoço, cabeça e boca
  const ly = Math.max(-1.2, Math.min(1.2, s.lookYaw || 0)) * live, lp = Math.max(-.7, Math.min(.6, s.lookPitch || 0)) * live;
  const shake = S(t * 23) * spit * 2.5; // a cabeça vibra enquanto cospe
  bones.neck.rotation.set(-lp * 22 * D + (inhale * -14 + spit * 16 + roar * -26 - bBack * 16 + bLunge * 30 + S(t * 1.3) * 2.5 * idle + dead * 30 + sway2 * 1.5) * D, ly * .45 + sway * 3 * D, 0);
  bones.head.rotation.set(-lp * 28 * D + (inhale * -6 + spit * 14 + roar * -16 - bBack * 8 + bLunge * 16) * D, ly * .55 + shake * D, (S(t * .9) * 2.5 * idle + roar * S(t * 9) * 3) * D);
  const snarl = Math.max(0, S(t * .55) - .9) * 60 * idle; // de vez em quando arreganha um pouco
  bones.jaw.rotation.set(JAW_REST + (spit * 36 + inhale * -2 + roar * 52 + bOpen * 44 + snarl + dead * 14 + hit * 10) * D, 0, 0);
  // ---- cauda: onda que corre da raiz à ponta + chicote lateral com atraso por elo
  for (let i = 0; i < 6; i++) {
    const b = bones['tail' + i], k = (i + 1) / 6, wave = S(t * 2.1 - i * .7 + ph * .25 + gp * .5) * (6 + k * 11) * live;
    const lagW = Math.max(-1, Math.min(1, tw * (1 + .35 * S(t * 14 - i * .9) * Math.abs(tw))));
    b.rotation.set((S(t * 1.4 - i * .6) * 4.5 * live + dead * 6 + (s.tuck || 0) * -4 + grab * -3 + crouch * 3) * D, (wave + lagW * 30 * k) * D, 0);
  }
  // ---- caudas laterais: enrolam e desenrolam; no açoite, varrem para a frente
  const wh = s.whip || 0;
  for (const side of ['L', 'R']) {
    const m = side === 'L' ? 1 : -1;
    for (let i = 0; i < 4; i++) { const b = bones['whip' + side + i], k = (i + 1) / 4;
      b.rotation.set(S(t * 1.7 + i * .8 + m) * 8 * live * D, (S(t * 1.1 - i * .9) * 10 * live + wh * 38 * k) * D * m, (S(t * 1.5 - i) * 7 * live - wh * 14 * k) * D * m); }
  }
  // ---- patas: passo lateral no chão (TT, TD, FT, FD), penduradas e balançando no voo, garra, agarrar e pouso
  const tuck = s.tuck || 0, air = tuck * (1 - grab);
  const legs = [['hind', 'L', 0], ['fore', 'L', .25], ['hind', 'R', .5], ['fore', 'R', .75]];
  for (const [kind, side, off] of legs) {
    const m = side === 'L' ? 1 : -1, p = gp + off * TAU, fr = ((p / TAU) % 1 + 1) % 1, swing = fr < .38, su = swing ? fr / .38 : 0;
    const stride = swing ? -C(su * Math.PI) : -1 + 2 * ((fr - .38) / .62); // −1 trás … 1 frente na fase aérea; volta no apoio
    const lift = swing ? S(su * Math.PI) : 0, dangle = S(t * 1.9 + off * 7) * 7 + beat * 5 * flapK;
    const a = bones[kind + side + '0'], b = bones[kind + side + '1'];
    if (kind === 'hind') {
      a.rotation.set((-stride * 20 * walk - air * 32 + dangle * air - crouch * 18 - landK * 24 - grab * 58 + dead * 20) * D, 0, (lift * 4 * walk * m) * D);
      b.rotation.set((lift * 38 * walk + air * 52 + crouch * 34 + landK * 10 - grab * 6) * D, 0, 0);
    } else {
      const c = side === (cs > 0 ? 'R' : 'L') ? 1 : .25; // a garra usa a pata do lado do golpe; a outra acompanha pouco
      const raise = cRaise * c, strike = cSw * c;
      a.rotation.set((-stride * 18 * walk - air * 26 + dangle * air * .8 - raise * 78 + strike * 36 + (cStrike * c) * -20 - crouch * 10 - landK * 30 - grab * 64 + S(t * 2 + m) * 3 * idle) * D,
        (-strike * 26 * m) * D, (raise * 22 * m - strike * 6 * m) * D);
      b.rotation.set((lift * 34 * walk + air * 44 + raise * 34 - strike * 22 + landK * 6 - grab * 16) * D, 0, 0);
    }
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
  const r = rig.root, st = rig._st || (rig._st = { pitch: 0, bank: 0, yaw: s.yaw, mouth: new T.Vector3(), chest: new T.Vector3(), claw: new T.Vector3(), _c: new T.Vector3() });
  const dive = s.act && s.act.type === 'strafe' && s.act.phase === 'dive', fly = s.airborne || (s.act && /takeoff|land/.test(s.act.type));
  const yawRate = Math.atan2(Math.sin(s.yaw - st.yaw), Math.cos(s.yaw - st.yaw)) / Math.max(dt, 1e-3); st.yaw = s.yaw;
  const k = Math.min(1, dt * 4), speed = Math.hypot(s.vx || 0, s.vz || 0);
  const pz = s.pose || {}, climb = (s.alt - (st.alt ?? s.alt)) / Math.max(dt, 1e-3); st.alt = s.alt;
  // nariz para baixo no rasante e no voo rápido, para cima quando sobe, cospe ou ruge pairando
  st.pitch += ((dive ? .34 : fly ? Math.min(.2, speed * .016) - Math.max(-.18, Math.min(.18, climb * .025)) - (pz.breath > 0 ? .08 : 0) - (pz.roar || 0) * .12 : 0) - st.pitch) * k;
  st.bank += ((fly ? Math.max(-.45, Math.min(.45, -yawRate * .18)) : 0) - st.bank) * k;
  // sobe na batida para baixo e afunda na subida da asa (o corpo vive com a asa); no chão a passada balança o corpo
  const ph = (pz.flap || 0) * Math.PI * 2, bob = fly ? -Math.sin(ph + .3 * Math.cos(ph)) * .22 * (pz.flapAmp ?? 1) * (1 - (pz.glide || 0)) : Math.abs(Math.sin((pz.gait || 0) * Math.PI * 2)) * .09 * (pz.walk || 0) - (pz.crouch || 0) * .5;
  r.position.set(s.x, gy + s.alt + bob, s.z); r.rotation.set(0, s.yaw, 0, 'YXZ'); r.rotation.x = st.pitch; r.rotation.z = st.bank; r.scale.setScalar(scale);
  if (pz.dead) { const q = pz.dead * pz.dead * (3 - 2 * pz.dead); r.rotation.z += q * 1.28; r.position.y += q * .5; } // Mod 449: morto, ele tomba de lado (antes ficava em pé, sem vida)
  const pose = s.pose || {}; pose.bank = st.bank; dragonPose(rig.bones, pose);
  r.updateMatrixWorld(true);
  rig.bones.jaw.localToWorld(st.mouth.set(..._mouthL)); rig.bones.chest.localToWorld(st.chest.set(..._chestL));
  // garras: meio das quatro patas (no agarrão o herói vai aqui)
  st.claw.set(0, 0, 0); for (const n of ['foreL1', 'foreR1', 'hindL1', 'hindR1']) st.claw.add(rig.bones[n].getWorldPosition(st._c)); st.claw.multiplyScalar(.25);
  return { mouth: st.mouth, chest: st.chest, claw: st.claw };
}
