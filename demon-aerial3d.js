/**
 * Mod 444 (C2) — COMBO AÉREO E DEFESA dos Demônios 2, 3 e 4. Lógica pura, sem Three.js.
 *
 * Pedido do criador: "tem combos aéreos também". Só o Demônio 1 saltava; os outros três não têm clipe de salto. Aqui o salto
 * nasce da FÍSICA (a.airY) e cada trecho usa um golpe que o próprio demônio já sabe dar — os mesmos recortes medidos em
 * demonio2/3/4-combat3d.js —, então o corpo continua íntegro e a identidade de cada um se mantém:
 *   Demônio 2 (dança de redemoinho): decola girando, gira de novo no ar e desce com a Ceifa de duas mãos;
 *   Demônio 3 (pressão de garras): sobe rasgando, duas garras no ar e Queda das Garras;
 *   Demônio 4 (predador): Ceifa Ascendente, Cruz Abissal no ar e Bote Predador.
 * Referências: lançador → cortes suspensos → golpe de queda (DMC/Bayonetta); telegraph no agachamento e recuperação longa no
 * pouso para o herói castigar (Souls). Contra herói no ar, o demônio sobe até a altura dele.
 *
 * Cada trecho é um ato 'leap' próprio (t começa em 0): rastro das garras, giro e impacto já existentes leem act.nm/act.t.
 */
import { clawReaches } from './demon1-combat3d.js';
import { D4_CLIPS } from './demonio4-rig3d.js';

const H = (t, hand, dmg, extra = {}) => ({ t, hand, dmg, arc: .1, ...extra });
const d4 = (role, u, speed) => +(u * D4_CLIPS[role] / speed).toFixed(3);
const WAVE = { kind: 'wave', roll: 0, radius: 1.3, speed: 14, range: 5, band: .8, life: .42, dmg: 7 };

/** crouch: aviso no chão · up/air/dive: trechos · alto: altura dos pés sobre o alvo · recover: janela de castigo no pouso */
export const DEMON_AERIAL = Object.freeze({
  e2: Object.freeze({ min: .2, max: 7, cd: 8.5, crouch: .2, v: 6.6, alto: 1.0, home: 6.5, recover: .5,
    up: { id: 'aereoSobe', label: 'Ascensão do Redemoinho', role: 'turbilhao', from: .3, speed: 1.3, dur: .56, reach: 2.4, spin: { turns: 1, from: .05, to: .5, wind: .1 }, hits: [H(.33, 'R', 6, { arc: -1 })] },
    air: { id: 'aereoGiro', label: 'Olho da Tormenta', role: 'redemoinho', from: .3, speed: 1.5, dur: .72, reach: 2.5, spin: { turns: 1.25, from: .04, to: .62, wind: 0 }, hits: [H(.2, 'R', 6, { arc: -1 }), H(.5, 'L', 7, { arc: -1 })] },
    dive: { id: 'aereoQueda', label: 'Ceifa da Tormenta', role: 'ceifa', from: .55, speed: 1.5, dur: 1, reach: 2.5, finisher: true, hits: [H(.34, 'B', 13, { heavy: true, wave: WAVE })] } }),
  e3: Object.freeze({ min: .2, max: 8, cd: 7.5, crouch: .16, v: 7, alto: 1.05, home: 7.5, recover: .42,
    up: { id: 'aereoSobe', label: 'Rasgo da Ascensão', role: 'ascendente', from: .62, speed: 1.5, dur: .5, reach: 2.4, hits: [H(.27, 'R', 8, { launch: true })] },
    air: { id: 'aereoGarras', label: 'Garras Suspensas', role: 'duplo', from: .3, speed: 1.5, dur: .7, reach: 2.4, hits: [H(.23, 'R', 7), H(.59, 'R', 8)] },
    dive: { id: 'aereoQueda', label: 'Queda do Vazio', role: 'queda', from: .55, speed: 1.6, dur: .95, reach: 2.6, finisher: true, hits: [H(.32, 'B', 14, { heavy: true, wave: WAVE })] } }),
  e4: Object.freeze({ min: .2, max: 8, cd: 9, crouch: .2, v: 6.8, alto: 1.05, home: 7, recover: .55,
    up: { id: 'aereoSobe', label: 'Garra Ascendente', role: 'upper', from: 0, speed: 1.3, dur: .54, reach: 2.45, hits: [H(d4('upper', .45, 1.3), 'R', 8, { launch: true })] },
    air: { id: 'aereoCruz', label: 'Cruz Suspensa', role: 'cross', from: 0, speed: 1.35, dur: .6, reach: 2.5, hits: [H(d4('cross', .5, 1.35), 'B', 12)] },
    dive: { id: 'aereoQueda', label: 'Bote do Predador', role: 'pounce', from: D4_CLIPS.pounce * .28, speed: 1, dur: .85, reach: 2.7, finisher: true, hits: [H(+(D4_CLIPS.pounce * .27).toFixed(3), 'B', 15, { heavy: true, wave: WAVE })] } })
});

/** Pose de defesa: recorte curto e quase parado de um golpe próprio (nenhum dos três tem clipe de guarda). */
export const DEMON_GUARD = Object.freeze({
  e2: Object.freeze({ role: 'ceifa', from: .42, speed: .12 }),
  e3: Object.freeze({ role: 'gancho', from: .02, speed: .05 }),
  e4: Object.freeze({ role: 'cross', from: .2, speed: .12 })
});

