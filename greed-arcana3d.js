import { registerSkill } from './enemy1-squad3d.js';
import { PROJECTILE_WALL_SAMPLE_STEP } from './projectile-occlusion3d.js';
/**
 * Mod 389 — ARCANA DA GANÂNCIA: três técnicas novas, registradas como magias da esquadra (o motor as avança, desenha o
 * perigo para a IA aliada e aplica a sucção pelo pullOn). Só lógica: o VFX (greed-arcana-vfx3d.js) apenas lê o estado.
 *  • VÓRTICE DA USURA (fases II e III): nuvem espiral se forma sobre a posição prevista do herói, anéis de runas descem e
 *    a coluna cai. Carga (anel no chão enchendo) → coluna ativa (dano em pulsos dentro do raio + sucção leve) → recolhe.
 *    Fase III: coluna mais larga e mais longa e PERSEGUE o herói devagar (velocidade limitada, nunca atravessa parede).
 *  • SELOS DO JUÍZO (só fase III): formação vertical de selos em camadas (escalas/sentidos de giro próprios) diante da
 *    Ganância; os anéis se alinham durante a carga, a direção TRAVA antes do disparo (faixa no chão) e o feixe sai do
 *    centro do selo. Interromper a Ganância na carga desfaz os selos. Dois satélites disparam feixes finos em leque.
 *  • PORTAIS DO VAZIO (todas as fases, escalonado): 1/3/4/5 portais (raro: 10 na fase III com vida < 55%) em pontos
 *    validados (alto, laterais, centro, perto do herói; nada dentro do chão/paredes/teto, com linha livre até o herói,
 *    espaçamento mínimo e sem colunas repetidas). Abrem em cascata e disparam salvas de energia comprimida. Impacto →
 *    explosão curta → COLAPSO (marca no chão fechando, tudo é sugado) → ~2 s depois a SEGUNDA explosão vertical (~10 m).
 *    Limites: 24 projéteis vivos e 10 colapsos pendentes; acima disso o tiro só faz a explosão curta.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const GA = Object.freeze({
  vortex: { cast: 1.05, form: 1.55, drop: .28, active: 2.4, fade: .8, H: 8.5, R: 2.5, tick: .45, dmg: 7, pullR: 7, pull: .95, chase: 0, cd: 17,
    p3: { form: 1.25, active: 3.3, R: 2.9, dmg: 8, chase: 1.7, pull: 1.15, cd: 13 } },
  seals: { cast: 2.15, lock: 1.55, fire: 2.3, fade: 1.1, len: 24, w: .85, dmg: 30, satW: .38, satDmg: 12, fan: .26, fwd: 1.9, up: 2.4, cd: 21, knock: 0, /* Mod 428: feixe contínuo não empurra (pedido do criador): o herói fica no raio e leva os pulsos */
    tick: .42, tickDmg: 6, det: .55, blastR: 2.1, blastDmg: 18, chain: 3, chainR: 1.4, chainDmg: 10 },
  portals: { cast: .95, open: .35, salvo: .55, life: 2.8, fade: .7, shots: [1, 3, 4, 5], rare: 10, rareLife: .55, cd: [14, 12, 10],
    ballR: .32, ballSpd: 14, ballDmg: 9, blastR: 1.55, blastDmg: 11, collapseR: 2.4, collapseDelay: 2, pillarH: 10, pillarDmg: 16,
    maxLive: 24, maxCollapse: 10 }
});
const clear3 = (sq, ax, ay, az, bx, by, bz, r = 0) => !sq.segClear || sq.segClear(ax, ay, az, bx, by, bz, r);
const live = (sq) => sq.targets.filter(t => t.alive);
const evades = (tg) => tg.iframes;
const ownerOk = (sq, s) => { const a = sq.actors.find(x => x.id === s.owner); return a && a.alive ? a : null; };
export const arcanaLive = (sq, a) => sq.spells.some(s => s.owner === a.id && (s.type === 'gkVortex' || s.type === 'gkSeals' || s.type === 'gkPortals') && !s.dead && s.phase !== 'fade');
function open(sq, a, t, type, extra) { const s = { id: sq.nextSpellId++, type, owner: a.id, tid: t.id, t: 0, phase: 'form', hit: new Set(), ...extra }; sq.spells.push(s); sq.event(type, { spell: s, actor: a, phase: 'open' }); return s; }
registerSkill('gkVortex', {
  spawn(sq, a, t) { const base = GA.vortex, p3 = a.phase >= 3, T = p3 ? { ...base, ...base.p3 } : base;
    const pred = 0.55, px = t.x + (t.vx || 0) * pred, pz = t.z + (t.vz || 0) * pred;
    return open(sq, a, t, 'gkVortex', { T, cx: px, cz: pz, cy: sq.ground(px, pz), drop: 0, tick: 0, k: 0 }); },
  step(sq, s, dt) { const T = s.T;
    if (s.phase === 'form') { s.k = clamp(s.t / T.form, 0, 1); if (s.t >= T.form) { s.phase = 'active'; s.t = 0; s.tick = .12; sq.event('gkVortex', { spell: s, phase: 'strike' }); } return; }
    if (s.phase === 'active') { s.drop = clamp(s.t / T.drop, 0, 1);
      if (T.chase > 0) { const tg = sq.targets.find(x => x.id === s.tid && x.alive); if (tg) { const dx = tg.x - s.cx, dz = tg.z - s.cz, d = Math.hypot(dx, dz); if (d > .2) { const st = Math.min(d, T.chase * dt), nx = s.cx + dx / d * st, nz = s.cz + dz / d * st; if (!sq.blocked(nx, nz)) { s.cx = nx; s.cz = nz; } } } }
      s.tick -= dt; if (s.tick <= 0) { s.tick = T.tick; for (const tg of live(sq)) { if (Math.hypot(tg.x - s.cx, tg.z - s.cz) > T.R + (tg.radius || .4)) continue; if (evades(tg)) { sq.event('evaded', { spell: s, target: tg.id }); continue; } sq.damageTarget(tg.id, T.dmg, { kind: 'gkVortex', spell: s.id, x: s.cx, z: s.cz, area: true }); } }
      if (s.t >= T.active) { s.phase = 'fade'; s.t = 0; sq.event('gkVortex', { spell: s, phase: 'end' }); } return; }
    if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  },
  pullOn(sq, s, tg) { if (s.phase === 'fade') return null; const dx = s.cx - tg.x, dz = s.cz - tg.z, d = Math.hypot(dx, dz); if (d < .15 || d > T.pullR) return null;
    const T = s.T; const k = T.pull * (s.phase === 'form' ? .35 * s.k : 1) * (1 - d / T.pullR); return { x: dx / d * k, z: dz / d * k }; },
  danger(sq, s) { return s.phase === 'fade' ? null : { x: s.cx, z: s.cz, r: s.T.R + .6, until: s.phase === 'form' ? s.T.form - s.t + s.T.active : s.T.active - s.t }; }
});
registerSkill('gkSeals', {
  spawn(sq, a, t) { const S = GA.seals, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    let fwd = S.fwd; while (fwd > .6 && !clear3(sq, a.x, a.y + S.up, a.z, a.x + fx * fwd, a.y + S.up, a.z + fz * fwd, .6)) fwd -= .4; // nunca dentro da parede
    const ox = a.x + fx * fwd, oz = a.z + fz * fwd, oy = a.y + S.up, dx = t.x - ox, dz = t.z - oz, l = Math.hypot(dx, dz) || 1;
    return open(sq, a, t, 'gkSeals', { T: S, ox, oy, oz, dx: dx / l, dz: dz / l, dy: 0, k: 0, len: S.len, sat: [] }); },
  step(sq, s, dt) { const T = s.T, o = ownerOk(sq, s), tg = sq.targets.find(x => x.id === s.tid && x.alive);
    if ((s.phase === 'form' || s.phase === 'lock') && (!o || !o.act || o.act.spellId !== s.id)) { s.phase = 'fade'; s.t = 0; s.broken = true; sq.event('gkSeals', { spell: s, phase: 'break' }); return; } // interrompida: os selos se partem
    if (o && s.phase !== 'fade') { const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw); s.ox = o.x + fx * GA.seals.fwd * .95; s.oz = o.z + fz * GA.seals.fwd * .95; s.oy = o.y + T.up; if (!clear3(sq, o.x, s.oy, o.z, s.ox, s.oy, s.oz, .5)) { s.ox = o.x + fx * .7; s.oz = o.z + fz * .7; } }
    const aimTo = () => { if (!tg) return; const dx = tg.x - s.ox, dz = tg.z - s.oz, dy = ((tg.y || 0) + .9) - s.oy, l = Math.hypot(dx, dz) || 1; s.dx = dx / l; s.dz = dz / l; s.dy = clamp(dy / l, -.45, .1); };
    if (s.phase === 'form') { s.k = clamp(s.t / T.lock, 0, 1); aimTo(); if (o && tg) o.yaw = Math.atan2(tg.x - o.x, tg.z - o.z); if (s.t >= T.lock) { s.phase = 'lock'; s.t = 0; aimTo(); s.len = rayLen(sq, s, s.dx, s.dz); sq.event('gkSeals', { spell: s, phase: 'lock' }); } return; }
    if (s.phase === 'lock') { s.k = 1; if (s.t >= T.cast - T.lock) { s.phase = 'fire'; s.t = 0; s.sat = [-1, 1].map(sg => { const c = Math.cos(T.fan * sg), n = Math.sin(T.fan * sg), dx = s.dx * c + s.dz * n, dz = -s.dx * n + s.dz * c; return { dx, dz, len: rayLen(sq, s, dx, dz), hit: new Set() }; });
        sq.event('gkSeals', { spell: s, phase: 'fire' }); beam(sq, s, s.dx, s.dz, s.len, T.w, T.dmg, s.hit, 'gkSeal', T.knock); } return; }
    if (s.phase === 'fire') { if (s.t >= .22 && !s.satFired) { s.satFired = true; for (const q of s.sat) beam(sq, s, q.dx, q.dz, q.len, T.satW, T.satDmg, q.hit, 'gkSealSat', 0); sq.event('gkSeals', { spell: s, phase: 'sat' }); }
      if (s.ex === undefined) { s.ex = s.ox + s.dx * s.len; s.ez = s.oz + s.dz * s.len; s.ey = sq.ground(s.ex, s.ez); s.tickN = 0; s.tickHit = new Set();
        area(sq, s, s.ex, s.ez, T.blastR, T.blastDmg, new Set(s.hit), 'gkSealBlast', 0); sq.event('gkSeals', { spell: s, phase: 'impact', x: s.ex, y: s.ey, z: s.ez }); } // explosão no ponto onde o feixe toca
      const n = Math.floor(s.t / T.tick); if (n > s.tickN && s.t < T.fire - T.det) { s.tickN = n; s.tickHit.clear(); beam(sq, s, s.dx, s.dz, s.len, T.w, T.tickDmg, s.tickHit, 'gkSealTick', 0); } // pulsos enquanto o feixe queima
      if (!s.detonated && s.t >= T.fire - T.det) { s.detonated = true; const hit = new Set(); s.chainAt = [];
        for (let i = 1; i <= T.chain; i++) { const u = s.len * i / (T.chain + 1), x = s.ox + s.dx * u, z = s.oz + s.dz * u; s.chainAt.push({ x, z, y: sq.ground(x, z), d: i / T.chain * .22 }); area(sq, s, x, z, T.chainR, T.chainDmg, hit, 'gkSealChain', .2); }
        area(sq, s, s.ex, s.ez, T.blastR * 1.15, T.blastDmg, hit, 'gkSealBlast', .45); sq.event('gkSeals', { spell: s, phase: 'detonate', x: s.ex, y: s.ey, z: s.ez }); } // a faixa inteira detona em cadeia
      if (s.t >= T.fire) { s.phase = 'fade'; s.t = 0; sq.event('gkSeals', { spell: s, phase: 'end' }); } return; }
    if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  },
  danger(sq, s) { if (s.phase !== 'form' && s.phase !== 'lock' && s.phase !== 'fire') return null; const out = [], until = s.phase === 'fire' ? 0 : s.T.cast - (s.phase === 'lock' ? s.T.lock + s.t : s.t); for (let u = 1.5; u < s.len; u += 2.2) out.push({ x: s.ox + s.dx * u, z: s.oz + s.dz * u, r: s.T.w + .7, until }); out.push({ x: s.ox + s.dx * s.len, z: s.oz + s.dz * s.len, r: s.T.blastR + .4, until }); return out; }
});
/** MOD 391 + A7: alcance livre do feixe.
 * 2D usa wallBlocked com passo de 8 mm (mesmo critério dos projéteis): o cache grosso
 * de 25 cm esconde parede de 1 cm e o selo fere quem está atrás. Depois um teste 3D
 * (clear3) com bissecção se a linha 2D passou mas o volume 3D não. */
