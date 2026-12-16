import { TEMP_MELEE_ONLY_TEST } from './combat-melee-test-mode.js?v=mod329-export-bishop-duel';
import { registerKind, registerSkill, E1 } from './enemy1-squad3d.js';
import { DEMON4_MOVES, DEMON4_BOSS_MOVES, DEMON4_COMBOS, DEMON4_TACTICS, pickDemon4Combo } from './demonio4-combat3d.js';
import { demon3Tactics } from './demonio3-combat3d.js';
import { projectileWallFraction } from './projectile-occlusion3d.js';
/**
 * Mod 389 — DEMÔNIO 4 (Demonio4.glb, rig completado em demonio4-rig3d.js). Perfis demon4 (e4) e mini-chefe (e4boss).
 * Lógica pura sobre a esquadra (120 Hz, semente). Toda área de perigo é travada no telegraph e nunca re-apontada.
 *
 *  IA própria: perseguidor de média distância (2,2–4,2 m). Garras em curta, cauda em curta/média, boca abdominal em
 *  média/longa com linha de visão, mordida colossal como aposta de alto risco (recuperação longa = janela de contra-
 *  ataque). Nunca repete a mesma técnica em seguida (penalidade) e respeita recargas e o teto de poderes da esquadra.
 *
 *  • Skill 1 — Açoite da Cauda (d4tail / d4sweep, mais fraca): a cauda se ergue em arco de escorpião e PERSEGUE o alvo
 *    (giro limitado em rad/s), trava (faixa no chão), estocada rápida com avanço curto do corpo; empurra para longe.
 *    Variação colada ao alvo (d4sweep): giro com a cauda estendida em leque, anel telegrafado.
 *  • Skill 2 — Fauce do Ventre (d4belly, mais forte): a boca da barriga abre, carrega (mira segue devagar), trava e
 *    dispara uma descarga em linha (raio com largura definida, para no primeiro obstáculo); explosão no ponto final.
 *  • Skill 3 — Mordida Colossal (d4bite, mais forte): mandíbula abre, dentes espectrais crescem da boca até o ponto
 *    TRAVADO, mordida instantânea com investida; se erra, morde o chão (impacto); recuperação pesada.
 *  • Mini-chefe — Coroa de Anéis Dourados (d4rings, só e4boss): cinco anéis empilhados se constroem em coluna sobre o
 *    alvo, giram e se fecham; a energia desce pelo eixo e explode. Raio do perigo = raio dos anéis no instante final.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const live = sq => sq.targets.filter(t => t.alive);
const lead = (t, k, cap) => ({ x: t.x + clamp((t.vx || 0) * k, -cap, cap), z: t.z + clamp((t.vz || 0) * k, -cap, cap) });
const anyActive = (sq, type, owner) => sq.spells.some(s => s.type === type && !s.dead && s.phase !== 'fade' && (owner === undefined || s.owner === owner));
const channeling = (sq, s) => { const o = sq.actor(s.owner); return !!(o && o.alive && o.act && o.act.type === 'cast' && o.act.spellId === s.id); };
const varied = (a, id) => (a.lastSkill === id ? -.45 : 0) + (a.prevSkill === id ? -.15 : 0);
const mark = (a, id) => { a.prevSkill = a.lastSkill; a.lastSkill = id; };
/** distância do ponto ao segmento (x0,z0)→(x1,z1) e parâmetro ao longo dele */
function segDist(px, pz, x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; const k = clamp(((px - x0) * dx + (pz - z0) * dz) / l2, 0, 1); return [Math.hypot(px - x0 - dx * k, pz - z0 - dz * k), k]; }
/** avança o ator sem atravessar obstáculo, degrau grande ou o alvo */
function shove(sq, a, dx, dz, dist) { const n = Math.max(1, Math.ceil(dist / .12)); for (let i = 0; i < n; i++) { const x = a.x + dx * dist / n, z = a.z + dz * dist / n, f = sq.ground(x, z); if (!Number.isFinite(f) || Math.abs(f - sq.ground(a.x, a.z)) > .45 || sq.blocked(x, z)) return false; sq.move(a, dx * dist / n, dz * dist / n); } return true; }
/** Alcance livre de uma linha. A Fauce (e a cauda/mordida) travam aqui uma vez.
 *  O passo de 25 cm em `blocked` pula uma parede de 1 cm — e o cache da locomoção
 *  devolve o mesmo sim/não para o quadrado inteiro. A parede usa `wallBlocked`
 *  (consulta exata, 8 mm). O degrau de chão (>1,4 m) continua a cada 25 cm. */
