import { registerSkill } from './enemy1-squad3d.js';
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
    /* MOD 391: feixe SUSTENTADO (pulsos), explosão no ponto de impacto e detonação em cadeia ao longo da faixa no fim */
    tick: .38, tickDmg: 6, blastR: 2.9, blastDmg: 16, det: .42, chain: 5, chainR: 1.5, chainDmg: 9 },
  portals: { open: .45, stagger: .13, gap: .2, salvo: [3, 3, 4], speed: 23, life: 2.2, shotR: .32, dmg: 7, r1: 1.15, collapse: 2, r2: 2.05, dmg2: 14, H2: 10,
    count: { 1: [1, 3], 2: [3, 4, 5], 3: [4, 5] }, rare: 10, rareHp: .55, rareP: .14, maxShots: 24, maxCollapse: 10, minSep: 2.4, cd: [19, 17, 14] }
});
const live = sq => sq.targets.filter(t => t.alive);
const evades = tg => !!tg.iframes && tg.evading !== false;
const clear3 = (sq, ax, ay, az, bx, by, bz, r = 0) => !sq.segClear || sq.segClear(ax, ay, az, bx, by, bz, r);
const ownerOk = (sq, s) => { const o = sq.actor(s.owner); return o && o.alive ? o : null; };
function open(sq, a, t, type, extra) { const s = { id: sq.nextId++, type, owner: a.id, kind: a.kind, tid: t.id, t: 0, phase: 'form', hit: new Set(), ...extra }; sq.spells.push(s); sq.event(type, { spell: s, actor: a, phase: 'open' }); return s; }
export const arcanaLive = (sq, a) => sq.spells.some(s => s.owner === a.id && (s.type === 'gkVortex' || s.type === 'gkSeals' || s.type === 'gkPortals') && !s.dead && s.phase !== 'fade');

/* ---------------- Vórtice da Usura ---------------- */
registerSkill('gkVortex', {
  spawn(sq, a, t, ph = 2) { const V = GA.vortex, P = ph >= 3 ? { ...V, ...V.p3 } : V, lead = .35;
    let cx = t.x + (t.vx || 0) * lead, cz = t.z + (t.vz || 0) * lead; if (sq.blocked(cx, cz)) { cx = t.x; cz = t.z; }
    const cy = sq.ground(cx, cz), ceil = sq.ceilingAt ? sq.ceilingAt(cx, cz) : null, H = ceil ? clamp(ceil - cy - 1.2, 5, P.H) : P.H; // nuvem sempre abaixo do teto real
    return open(sq, a, t, 'gkVortex', { T: P, ph, cx, cz, cy, H, k: 0, drop: 0, tick: 0 }); },
  step(sq, s, dt) { const T = s.T; s.cy = sq.ground(s.cx, s.cz);
    if (s.phase === 'form') { s.k = clamp(s.t / T.form, 0, 1); if (s.t >= T.form) { s.phase = 'active'; s.t = 0; s.tick = .12; sq.event('gkVortex', { spell: s, phase: 'strike' }); } return; }
    if (s.phase === 'active') { s.drop = clamp(s.t / T.drop, 0, 1);
      const tg = sq.targets.find(x => x.id === s.tid && x.alive); // fase III: persegue devagar (legível), nunca entra em parede
      if (T.chase && tg && s.drop >= 1) { const dx = tg.x - s.cx, dz = tg.z - s.cz, d = Math.hypot(dx, dz); if (d > .2) { const st = Math.min(d, T.chase * dt), nx = s.cx + dx / d * st, nz = s.cz + dz / d * st; if (!sq.blocked(nx, nz)) { s.cx = nx; s.cz = nz; } } }
      if (s.drop >= 1 && (s.tick -= dt) <= 0) { s.tick = T.tick;
        for (const tg2 of live(sq)) { if (Math.hypot(tg2.x - s.cx, tg2.z - s.cz) > T.R + (tg2.radius || .4) * .5 || Math.abs((tg2.y || 0) - s.cy) > 3) continue; if (evades(tg2)) continue;
          const r = sq.damageTarget(tg2.id, T.dmg, { kind: 'gkVortex', spell: s.id, x: s.cx, z: s.cz, knock: .25, area: true }); if (r === 'hit') sq.event('gkVortex', { spell: s, phase: 'hit', target: tg2.id }); } }
      if (s.t >= T.active) { s.phase = 'fade'; s.t = 0; sq.event('gkVortex', { spell: s, phase: 'end' }); } return; }
    if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  },
  pull(sq, s, tg) { if (s.phase === 'fade') return null; const T = s.T, dx = s.cx - tg.x, dz = s.cz - tg.z, d = Math.hypot(dx, dz); if (d > T.pullR || d < .35) return null;
    const k = T.pull * (s.phase === 'form' ? .35 * s.k : 1) * (1 - d / T.pullR); return { x: dx / d * k, z: dz / d * k }; },
  danger(sq, s) { return s.phase === 'fade' ? null : { x: s.cx, z: s.cz, r: s.T.R + .6, until: s.phase === 'form' ? s.T.form - s.t + s.T.active : s.T.active - s.t }; }
});