function segment(sq, a, act, name) {
  const A = a.T.aerial, m = A[name], old = a.act; if (old) old.dur = Infinity; // o ato antigo termina aqui: o resto do passo não pode encerrar o novo
  sq.begin(a, { type: 'leap', aerial: true, seg: name, nm: m, dur: Infinity, done: 0, anim: m.role, animSpeed: m.speed, animFrom: m.from, token: 'melee', tid: act.tid, face: false, seqKey: act.seqKey, seqBase: act.seqBase || 0, landed: !!act.landed, phase: name === 'up' ? 'crouch' : 'rise' });
  return a.act;
}
export function startAerial(sq, a, t) {
  const A = a.T.aerial; if (!A || a.airY > 0) return false;
  a.cds.aerial = A.cd * a.cdMul; a.cds.melee = Math.max(a.cds.melee || 0, .6); a.combo = null; a.vx = a.vz = 0; a.airStats = a.airStats || { jumps: 0, hits: 0 }; a.airStats.jumps++;
  segment(sq, a, { tid: t.id, seqKey: 'ae' + a.id + ':' + (a.comboSerial = (a.comboSerial || 0) + 1) }, 'up');
  sq.event('leap', { actor: a, target: t.id }); sq.event('windup', { actor: a, kind: A.up.id, at: A.crouch + A.up.hits[0].t, label: A.up.label, move: A.up });
  return true;
}
function strike(sq, a, act, t) {
  const m = act.nm;
  while (act.done < m.hits.length && act.t >= m.hits[act.done].t) {
    const h = m.hits[act.done++]; if (!t) continue;
    if (clawReaches(a, t, h, m.reach) && sq.los(a.x, a.z, t.x, t.z)) {
      const res = sq.damageTarget(t.id, h.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: h.heavy ? 1.1 : .12, combo: act.done, attackToken: act, seqKey: act.seqKey, seqN: act.seqBase + act.done, heavy: !!h.heavy, launch: !!h.launch });
      if (res === 'hit') { act.landed = true; a.airStats.hits++; }
      sq.event('meleeHit', { actor: a, target: t.id, result: res, n: act.done, move: m.id });
    } else sq.event('meleeMiss', { actor: a, n: act.done, move: m.id });
  }
}
/** Um passo do combo aéreo (chamado por stepLeap). */
export function stepAerial(sq, a, act, t, dt) {
  const A = a.T.aerial, m = act.nm, ground = sq.feet(a);
  if (t && act.phase !== 'land') a.yaw = Math.atan2(t.x - a.x, t.z - a.z);
  if (act.phase === 'crouch') { // aviso: corpo recolhido, clipe quase parado, sem sair do chão
    act.hold = (act.hold || 0) + dt; act.t = 0; if (act.hold < A.crouch) return;
    act.phase = 'rise'; a.airV = A.v; a.jumps = 1; a.anim = { role: m.role, once: true, speed: m.speed, from: m.from, rev: a.anim.rev + 1 }; sq.event('jump', { actor: a, n: 1 }); return;
  }
  if (act.phase === 'land') { if (act.t >= act.landAt + A.recover) act.dur = act.t; return; }
  const gap = t ? Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius : 9;
  if (t && gap > .45) { const l = Math.hypot(t.x - a.x, t.z - a.z) || 1, s = Math.min(A.home, (gap - .45) / Math.max(dt, 1e-4)) * dt; sq.move(a, (t.x - a.x) / l * s, (t.z - a.z) / l * s); }
  const want = Math.max(.9, Math.min(2.6, (t ? (t.y || 0) - ground : 0) + A.alto));
  if (act.seg === 'up') { a.airV -= 15 * dt; if (a.airY > want && a.airV > 0) a.airV *= Math.exp(-dt * 14); }
  else if (act.seg === 'air') a.airV = (want - a.airY) * 5; // suspenso: flutua na altura do alvo enquanto corta
  else if (act.t < m.hits[0].t - .16) a.airV = (want + .35 - a.airY) * 6; // recolhe no alto antes de despencar
  else a.airV = -13;
  a.airY = Math.max(0, a.airY + a.airV * dt); a.y = sq.feet(a) + a.airY;
  if (act.seg === 'dive') {
    if (a.airY <= 0) { a.airV = 0; a.jumps = 0; act.phase = 'land'; act.t = Math.max(act.t, m.hits[0].t); act.landAt = act.t; sq.event('leapStrike', { actor: a }); strike(sq, a, act, t); if (m.hits[0].wave && !act.landed) sq.spawnClawWave(a, m.hits[0].wave); a.cds.melee = Math.max(a.cds.melee || 0, A.recover + .3); }
    else act.t = Math.min(act.t, m.hits[0].t - .01); // o contato é no chão: o clipe espera o pouso
    return;
  }
  strike(sq, a, act, t);
  if (act.t < m.dur) return;
  const next = act.seg === 'up' && gap < 2.6 ? 'air' : 'dive'; // o herói escapou por baixo: pula os cortes e cai direto
  act.seqBase += m.hits.length; const n = segment(sq, a, act, next); sq.event('windup', { actor: a, kind: n.nm.id, at: n.nm.hits[0].t, label: n.nm.label, move: n.nm });
  if (next === 'air') sq.event('jump', { actor: a, n: 2 });
}
/** Vale saltar agora? (recarga, distância, ficha e teto livre são conferidos por quem chama) */
export function aerialReady(a, gap) { const A = a.T.aerial; return !!A && !a.cds.aerial && !(a.airY > 0) && gap >= A.min && gap <= A.max; }
