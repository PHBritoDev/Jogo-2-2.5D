/**
 * Mod 389 — Demônio 4 (Demonio4.glb). O arquivo veio com rig automático (54 ossos, sem cauda e sem clipes de gameplay).
 * Aqui o rig é COMPLETADO no carregamento, sem refazer o modelo:
 *  • Cauda: cadeia de 10 ossos (Tail01→Tail10) presa à Pelvis, ajustada à linha central medida da própria malha
 *    (distância geodésica a partir da ponta, tools/visual-lab/d4-anatomia). Os vértices da cauda passam a ser pesados
 *    pela projeção na cadeia (2 ossos vizinhos, transição suave), com mistura gradual na raiz → sem rasgar o quadril.
 *    O comprimento de cada osso é fixo: a cauda dobra, nunca estica.
 *  • Mandíbula (D4Jaw, filho de Head) com a região abaixo da linha da boca medida no perfil; boca abdominal com dois
 *    lábios (D4BellyUp/D4BellyLow, filhos de Waist) em elipsoide com queda suave → abre sem deformação grotesca.
 *  • Três olhos independentes (globo + pálpebra) presos ao osso Head, com íris dourada e pupila em fenda.
 * Os clipes de gameplay são sintetizados (rotações em eixos do modelo convertidas para o espaço local de cada osso),
 * amostrados a 30 qps com curvas suaves: idle, walk, run, attack (combo de garras), dash, hit, cast, death, tail,
 * tailspin, belly, bite e rings (só o mini-chefe usa).
 */
// Medidas no espaço do GLB (altura 0,98): eixo +Z = frente, +X = lado esquerdo do demônio.
export const D4_TAIL = Object.freeze([[-0.031, 0.448, -0.067], [0.002, 0.398, -0.106], [0.025, 0.34, -0.137], [0.066, 0.282, -0.164], [0.125, 0.238, -0.183], [0.187, 0.244, -0.219], [0.235, 0.293, -0.23], [0.25, 0.38, -0.228], [0.315, 0.437, -0.232], [0.384, 0.401, -0.221], [0.404, 0.369, -0.216]]);
export const D4_EYES = Object.freeze([[-0.101, 0.851, 0.221], [-0.0755, 0.886, 0.227], [-0.045, 0.856, 0.223]]);
export const D4_EYE_R = 0.0105;
export const D4_BELLY = Object.freeze({ c: [-0.048, 0.579, 0.086], r: [0.062, 0.046, 0.05] });
export const D4_JAW = Object.freeze({ hinge: [-0.071, 0.834, 0.172], a: [0.23, 0.812], b: [0.2, 0.829], back: 0.15, floor: 0.74 });
export const D4_TAIL_BONES = Object.freeze(D4_TAIL.slice(0, -1).map((_, i) => 'Tail' + String(i + 1).padStart(2, '0')));
/** papéis do mixer → clipes sintetizados (o mesmo mapa serve o jogo e a prévia) */
export const D4_ROLES = Object.freeze({ idle: 'D4_idle', walk: 'D4_walk', run: 'D4_run', attack: 'D4_attack', cast: 'D4_cast', dash: 'D4_dash', hit: 'D4_hit', death: 'D4_death', tail: 'D4_tail', tailspin: 'D4_tailspin', belly: 'D4_belly', bite: 'D4_bite', rings: 'D4_rings', whip: 'D4_whip', snap: 'D4_snap', rakeR: 'D4_rakeR', rakeL: 'D4_rakeL', cross: 'D4_cross', upper: 'D4_upper', frenzy: 'D4_frenzy', pounce: 'D4_pounce' });
export const D4_CLIPS = Object.freeze({ idle: 2.4, walk: 1.0, run: 0.62, attack: 1.3, dash: 0.5, hit: 0.45, cast: 1.4, death: 2.2, tail: 1.5, tailspin: 1.2, belly: 2.2, bite: 2.0, rings: 3.4, rakeR: 0.75, rakeL: 0.75, cross: 0.95, upper: 0.9, frenzy: 1.6, pounce: 1.15, whip: 1, snap: .9 });

const sm = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
/** Interpola chaves [[u, valor]] com transição suave entre elas (valor número ou vetor). */
function seq(u, keys) {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) { const [u0, a] = keys[i - 1], [u1, b] = keys[i], k = sm((u - u0) / Math.max(1e-6, u1 - u0)); return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * k) : a + (b - a) * k; }
  return keys.at(-1)[1];
}
const S = Math.sin, TAU = Math.PI * 2;

/* ---------------- poses (graus, eixos do modelo) ---------------- */
// postura base: corcunda ameaçadora, joelhos flexionados, garras à frente
function base(o, k = 1) {
  add(o, 'Spine01', [9 * k, 0, 0]); add(o, 'Spine02', [7 * k, 0, 0]); add(o, 'Head', [-12 * k, 0, 0]);
  for (const s of ['L', 'R']) { add(o, s + '_Thigh', [-12 * k, 0, 0]); add(o, s + '_Calf', [20 * k, 0, 0]); add(o, s + '_Foot', [-8 * k, 0, 0]);
    add(o, s + '_Upperarm', [-14 * k, 0, 0]); add(o, s + '_Forearm', [-18 * k, 0, 0]); }
  pos(o, 'BoneRoot', [0, -0.014 * k, 0]);
}
function tl(o) { return o.tl || (o.tl = { x: new Array(10).fill(0), y: new Array(10).fill(0), shape: null, k: 0 }); }
function add(o, b, v) { const r = o.rot[b] || (o.rot[b] = [0, 0, 0]); r[0] += v[0]; r[1] += v[1]; r[2] += v[2]; }
function pos(o, b, v) { const r = o.pos[b] || (o.pos[b] = [0, 0, 0]); r[0] += v[0]; r[1] += v[1]; r[2] += v[2]; }
function fingers(o, curl) { for (const s of ['L', 'R']) for (const f of ['Index', 'Mid', 'Ring', 'Pinky']) for (let j = 1; j <= 3; j++) add(o, `${s}_${f}${j}`, [curl * (j === 1 ? .6 : 1), 0, 0]); }
// onda viajando pela cauda: lateral (Y) e vertical (X), atraso por osso → chicote orgânico
// x = flexão para cima no plano vertical do próprio osso; y = guinada; sem torção (alinhamento mínimo por osso)
function tailWave(o, ph, ampY, ampX, lag = .55, lift = 0, curl = 0) {
  const T = tl(o); for (let i = 0; i < 10; i++) { const g = .45 + i * .09; T.x[i] += lift * (i < 4 ? 1 : .4) + curl * (i / 9) + ampX * g * S(ph - i * lag + 1.3); T.y[i] += ampY * g * S(ph - i * lag); }
}
/** Forma-alvo da cauda no referencial da pelve: ângulo φ (graus) no plano sagital por osso, lado (+X) e mistura k. */
function tailShape(o, k, phi, side = 0) { const T = tl(o); T.k = k; T.shape = phi.map((f, i) => { const r = f * Math.PI / 180, sd = typeof side === 'number' ? side : side[i]; const v = [sd, Math.sin(r), -Math.cos(r)], l = Math.hypot(...v); return v.map(x => x / l); }); }
function jaw(o, deg) { add(o, 'D4Jaw', [deg, 0, 0]); }
function belly(o, k, pulse = 0) { pos(o, 'D4BellyUp', [0, .019 * k + pulse, -.003 * k]); add(o, 'D4BellyUp', [-14 * k, 0, 0]); pos(o, 'D4BellyLow', [0, -.021 * k - pulse, -.002 * k]); add(o, 'D4BellyLow', [16 * k, 0, 0]); }