function rayLen(sq, x, z, dx, dz, max) {
  const y0 = sq.ground(x, z), wall = sq.wallBlocked || sq.blocked;
  const hit = projectileWallFraction(x, z, x + dx * max, z + dz * max, wall);
  let limit = hit == null ? max : Math.max(.04, hit * max);
  for (let d = .25; d <= limit + 1e-4; d += .25) if (sq.ground(x + dx * d, z + dz * d) - y0 > 1.4) return Math.max(.04, d - .25);
  return limit;
}
/** true se há parede entre o ponto do golpe e o alvo (a cápsula não fura 1 cm). */
function wallBetween(sq, ax, az, bx, bz) { return projectileWallFraction(ax, az, bx, bz, sq.wallBlocked || sq.blocked) != null; }

export const TAIL = { min: 1.6, max: 5.4, cast: 1.5, release: 0, cd: 6.5, anim: 'tail', channel: true, track: .56, lock: .62, hit: [.7, .84], end: 1.46, turn: 2.6, reach: 3.3, w: .62, lunge: 1.25, dmg: 10, knock: 1.7 };
export const SWEEP = { min: 0, max: 2.8, cast: 1.2, release: 0, cd: 7.5, anim: 'tailspin', channel: true, warn: .3, spin: [.3, .78], turns: .92, R: 2.55, dmg: 9, knock: 2.1 };
export const BELLY = { min: 3.6, max: 15, cast: 2.2, release: 0, cd: 11, anim: 'belly', channel: true, track: [.25, .95], turn: 1.1, lock: .95, fire: 1.27, beam: .38, len: 15, w: .55, dmg: 18, blastR: 2.1, blastDmg: 8, speed: 70 };
export const BITE = { min: 2.2, max: 7.2, cast: 2.0, release: 0, cd: 13, anim: 'bite', channel: true, lock: .66, snap: .98, R: 1.45, dmg: 24, knock: 1.3, lunge: .62, airMax: 1.8 };
export const RINGS = { min: 0, max: 12, cast: 3.4, release: 0, cd: 21, anim: 'rings', channel: true, form: [.25, 1.15], blast: 2.62, R0: 5.4, R1: 3.7, dmg: 27, n: 5, H: 5.6, knock: 1.6 };

