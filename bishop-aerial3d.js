/**
 * Mod 389 — INVESTIDA AÉREA DOS BISPOS (Vhazrael, Vorgazhek, Zar'khael, Véraxion). Lógica pura, determinística por dt.
 * Envolve o cérebro de cada bispo (withAerial): às vezes, em vez do repertório de chão, o bispo DECOLA em arco (ganha
 * altura recuando), paira um instante, escolhe a passada e MERGULHA numa curva (Bézier) que cruza o herói na altura do
 * peito, segue passando por cima/do lado, faz a curva inclinada e volta a atacar (1 → 3 passadas conforme a vida), depois
 * se afasta e pousa. Nada de pairar parado nem perseguir teleguiado: cada passada trava a mira no início dela.
 *  • Vulnerabilidade = posição real: alto (> 2,4 m) fica fora do alcance (iframes); na passada baixa, na curva baixa e no
 *    pouso pode ser atingido normalmente.
 *  • Acerto: segmento do corpo deste quadro contra a cápsula do herói, um acerto por passada; esquiva (iframes) evita.
 *  • Nunca atravessa parede: passada bloqueada aborta para a retirada.
 * Eventos 'bpAir' (rise/lock/pass/hit/turn/retreat/land) e penas (VFX) com a cor da asa de cada bispo.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const BP_AIR = Object.freeze({ every: [.9, 1.6], chance: .2, cd: 13, gap: [3.5, 15], rise: .62, alt: 4.3, hover: .32, speed: 15, passH: 1.15, exit: 5, exitH: 2.9, hitR: .95, dmg: 12, knock: 1.1,
  turn: .5, retreat: .6, land: .5, high: 2.4, passMax: 1.05 });
export const BP_KINDS = Object.freeze({ vhazrael: 1, vorgazhek: 1, zarkhael: 1, veraxion: 1 });
const busy = a => a.act || a.react || a.airY > 0 || a.pendingDeath;
export function bpPasses(a) { const k = a.hp / a.maxHp; return k > .66 ? 1 : k > .33 ? 2 : 3; }
/** passada: Bézier quadrática início → herói (previsão curta, peito) → saída além dele, deslocada para um lado */
function planPass(sq, a, t, act) { const B = BP_AIR, lead = .28, px = t.x + (t.vx || 0) * lead, pz = t.z + (t.vz || 0) * lead, gy = sq.ground(px, pz);
  const dx = px - a.x, dz = pz - a.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, side = act.side = -(act.side || (sq.rand() < .5 ? 1 : -1));
  let ex = px + ux * B.exit + uz * side * 2.2, ez = pz + uz * B.exit - ux * side * 2.2; if (sq.blocked(ex, ez)) { ex = px + uz * side * 3; ez = pz - ux * side * 3; } if (sq.blocked(ex, ez)) { ex = a.x; ez = a.z; }
  act.p0 = { x: a.x, y: a.y, z: a.z }; act.p2 = { x: ex, y: sq.ground(ex, ez) + B.exitH, z: ez }; const mx = px - ux * .3, mz = pz - uz * .3, my = gy + B.passH; // a curva PASSA pelo peito do herói no meio
  act.p1 = { x: 2 * mx - (act.p0.x + act.p2.x) / 2, y: 2 * my - (act.p0.y + act.p2.y) / 2, z: 2 * mz - (act.p0.z + act.p2.z) / 2 };
  for (let i = 1; i < 10; i++) { const r = bez(act, i / 10), lo = sq.ground(r.x, r.z) + .7; if (r.y < lo) act.p1.y += (lo - r.y) / (2 * (i / 10) * (1 - i / 10)); } // nunca raspa o chão
  // comprimento aproximado → duração pela velocidade (sem "teletransporte" em passadas curtas)
  let L = 0, q = act.p0; for (let i = 1; i <= 8; i++) { const r = bez(act, i / 8); L += Math.hypot(r.x - q.x, r.y - q.y, r.z - q.z); q = r; } act.pdur = clamp(L / B.speed, .45, B.passMax); act.hitDone = false;
  sq.event('bpAir', { actor: a, phase: 'lock', p0: act.p0, p1: act.p1, p2: act.p2 }); }