/* Mod 391 — esgrima de garras: golpe de um braço com antecipação (a), contato (h), arrasto e recuperação.
   O lado esquerdo é o espelho do direito (Y/Z invertidos). Devolve a torção de tronco do golpe. */
const MI = (v, d) => [v[0], v[1] * d, v[2] * d];
const win = (u, a, b) => u <= a ? 0 : u >= b ? 1 : (u - a) / (b - a);
function claw(o, u, s, a, h, amp = 1) {
  const d = s === 'R' ? 1 : -1, e = Math.min(.97, h + .14), r = Math.min(.985, h + .34);
  add(o, s + '_Upperarm', seq(u, [[0, [0, 0, 0]], [a, MI([-25 * amp, -45, -60], d)], [h, MI([-80 * amp, 58, 12], d)], [e, MI([-42, 44, 10], d)], [r, [-8, 0, 0]], [1, [0, 0, 0]]]));
  add(o, s + '_Forearm', seq(u, [[0, [0, 0, 0]], [a, [-78, 0, 0]], [h, [-6, 0, 0]], [e, [-28, 0, 0]], [r, [-10, 0, 0]], [1, [0, 0, 0]]]));
  add(o, s + '_Clavicle', [0, 0, d * seq(u, [[0, 0], [a, 14], [h, -8], [r, 0], [1, 0]])]);
  add(o, s + '_Hand', [seq(u, [[0, 0], [a, 30], [h, -25], [r, 0], [1, 0]]), 0, 0]);
  return seq(u, [[0, 0], [a, -30 * d], [h, 34 * d], [e, 18 * d], [r, 0], [1, 0]]);
}
function slashBody(o, u, tw, a, h, lunge = .035) {
  add(o, 'Spine01', [seq(u, [[0, 0], [a, -8], [h, 18], [Math.min(.98, h + .3), 5], [1, 0]]), tw * .55, 0]); add(o, 'Spine02', [0, tw * .45, 0]); add(o, 'Head', [0, -tw * .3, 0]);
  add(o, 'L_Thigh', [seq(u, [[0, 0], [h, -14], [1, 0]]), 0, 0]); add(o, 'R_Calf', [seq(u, [[0, 0], [h, 16], [1, 0]]), 0, 0]);
  pos(o, 'BoneRoot', [0, seq(u, [[0, 0], [a, -.012], [h, 0], [1, 0]]), seq(u, [[0, 0], [a, -.01], [h, lunge], [Math.min(.98, h + .3), lunge * .6], [1, 0]])]);
  tailWave(o, u * TAU * 1.4, 10, 5, .6, 8); tl(o).y[0] -= tw * .7;
}

/* Mod 444 (C3) — jogo de pernas: o golpe nasce do chão. A perna da frente ergue na antecipação e crava à frente no contato, a de
   trás empurra esticada, o quadril baixa e depois a de trás recolhe. lead: 'L'/'R'; amp: tamanho do passo. */
function steps(o, u, lead, a, h, amp = 1) {
  const rear = lead === 'R' ? 'L' : 'R', e = Math.min(.98, h + .16), r = Math.min(.99, h + .36);
  add(o, lead + '_Thigh', [amp * seq(u, [[0, 0], [a * .55, -40], [h, -42], [e, -36], [r, -8], [1, 0]]), 0, 0]);
  add(o, lead + '_Calf', [amp * seq(u, [[0, 0], [a * .55, 58], [h - .04, 14], [h, 26], [e, 30], [r, 8], [1, 0]]), 0, 0]);
  add(o, lead + '_Foot', [amp * seq(u, [[0, 0], [a * .55, -16], [h, 14], [e, 6], [1, 0]]), 0, 0]);
  add(o, rear + '_Thigh', [amp * seq(u, [[0, 0], [a, 10], [h, 34], [e, 30], [r, -10], [1, 0]]), 0, 0]);
  add(o, rear + '_Calf', [amp * seq(u, [[0, 0], [a, 16], [h, 10], [e, 18], [r, 34], [1, 0]]), 0, 0]);
  add(o, rear + '_Foot', [amp * seq(u, [[0, 0], [h, 22], [e, 18], [r, 0], [1, 0]]), 0, 0]);
  pos(o, 'BoneRoot', [0, amp * seq(u, [[0, 0], [a * .55, .006], [a, -.018], [h, -.05], [e, -.04], [1, 0]]), 0]);
}