/* Mod 391 — esgrima de garras: cadeias escolhidas pelo contexto (demonio4-combat3d.js) no lugar do golpe único. */
const pickD4 = (sq, a, t) => {
  const st = sq.study(t.id), rates = st.rates, gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius;
  const vx = t.vx || 0, vz = t.vz || 0, d = Math.hypot(t.x - a.x, t.z - a.z) || 1, closing = -((t.x - a.x) * vx + (t.z - a.z) * vz) / d;
  const id = pickDemon4Combo({ gap, recovering: !t.attacking && sq.time - st.lastAttack < .9, blocking: !!t.blocking, blockRate: rates.block, fleeing: closing < -1.2, low: a.hp < a.maxHp * .45 || !!a.phase2 }, a.d4hist || [], () => sq.rand());
  (a.d4hist ||= []).push(id); if (a.d4hist.length > 4) a.d4hist.shift();
  return { list: DEMON4_COMBOS[id].slice(), i: 0, id };
};
const COMMON4 = {
  ...E1.common, hp: 260, radius: .46, height: 2, poise: 22, flinch: 11, sight: 30, leash: 40, pref: [1.6, 3.8],
  speed: { walk: 2.34, run: 3.9, strafe: 1.65, back: 2.2, turn: 9 },
  // combo de garras do clipe D4_attack (1,3 s): direita 0,38 s, esquerda 0,78 s
  melee: { max: 2.4, reach: 2.4, arc: .3, windup: .3, hits: [.38, .78], dur: 1.3, dmg: 9, cd: 1.9, knock: .6, animSpeed: 1 },
  native: DEMON4_MOVES, combos: undefined, leap: null, shield: null, pickCombo: pickD4, seqCombo: true, chainGap: DEMON4_TACTICS.chainGap, comboGap: DEMON4_TACTICS.comboGap,
  tactics: c => demon3Tactics(c, DEMON4_TACTICS), dashTactics: DEMON4_TACTICS,
  dash: { speed: 9, time: .32, cd: 2.8 }, block: { chance: .2, dur: .8, cd: 2.4, cost: 22, reduce: .7 }, dodge: { chance: .3, cd: 2.8 },
  counter: { ...E1.common.counter, chance: 0, cd: 99 },
  decide: [.24, .36], gap: .8, spellGap: 2.6, maxBig: 2, kit: TEMP_MELEE_ONLY_TEST ? [] : ['d4tail', 'd4sweep', 'd4belly', 'd4bite'],
  d4tail: TAIL, d4sweep: SWEEP, d4belly: BELLY, d4bite: BITE
};
const BOSS4 = {
  ...COMMON4, native: DEMON4_BOSS_MOVES, hp: 760, radius: .62, height: 2.6, poise: 50, flinch: 99, boss: true, pref: [2.4, 4.6], phase2: .45, furyCd: .7, leash: 46, staggerArmor: 2.5,
  speed: { walk: 2.6, run: 4.3, strafe: 1.85, back: 2.4, turn: 8 },
  melee: { max: 2.8, reach: 2.9, arc: -.1, windup: .3, hits: [.38, .78], dur: 1.3, dmg: 13, cd: 2, knock: 1, animSpeed: 1 },
  block: { chance: .3, dur: .85, cd: 2.2, cost: 14, reduce: .78 }, dodge: { chance: .34, cd: 2.5 },
  gap: .6, spellGap: 2.2, kit: TEMP_MELEE_ONLY_TEST ? [] : ['d4tail', 'd4sweep', 'd4belly', 'd4bite', 'd4rings'],
  d4tail: { ...TAIL, reach: 3.9, w: .75, dmg: 13, cd: 5.5 }, d4sweep: { ...SWEEP, R: 3.1, dmg: 12 },
  d4belly: { ...BELLY, w: .7, dmg: 22, blastR: 2.6, blastDmg: 10, side: true, cd: 10 }, d4bite: { ...BITE, R: 1.75, dmg: 30, cd: 12 }, d4rings: RINGS
};
export const E4 = Object.freeze({ common: registerKind('e4', COMMON4), boss: registerKind('e4boss', BOSS4) });

const openSpell = (sq, a, t, type, extra) => { const T = a.T[type]; mark(a, type); if (a.act) a.act.face = false; const s = { id: sq.nextId++, type, owner: a.id, kind: a.kind, T, tid: t.id, t: 0, phase: 'wind', hit: new Set(), ...extra }; sq.spells.push(s); sq.event(type, { spell: s, actor: a }); return s; };
const turnTo = (a, want, rate, dt) => { a.yaw = wrap(a.yaw + clamp(wrap(want - a.yaw), -rate * dt, rate * dt)); };