function rayLen(sq, s, dx, dz) {
  const wall = sq.wallBlocked || sq.blocked, step = PROJECTILE_WALL_SAMPLE_STEP;
  let L = s.T.len;
  const n = Math.max(1, Math.ceil(s.T.len / step));
  for (let i = 1; i <= n; i++) {
    const u = Math.min(s.T.len, i * step);
    const x = s.ox + dx * u, z = s.oz + dz * u, y = s.oy + s.dy * u;
    if (wall(x, z) || y < sq.ground(x, z) - .2) { L = Math.max(1, u - step); break; }
  }
  const ok = u => clear3(sq, s.ox, s.oy, s.oz, s.ox + dx * u, s.oy + s.dy * u, s.oz + dz * u, 0);
  if (ok(L)) return L;
  let lo = .6, hi = L;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
  return Math.max(1, lo);
}
function area(sq, s, x, z, R, dmg, hit, kind, knock) { const gy = sq.ground(x, z); for (const tg of live(sq)) { if (hit.has(tg.id)) continue; if (Math.hypot(tg.x - x, tg.z - z) > R + (tg.radius || .4) || Math.abs((tg.y || 0) - gy) > 2.6) continue; hit.add(tg.id);
  if (evades(tg)) { sq.event('evaded', { spell: { type: kind }, target: tg.id }); continue; } sq.damageTarget(tg.id, dmg, { kind, spell: s.id, x, z, knock, area: true }); } }
