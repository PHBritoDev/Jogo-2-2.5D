/**
 * MOD 424 — CRESCENTE DO ECLIPSE, o poder do VORGAZHEK (Bispo 2) que faltava. Lógica pura (dano, trajetória, colisão).
 *
 * Identidade: o espadachim que governa DISTÂNCIA e TEMPO corta o espaço — o machado solta lâminas-crescente de vazio que
 * correm rente ao chão. 1 lâmina na fase 0, 2 (em X) na fase 1–2 e 3 na fúria (a 3ª quase vertical, tardia, para pegar
 * quem pulou ou esquivou cedo). Cada lâmina trava a mira ao NASCER (sem teleguiar depois), com só uma correção curta
 * no início. Passa por quem está invulnerável (esquiva), quebra na parede e colide com magias do herói (clash).
 * O desenho é do vorgazhek-crescent-vfx3d.js (núcleo branco no gume, corpo índigo, contorno de tinta, rastro e risco no chão).
 */
import { registerSkill } from './enemy1-squad3d.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
export const VG_CRESCENT = Object.freeze({ min: 2.4, max: 17, cast: .62, release: .4, cd: 8, anim: 'attack2',
  speed: 19, range: 17, width: 2.9, depth: .55, height: 2.4, lift: 1.05, dmg: 16, knock: 1.25, every: .17, steer: 1.1, steerT: .2,
  power: 20, r: 1.15, tilts: [.52, -.52, 1.32], spread: .1, fade: .28, burst: .42 });

/** fase do Bispo 2 pela vida (mesma régua do vorgazhek3d.js) */
const phaseOf = a => { const k = a.hp / Math.max(1, a.maxHp); return k > .7 ? 0 : k > .4 ? 1 : k > .15 ? 2 : 3; };
const live = sq => sq.targets.filter(t => t.alive);

function aim(sq, s, o, t) {
  const lead = .18, tx = t.x + (t.vx || 0) * lead, tz = t.z + (t.vz || 0) * lead, yaw = Math.atan2(tx - o.x, tz - o.z) + s.off;
  s.dx = Math.sin(yaw); s.dz = Math.cos(yaw); s.x = o.x + s.dx * .9; s.z = o.z + s.dz * .9; s.y = sq.ground(s.x, s.z) + s.T.lift;
  s.from = { x: s.x, y: s.y, z: s.z };
}

registerSkill('vgCrescent', {
  clash: true,
  score() { return null; }, // só o diretor de batalha usa (tecido entre as cadeias do machado)
  spawn(sq, a, t) {
    const T = a.T.vgCrescent || VG_CRESCENT, ph = phaseOf(a), n = ph >= 3 ? 3 : ph >= 1 ? 2 : 1, out = [];
    for (let i = 0; i < n; i++) {
      const s = { id: sq.nextId++, type: 'vgCrescent', owner: a.id, kind: a.kind, T, tid: t.id, t: 0, n: i, of: n, phase: i ? 'wait' : 'fly', wait: i * T.every,
        tilt: T.tilts[i], off: (i === 1 ? 1 : i === 2 ? 0 : -1) * (n > 1 ? T.spread : 0), x: a.x, y: a.y, z: a.z, dx: 0, dz: 1, dist: 0, speed: T.speed, r: T.r, power: T.power, seed: sq.rand() * 100, hit: new Set() };
      aim(sq, s, a, t); sq.spells.push(s); out.push(s);
      if (!i) sq.event('vgCrescent', { phase: 'release', spell: s, actor: a, count: n });
    }
    return out[0];
  },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid) || live(sq)[0];
    if (s.phase === 'wait') { if (s.t >= s.wait) { if (o && o.alive && t) aim(sq, s, o, t); s.phase = 'fly'; s.t = 0; sq.event('vgCrescent', { phase: 'fly', spell: s }); } return; }
    if (s.phase === 'burst') { if (s.t >= T.burst) s.dead = true; return; }
    if (s.phase === 'fade') { if (s.t >= T.fade) s.dead = true; return; }
    // correção curta só no início (sem teleguiar)
    if (t && s.t < T.steerT) { const want = Math.atan2(t.x - s.x, t.z - s.z), cur = Math.atan2(s.dx, s.dz), d = clamp(wrap(want - cur), -T.steer * dt, T.steer * dt); s.dx = Math.sin(cur + d); s.dz = Math.cos(cur + d); }
    const step = s.speed * dt, sub = Math.max(1, Math.ceil(step / .3)), px = -s.dz, pz = s.dx;
    for (let k = 0; k < sub; k++) {
      s.x += s.dx * step / sub; s.z += s.dz * step / sub; s.dist += step / sub;
      const g = sq.ground(s.x, s.z); s.y += (g + T.lift - s.y) * Math.min(1, dt * 14);
      if (sq.wallBlocked(s.x, s.z)) { sq.burst(s, 'wall'); sq.event('vgCrescent', { phase: 'wall', spell: s, x: s.x, y: s.y, z: s.z }); return; }
      for (const tg of live(sq)) {
        if (s.hit.has(tg.id)) continue;
        const rx = tg.x - s.x, rz = tg.z - s.z, along = rx * s.dx + rz * s.dz, lat = rx * px + rz * pz, half = T.width * .5 * (1 - .35 * Math.abs(Math.sin(s.tilt)));
        const dy = (tg.y || 0) + (tg.air || 0) - (s.y - T.lift), tall = T.height * (.6 + .4 * Math.abs(Math.sin(s.tilt)));
        if (Math.abs(along) > T.depth + (tg.radius || .4) || Math.abs(lat) > half + (tg.radius || .4) || dy > tall || dy < -1) continue;
        s.hit.add(tg.id);
        if (tg.iframes) { sq.event('evaded', { spell: s, target: tg.id }); continue; } // a esquiva atravessa a lâmina
        const res = sq.damageTarget(tg.id, T.dmg, { kind: 'spell', spell: s.id, x: s.x - s.dx, z: s.z - s.dz, knock: T.knock });
        sq.event('vgCrescent', { phase: 'hit', spell: s, target: tg.id, result: res, x: s.x, y: s.y, z: s.z });
        sq.burst(s, 'hit', tg.id, res); return;
      }
    }
    if (s.dist >= T.range) { s.phase = 'fade'; s.t = 0; sq.event('vgCrescent', { phase: 'fade', spell: s }); }
  },
  danger(sq, s) {
    if (s.phase !== 'fly' && s.phase !== 'wait') return null; const out = [];
    for (let d = 1.5; d <= Math.min(9, s.T.range - s.dist); d += 2.5) out.push({ x: s.x + s.dx * d, z: s.z + s.dz * d, r: s.T.width * .5, until: d / s.speed });
    return out;
  }
});

/** Começo do poder: o machado carrega atrás e corta (o cast do motor solta as lâminas no `release`). */
export function vgStartCrescent(sq, a, t) {
  if (!a.T.vgCrescent) a.T = { ...a.T, vgCrescent: VG_CRESCENT };
  delete a.cds.vgCrescent; delete a.cds.spellGap;
  sq.startCast(a, t, 'vgCrescent'); if (a.act) { a.act.vgCharge = true; a.act.goal = 'crescente'; }
  return !!a.act;
}