/* ---------- Skill 1 — Açoite da Cauda (estocada) ---------- */
registerSkill('d4tail', {
  score(sq, a, t, c) { if (!c.see) return null; return .62 + (c.recovering ? .3 : 0) + (c.d > 2.6 ? .15 : 0) + (t.blocking ? .1 : 0) + varied(a, 'd4tail') + varied(a, 'd4sweep') * .5; },
  spawn(sq, a, t) { a.cds.d4sweep = Math.max(a.cds.d4sweep || 0, 2.5); return openSpell(sq, a, t, 'd4tail', { dx: Math.sin(a.yaw), dz: Math.cos(a.yaw) }); },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid) || live(sq)[0];
    if (s.phase !== 'fade' && !channeling(sq, s)) { s.phase = 'fade'; s.t = 0; sq.event('d4tailEnd', { spell: s, why: 'interrupt' }); return; }
    if (!o) { s.dead = true; return; }
    if (s.phase === 'wind') { if (t && s.t < T.track) { const p = lead(t, .35, 1.6); turnTo(o, Math.atan2(p.x - o.x, p.z - o.z), T.turn, dt); } // a cauda persegue, com giro limitado
      s.dx = Math.sin(o.yaw); s.dz = Math.cos(o.yaw); s.x0 = o.x; s.z0 = o.z; s.y = o.y;
      if (s.t >= T.lock) { s.phase = 'lock'; s.len = rayLen(sq, o.x, o.z, s.dx, s.dz, T.reach + T.lunge); sq.event('d4tailLock', { spell: s }); } return; }
    if (s.phase === 'lock' || s.phase === 'strike') {
      if (s.t >= T.hit[0] && s.phase === 'lock') { s.phase = 'strike'; sq.event('d4tailStrike', { spell: s }); }
      if (s.phase === 'strike') { const k = clamp((s.t - T.hit[0]) / (T.hit[1] - T.hit[0]), 0, 1), want = T.lunge * Math.min(1, k * 1.6); if (want > (s.moved || 0)) { const d = want - (s.moved || 0); if (shove(sq, o, s.dx, s.dz, d)) s.moved = want; }
        const ex = s.x0 + s.dx * s.len, ez = s.z0 + s.dz * s.len;
        for (const tg of live(sq)) { if (s.hit.has(tg.id) || tg.iframes || (tg.air || 0) > 2.4) continue; const xA = s.x0 + s.dx * .4, zA = s.z0 + s.dz * .4, [dd, k] = segDist(tg.x, tg.z, xA, zA, ex, ez); if (dd > T.w + tg.radius * .5) continue;
          if (wallBetween(sq, xA + (ex - xA) * k, zA + (ez - zA) * k, tg.x, tg.z)) continue;
          s.hit.add(tg.id); const r = sq.damageTarget(tg.id, T.dmg, { kind: 'd4tail', spell: s.id, x: o.x, z: o.z, knock: T.knock }); sq.event('d4tailHit', { spell: s, target: tg.id, x: tg.x, z: tg.z, result: r }); }
        if (s.t >= T.hit[1]) { s.phase = 'recover'; sq.event('d4tailRecover', { spell: s, landed: s.hit.size > 0 }); } }
      return; }
    if (s.phase === 'recover' && s.t >= T.end) { s.phase = 'fade'; s.t = 0; }
    if (s.phase === 'fade' && s.t >= .4) s.dead = true;
  },
  danger(sq, s) { if (s.phase !== 'lock' && !(s.phase === 'wind' && s.t > s.T.lock - .25)) return null; const n = Math.max(2, Math.ceil((s.len || s.T.reach) / 1.1)), out = []; for (let i = 1; i <= n; i++) { const d = (s.len || s.T.reach) * i / n; out.push({ x: s.x0 + s.dx * d, z: s.z0 + s.dz * d, r: s.T.w + .5, until: s.T.hit[1] - s.t }); } return out; }
});