/* ---------------- Selos do Juízo ---------------- */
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
/** MOD 391: alcance livre do feixe — varredura 2D barata e UM teste 3D (+ bissecção só se bater); antes eram ~60 segmentos 3D por disparo */
function rayLen(sq, s, dx, dz) { let L = s.T.len; for (let u = .8; u <= s.T.len; u += .4) { const x = s.ox + dx * u, z = s.oz + dz * u, y = s.oy + s.dy * u; if (sq.blocked(x, z) || y < sq.ground(x, z) - .2) { L = Math.max(1, u - .2); break; } }
  const ok = u => clear3(sq, s.ox, s.oy, s.oz, s.ox + dx * u, s.oy + s.dy * u, s.oz + dz * u, 0); if (ok(L)) return L; let lo = .6, hi = L; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return Math.max(1, lo); }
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
  const kinds = ['high', 'side', 'center', 'near', 'side', 'high', 'near', 'center'];
  for (let tries = 0; out.length < n && tries < n * 14; tries++) { const kd = kinds[(tries + out.length) % kinds.length], r = sq.rand(); let x, z, h;
    if (kd === 'high') { const an = base + (r - .5) * 2.6, d = 3 + sq.rand() * 5; x = t.x + Math.sin(an) * d; z = t.z + Math.cos(an) * d; h = 5.5 + sq.rand() * 2.8; }
    else if (kd === 'side') { const sg = sq.rand() < .5 ? -1 : 1, an = base + sg * (1.1 + sq.rand() * .7), d = 5 + sq.rand() * 4; x = t.x + Math.sin(an) * d; z = t.z + Math.cos(an) * d; h = 2.2 + sq.rand() * 2.6; }
    else if (kd === 'center') { x = bx + (r - .5) * 4; z = bz + (sq.rand() - .5) * 4; h = 3.2 + sq.rand() * 2.4; }
    else { const an = r * 6.283, d = 3.6 + sq.rand() * 2.4; x = t.x + Math.sin(an) * d; z = t.z + Math.cos(an) * d; h = 2.6 + sq.rand() * 2; }
    const g = sq.ground(x, z), y = Math.min(g + h, maxY); if (y - g < 1.9 || sq.blocked(x, z)) continue; // nada dentro do chão/parede/teto
    if (sq.ceilingAt) { const c = sq.ceilingAt(x, z); if (c && c - y < 1) continue; }
    if (!clear3(sq, x, y, z, t.x, gy + 1, t.z, .3) || (sq.los && !sq.los(x, z, t.x, t.z))) continue; // precisa de linha livre até o herói
    if (out.some(p => Math.hypot(p.x - x, p.y - y, p.z - z) < P.minSep)) continue;
    const ang = Math.atan2(x - t.x, z - t.z); if (out.some(p => Math.abs(Math.atan2(Math.sin(ang - p.ang), Math.cos(ang - p.ang))) < .2 && Math.abs(p.y - y) > 1.5)) continue; // sem coluna vertical repetida
    out.push({ x, y, z, ang, kind: kd }); }
  return out;
}
registerSkill('gkPortals', {
  spawn(sq, a, t, ph = 1) { const P = GA.portals, hpk = a.hp / a.maxHp, opts = P.count[ph] || P.count[1]; let n = opts[Math.floor(sq.rand() * opts.length)]; if (ph >= 3 && hpk < P.rareHp && sq.rand() < P.rareP) n = P.rare;
    const spots = portalSpots(sq, a, t, n); if (!spots.length) return null; const salvo = n >= P.rare ? 2 : P.salvo[Math.min(2, ph - 1)];
    const portals = spots.map((p, i) => ({ ...p, i, open: 0, at: i * P.stagger, shots: salvo, next: P.open + i * P.stagger + (i % 3) * .09, nx: 0, ny: 0, nz: 1, state: 'opening', seed: sq.rand() * 100 }));
    return open(sq, a, t, 'gkPortals', { T: P, ph, rare: n >= P.rare, portals, shots: [], booms: [], fired: 0 }); },
  step(sq, s, dt) { const T = s.T, tg = sq.targets.find(x => x.id === s.tid && x.alive);
    for (const p of s.portals) { if (s.t < p.at) continue; const u = s.t - p.at; // abertura/estabilização própria
      if (p.state === 'opening') { p.open = clamp(u / T.open, 0, 1); if (p.open >= 1) p.state = 'firing'; }
      if (tg) { const dx = tg.x - p.x, dy = (tg.y || 0) + .9 - p.y, dz = tg.z - p.z, l = Math.hypot(dx, dy, dz) || 1; p.nx += (dx / l - p.nx) * Math.min(1, dt * 6); p.ny += (dy / l - p.ny) * Math.min(1, dt * 6); p.nz += (dz / l - p.nz) * Math.min(1, dt * 6); }
      if (p.state === 'firing' && s.t >= p.next) { if (p.shots > 0 && tg && s.shots.length < T.maxShots) { p.shots--; p.next = s.t + T.gap + (s.rare ? .1 : 0);
          const lead = .25, ax = tg.x + (tg.vx || 0) * lead + (sq.rand() - .5) * 1.1, az = tg.z + (tg.vz || 0) * lead + (sq.rand() - .5) * 1.1, ay = sq.ground(ax, az) + .25 + sq.rand() * .7, dx = ax - p.x, dy = ay - p.y, dz = az - p.z, l = Math.hypot(dx, dy, dz) || 1;
          const sh = { id: sq.nextId++, x: p.x + dx / l * .4, y: p.y + dy / l * .4, z: p.z + dz / l * .4, vx: dx / l * T.speed, vy: dy / l * T.speed, vz: dz / l * T.speed, t: 0, p: p.i, big: !s.rare || s.fired % 2 === 0 }; s.shots.push(sh); s.fired++; sq.event('gkPortals', { spell: s, phase: 'shot', shot: sh, portal: p }); }
        else if (p.shots <= 0 || !tg) { p.state = 'closing'; p.ct = 0; } }
      if (p.state === 'closing') { p.ct += dt; p.open = clamp(1 - p.ct / .4, 0, 1); if (p.open <= 0) p.state = 'gone'; } }
    for (let i = s.shots.length - 1; i >= 0; i--) { const q = s.shots[i]; q.t += dt; let hitAt = null; const steps = Math.max(1, Math.ceil(T.speed * dt / .35));
      for (let k = 0; k < steps && !hitAt; k++) { const px = q.x, py = q.y, pz = q.z; q.x += q.vx * dt / steps; q.y += q.vy * dt / steps; q.z += q.vz * dt / steps;
        const g = sq.ground(q.x, q.z); if (q.y <= g + .05) { q.y = g; hitAt = 'ground'; break; } if (q.t > .08 && (sq.blocked(q.x, q.z) || !clear3(sq, px, py, pz, q.x, q.y, q.z, 0))) { q.x = px; q.y = py; q.z = pz; hitAt = 'wall'; break; }
        for (const t2 of live(sq)) { const cy = (t2.y || 0) + (t2.height || 1.8) * .5; if (Math.hypot(t2.x - q.x, (cy - q.y) * .6, t2.z - q.z) > T.shotR + (t2.radius || .4)) continue;
          if (evades(t2)) { sq.event('evaded', { spell: { type: 'gkPortalShot' }, target: t2.id }); continue; } sq.damageTarget(t2.id, T.dmg, { kind: 'gkPortalShot', spell: s.id, x: q.x, z: q.z, knock: .35 }); q.direct = t2.id; hitAt = 'hero'; break; } }
      if (!hitAt && q.t > T.life) hitAt = 'air';
      if (hitAt) { s.shots.splice(i, 1); const gy = sq.ground(q.x, q.z);
        for (const t2 of live(sq)) { if (t2.id === q.direct || evades(t2)) continue; if (Math.hypot(t2.x - q.x, t2.z - q.z) > T.r1 + (t2.radius || .4) * .5 || Math.abs((t2.y || 0) - q.y) > 2) continue; sq.damageTarget(t2.id, Math.round(T.dmg * .6), { kind: 'gkPortalShot', spell: s.id, x: q.x, z: q.z, knock: .3, area: true }); }
        const b = { id: q.id, x: q.x, y: gy, z: q.z, t: 0, state: 'collapse', where: hitAt, big: q.big && hitAt !== 'air' && s.booms.filter(x => x.state === 'collapse').length < T.maxCollapse };
        if (!b.big) b.state = 'small'; s.booms.push(b); sq.event('gkPortals', { spell: s, phase: 'impact', boom: b }); } }
    for (let i = s.booms.length - 1; i >= 0; i--) { const b = s.booms[i]; b.t += dt;
      if (b.state === 'small' && b.t > .6) { s.booms.splice(i, 1); continue; }
      if (b.state === 'collapse' && b.t >= T.collapse) { b.state = 'pillar'; b.t = 0; sq.event('gkPortals', { spell: s, phase: 'pillar', boom: b }); // segunda explosão: coluna vertical colossal
        for (const t2 of live(sq)) { if (Math.hypot(t2.x - b.x, t2.z - b.z) > T.r2 + (t2.radius || .4) * .5 || Math.abs((t2.y || 0) - b.y) > T.H2) continue; if (evades(t2)) { sq.event('evaded', { spell: { type: 'gkPortalBoom' }, target: t2.id }); continue; }
          sq.damageTarget(t2.id, T.dmg2, { kind: 'gkPortalBoom', spell: s.id, x: b.x, z: b.z, knock: 1.1, area: true }); } }
      if (b.state === 'pillar' && b.t > 1.5) s.booms.splice(i, 1); }
    if (s.phase === 'form' && s.portals.every(p => p.state === 'gone') && !s.shots.length && !s.booms.length) { s.phase = 'fade'; s.t = 0; }
    if (s.phase === 'fade' && s.t > .3) s.dead = true;
  },
  pull(sq, s, tg) { let x = 0, z = 0; for (const b of s.booms) { if (b.state !== 'collapse') continue; const dx = b.x - tg.x, dz = b.z - tg.z, d = Math.hypot(dx, dz); if (d < .3 || d > 3.6) continue; const k = .55 * (1 - d / 3.6); x += dx / d * k; z += dz / d * k; } return x || z ? { x, z } : null; },
  danger(sq, s) { const out = []; for (const b of s.booms) if (b.state === 'collapse') out.push({ x: b.x, z: b.z, r: s.T.r2 + .5, until: s.T.collapse - b.t }); return out.length ? out : null; }
});
/** cooldown/fase: uso pela IA da Ganância (greed-boss3d) */
export function arcanaCd(name, ph) { if (name === 'vortice') return ph >= 3 ? GA.vortex.p3.cd : GA.vortex.cd; if (name === 'selos') return GA.seals.cd; return GA.portals.cd[Math.min(2, ph - 1)]; }