function bez(act, u) { const a = act.p0, b = act.p1, c = act.p2, v = 1 - u; return { x: v * v * a.x + 2 * v * u * b.x + u * u * c.x, y: v * v * a.y + 2 * v * u * b.y + u * u * c.y, z: v * v * a.z + 2 * v * u * b.z + u * u * c.z }; }
const segCap = (ax, ay, az, bx, by, bz, t, r) => { // distância segmento (corpo) × eixo vertical do herói
  const cy0 = t.y || 0, cy1 = cy0 + (t.height || 1.8); let best = 1e9; for (let i = 0; i <= 6; i++) { const u = i / 6, x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u, dy = y < cy0 ? cy0 - y : y > cy1 ? y - cy1 : 0; best = Math.min(best, Math.hypot(x - t.x, dy, z - t.z)); } return best <= r + (t.radius || .4); };
export function bpAirStart(sq, a, t) { const B = BP_AIR; a.cds.bpAir = B.cd * (a.cdMul || 1);
  sq.begin(a, { type: 'bpAir', dur: 30, anim: 'jump', token: 'melee', tid: t.id, face: false, stage: 'rise', st: 0, left: bpPasses(a), from: { x: a.x, z: a.z }, iframes: false });
  sq.event('bpAir', { actor: a, phase: 'rise' }); return true; }