const POSES = {
  idle(u) { const o = { rot: {}, pos: {} }, p = u * TAU; base(o);
    add(o, 'Spine01', [2.2 * S(p), 0, 0]); add(o, 'Spine02', [1.8 * S(p - .5), 1.5 * S(p * .5), 0]); add(o, 'Head', [-2.5 * S(p - 1), 4 * S(p * .5 + 1), 2 * S(p)]);
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Clavicle', [0, 0, d * 2 * S(p)]); add(o, s + '_Upperarm', [2 * S(p + d), 0, d * 3 * S(p + 1)]); add(o, s + '_Forearm', [3 * S(p + d + .7), 0, 0]); }
    fingers(o, 8 + 6 * S(p * 2)); jaw(o, 2.5 + 2.5 * S(p)); belly(o, .08 + .06 * S(p - .8));
    tailWave(o, p, 7, 3, .5, 4); pos(o, 'BoneRoot', [0, -.003 * (1 - Math.cos(p)), 0]); return o; },
  walk(u) { const o = { rot: {}, pos: {} }, p = u * TAU; base(o, .9);
    for (const [s, d] of [['L', 1], ['R', -1]]) { const ph = p + (d > 0 ? 0 : Math.PI), sw = S(ph);
      add(o, s + '_Thigh', [-24 * sw, 0, 0]); add(o, s + '_Calf', [22 * Math.max(0, S(ph + 1.6)), 0, 0]); add(o, s + '_Foot', [10 * S(ph - .6), 0, 0]);
      add(o, s + '_Upperarm', [16 * sw, 0, 0]); add(o, s + '_Forearm', [-8 + 8 * S(ph + .5), 0, 0]); }
    add(o, 'Pelvis', [0, 6 * S(p), 2.5 * S(p)]); add(o, 'Spine01', [3, -4 * S(p), -2 * S(p)]); add(o, 'Head', [2 * S(2 * p), 3 * S(p), 0]);
    fingers(o, 12); jaw(o, 3); belly(o, .06); tailWave(o, p, 12, 4, .6, 2);
    pos(o, 'BoneRoot', [0, .008 * Math.abs(S(p)), 0]); return o; },
  run(u) { const o = { rot: {}, pos: {} }, p = u * TAU; base(o, .7);
    for (const [s, d] of [['L', 1], ['R', -1]]) { const ph = p + (d > 0 ? 0 : Math.PI), sw = S(ph);
      add(o, s + '_Thigh', [-14 - 38 * sw, 0, 0]); add(o, s + '_Calf', [12 + 50 * Math.max(0, S(ph + 1.7)), 0, 0]); add(o, s + '_Foot', [16 * S(ph - .5), 0, 0]);
      add(o, s + '_Upperarm', [28 * sw + 14, 0, d * 8]); add(o, s + '_Forearm', [-34, 0, 0]); }
    add(o, 'Spine01', [18, -6 * S(p), 0]); add(o, 'Spine02', [8, 0, 0]); add(o, 'Head', [-16, 4 * S(p), 0]); add(o, 'Pelvis', [0, 9 * S(p), 0]);
    fingers(o, 20); jaw(o, 7); belly(o, .1); tailWave(o, p, 9, 6, .7, -10, -6);
    pos(o, 'BoneRoot', [0, .016 * Math.abs(S(p)) - .01, 0]); return o; },
  attack(u) { const o = { rot: {}, pos: {} }; base(o);
    // combo de garras: direita em diagonal (0,38 s), esquerda cruzada (0,78 s); antecipação e recuperação legíveis
    const tw = seq(u, [[0, 0], [.17, -26], [.29, 30], [.42, 16], [.5, 26], [.6, -30], [.72, -14], [.86, 0], [1, 0]]);
    add(o, 'Spine01', [seq(u, [[0, 0], [.2, -6], [.3, 16], [.45, 4], [.6, 18], [.75, 6], [1, 0]]), tw * .55, 0]); add(o, 'Spine02', [0, tw * .45, 0]);
    add(o, 'R_Clavicle', [0, 0, seq(u, [[0, 0], [.18, 12], [.3, -6], [1, 0]])]);
    add(o, 'R_Upperarm', seq(u, [[0, [0, 0, 0]], [.18, [-20, -40, -55]], [.3, [-75, 55, 10]], [.42, [-40, 40, 10]], [.6, [-10, 0, 0]], [1, [0, 0, 0]]]));
    add(o, 'R_Forearm', seq(u, [[0, [0, 0, 0]], [.18, [-70, 0, 0]], [.3, [-10, 0, 0]], [.45, [-30, 0, 0]], [1, [0, 0, 0]]]));
    add(o, 'L_Upperarm', seq(u, [[0, [0, 0, 0]], [.35, [-10, 0, 0]], [.55, [-25, 40, 55]], [.66, [-75, -55, -10]], [.8, [-40, -35, -10]], [1, [0, 0, 0]]]));
    add(o, 'L_Forearm', seq(u, [[0, [0, 0, 0]], [.55, [-70, 0, 0]], [.66, [-10, 0, 0]], [.8, [-30, 0, 0]], [1, [0, 0, 0]]]));
    fingers(o, seq(u, [[0, 10], [.18, -10], [.3, 30], [.55, -10], [.66, 30], [1, 10]]));
    jaw(o, seq(u, [[0, 3], [.28, 18], [.4, 6], [.66, 22], [.8, 5], [1, 3]])); belly(o, .1);
    tailWave(o, u * TAU * 1.5, 10, 4, .6, 6); tl(o).y[0] -= tw * .6;
    pos(o, 'BoneRoot', [0, 0, seq(u, [[0, 0], [.3, .03], [.5, .01], [.68, .035], [1, 0]])]); return o; },
  rakeR(u) { const o = { rot: {}, pos: {} }; base(o); const tw = claw(o, u, 'R', .3, .46, 1.1); slashBody(o, u, tw, .3, .46, .06); steps(o, u, 'L', .3, .46); add(o, 'Pelvis', [0, tw * .22, 0]);
    add(o, 'L_Upperarm', [-30, 0, 20]); add(o, 'L_Forearm', [-40, 0, 0]); fingers(o, seq(u, [[0, 10], [.3, -14], [.46, 34], [1, 10]])); jaw(o, seq(u, [[0, 3], [.44, 20], [1, 3]])); belly(o, .1); return o; },
  rakeL(u) { const o = { rot: {}, pos: {} }; base(o); const tw = claw(o, u, 'L', .3, .46, 1.1); slashBody(o, u, tw, .3, .46, .06); steps(o, u, 'R', .3, .46); add(o, 'Pelvis', [0, tw * .22, 0]);
    add(o, 'R_Upperarm', [-30, 0, -20]); add(o, 'R_Forearm', [-40, 0, 0]); fingers(o, seq(u, [[0, 10], [.3, -14], [.46, 34], [1, 10]])); jaw(o, seq(u, [[0, 3], [.44, 20], [1, 3]])); belly(o, .1); return o; },
  // X cruzado: as duas garras sobem abertas e se cruzam na frente do peito
  cross(u) { const o = { rot: {}, pos: {} }; base(o); claw(o, u, 'R', .34, .5, 1.1); claw(o, u, 'L', .34, .5, 1.1); slashBody(o, u, 0, .34, .5, .09); steps(o, u, 'R', .34, .5, 1.15);
    add(o, 'Spine01', [seq(u, [[0, 0], [.34, -14], [.5, 14], [1, 0]]), 0, 0]); add(o, 'Head', [seq(u, [[0, 0], [.34, -10], [.5, 8], [1, 0]]), 0, 0]);
    fingers(o, seq(u, [[0, 10], [.34, -18], [.5, 36], [1, 10]])); jaw(o, seq(u, [[0, 3], [.36, 10], [.5, 30], [.7, 8], [1, 3]])); belly(o, seq(u, [[0, .1], [.5, .35], [1, .1]])); return o; },
  // ceifa ascendente: agacha, a garra direita vem de baixo e termina acima da cabeça (lança o alvo)
  upper(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.3, 1], [.45, -.4], [.75, -.2], [1, 0]]);
    add(o, 'R_Upperarm', seq(u, [[0, [0, 0, 0]], [.3, [40, -20, -30]], [.45, [-150, 20, 0]], [.7, [-120, 10, 0]], [1, [0, 0, 0]]]));
    add(o, 'R_Forearm', seq(u, [[0, [0, 0, 0]], [.3, [-60, 0, 0]], [.45, [-10, 0, 0]], [.7, [-25, 0, 0]], [1, [0, 0, 0]]]));
    add(o, 'L_Upperarm', [-30 * Math.max(0, k), 0, 25]); add(o, 'L_Forearm', [-50, 0, 0]);
    for (const sd of ['L', 'R']) { add(o, sd + '_Thigh', [-30 * k, 0, 0]); add(o, sd + '_Calf', [50 * k, 0, 0]); add(o, sd + '_Foot', [-20 * k, 0, 0]); }
    add(o, 'Spine01', [seq(u, [[0, 0], [.3, 24], [.45, -18], [.75, -8], [1, 0]]), seq(u, [[0, 0], [.3, -20], [.45, 24], [1, 0]]), 0]); add(o, 'Head', [seq(u, [[0, 0], [.3, -18], [.45, -24], [1, 0]]), 0, 0]);
    fingers(o, seq(u, [[0, 10], [.3, -12], [.45, 34], [1, 10]])); jaw(o, seq(u, [[0, 3], [.45, 28], [1, 3]])); belly(o, .12);
    pos(o, 'BoneRoot', [0, seq(u, [[0, 0], [.3, -.03], [.45, .025], [.7, .01], [1, 0]]), seq(u, [[0, 0], [.45, .04], [1, 0]])]); tailWave(o, u * TAU * 1.2, 8, 8, .6, 14 * Math.max(0, -k), -6); return o; },
  // frenesi: quatro rasgos alternados (D, E, D, duplo), cada um com o próprio arco
  frenzy(u) { const o = { rot: {}, pos: {} }; base(o);
    const tw = claw(o, win(u, 0, .34), 'R', .3, .5) + claw(o, win(u, .2, .54), 'L', .3, .5) + claw(o, win(u, .4, .74), 'R', .3, .5) + claw(o, win(u, .6, 1), 'R', .3, .45, 1.15) + claw(o, win(u, .6, 1), 'L', .3, .45, 1.15);
    slashBody(o, u, tw, .1, .5, .07); add(o, 'Spine01', [10 * S(u * TAU * 3), 0, 0]);
    steps(o, win(u, 0, .34), 'L', .3, .5, .8); steps(o, win(u, .34, .62), 'R', .2, .7, .8); steps(o, win(u, .62, 1), 'L', .2, .42, 1.1); // avança a cada rasgo em vez de ficar plantado
    fingers(o, 16 + 18 * S(u * TAU * 4)); jaw(o, 10 + 16 * Math.abs(S(u * TAU * 2))); belly(o, .2); return o; },
  // bote: agacha, salta e crava as duas garras no chão à frente
  pounce(u) { const o = { rot: {}, pos: {} }; base(o); const c = seq(u, [[0, 0], [.22, 1], [.32, -.6], [.55, .9], [.75, .5], [1, 0]]);
    for (const [sd, d] of [['L', -1], ['R', 1]]) { add(o, sd + '_Upperarm', seq(u, [[0, [0, 0, 0]], [.22, [30, 0, d * -20]], [.42, [-165, 0, d * 25]], [.55, [-35, 0, d * 12]], [.8, [-30, 0, d * 8]], [1, [0, 0, 0]]]));
      add(o, sd + '_Forearm', seq(u, [[0, [0, 0, 0]], [.42, [-30, 0, 0]], [.55, [-5, 0, 0]], [1, [0, 0, 0]]]));
      add(o, sd + '_Thigh', [-34 * c, 0, 0]); add(o, sd + '_Calf', [56 * Math.max(0, c), 0, 0]); add(o, sd + '_Foot', [-18 * c, 0, 0]); }
    add(o, 'Spine01', [seq(u, [[0, 0], [.22, 20], [.42, -22], [.55, 34], [.8, 22], [1, 0]]), 0, 0]); add(o, 'Spine02', [seq(u, [[0, 0], [.42, -10], [.55, 14], [1, 0]]), 0, 0]); add(o, 'Head', [seq(u, [[0, 0], [.42, -20], [.55, -26], [1, 0]]), 0, 0]);
    fingers(o, seq(u, [[0, 10], [.42, -20], [.55, 38], [1, 10]])); jaw(o, seq(u, [[0, 3], [.42, 26], [.55, 34], [.8, 10], [1, 3]])); belly(o, seq(u, [[0, .1], [.55, .4], [1, .1]]));
    pos(o, 'BoneRoot', [0, seq(u, [[0, 0], [.22, -.035], [.4, .07], [.55, -.02], [.8, -.015], [1, 0]]), seq(u, [[0, 0], [.4, .05], [.55, .07], [1, 0]])]); tailWave(o, u * TAU, 8, 10, .6, seq(u, [[0, 0], [.4, 30], [.55, -10], [1, 0]]), -8); return o; },
  // Mod 444 — rabada: recolhe as garras, baixa o corpo e gira com a cauda estendida (o giro do corpo é do runtime, via spin)
  whip(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.22, 1], [.66, 1], [1, 0]]), w = seq(u, [[0, 0], [.2, -1], [.5, 1], [.72, .5], [1, 0]]);
    tailShape(o, k, D4_TAIL_BONES.map((_, i) => 14 - i * 2.4), seq(u, [[0, .2], [.25, -.7], [.55, 1.1], [1, .2]])); // a ponta atrasa na partida e chicoteia no fim
    add(o, 'Spine01', [22 * k, 26 * w, 0]); add(o, 'Spine02', [8 * k, 14 * w, 0]); add(o, 'Head', [-20 * k, 34 * w, 0]);
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [-22 * k, 0, d * 46 * k]); add(o, s + '_Forearm', [-48 * k, 0, 0]); }
    add(o, 'L_Thigh', [-44 * k, 0, 10 * k]); add(o, 'L_Calf', [66 * k, 0, 0]); add(o, 'L_Foot', [-18 * k, 0, 0]);
    add(o, 'R_Thigh', [-14 * k + 26 * Math.max(0, w), 0, -12 * k]); add(o, 'R_Calf', [46 * k, 0, 0]); add(o, 'R_Foot', [-10 * k, 0, 0]);
    jaw(o, 16 * k); fingers(o, 26); belly(o, .1); pos(o, 'BoneRoot', [0, -.075 * k, 0]); return o; },
  // Mod 444 — abocanhada: recua o pescoço, avança com passo longo e fecha a mandíbula enquanto as garras prendem
  snap(u) { const o = { rot: {}, pos: {} }; base(o); const rear = seq(u, [[0, 0], [.3, 1], [.44, .2], [.5, 0], [1, 0]]), go = seq(u, [[0, 0], [.3, 0], [.48, 1], [.68, .75], [1, 0]]);
    steps(o, u, 'R', .3, .48, 1.2); add(o, 'Spine01', [-16 * rear + 30 * go, 0, 0]); add(o, 'Spine02', [-10 * rear + 14 * go, 0, 0]);
    add(o, 'Head', [-30 * rear - 22 * go, seq(u, [[0, 0], [.5, 0], [.6, 12], [.7, -12], [.82, 4], [1, 0]]), 0]); // rasga de um lado ao outro depois de morder
    jaw(o, seq(u, [[0, 3], [.3, 34], [.45, 42], [.5, 2], [.72, 4], [1, 3]]));
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [22 * rear - 62 * go, d * -22 * go, d * (34 * rear + 8 * go)]); add(o, s + '_Forearm', [-34 * rear - 26 * go, 0, 0]); }
    fingers(o, seq(u, [[0, 10], [.3, -16], [.5, 34], [1, 10]])); belly(o, .1 + .25 * go); tailWave(o, u * TAU * 1.3, 8, 6, .6, 18 * rear - 8 * go); pos(o, 'BoneRoot', [0, -.02 * go, .09 * go - .03 * rear]); return o; },
  dash(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.2, 1], [.75, 1], [1, .2]]);
    add(o, 'Spine01', [26 * k, 0, 0]); add(o, 'Spine02', [10 * k, 0, 0]); add(o, 'Head', [-22 * k, 0, 0]);
    for (const s of ['L', 'R']) { add(o, s + '_Upperarm', [45 * k, 0, 0]); add(o, s + '_Forearm', [-25 * k, 0, 0]); }
    add(o, 'L_Thigh', [-35 * k, 0, 0]); add(o, 'R_Thigh', [25 * k, 0, 0]); add(o, 'L_Calf', [40 * k, 0, 0]); add(o, 'R_Calf', [30 * k, 0, 0]);
    tailWave(o, u * TAU, 4, 3, .5, -16 * k, -10 * k); jaw(o, 8 * k); fingers(o, 18); pos(o, 'BoneRoot', [0, -.03 * k, 0]); return o; },
  hit(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.18, 1], [.5, .55], [1, 0]]);
    add(o, 'Spine01', [-16 * k, 0, 6 * k]); add(o, 'Spine02', [-10 * k, 0, 0]); add(o, 'Head', [-22 * k, 10 * k, 0]);
    for (const [s, d] of [['L', 1], ['R', -1]]) add(o, s + '_Upperarm', [10 * k, 0, d * 30 * k]);
    jaw(o, 22 * k); belly(o, .1 + .4 * k); tailWave(o, u * TAU * 2, 14 * k, 8 * k, .8, 10 * k); pos(o, 'BoneRoot', [0, -.01 * k, -.03 * k]); return o; },
  cast(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.3, 1], [.75, 1], [1, 0]]), tr = S(u * 60) * .6;
    add(o, 'Spine01', [-12 * k, 0, 0]); add(o, 'Spine02', [-8 * k, 0, 0]); add(o, 'Head', [-26 * k + tr, 0, 0]);
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [-20 * k, 0, d * 40 * k]); add(o, s + '_Forearm', [-30 * k, 0, 0]); }
    fingers(o, -12 * k); jaw(o, 30 * k); belly(o, .1 + .6 * k); tailWave(o, u * TAU * 2, 6, 4, .6, 22 * k); return o; },
  death(u) { const o = { rot: {}, pos: {} }; const k1 = seq(u, [[0, 0], [.25, 1], [1, 1]]), k2 = seq(u, [[0, 0], [.25, 0], [.6, 1], [1, 1]]); base(o, 1 - k2 * .5);
    add(o, 'Spine01', [-20 * k1 + 50 * k2, 0, 8 * k1]); add(o, 'Head', [-30 * k1 + 55 * k2, 14 * k2, 0]);
    for (const s of ['L', 'R']) { add(o, s + '_Thigh', [-55 * k2, 0, 0]); add(o, s + '_Calf', [95 * k2, 0, 0]); add(o, s + '_Upperarm', [40 * k2, 0, 0]); }
    add(o, 'BoneRoot', [62 * seq(u, [[0, 0], [.55, 0], [.9, 1], [1, 1]]), 0, 0]);
    jaw(o, 28 * k1 + 8 * k2); belly(o, .7 * k1 * (1 - k2) + .2); tailWave(o, u * 9, 10 * (1 - k2), 6 * (1 - k2), .6, -14 * k2);
    pos(o, 'BoneRoot', [0, -.2 * k2 - .1 * seq(u, [[0, 0], [.6, 0], [.9, 1], [1, 1]]), .04 * k2]); return o; },
  // Skill 1: cauda ergue em arco de escorpião, persegue (camada procedural mira), estocada rápida 0,47–0,55, recuperação
  tail(u) { const o = { rot: {}, pos: {} }; base(o); const rise = seq(u, [[0, 0], [.36, 1], [.47, 1], [.55, .25], [.75, .3], [1, 0]]), strike = seq(u, [[0, 0], [.47, 0], [.53, 1], [.66, .8], [1, 0]]), tr = u > .3 && u < .47 ? S(u * 160) * 1.5 : 0;
    const sh = Math.min(1, rise + strike); tailShape(o, sh, D4_TAIL_BONES.map((_, i) => { const s = i / 9; return (1 - strike) * (35 + 172 * s) + strike * (55 + 150 * Math.pow(s, .7)); })); tailWave(o, u * 40, tr * 2, 0, .3);
    add(o, 'Spine01', [-6 * rise + 26 * strike, 0, 0]); add(o, 'Spine02', [12 * strike, 0, 0]); add(o, 'Head', [-10 * rise - 10 * strike, 0, 0]);
    for (const s of ['L', 'R']) { add(o, s + '_Thigh', [-12 * rise - 18 * strike, 0, 0]); add(o, s + '_Calf', [16 * rise + 28 * strike, 0, 0]); add(o, s + '_Upperarm', [10 * rise - 20 * strike, 0, 0]); }
    jaw(o, 6 + 18 * rise); fingers(o, 20); pos(o, 'BoneRoot', [0, -.02 * rise - .03 * strike, .05 * strike]); return o; },
  // Skill 1 (variação): giro com a cauda estendida em leque — o giro do corpo é da lógica (a.yaw)
  tailspin(u) { const o = { rot: {}, pos: {} }; base(o); const k = seq(u, [[0, 0], [.22, 1], [.72, 1], [1, 0]]);
    tailShape(o, k, D4_TAIL_BONES.map((_, i) => 8 - i * 1.5), 1.25); // estendida, quase horizontal, para o lado esquerdo-trás (varre no giro)
    add(o, 'Spine01', [14 * k, -16 * k, 0]); for (const s of ['L', 'R']) { add(o, s + '_Thigh', [-25 * k, 0, 0]); add(o, s + '_Calf', [35 * k, 0, 0]); add(o, s + '_Upperarm', [0, 0, (s === 'L' ? 1 : -1) * 35 * k]); }
    jaw(o, 14 * k); fingers(o, 24); pos(o, 'BoneRoot', [0, -.04 * k, 0]); return o; },
  // Skill 2: boca abdominal abre (0–0,23), carrega pulsando (–0,55), dispara (0,55–0,73), fecha e recupera
  belly(u) { const o = { rot: {}, pos: {} }; base(o); const open = seq(u, [[0, 0], [.23, 1], [.55, 1.08], [.6, 1.25], [.73, 1.15], [.9, .3], [1, .1]]), fire = seq(u, [[0, 0], [.55, 0], [.58, 1], [.73, .7], [.85, 0], [1, 0]]), puls = u > .23 && u < .55 ? .004 * S(u * 90) : 0;
    belly(o, open, puls); add(o, 'Spine01', [-14 * open - 8 * fire, 0, 0]); add(o, 'Spine02', [-8 * open, 0, 0]); add(o, 'Head', [6 * open, 0, 0]);
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [28 * open, 0, d * 30 * open]); add(o, s + '_Forearm', [-20 * open, 0, 0]); add(o, s + '_Thigh', [-16 * open, 0, d * 6 * open]); add(o, s + '_Calf', [22 * open, 0, 0]); }
    fingers(o, -14 * open + 30 * fire); jaw(o, 10 * open); tailWave(o, u * TAU * 2.5, 8, 6, .7, 14 * open + 10 * fire);
    pos(o, 'BoneRoot', [0, -.022 * open, -.03 * fire]); return o; },
  // Skill 3: recua com a mandíbula aberta (0–0,35), trava (–0,48), mordida explosiva (0,48–0,53), recuperação pesada
  bite(u) { const o = { rot: {}, pos: {} }; base(o); const rear = seq(u, [[0, 0], [.35, 1], [.48, 1.05], [.53, 0], [1, 0]]), lunge = seq(u, [[0, 0], [.47, 0], [.52, 1], [.7, .85], [1, 0]]), tr = u > .35 && u < .48 ? S(u * 200) * 1.2 : 0;
    add(o, 'Spine01', [-18 * rear + 34 * lunge, 0, 0]); add(o, 'Spine02', [-10 * rear + 14 * lunge, 0, 0]); add(o, 'Head', [-34 * rear + 26 * lunge + tr, 0, 0]);
    jaw(o, 40 * rear + 4 * lunge); belly(o, .2 + .3 * rear);
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [24 * rear - 30 * lunge, 0, d * 22 * rear]); add(o, s + '_Thigh', [-10 * rear - 30 * lunge, 0, 0]); add(o, s + '_Calf', [18 * rear + 40 * lunge, 0, 0]); }
    fingers(o, 26); tailWave(o, u * TAU * 2, 6, 5, .6, 20 * rear - 10 * lunge); pos(o, 'BoneRoot', [0, -.02 * rear - .045 * lunge, -.03 * rear + .08 * lunge]); return o; },
  // Mini-chefe: Coroa de Anéis — braços erguem e sustentam os anéis (0,1–0,75), descarga (0,76) e recuperação
  rings(u) { const o = { rot: {}, pos: {} }; base(o, .5); const up = seq(u, [[0, 0], [.15, 1], [.74, 1.1], [.78, -.25], [.9, -.2], [1, 0]]), tr = u > .2 && u < .74 ? S(u * 120) * 1 : 0;
    for (const [s, d] of [['L', 1], ['R', -1]]) { add(o, s + '_Upperarm', [-120 * Math.max(0, up), 0, d * 25 * up]); add(o, s + '_Forearm', [-25 * up, 0, 0]); }
    add(o, 'Spine01', [-14 * up + tr, 0, 0]); add(o, 'Head', [-30 * Math.max(0, up), 0, 0]); jaw(o, 26 * Math.abs(up)); belly(o, .3 + .5 * Math.max(0, up)); fingers(o, -20 * up);
    tailWave(o, u * TAU * 3, 6, 6, .6, 30 * Math.max(0, up)); pos(o, 'BoneRoot', [0, -.03 * Math.min(0, up) * -1, 0]); return o; }
};
export const D4_POSES = POSES;