/* ---------- Skill 1 (variação) — Leque da Cauda (giro) ---------- */
registerSkill('d4sweep', {
  score(sq, a, t, c) { if (c.d > a.T.d4sweep.max) return null; return .66 + (t.blocking ? .3 : 0) + (c.st.block > .3 ? .15 : 0) + varied(a, 'd4sweep') + varied(a, 'd4tail') * .5; },
  spawn(sq, a, t) { a.cds.d4tail = Math.max(a.cds.d4tail || 0, 2); return openSpell(sq, a, t, 'd4sweep', { cx: a.x, cz: a.z, yaw0: a.yaw, ang: 0 }); },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner);
    if (s.phase !== 'fade' && !channeling(sq, s)) { s.phase = 'fade'; s.t = 0; return; }
    if (!o) { s.dead = true; return; }
    s.cx = o.x; s.cz = o.z; s.y = o.y;
    if (s.phase === 'wind' && s.t >= T.spin[0]) { s.phase = 'spin'; sq.event('d4sweepSpin', { spell: s }); }
    if (s.phase === 'spin') { const k = clamp((s.t - T.spin[0]) / (T.spin[1] - T.spin[0]), 0, 1), prev = s.ang; s.ang = -T.turns * Math.PI * 2 * (k * k * (3 - 2 * k)); o.yaw = wrap(s.yaw0 + s.ang);
      // a cauda aponta para trás-esquerda; varre o setor entre o ângulo anterior e o atual
      for (const tg of live(sq)) { if (s.hit.has(tg.id) || tg.iframes || (tg.air || 0) > 1.6) continue; const d = Math.hypot(tg.x - o.x, tg.z - o.z); if (d > T.R + tg.radius * .5 || d < .2) continue;
        const ta = Math.atan2(tg.x - o.x, tg.z - o.z), tail0 = s.yaw0 + prev + Math.PI * .8, tail1 = s.yaw0 + s.ang + Math.PI * .8, span = Math.abs(wrap(tail1 - tail0)) + .35, mid = tail0 + wrap(tail1 - tail0) / 2;
        if (Math.abs(wrap(ta - mid)) > span / 2 + .3) continue;
        s.hit.add(tg.id); const r = sq.damageTarget(tg.id, T.dmg, { kind: 'd4sweep', spell: s.id, x: o.x, z: o.z, knock: T.knock }); sq.event('d4sweepHit', { spell: s, target: tg.id, x: tg.x, z: tg.z, result: r }); }
      if (k >= 1) { s.phase = 'recover'; s.t = 0; } return; }
    if (s.phase === 'recover' && s.t >= .45) { s.phase = 'fade'; s.t = 0; }
    if (s.phase === 'fade' && s.t >= .3) s.dead = true;
  },
  danger(sq, s) { return s.phase === 'wind' || s.phase === 'spin' ? { x: s.cx, z: s.cz, r: s.T.R + .5, until: s.T.spin[1] - s.t } : null; }
});