function beam(sq, s, dx, dz, L, w, dmg, hit, kind, knock) {
  for (const tg of live(sq)) { if (hit.has(tg.id)) continue; const px = tg.x - s.ox, pz = tg.z - s.oz, u = px * dx + pz * dz; if (u < 0 || u > L) continue;
    const side = Math.abs(px * dz - pz * dx), by = s.oy + s.dy * u, cy = (tg.y || 0) + (tg.height || 1.8) * .5; if (side > w + (tg.radius || .4) || Math.abs(cy - by) > 1.4 + w) continue;
    hit.add(tg.id); if (evades(tg)) { sq.event('evaded', { spell: { type: kind }, target: tg.id }); continue; } sq.damageTarget(tg.id, dmg, { kind, spell: s.id, x: s.ox, z: s.oz, knock }); }
}

/* ---------------- Portais do Vazio ---------------- */
/** posições candidatas em camadas (alto, laterais, centro, perto do herói) — validadas uma a uma */
export function portalSpots(sq, a, t, n) {
  const P = GA.portals, out = [], gy = sq.ground(t.x, t.z), ceil = sq.ceilingAt ? sq.ceilingAt(t.x, t.z) : null, maxY = ceil ? ceil - 1.1 : gy + 9, bx = (a.x + t.x) / 2, bz = (a.z + t.z) / 2, base = Math.atan2(a.x - t.x, a.z - t.z);
  const kinds = ['high', 'side', 'side', 'center', 'near'];
  for (let tries = 0; out.length < n && tries < n * 14; tries++) { const kd = kinds[(tries + out.length) % kinds.length], r = sq.rand(); let x, z, h;
    if (kd === 'high') { const ang = base + (r - .5) * 1.4, d = 3.5 + r * 2.5; x = t.x + Math.sin(ang) * d; z = t.z + Math.cos(ang) * d; h = 4.5 + r * 2.8; }
    else if (kd === 'side') { const side = tries % 2 ? 1 : -1, ang = base + side * (.9 + r * .7), d = 2.2 + r * 2; x = t.x + Math.sin(ang) * d; z = t.z + Math.cos(ang) * d; h = 1.6 + r * 2.2; }
    else if (kd === 'center') { x = bx + (r - .5) * 2.4; z = bz + (sq.rand() - .5) * 2.4; h = 2.2 + r * 2.5; }
    else { const ang = base + Math.PI + (r - .5) * 1.2, d = 1.4 + r * 1.6; x = t.x + Math.sin(ang) * d; z = t.z + Math.cos(ang) * d; h = 1.2 + r * 1.5; }
    const g = sq.ground(x, z), y = Math.min(g + h, maxY); if (y - g < 1.9 || sq.blocked(x, z)) continue; // nada dentro do chão/parede/teto
    if (!clear3(sq, x, y, z, t.x, gy + 1, t.z, .3) || (sq.los && !sq.los(x, z, t.x, t.z))) continue; // precisa de linha livre até o herói
    if (out.some(o => Math.hypot(o.x - x, o.z - z) < 1.6 || Math.abs(o.y - y) < .9 && Math.hypot(o.x - x, o.z - z) < 2.4)) continue; // espaçamento / colunas
    out.push({ x, y, z });
  }
  return out;
}
registerSkill('gkPortals', {
  spawn(sq, a, t) { const P = GA.portals, ph = a.phase || 1, rare = ph >= 3 && (a.hp / a.maxHp) < P.rareLife && sq.rand() < .22;
    const n = rare ? P.rare : P.shots[Math.min(3, ph - 1)], spots = portalSpots(sq, a, t, n);
    return open(sq, a, t, 'gkPortals', { T: P, portals: spots.map((p, i) => ({ ...p, t: -i * .12, phase: 'idle', shots: 0 })), rare }); },
  step(sq, s, dt) { const T = s.T;
    if (s.phase === 'form') { if (s.t >= T.cast) { s.phase = 'active'; s.t = 0; for (const p of s.portals) p.phase = 'open'; sq.event('gkPortals', { spell: s, phase: 'open' }); } return; }
    if (s.phase === 'active') {
      for (const p of s.portals) {
        p.t += dt;
        if (p.phase === 'open' && p.t >= T.open) { p.phase = 'fire'; p.t = 0; }
        if (p.phase === 'fire') {
          const liveBalls = sq.spells.filter(o => o.type === 'gkPortalBall' && !o.dead).length;
          if (p.shots < 1 && liveBalls < T.maxLive) {
            p.shots++; const tg = sq.targets.find(x => x.id === s.tid && x.alive) || sq.targets.find(x => x.alive);
            if (tg) {
              const dx = tg.x - p.x, dy = ((tg.y || 0) + .9) - p.y, dz = tg.z - p.z, l = Math.hypot(dx, dy, dz) || 1;
              const ball = { id: sq.nextSpellId++, type: 'gkPortalBall', owner: s.owner, tid: tg.id, t: 0, phase: 'fly', x: p.x, y: p.y, z: p.z, dx: dx / l, dy: dy / l, dz: dz / l, parent: s.id };
              sq.spells.push(ball); sq.event('gkPortalBall', { spell: ball, portal: p });
            }
          }
          if (p.t >= T.salvo) { p.phase = 'done'; }
        }
      }
      if (s.t >= T.life) { s.phase = 'fade'; s.t = 0; sq.event('gkPortals', { spell: s, phase: 'end' }); } return; }
    if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  },
  danger(sq, s) { if (s.phase === 'fade') return null; return s.portals.filter(p => p.phase !== 'done').map(p => ({ x: p.x, z: p.z, r: 1.2, until: T.life - s.t })); }
});
// projéteis dos portais (tipo auxiliar)
registerSkill('gkPortalBall', {
  step(sq, s, dt) {
    const T = GA.portals, spd = T.ballSpd * dt, px = s.x, py = s.y, pz = s.z;
    s.x += s.dx * spd; s.y += s.dy * spd; s.z += s.dz * spd; s.t += dt;
    let hitAt = null;
    if (s.t > .05) {
      for (const tg of live(sq)) {
        const cx = tg.x - s.x, cy = ((tg.y || 0) + (tg.height || 1.8) * .5) - s.y, cz = tg.z - s.z;
        if (Math.hypot(cx, cy, cz) < T.ballR + (tg.radius || .4)) {
          if (evades(tg)) { sq.event('evaded', { spell: s, target: tg.id }); s.dead = true; return; }
          sq.damageTarget(tg.id, T.ballDmg, { kind: 'gkPortalBall', spell: s.id, x: s.x, z: s.z });
          hitAt = 'target'; break;
        }
      }
    }
    if (!hitAt) {
      const g = sq.ground(s.x, s.z); if (s.y <= g + .05) { s.y = g; hitAt = 'ground'; }
      else if (s.t > .08 && (sq.blocked(s.x, s.z) || !clear3(sq, px, py, pz, s.x, s.y, s.z, 0))) { s.x = px; s.y = py; s.z = pz; hitAt = 'wall'; }
    }
    if (hitAt || s.t >= 2.4) {
      const collapses = sq.spells.filter(o => o.type === 'gkCollapse' && !o.dead).length;
      area(sq, s, s.x, s.z, T.blastR, T.blastDmg, new Set(), 'gkPortalBlast', .35);
      sq.event('gkPortalBall', { spell: s, phase: 'blast', at: hitAt });
      if (collapses < T.maxCollapse) {
        const col = { id: sq.nextSpellId++, type: 'gkCollapse', owner: s.owner, t: 0, phase: 'wait', x: s.x, y: s.y, z: s.z, delay: T.collapseDelay };
        sq.spells.push(col); sq.event('gkCollapse', { spell: col, phase: 'mark' });
      }
      s.dead = true;
    }
  }
});
registerSkill('gkCollapse', {
  step(sq, s, dt) {
    const T = GA.portals;
    if (s.phase === 'wait') { if (s.t >= s.delay) { s.phase = 'boom'; s.t = 0; area(sq, s, s.x, s.z, T.collapseR, T.pillarDmg, new Set(), 'gkCollapse', .6); sq.event('gkCollapse', { spell: s, phase: 'boom', h: T.pillarH }); } return; }
    if (s.phase === 'boom' && s.t >= .5) s.dead = true;
  },
  pullOn(sq, s, tg) { if (s.phase !== 'wait') return null; const dx = s.x - tg.x, dz = s.z - tg.z, d = Math.hypot(dx, dz); if (d < .2 || d > GA.portals.collapseR * 1.6) return null;
    const k = 1.4 * (1 - d / (GA.portals.collapseR * 1.6)); return { x: dx / d * k, z: dz / d * k }; }
});
export function arcanaCd(name, ph) { if (name === 'vortice') return ph >= 3 ? GA.vortex.p3.cd : GA.vortex.cd; if (name === 'selos') return GA.seals.cd; return GA.portals.cd[Math.min(2, ph - 1)]; }