function anim(a, role, once = true, speed = 1) { if (a.anim.role !== role) a.anim = { role, once, speed, rev: a.anim.rev + 1 }; }
export function bpAirStep(sq, a, dt, t) {
  const B = BP_AIR, act = a.act; act.st += dt; const tgt = t && t.alive !== false ? t : null, g = sq.ground(a.x, a.z);
  const setY = y => { a.y = Math.max(sq.ground(a.x, a.z), y); a.airY = a.y - sq.ground(a.x, a.z); a.airV = 0; act.iframes = a.airY > B.high; };
  const face = (x, z, rate) => { a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(x - a.x, z - a.z) - a.yaw), -rate * dt, rate * dt)); };
  const step = (nx, nz) => { if (sq.blocked(nx, nz)) return false; a.x = nx; a.z = nz; return true; };
  a.bpTilt = 0;
  if (act.stage === 'rise') { const u = ease(act.st / B.rise); if (tgt) { const dx = a.x - tgt.x, dz = a.z - tgt.z, d = Math.hypot(dx, dz) || 1; step(a.x + dx / d * 2.4 * dt / B.rise, a.z + dz / d * 2.4 * dt / B.rise); face(tgt.x, tgt.z, 6); }
    setY(g + B.alt * u); a.bpTilt = -.25 * (1 - u); if (act.st >= B.rise) { act.stage = 'hover'; act.st = 0; anim(a, 'idle', false); } return; }
  if (act.stage === 'hover') { setY(g + B.alt + Math.sin(sq.time * 6) * .08); if (tgt) face(tgt.x, tgt.z, 8); a.bpTilt = .12;
    if (act.st >= B.hover) { if (!tgt) { act.stage = 'retreat'; act.st = 0; return; } planPass(sq, a, tgt, act); act.stage = 'pass'; act.st = 0; anim(a, 'dash', true, .9); sq.event('bpAir', { actor: a, phase: 'pass' }); } return; }
  if (act.stage === 'pass') { const u0 = clamp((act.st - dt) / act.pdur, 0, 1), u = clamp(act.st / act.pdur, 0, 1), k = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, k0 = u0 < .5 ? 2 * u0 * u0 : 1 - Math.pow(-2 * u0 + 2, 2) / 2; // acelera e alivia
    const p = bez(act, k), q = bez(act, k0); if (!step(p.x, p.z)) { act.stage = 'retreat'; act.st = 0; sq.event('bpAir', { actor: a, phase: 'retreat', why: 'parede' }); return; }
    setY(p.y); if (Math.hypot(p.x - q.x, p.z - q.z) > 1e-4) a.yaw = Math.atan2(p.x - q.x, p.z - q.z); a.bpTilt = .55 * Math.sin(Math.PI * u) + .15;
    if (u > .3 && a.anim.role !== 'attack') anim(a, 'attack', true, 1.25);
    if (tgt && !act.hitDone && segCap(q.x, q.y + .5, q.z, p.x, p.y + .5, p.z, tgt, B.hitR)) { act.hitDone = true;
      if (tgt.iframes && tgt.evading !== false) sq.event('evaded', { spell: { type: 'bpAir' }, target: tgt.id }); else { const r = sq.damageTarget(tgt.id, B.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: B.knock, combo: 1 }); sq.event('meleeHit', { actor: a, target: tgt.id, result: r, n: 1, move: 'investida aérea' }); sq.event('bpAir', { actor: a, phase: 'hit', result: r }); } }
    if (u >= 1) { act.left--; act.stage = act.left > 0 && tgt ? 'turn' : 'retreat'; act.st = 0; act.turnFrom = a.y; anim(a, 'jump', true, 1.2); sq.event('bpAir', { actor: a, phase: act.stage }); } return; }
  if (act.stage === 'turn') { const u = ease(act.st / B.turn); setY(act.turnFrom + (g + B.alt * .85 - act.turnFrom) * u); const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw); step(a.x + fx * 6 * (1 - u) * dt, a.z + fz * 6 * (1 - u) * dt); // curva inclinada: perde velocidade subindo
    if (tgt) face(tgt.x, tgt.z, 7); a.bpTilt = -.2; a.bpBank = (act.side || 1) * .5 * Math.sin(Math.PI * u);
    if (act.st >= B.turn) { a.bpBank = 0; if (!tgt) { act.stage = 'retreat'; act.st = 0; return; } planPass(sq, a, tgt, act); act.stage = 'pass'; act.st = 0; anim(a, 'dash', true, .9); sq.event('bpAir', { actor: a, phase: 'pass' }); } return; }
  if (act.stage === 'retreat') { const u = ease(act.st / B.retreat); if (tgt) { const dx = a.x - tgt.x, dz = a.z - tgt.z, d = Math.hypot(dx, dz) || 1; step(a.x + dx / d * 5 * dt, a.z + dz / d * 5 * dt); face(tgt.x, tgt.z, 6); }
    act.retFrom = act.retFrom ?? a.y; setY(act.retFrom + (g + 2.2 - act.retFrom) * u); a.bpTilt = -.15; if (act.st >= B.retreat) { act.stage = 'land'; act.st = 0; act.landFrom = a.airY; anim(a, 'jump', true, 1.3); } return; }
  if (act.stage === 'land') { const u = ease(act.st / B.land); setY(g + act.landFrom * (1 - u)); if (tgt) face(tgt.x, tgt.z, 6); a.bpTilt = .1 * (1 - u);
    if (act.st >= B.land) { a.airY = 0; a.y = g; a.bpTilt = 0; act.iframes = false; act.t = act.dur; sq.event('bpAir', { actor: a, phase: 'land' }); } }
}
/** envolve o cérebro do bispo: decide (raramente, com cooldown) entre a investida aérea e o repertório normal */
export function withAerial(brain) {
  return function aerialBrain(sq, a, dt, t) {
    if (a.act && a.act.type === 'bpAir') { bpAirStep(sq, a, dt, t); return; }
    if (a.bpTilt && !a.act) { a.bpTilt = 0; a.bpBank = 0; }
    if (t && t.alive !== false && !busy(a) && !a.cds.bpAir && a.alert <= 0 && !sq.aerialOff) {
      a.bpAirT = (a.bpAirT ?? 2) - dt;
      if (a.bpAirT <= 0) { a.bpAirT = BP_AIR.every[0] + sq.rand() * (BP_AIR.every[1] - BP_AIR.every[0]);
        const gap = Math.hypot(t.x - a.x, t.z - a.z) - (t.radius || .4) - (a.T.radius || .5);
        if (gap >= BP_AIR.gap[0] && gap <= BP_AIR.gap[1] && sq.los(a.x, a.z, t.x, t.z) && sq.canAttack(a, 'melee', t.id) && sq.rand() < BP_AIR.chance * (bpPasses(a) > 1 ? 1.3 : 1)) { bpAirStart(sq, a, t); return; } } }
    return brain(sq, a, dt, t);
  };
}