/* ---------- Skill 2 — Fauce do Ventre ---------- */
registerSkill('d4belly', {
  score(sq, a, t, c) { if (!c.see || !sq.los(a.x, a.z, t.x, t.z)) return null; return .58 + (c.still ? .25 : 0) + (c.d > 7 ? .25 : 0) + (a.phase2 ? .15 : 0) + varied(a, 'd4belly'); },
  spawn(sq, a, t) { return openSpell(sq, a, t, 'd4belly', { dx: Math.sin(a.yaw), dz: Math.cos(a.yaw), len: 0, front: 0, side: [] }); },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid) || live(sq)[0];
    if ((s.phase === 'wind' || s.phase === 'lock') && !channeling(sq, s)) { s.phase = 'fade'; s.t = 0; sq.event('d4bellyEnd', { spell: s, why: 'interrupt' }); return; }
    if (!o) { s.dead = true; return; }
    const mouthY = o.y + o.T.height * .58; if (s.boomed) s.bk = (s.bk || 0) + dt;
    if (s.phase === 'wind') { if (t && s.t >= T.track[0] && s.t < T.track[1]) { const p = lead(t, .25, 1.2); turnTo(o, Math.atan2(p.x - o.x, p.z - o.z), T.turn, dt); }
      s.dx = Math.sin(o.yaw); s.dz = Math.cos(o.yaw); s.x0 = o.x + s.dx * (o.T.radius + .15); s.z0 = o.z + s.dz * (o.T.radius + .15); s.y = mouthY;
      if (s.t >= T.lock) { s.phase = 'lock'; s.len = rayLen(sq, s.x0, s.z0, s.dx, s.dz, T.len); sq.event('d4bellyLock', { spell: s }); } return; }
    if (s.phase === 'lock' && s.t >= T.fire) { s.phase = 'fire'; s.ft = 0; sq.event('d4bellyFire', { spell: s }); }
    if (s.phase === 'fire') { s.ft += dt; s.front = Math.min(s.len, s.ft * T.speed);
      for (const tg of live(sq)) { if (s.hit.has(tg.id) || tg.iframes || (tg.air || 0) > 2.6) continue; const [dd, k] = segDist(tg.x, tg.z, s.x0, s.z0, s.x0 + s.dx * s.front, s.z0 + s.dz * s.front); if (dd > T.w + tg.radius * .6) continue;
        const hx = s.x0 + s.dx * s.front * k, hz = s.z0 + s.dz * s.front * k; if (wallBetween(sq, hx, hz, tg.x, tg.z)) continue;
        s.hit.add(tg.id); { const cut = Math.min(s.len, s.front * k + .2); s.front = Math.min(s.front, cut); s.len = Math.max(.5, cut); } /* k é a fração do trecho atual (até s.front): a descarga para no corpo atingido */
        const r = sq.damageTarget(tg.id, T.dmg, { kind: 'd4belly', spell: s.id, x: s.x0, z: s.z0, knock: 1.2 }); sq.event('d4bellyHit', { spell: s, target: tg.id, result: r }); }
      if (s.front >= s.len && !s.boomed) { s.boomed = true; s.bx = s.x0 + s.dx * s.len; s.bz = s.z0 + s.dz * s.len; s.by = sq.ground(s.bx, s.bz); sq.event('d4bellyBlast', { spell: s, x: s.bx, z: s.bz });
        for (const tg of live(sq)) { if (s.hit.has(tg.id) || tg.iframes || Math.hypot(tg.x - s.bx, tg.z - s.bz) > T.blastR + tg.radius * .5 || wallBetween(sq, s.bx, s.bz, tg.x, tg.z)) continue; s.hit.add(tg.id); sq.damageTarget(tg.id, T.blastDmg, { kind: 'd4bellyBlast', spell: s.id, x: s.bx, z: s.bz, knock: 1 }); }
        if (T.side) for (const sd of [-1, 1]) { const ang = Math.atan2(s.dx, s.dz) + sd * .42, dx = Math.sin(ang), dz = Math.cos(ang); s.side.push({ x: s.x0, z: s.z0, dx, dz, d: 0, max: rayLen(sq, s.x0, s.z0, dx, dz, 9), done: false, hit: new Set() }); } }
      if (s.ft >= T.beam + .1) { s.phase = 'fade'; s.t = 0; } }
    for (const b of s.side) { if (b.done) continue; b.d += dt * 24; const x = b.x + b.dx * b.d, z = b.z + b.dz * b.d;
      for (const tg of live(sq)) if (!b.hit.has(tg.id) && !tg.iframes && Math.hypot(tg.x - x, tg.z - z) < .55 + tg.radius && !wallBetween(sq, x, z, tg.x, tg.z)) { b.hit.add(tg.id); sq.damageTarget(tg.id, 9, { kind: 'd4bellyBolt', spell: s.id, x, z, knock: .7 }); b.done = true; b.ex = x; b.ez = z; }
      if (b.d >= b.max) { b.done = true; b.ex = x; b.ez = z; } if (b.done) sq.event('d4bellyBolt', { spell: s, x: b.ex, z: b.ez }); }
    if (s.phase === 'fade' && s.t >= .9 && s.side.every(b => b.done)) s.dead = true;
  },
  danger(sq, s) { if (s.phase !== 'lock' && s.phase !== 'fire') return null; const L = s.len || s.T.len, n = Math.max(2, Math.ceil(L / 1.2)), out = []; for (let i = 1; i <= n; i++) { const d = L * i / n; out.push({ x: s.x0 + s.dx * d, z: s.z0 + s.dz * d, r: s.T.w + .55, until: s.T.fire + s.T.beam - s.t }); } return out; }
});