/** Fábrica do rig (estado de repouso guardado entre prepare e synth). */
export function createDemonio4Rig() {
  const rest = new Map(); let ready = false;
  function boneByName(model, n) { let r = null; model.traverse(o => { if (!r && o.isBone && o.name === n) r = o; }); return r; }
  function prepare(T, model) {
    let mesh = null; model.traverse(o => { if (!mesh && o.isSkinnedMesh) mesh = o; }); if (!mesh) return;
    model.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(model.matrixWorld).invert(), toModel = p => new T.Vector3(...p).applyMatrix4(model.matrixWorld);
    const sk = mesh.skeleton, pel = sk.bones.find(b => b.name === 'Pelvis'), waist = sk.bones.find(b => b.name === 'Waist'), head = sk.bones.find(b => b.name === 'Head');
    if (!pel || !waist || !head || sk.bones.some(b => b.name === 'Tail01')) return;
    // K = osso·inverso de ligação em repouso (igual para todos os ossos) → inverso dos ossos novos coerente
    const K = new T.Matrix4().multiplyMatrices(pel.matrixWorld, sk.boneInverses[sk.bones.indexOf(pel)]);
    const newBones = [];
    const mkBone = (name, parent, pModel, dirModel) => { const b = new T.Bone(); b.name = name; parent.add(b); const w = toModel(pModel); parent.updateMatrixWorld(true); b.position.copy(parent.worldToLocal(w.clone()));
      if (dirModel) { const pq = parent.getWorldQuaternion(new T.Quaternion()), mq = model.getWorldQuaternion(new T.Quaternion()), d = new T.Vector3(...dirModel).normalize().applyQuaternion(mq); b.quaternion.copy(pq.invert().multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d))); }
      b.updateMatrixWorld(true); newBones.push(b); return b; };
    let par = pel; for (let i = 0; i < D4_TAIL_BONES.length; i++) { const a = D4_TAIL[i], c = D4_TAIL[i + 1]; par = mkBone(D4_TAIL_BONES[i], par, a, [c[0] - a[0], c[1] - a[1], c[2] - a[2]]); }
    const bu = mkBone('D4BellyUp', waist, D4_BELLY.c), bl = mkBone('D4BellyLow', waist, D4_BELLY.c), jw = mkBone('D4Jaw', head, D4_JAW.hinge);
    const bones = sk.bones.concat(newBones), inverses = sk.boneInverses.concat(newBones.map(b => new T.Matrix4().copy(b.matrixWorld).invert().multiply(K)));
    const idx = n => bones.findIndex(b => b.name === n), I = { tail: D4_TAIL_BONES.map(idx), bu: idx('D4BellyUp'), bl: idx('D4BellyLow'), jaw: idx('D4Jaw'), pel: idx('Pelvis'), root: idx('BoneRoot'), head: idx('Head') };
    // pesos: vértice no espaço do GLB (mesmo espaço das medidas)
    const G = mesh.geometry, P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, v = new T.Vector3(), mm = new T.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
    const seg = D4_TAIL.slice(0, -1).map((a, i) => { const b = D4_TAIL[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; return { a, d, l2 }; });
    const wSet = (i, pairs, keep) => { // keep: fração dos pesos originais mantida; pairs: [[osso, peso]] somando 1-keep
      const orig = []; for (let k = 0; k < 4; k++) orig.push([SI.getComponent(i, k), SW.getComponent(i, k) * keep]);
      const all = orig.concat(pairs).filter(x => x[1] > 1e-4).sort((x, y) => y[1] - x[1]).slice(0, 4), s = all.reduce((t, x) => t + x[1], 0) || 1;
      for (let k = 0; k < 4; k++) { SI.setComponent(i, k, all[k] ? all[k][0] : 0); SW.setComponent(i, k, all[k] ? all[k][1] / s : 0); } };
    const dom = i => { let b = 0, bi = 0; for (let k = 0; k < 4; k++) if (SW.getComponent(i, k) > b) { b = SW.getComponent(i, k); bi = SI.getComponent(i, k); } return bi; };
    const [hz0, hy0] = D4_JAW.a, [hz1, hy1] = D4_JAW.b, slope = (hy1 - hy0) / (hz1 - hz0);
    let nt = 0, nb = 0, nj = 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(mm); const d0 = dom(i);
      if ((d0 === I.pel || d0 === I.root) && v.z < -0.02) { // cauda: projeção na cadeia
        let best = 1e9, bt = 0; for (let s = 0; s < seg.length; s++) { const g = seg[s], px = v.x - g.a[0], py = v.y - g.a[1], pz = v.z - g.a[2]; let k = (px * g.d[0] + py * g.d[1] + pz * g.d[2]) / g.l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = px - g.d[0] * k, ey = py - g.d[1] * k, ez = pz - g.d[2] * k, dd = ex * ex + ey * ey + ez * ez; if (dd < best) { best = dd; bt = s + k; } }
        const dist = Math.sqrt(best); if (dist < (bt < 1 ? 0.06 : 0.105) && !(bt <= 0 && dist > 0.03)) { const a = bt - .5, i0 = Math.floor(a), f = a - i0, A = Math.max(0, Math.min(9, i0)), B = Math.max(0, Math.min(9, i0 + 1)), root = sm(bt / .45);
          wSet(i, A === B ? [[I.tail[A], root]] : [[I.tail[A], (1 - f) * root], [I.tail[B], f * root]], 1 - root); nt++; continue; }
      }
      const e = [(v.x - D4_BELLY.c[0]) / D4_BELLY.r[0], (v.y - D4_BELLY.c[1]) / D4_BELLY.r[1], (v.z - D4_BELLY.c[2]) / D4_BELLY.r[2]], dn = Math.hypot(e[0], e[1], Math.max(0, -e[2]) * 1.6);
      if (dn < 1 && v.z > D4_BELLY.c[2] - .045) { const w = 1 - sm((dn - .5) / .5), up = sm((v.y - D4_BELLY.c[1] + .004) / .008); wSet(i, [[I.bu, w * up], [I.bl, w * (1 - up)]], 1 - w); nb++; continue; }
      if (d0 === I.head && v.z > D4_JAW.back && v.y > D4_JAW.floor) { const yl = hy0 + (v.z - hz0) * slope, w = sm((yl - v.y) / .01) * sm((v.z - D4_JAW.back) / .03); if (w > .01) { wSet(i, [[I.jaw, w]], 1 - w); nj++; } }
    }
    SI.needsUpdate = SW.needsUpdate = true;
    const skel = new T.Skeleton(bones, inverses); mesh.bind(skel, mesh.bindMatrix);
    // olhos: globo (íris dourada, fenda) + pálpebra superior, presos ao Head
    head.updateMatrixWorld(true); const hs = head.getWorldScale(new T.Vector3()).x, msc = model.getWorldScale(new T.Vector3()).x, hq = head.getWorldQuaternion(new T.Quaternion()).invert().multiply(model.getWorldQuaternion(new T.Quaternion()));
    const eyeMat = makeEyeMaterial(T), lidMat = new T.MeshStandardMaterial({ color: 0x2b1518, roughness: .82, metalness: 0 });
    const ballG = new T.SphereGeometry(D4_EYE_R, 18, 12), lidG = new T.SphereGeometry(D4_EYE_R * 1.13, 16, 8, 0, TAU, 0, Math.PI * .5);
    D4_EYES.forEach((p, i) => { const g = new T.Group(); g.name = 'D4Eye' + i; g.position.copy(head.worldToLocal(toModel([p[0], p[1], p[2] - D4_EYE_R * .35]))); g.quaternion.copy(hq); g.scale.setScalar(msc / hs);
      const ball = new T.Mesh(ballG, eyeMat); ball.name = 'D4Ball'; const lid = new T.Mesh(lidG, lidMat); lid.name = 'D4Lid'; lid.rotation.x = -1.65;
      for (const m of [ball, lid]) { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; } g.add(ball, lid); head.add(g); });
    // repouso relativo ao modelo, para os clipes
    model.updateMatrixWorld(true); const mqi = model.getWorldQuaternion(new T.Quaternion()).invert();
    for (const b of bones) { const wq = mqi.clone().multiply(b.getWorldQuaternion(new T.Quaternion())), pq = mqi.clone().multiply(b.parent.getWorldQuaternion(new T.Quaternion())), ps = b.parent.getWorldScale(new T.Vector3()).x / msc;
      rest.set(b.name, { q: b.quaternion.clone(), p: b.position.clone(), wq, pqi: pq.invert(), ps }); }
    for (let i = 0; i < 10; i++) { const a = D4_TAIL[i], c = D4_TAIL[i + 1]; rest.get(D4_TAIL_BONES[i]).dir = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); }
    ready = true; model.userData.d4 = { tail: nt, belly: nb, jaw: nj, bones: bones.length };
  }
  function synth(T) {
    if (!ready) return [];
    const out = [], dq = new T.Quaternion(), e = new T.Euler(), q = new T.Quaternion(), D = Math.PI / 180;
    for (const [name, dur] of Object.entries(D4_CLIPS)) {
      const n = Math.max(2, Math.round(dur * 30) + 1), times = new Float32Array(n), samples = [];
      for (let k = 0; k < n; k++) { times[k] = dur * k / (n - 1); samples.push(POSES[name](k / (n - 1))); }
      const rb = new Set(), pb = new Set(); for (const s of samples) { for (const b in s.rot) rb.add(b); for (const b in s.pos) pb.add(b); }
      const tracks = [];
      const tailVals = D4_TAIL_BONES.map(() => new Float32Array(n * 4)), hasTail = samples.some(s => s.tl);
      if (hasTail) samples.forEach((s, k) => tailSolve(T, s, k, tailVals));
      for (const b of rb) { const R = rest.get(b); if (!R || D4_TAIL_BONES.includes(b)) continue; const vals = new Float32Array(n * 4);
        samples.forEach((s, k) => { const r = s.rot[b] || [0, 0, 0]; dq.setFromEuler(e.set(r[0] * D, r[1] * D, r[2] * D, 'YXZ')); q.copy(R.wq).invert().multiply(dq).multiply(R.wq); q.premultiply(R.q); q.toArray(vals, k * 4); });
        tracks.push(new T.QuaternionKeyframeTrack(b + '.quaternion', times, vals)); }
      for (const b of pb) { const R = rest.get(b); if (!R) continue; const vals = new Float32Array(n * 3), dv = new T.Vector3();
        samples.forEach((s, k) => { const p = s.pos[b] || [0, 0, 0]; dv.set(p[0], p[1], p[2]).applyQuaternion(R.pqi).multiplyScalar(1 / (R.ps || 1)).add(R.p); dv.toArray(vals, k * 3); });
        tracks.push(new T.VectorKeyframeTrack(b + '.position', times, vals)); }
      if (hasTail) D4_TAIL_BONES.forEach((b, i) => tracks.push(new T.QuaternionKeyframeTrack(b + '.quaternion', times, tailVals[i])));
      out.push(new T.AnimationClip('D4_' + name, dur, tracks));
    }
    return out;
  }
  // cauda: rotação de mundo por osso = Δpelve · alinhamento mínimo (dir de repouso → dir alvo) · repouso
  const _a = {}, eul = (T, r) => new T.Quaternion().setFromEuler(new T.Euler(r[0] * Math.PI / 180, r[1] * Math.PI / 180, r[2] * Math.PI / 180, 'YXZ'));
  function tailSolve(T, s, k, outVals) {
    const up = _a.up || (_a.up = new T.Vector3(0, 1, 0)), Y = new T.Vector3(0, 1, 0), d = new T.Vector3(), ax = new T.Vector3(), q = new T.Quaternion(), D = Math.PI / 180;
    const dP = eul(T, (s.rot.BoneRoot || [0, 0, 0])).multiply(eul(T, s.rot.Pelvis || [0, 0, 0]));
    let parentW = dP.clone().multiply(rest.get('Pelvis').wq); const L = s.tl || { x: [], y: [], shape: null, k: 0 };
    D4_TAIL_BONES.forEach((b, i) => { const R = rest.get(b); d.copy(R.dir);
      if (L.shape && L.k > 0) { d.lerp(new T.Vector3(...L.shape[i]), L.k).normalize(); }
      const lx = (L.x[i] || 0) * D; if (lx) { ax.crossVectors(d, up); if (ax.lengthSq() > 1e-6) { ax.normalize(); d.applyAxisAngle(ax, lx); } }
      const ly = (L.y[i] || 0) * D; if (ly) d.applyAxisAngle(Y, ly);
      const W = dP.clone().multiply(q.setFromUnitVectors(R.dir, d)).multiply(R.wq);
      const loc = parentW.clone().invert().multiply(W); loc.toArray(outVals[i], k * 4); parentW = W; });
  }
  return { prepare, synth, rest };
}

/** Íris dourada com borda carmim, fenda vertical que dilata (uniform compartilhado) e brilho próprio. */
function makeEyeMaterial(T) {
  return new T.ShaderMaterial({
    uniforms: { uGlow: { value: 1 } },
    vertexShader: `varying vec3 vL; varying vec3 vN; varying vec3 vV; void main(){ vL=normalize(position); vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uGlow; varying vec3 vL; varying vec3 vN; varying vec3 vV;
 void main(){ float z=vL.z, r=length(vL.xy); float iris=smoothstep(.15,.45,z);
  vec3 c=mix(vec3(.16,.02,.02),mix(vec3(.85,.18,.03),vec3(1.,.78,.22),smoothstep(.55,.95,z)),iris);
  c=mix(c,vec3(.55,.03,.02),smoothstep(.62,.74,r)*iris);
  float slit=1.-smoothstep(.06,.1,abs(vL.x)/(1.15-z*.4))*1.; slit*=smoothstep(.55,.8,z); c=mix(c,vec3(.01,0.,0.),slit);
  float spec=pow(max(dot(reflect(-vV,vN),normalize(vec3(.3,.8,.5))),0.),40.); c+=spec*.6;
  gl_FragColor=vec4(c*(.75+.5*uGlow),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }` });
}