/* ---------- Skill 3 — Mordida Colossal ---------- */
registerSkill('d4bite', {
  score(sq, a, t, c) { if (!c.see) return null; return .5 + (c.recovering ? .4 : 0) + (c.justDashed ? .2 : 0) + (a.phase2 ? .2 : 0) + varied(a, 'd4bite'); },
  spawn(sq, a, t) { const p = lead(t, .3, 1.4); return openSpell(sq, a, t, 'd4bite', { px: p.x, pz: p.z, py: sq.ground(p.x, p.z), hx: a.x, hz: a.z }); },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid) || live(sq)[0];
    if ((s.phase === 'wind' || s.phase === 'lock') && !channeling(sq, s)) { s.phase = 'fade'; s.t = 0; sq.event('d4biteEnd', { spell: s, why: 'interrupt' }); return; }
    if (!o) { s.dead = true; return; }
    s.hx = o.x; s.hz = o.z; s.hy = o.y + o.T.height * .86;
    if (s.phase === 'wind') { if (t) { const p = lead(t, .3, 1.4), dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz) || 1, L = Math.min(l, T.max); s.px = o.x + dx / l * L; s.pz = o.z + dz / l * L; turnTo(o, Math.atan2(dx, dz), 6, dt); }
      if (s.t >= T.lock) { // ponto TRAVADO: não segue mais o alvo
        const dx = s.px - o.x, dz = s.pz - o.z, l = Math.hypot(dx, dz) || 1, L = rayLen(sq, o.x, o.z, dx / l, dz / l, l); s.px = o.x + dx / l * L; s.pz = o.z + dz / l * L; s.py = sq.ground(s.px, s.pz); s.phase = 'lock'; sq.event('d4biteLock', { spell: s }); }
      return; }
    if (s.phase === 'lock' && s.t >= T.snap) { s.phase = 'snap'; s.st = 0;
      const dx = s.px - o.x, dz = s.pz - o.z, l = Math.hypot(dx, dz) || 1; shove(sq, o, dx / l, dz / l, Math.max(0, l - T.R * .9) * T.lunge);
      for (const tg of live(sq)) { if (s.hit.has(tg.id) || tg.iframes || (tg.air || 0) > T.airMax || Math.hypot(tg.x - s.px, tg.z - s.pz) > T.R + tg.radius * .5 || wallBetween(sq, s.px, s.pz, tg.x, tg.z)) continue; s.hit.add(tg.id);
        const r = sq.damageTarget(tg.id, T.dmg, { kind: 'd4bite', spell: s.id, x: s.px, z: s.pz, knock: T.knock }); sq.event('d4biteHit', { spell: s, target: tg.id, result: r }); }
      s.miss = !s.hit.size; sq.event('d4biteSnap', { spell: s, miss: s.miss }); return; }
    if (s.phase === 'snap') { s.st += dt; if (s.st >= .9) { s.phase = 'fade'; s.t = 0; } }
    if (s.phase === 'fade' && s.t >= .5) s.dead = true;
  },
  danger(sq, s) { return s.phase === 'lock' || (s.phase === 'wind' && s.t > s.T.lock - .3) ? { x: s.px, z: s.pz, r: s.T.R + .6, until: s.T.snap - s.t } : null; }
});

/* ---------- Mini-chefe — Coroa de Anéis Dourados ---------- */
registerSkill('d4rings', {
  score(sq, a, t, c) { if (a.kind !== 'e4boss' || anyActive(sq, 'd4rings')) return null; return .7 + (a.phase2 ? .35 : 0) + (c.d > 3.5 ? .15 : 0) + varied(a, 'd4rings'); },
  spawn(sq, a, t) { if (a.kind !== 'e4boss') return null; const p = lead(t, .2, 1); return openSpell(sq, a, t, 'd4rings', { cx: p.x, cz: p.z, cy: sq.ground(p.x, p.z), R: a.T.d4rings.R0, k: 0 }); },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner);
    if (s.phase === 'wind' && !channeling(sq, s)) { s.phase = 'fade'; s.t = 0; sq.event('d4ringsEnd', { spell: s, why: 'interrupt' }); return; }
    if (o && o.alive && s.phase === 'wind') { turnTo(o, Math.atan2(s.cx - o.x, s.cz - o.z), 4, dt); }
    s.k = clamp((s.t - T.form[0]) / (T.form[1] - T.form[0]), 0, 1); const sh = clamp((s.t - T.form[1]) / (T.blast - T.form[1]), 0, 1); s.R = T.R0 + (T.R1 - T.R0) * sh * sh;
    if (s.phase === 'wind' && s.t >= T.blast) { s.phase = 'blast'; s.bt = 0; sq.event('d4ringsBlast', { spell: s });
      for (const tg of live(sq)) { if (tg.iframes || Math.hypot(tg.x - s.cx, tg.z - s.cz) > s.R + tg.radius * .4) continue; sq.damageTarget(tg.id, T.dmg, { kind: 'd4rings', spell: s.id, x: s.cx, z: s.cz, knock: T.knock }); } }
    if (s.phase === 'blast') { s.bt += dt; if (s.bt >= 1.1) { s.phase = 'fade'; s.t = 0; } }
    if (s.phase === 'fade' && s.t >= .6) s.dead = true;
  },
  danger(sq, s) { return s.phase === 'wind' ? { x: s.cx, z: s.cz, r: s.R + .6, until: s.T.blast - s.t } : null; }
});
