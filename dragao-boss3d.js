/**
 * Mod 423 — GASPAR, O DRAGÃO (o dragão do Ato VII). LÓGICA pura, determinística por dt e sem Three.js: o jogo passa o
 * herói a cada quadro, aplica os eventos (dano, empurrão, prisão no ouro) e desenha o estado (dragao-vfx3d.js).
 *
 * Quem é: o Cobrador do Dízimo (o chefe que arrastou a Lira na noite da cobrança) ficou com o livro de garantias quando a
 * Ganância caiu. O ouro solto do pecado procurou um dono, escorreu pelas ruas até ele, e ele engoliu o selo do Bispo:
 * virou o que guarda o tesouro (Fáfnir, da saga dos Volsungos: o homem que matou pelo ouro e virou dragão em cima dele).
 * A identidade dos poderes é o OURO DERRETIDO que prende — nada de fogo, raio, estrela, sol, selo, pena ou buraco negro
 * (esses já são dos outros chefes e do herói):
 *  • SOPRO DE LASTRO: um jorro grosso de ouro líquido que varre um arco; onde cai vira POÇA (queima enquanto está mole;
 *    endurecida, PRENDE o pé de quem pisa — o dash solta). As poças ficam: a arena vai sendo tomada pelo ouro.
 *  • RASANTE DA COBRANÇA: sobe, marca no chão a linha que passa pelo herói e desce num voo rasante com as garras.
 *  • ASA DE FOLE: duas batidas de asa que empurram o herói para longe (de preferência para dentro das poças).
 *  • AÇOITE DAS CAUDAS (fase II): as duas caudas laterais varrem o chão embaixo dele enquanto paira.
 *  • NO CHÃO: pouso com tremor, Chicote de Cauda (arco atrás e dos lados), Mordida da Penhora (avanço) e Garra.
 *  • O NÚCLEO (fase III, abaixo de 35 %): ele vai ao centro e paira BAIXO (ao alcance de um salto), o peito abre e mostra o selo engolido em brasa dourada.
 *    TODAS as poças da arena correm de volta para ele (é o tesouro voltando ao dono). Se o herói tirar 6 % da vida dele
 *    com o núcleo aberto, o selo racha e ele DESABA (7 s no chão, dano ×1,6). Se não: DERRAME — um anel de ouro corre
 *    pelo chão a partir dele; só pulando por cima. Quanto mais poças ele bebeu, mais anéis.
 *  • ASA FERIDA: dano acumulado no ar (12 % da vida) derruba o dragão por 4 s, como nos grandes dragões de ação.
 * Números em frações da vida do herói (500–650): nada mata de uma vez.
 */
export const DG = Object.freeze({
  scale: 10, hp: 5200,
  body: { half: 4.2, radius: 1.5 }, // cápsula do corpo no chão (da cauda ao focinho), para golpes e proximidade
  hover: { alt: [3.2, 6.4], radius: [9, 15], speed: 8.5, turn: 2.4 },
  // Mod 439: voa de verdade — sobe alto, dá a volta larga na arena inclinando nas curvas e desce para atacar
  soar: { cd: 14, alt: 13, climb: 1.6, dur: [4.2, 6], radius: 17, speed: 15 },
  // SOPRO: ouro em brasa (o criador pediu fogo — o fogo do Gaspar é o ouro dele pegando fogo). Cone que abre até o chão:
  // dano onde o fogo aparece (largura cresce com a distância), põe o herói em chamas e deixa BRASAS que queimam o chão.
  breath: { cd: 7, windup: 1.15, dur: 2.3, arc: 0.62, reach: 20, width: [1.1, 2.8], splash: 2.4, tick: 0.25, dmg: 6, poolEvery: 1.25, recover: 0.7 },
  pool: { r: 2.1, molten: 4.5, life: [13, 17], burn: 6, burnEvery: 0.5, root: 0.9, rootCd: 2.6, max: 22 },
  ignite: { dur: 3, tick: 0.5, dmg: 3 }, // herói em chamas: dano por tique; o DASH rola e apaga
  roar: { cd: 18, windup: 0.6, dur: 1.8, r: 15, root: 0.85, dmg: 6 }, // BRADO DA COBRANÇA: atordoa quem está perto e não rolou
  strafe: { cd: 9, climb: 1.1, alt: 9, mark: 1.0, speed: 24, low: 1.0, reach: 2.6, dmg: 12, knock: 7, over: 14, carry: 1.25, carryAlt: 5.5, throwDmg: 16, throwKnock: 9 },
  gust: { cd: 11, beats: 2, beatT: 0.8, windup: 0.5, range: 16, cone: 0.85, push: 10, pushT: 0.45, dmg: 4 },
  lash: { cd: 6, windup: 0.75, dur: 0.7, r: 6.5, dmg: 14, knock: 4 },
  land: { slam: 4.2, dmg: 12, knock: 5, stay: [7, 10], takeoff: 1.2, takeoffR: 5, takeoffPush: 7 },
  tail: { windup: 0.7, dur: 0.55, r: 7.5, dmg: 16, knock: 6, cd: 3.2 },
  bite: { windup: 0.55, lunge: 5, dur: 0.45, reach: 2.4, dmg: 20, knock: 4, cd: 3 },
  claw: { windup: 0.42, dur: 0.32, reach: 3.4, dmg: 9, knock: 3, cd: 2.4, gap: 0.18 },
  walk: { speed: 3.4, stride: 0.32 }, // passada no chão (voltas da passada por metro)
  core: { at: 0.35, every: 45, rise: 1.6, alt: 2.2, absorb: 2.6, charge: 6.2, breakFrac: 0.06, topple: 7, mult: 1.6, waveSpeed: 9.5, waveW: 1.4, waveH: 0.75, waveDmg: 34, waveRoot: 1.1, waveGap: 1.1 },
  wing: { frac: 0.12, down: 4 },
  phase2: 0.66, deathFall: 2.4
});

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Distância de p ao segmento ab (2D) e o parâmetro u. */
export function segDist(px, pz, ax, az, bx, bz) { const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1e-9; const u = clamp(((px - ax) * ex + (pz - az) * ez) / L2, 0, 1); return { d: Math.hypot(ax + ex * u - px, az + ez * u - pz), u }; }

/**
 * Cria a luta. opts: { center:{x,z}, radius, seed, hp, ground(x,z)→y, free(x,z)→bool }.
 * step(dt, hero) → lista de eventos; hero = { x, y, z, ground, alive, dashing, airborne }.
 * hurt(n) → aplica dano do herói; devolve { applied, flags }.
 */
export function createDragonFight(opts = {}) {
  const C = opts.center || { x: 0, z: 0 }, R = opts.radius || 34, rand = rng(opts.seed || 423), maxHp = opts.hp || DG.hp;
  const ground = opts.ground || (() => 0);
  const s = {
    x: C.x, z: C.z + R * .55, alt: 9, yaw: Math.PI, vx: 0, vz: 0, hp: maxHp, maxHp, phase: 1, t: 0,
    act: { type: 'intro', t: 0, dur: 2.6 }, cds: { breath: 2, strafe: 5, gust: 7, lash: 4, tail: 0, bite: 0, claw: 0, core: 0, roar: 8, soar: 6 },
    burn: 0, burnAt: 0, gait: 0, walk: 0,
    pools: [], wave: [], airborne: true, landedAt: 0, airAttacks: 0, wingDmg: 0, coreOpen: false, coreDmg: 0, coreNext: 0,
    flap: 0, flapRate: 1.6, look: { yaw: 0, pitch: 0 }, pose: {}, mouth: null, beam: null, mark: null, gust: null, lashOn: null,
    nextPool: 0, dead: false, stats: { roars: 0, grabs: 0, ignites: 0, soars: 0, burnTicks: 0, breaths: 0, strafes: 0, gusts: 0, lashes: 0, landings: 0, tails: 0, bites: 0, claws: 0, cores: 0, coreBroken: 0, waves: 0, wingDowns: 0, roots: 0, heroHits: 0, poolsMade: 0, absorbed: 0 }
  };
  const ev = [];
  const emit = (type, o) => ev.push({ type, ...o });
  const inArena = (x, z, pad = 0) => Math.hypot(x - C.x, z - C.z) <= R - pad;
  const toward = (h) => Math.atan2(h.x - s.x, h.z - s.z);
  const faceTo = (yaw, dt, k = DG.hover.turn) => { s.yaw += clamp(wrap(yaw - s.yaw), -k * dt, k * dt); };
  const fwd = () => [Math.sin(s.yaw), Math.cos(s.yaw)];
  /** extremos da cápsula do corpo (cauda → focinho) no chão */
  const capsule = () => { const [fx, fz] = fwd(), h = DG.body.half; return [s.x - fx * h, s.z - fz * h, s.x + fx * h, s.z + fz * h]; };
  const heroHit = (h, dmg, kx, kz, knock, id, extra) => { if (!h.alive || h.dashing) return false; s.stats.heroHits++; emit('heroHit', { dmg, kx, kz, knock, id, ...(extra || {}) }); return true; };
  const begin = (type, o) => {
    if (s.coreOpen && type !== 'coreCharge' && type !== 'downed') { s.coreOpen = false; for (const p of s.pools) p.flow = 0; emit('coreClose', {}); } // interrompido: o ouro volta a assentar
    s.act = { type, t: 0, ...o }; emit('act', { act: type });
  };
  const hpFrac = () => s.hp / s.maxHp;
  /** põe o herói em chamas (renova o tempo); o dash rola e apaga */
  const ignite = (h) => { if (!h.alive || h.dashing) return; if (s.burn <= 0) { s.stats.ignites++; s.burnAt = s.t; emit('heroBurn', { t: DG.ignite.dur }); } s.burn = DG.ignite.dur; };
  function stepIgnite(dt, h) {
    if (s.burn <= 0) return;
    if (h.dashing || !h.alive) { s.burn = 0; emit('heroBurnOut', {}); return; }
    s.burn -= dt; if (s.t - s.burnAt >= DG.ignite.tick) { s.burnAt = s.t; s.stats.burnTicks++; emit('heroHit', { dmg: DG.ignite.dmg, kx: 0, kz: 0, knock: 0, id: 'burn' }); s.stats.heroHits++; }
    if (s.burn <= 0) { s.burn = 0; emit('heroBurnOut', {}); }
  }

  function addPool(x, z) {
    if (!inArena(x, z, 1)) return;
    for (const p of s.pools) if (Math.hypot(p.x - x, p.z - z) < DG.pool.r * .8) { p.age = Math.min(p.age, DG.pool.molten * .5); return; }
    if (s.pools.length >= DG.pool.max) s.pools.shift();
    s.pools.push({ id: ++s.stats.poolsMade, x, z, r: DG.pool.r, age: 0, life: DG.pool.life[s.phase >= 2 ? 1 : 0], burnAt: 0, rootAt: -9, flow: 0 });
  }

  /* ---------------- cérebro: escolhe a próxima ação ---------------- */
  function choose(h) {
    const d = Math.hypot(h.x - s.x, h.z - s.z), cd = s.cds;
    if (s.phase >= 3 && s.t >= s.coreNext) { if (!s.airborne) return begin('takeoff', { dur: DG.land.takeoff }); return begin('coreRise', { dur: DG.core.rise }); }
    if (!s.airborne) {
      const since = s.t - s.landedAt, [fx, fz] = fwd(), dot = ((h.x - s.x) * fx + (h.z - s.z) * fz) / (d || 1);
      if (since > s.groundStay) return begin('takeoff', { dur: DG.land.takeoff });
      if (d > 8 && !cd.roar && since > 1.5) return begin('roar', { dur: DG.roar.windup + DG.roar.dur });
      if (d < 6.5 && dot > .35 && !cd.bite) return begin('bite', { dur: DG.bite.windup + DG.bite.dur + .5 });
      if (d < 7.5 && dot < .2 && !cd.tail) return begin('tail', { dur: DG.tail.windup + DG.tail.dur + .55, side: (h.x - s.x) * fz - (h.z - s.z) * fx > 0 ? 1 : -1 });
      if (d < 6.2 && dot > 0 && !cd.claw) { const n = s.phase >= 2 && rand() < .6 ? 3 : 2, one = DG.claw.windup + DG.claw.dur; return begin('claw', { dur: one * n + DG.claw.gap * (n - 1) + .45, n, one, side: rand() < .5 ? 1 : -1 }); } // combo de garras alternando as patas
      return begin('stalk', { dur: .6 + rand() * .5 });
    }
    // no ar
    const opts = [];
    if (!cd.breath && d > 5 && d < 19) opts.push(['breath', 3 + (d > 9 ? 1 : 0)]);
    if (!cd.strafe && d > 6) opts.push(['strafe', 2.4 + s.airAttacks * .3]);
    if (!cd.gust && d < 16) opts.push(['gust', s.phase >= 2 ? 2.2 : 1.4]);
    if (!cd.soar && s.airAttacks < 3) opts.push(['soar', 1.6]);
    if (s.phase >= 2 && !cd.lash && d < 13) opts.push(['lash', 2.8]);
    if (s.airAttacks >= 3 || (d < 7 && s.airAttacks >= 2)) opts.push(['land', 3.5]);
    if (!opts.length) return begin('circle', { dur: 1.2 + rand() * 1.1, dir: rand() < .5 ? 1 : -1 });
    let tot = opts.reduce((q, o) => q + o[1], 0), r = rand() * tot, pick = opts[0][0];
    for (const [k, w] of opts) { r -= w; if (r <= 0) { pick = k; break; } }
    if (pick === 'breath') return begin('breath', { dur: DG.breath.windup + DG.breath.dur + DG.breath.recover, side: rand() < .5 ? 1 : -1 });
    if (pick === 'strafe') return begin('strafe', { phase: 'climb', dur: 99 });
    if (pick === 'gust') return begin('gust', { dur: DG.gust.windup + DG.gust.beats * DG.gust.beatT + .4, beat: 0 });
    if (pick === 'soar') return begin('soar', { dur: DG.soar.dur[0] + rand() * (DG.soar.dur[1] - DG.soar.dur[0]), dir: rand() < .5 ? 1 : -1, ang: Math.atan2(s.x - C.x, s.z - C.z) });
    if (pick === 'lash') return begin('lash', { dur: DG.lash.windup + DG.lash.dur + .4 });
    return begin('land', { dur: 1.4 });
  }

  /* ---------------- movimento de voo ---------------- */
  function flyToward(tx, tz, talt, speed, dt, faceHero, h) {
    const dx = tx - s.x, dz = tz - s.z, d = Math.hypot(dx, dz), v = Math.min(speed, d / Math.max(dt, 1e-3));
    if (d > .05) { s.vx = dx / d * v; s.vz = dz / d * v; } else { s.vx = s.vz = 0; }
    s.x += s.vx * dt; s.z += s.vz * dt; s.alt += clamp(talt - s.alt, -6 * dt, 6 * dt);
    faceTo(faceHero && h ? toward(h) : (d > .3 ? Math.atan2(dx, dz) : s.yaw), dt);
  }
  function hoverSpot(h, dir = 1) {
    const a = Math.atan2(s.x - h.x, s.z - h.z) + dir * .55, r = clamp(Math.hypot(s.x - h.x, s.z - h.z), DG.hover.radius[0], DG.hover.radius[1]);
    let x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; const dc = Math.hypot(x - C.x, z - C.z), lim = R - 6;
    if (dc > lim) { x = C.x + (x - C.x) / dc * lim; z = C.z + (z - C.z) / dc * lim; }
    return [x, z];
  }

  /* ---------------- passo ---------------- */
  function step(dt, h) {
    ev.length = 0; if (!(dt > 0)) return ev; dt = Math.min(dt, 1 / 20);
    if (!Number.isFinite(h.x) || !Number.isFinite(h.z)) return ev; // herói sem posição válida: espera
    if (Math.hypot(h.x - C.x, h.z - C.z) > R * 3) { h = { ...h, x: C.x, z: C.z, alive: false }; } // herói longe demais (resgate do jogo): o dragão volta ao centro e não ataca
    const keep = [s.x, s.z, s.alt, s.yaw, s.vx, s.vz];
    const out = stepMain(dt, h);
    if (![s.x, s.z, s.alt, s.yaw, s.vx, s.vz].every(Number.isFinite)) { [s.x, s.z, s.alt, s.yaw] = keep.slice(0, 4).map((v, i) => Number.isFinite(v) ? v : [C.x, C.z, 3, 0][i]); s.vx = s.vz = 0; s.stats.nanFix = (s.stats.nanFix || 0) + 1; begin('circle', { dur: 1, dir: 1 }); }
    return out;
  }
  function stepMain(dt, h) {
    s.t += dt; for (const k in s.cds) s.cds[k] = Math.max(0, s.cds[k] - dt);
    const A = s.act; A.t += dt; const pose = s.pose = { tuck: s.airborne ? 1 : 0, glide: 0, fold: s.airborne ? 0 : 1 };
    s.beam = null; if (A.type !== 'strafe') s.mark = null; s.gust = null; s.lashOn = null;
    if (s.dead) { stepDeath(dt); return ev; }
    const d = Math.hypot(h.x - s.x, h.z - s.z);
    // fases
    if (s.phase === 1 && hpFrac() <= DG.phase2) { s.phase = 2; emit('phase', { phase: 2 }); for (const p of s.pools) p.life = DG.pool.life[1]; if (!/strafe|downed|core/.test(A.type)) begin('roar', { dur: DG.roar.windup + DG.roar.dur, phase: true }); }
    if (s.phase === 2 && hpFrac() <= DG.core.at) { s.phase = 3; s.coreNext = s.t; emit('phase', { phase: 3 }); }
    switch (A.type) {
      case 'intro': flyToward(C.x, C.z + R * .3, 2.4, 9, dt, true, h); pose.roar = Math.min(1, A.t / 1.2) * (A.t < A.dur - .4 ? 1 : 0); if (A.t >= A.dur) choose(h); break;
      case 'circle': { const [x, z] = hoverSpot(h, A.dir); flyToward(x, z, DG.hover.alt[0] + (DG.hover.alt[1] - DG.hover.alt[0]) * (.5 + .5 * Math.sin(s.t * .7)), DG.hover.speed, dt, true, h); if (A.t >= A.dur) choose(h); break; }
      case 'breath': stepBreath(dt, h, A, pose); break;
      case 'strafe': stepStrafe(dt, h, A, pose); break;
      case 'gust': stepGust(dt, h, A, pose, d); break;
      case 'lash': stepLash(dt, h, A, pose); break;
      case 'land': stepLand(dt, h, A, pose); break;
      case 'stalk': { s.alt = 0; faceTo(toward(h), dt, 2); const [fx, fz] = fwd(); if (d > 5.5) { s.x += fx * DG.walk.speed * dt; s.z += fz * DG.walk.speed * dt; s.walk = Math.min(1, s.walk + dt * 4); } else s.walk = Math.max(0, s.walk - dt * 4); if (A.t >= A.dur) choose(h); break; }
      case 'roar': stepRoar(dt, h, A, pose, d); break;
      case 'soar': stepSoar(dt, h, A, pose); break;
      case 'tail': stepTail(dt, h, A, pose); break;
      case 'bite': stepBite(dt, h, A, pose); break;
      case 'claw': stepClaw(dt, h, A, pose); break;
      case 'takeoff': stepTakeoff(dt, h, A, pose); break;
      case 'downed': stepDowned(dt, h, A, pose); break;
      case 'coreRise': case 'coreCharge': case 'coreWave': stepCore(dt, h, A, pose); break;
      default: choose(h);
    }
    if (A.type !== 'stalk') s.walk = Math.max(0, s.walk - dt * 3);
    s.gait += dt * (s.walk * DG.walk.speed * DG.walk.stride + (s.airborne ? 0 : Math.abs(wrap(s.yaw - (s.yawPrev ?? s.yaw))) / Math.max(dt, 1e-3) * .05)); s.yawPrev = s.yaw;
    stepPools(dt, h); stepWaves(dt, h); stepIgnite(dt, h);
    // fora da arena nunca
    const dc = Math.hypot(s.x - C.x, s.z - C.z); if (dc > R - 3) { s.x = C.x + (s.x - C.x) / dc * (R - 3); s.z = C.z + (s.z - C.z) / dc * (R - 3); }
    // asas e olhar
    const flying = s.airborne || A.type === 'takeoff' || A.type === 'land';
    s.flapRate += ((pose.glide ? .6 : A.type === 'strafe' && A.phase === 'dive' ? .9 : flying ? 1.6 : .3) - s.flapRate) * Math.min(1, dt * 3);
    s.flap += dt * s.flapRate * (flying ? 1 : .15);
    const lyaw = wrap(toward(h) - s.yaw), hy = (h.y || 0) - (ground(s.x, s.z) + s.alt + 6);
    s.look.yaw += (lyaw - s.look.yaw) * Math.min(1, dt * 4); s.look.pitch += (Math.atan2(hy, Math.max(2, d)) - s.look.pitch) * Math.min(1, dt * 4);
    Object.assign(pose, { flap: s.flap, lookYaw: s.look.yaw, lookPitch: s.look.pitch, flapAmp: (flying ? 1 : 0) * (pose.flapAmp ?? 1), fold: flying ? 0 : 1, tuck: flying ? 1 : 0, t: s.t, walk: s.walk + (s.airborne ? 0 : Math.min(.5, Math.abs(wrap(s.yaw - (s.yawLook ?? s.yaw))) * 8)), gait: s.gait }); s.yawLook = s.yaw;
    return ev;
  }

  function stepBreath(dt, h, A, pose) {
    const B = DG.breath, w = B.windup;
    if (A.t < w) { const [x, z] = hoverSpot(h, 0); flyToward(x, z, s.airborne ? 4 : 0, 4, dt, true, h); pose.breath = -Math.min(1, A.t / (w * .8)); pose.glide = .5; if (A.t + dt >= w) { A.aim = toward(h); A.dist = clamp(Math.hypot(h.x - s.x, h.z - s.z), 6, B.reach); s.stats.breaths++; emit('breathStart', {}); } return; }
    const u = (A.t - w) / B.dur;
    if (u <= 1) {
      s.vx *= .9; s.vz *= .9; pose.breath = 1; pose.glide = .7;
      const ang = A.aim + A.side * B.arc * (u * 2 - 1); s.yaw += clamp(wrap(ang - s.yaw), -3 * dt, 3 * dt);
      const gx = s.x + Math.sin(ang) * A.dist, gz = s.z + Math.cos(ang) * A.dist; s.beam = { from: [s.x + Math.sin(s.yaw) * 4.6, s.alt + 6.1, s.z + Math.cos(s.yaw) * 4.6], to: [gx, gz], width: B.width[1], u };
      // dano: herói perto da linha boca→chão (no chão o jorro espalha ±width)
      A.tick = (A.tick || 0) - dt;
      if (A.tick <= 0) { const sd = segDist(h.x, h.z, s.x + Math.sin(ang) * 3, s.z + Math.cos(ang) * 3, gx, gz), wd = B.width[0] + (B.width[1] - B.width[0]) * sd.u, splash = Math.hypot(h.x - gx, h.z - gz) < B.splash; if (((sd.d < wd && sd.u > .2) || splash) && (h.y - h.ground) < 2.6) { if (heroHit(h, B.dmg, Math.sin(ang), Math.cos(ang), .6, 'breath')) ignite(h); A.tick = B.tick; } else A.tick = .05; }
      s.nextPool -= dt; if (s.nextPool <= 0) { addPool(gx, gz); s.nextPool = B.poolEvery / Math.max(2, A.dist) * 6; }
      return;
    }
    pose.breath = Math.max(0, 1 - (A.t - w - B.dur) / B.recover);
    if (A.t >= A.dur) { s.cds.breath = B.cd * (s.phase >= 2 ? .8 : 1); s.airAttacks++; choose(h); }
  }

  /** BRADO DA COBRANÇA: enche o peito, abre as asas e ruge; quem está perto e não rolou fica atordoado */
  function stepRoar(dt, h, A, pose, d) {
    const R = DG.roar; faceTo(toward(h), dt, 2.5); s.vx *= .9; s.vz *= .9; if (s.airborne) s.alt += (3.4 - s.alt) * Math.min(1, dt * 2);
    if (A.t < R.windup) { pose.breath = -A.t / R.windup; pose.glide = .4; return; }
    const u = (A.t - R.windup) / R.dur; pose.roar = u < .12 ? u / .12 : u > .85 ? (1 - u) / .15 : 1;
    if (!A.blast) { A.blast = true; s.stats.roars++; emit('roar', { x: s.x, z: s.z, r: R.r });
      if (d < R.r && h.alive && !h.dashing) { emit('heroRoot', { t: R.root, pool: -1, stun: true }); heroHit(h, R.dmg, (h.x - s.x) / (d || 1), (h.z - s.z) / (d || 1), 0, 'roar'); } }
    if (A.t >= A.dur) { s.cds.roar = R.cd * (s.phase >= 2 ? .75 : 1); choose(h); }
  }
  /** voo alto: sobe, dá a volta larga na arena inclinando nas curvas e desce já soprando ou num rasante */
  function stepSoar(dt, h, A, pose) {
    const S = DG.soar; A.ang += A.dir * (S.speed / S.radius) * dt; const r = Math.min(S.radius, R - 6), tx = C.x + Math.sin(A.ang) * r, tz = C.z + Math.cos(A.ang) * r;
    flyToward(tx, tz, A.t < A.dur - 1.2 ? S.alt : DG.hover.alt[1], S.speed, dt, false, h); pose.glide = A.t > S.climb && A.t < A.dur - 1.2 ? .7 : 0; pose.flapAmp = A.t < S.climb ? 1.35 : 1;
    if (A.t >= A.dur) { s.cds.soar = S.cd; s.stats.soars++; if (!s.cds.breath) return begin('breath', { dur: DG.breath.windup + DG.breath.dur + DG.breath.recover, side: rand() < .5 ? 1 : -1 }); choose(h); }
  }

  function stepStrafe(dt, h, A, pose) {
    const S = DG.strafe;
    if (A.phase === 'climb') {
      if (!A.from) { const a = Math.atan2(s.x - h.x, s.z - h.z); A.from = [h.x + Math.sin(a) * 20, h.z + Math.cos(a) * 20]; const dc = Math.hypot(A.from[0] - C.x, A.from[1] - C.z); if (dc > R - 4) { A.from[0] = C.x + (A.from[0] - C.x) / dc * (R - 4); A.from[1] = C.z + (A.from[1] - C.z) / dc * (R - 4); } }
      flyToward(A.from[0], A.from[1], S.alt, 14, dt, true, h); pose.glide = .3;
      if (A.t > S.climb && Math.hypot(s.x - A.from[0], s.z - A.from[1]) < 1.5) {
        const ax = s.x, az = s.z, dx = h.x - ax, dz = h.z - az, L = Math.hypot(dx, dz) || 1, ex = ax + dx / L * (L + S.over), ez = az + dz / L * (L + S.over);
        A.phase = 'mark'; A.t = 0; A.line = [ax, az, ex, ez]; s.mark = { line: A.line, k: 0 }; s.stats.strafes++; emit('strafeMark', { line: A.line });
      }
      return;
    }
    if (A.phase === 'mark') { faceTo(Math.atan2(A.line[2] - A.line[0], A.line[3] - A.line[1]), dt, 4); s.mark = { line: A.line, k: Math.min(1, A.t / S.mark) }; pose.glide = .8; pose.roar = .4;
      if (A.t >= S.mark) { A.phase = 'dive'; A.t = 0; A.hit = false; emit('strafeDive', {}); } return; }
    if (A.phase === 'dive') {
      const [ax, az, ex, ez] = A.line, L = Math.hypot(ex - ax, ez - az), dirx = (ex - ax) / L, dirz = (ez - az) / L, px = s.x, pz = s.z;
      s.x += dirx * S.speed * dt; s.z += dirz * S.speed * dt; s.alt += (S.low - s.alt) * Math.min(1, dt * 7); s.yaw = Math.atan2(dirx, dirz); pose.glide = .9; pose.grab = Math.min(1, A.t / .25); pose.tuck = 0;
      s.mark = { line: A.line, k: 1 };
      if (!A.hit) { const sd = segDist(h.x, h.z, px, pz, s.x, s.z); if (sd.d < S.reach && (h.y - h.ground) < s.alt + 3) { A.hit = heroHit(h, S.dmg, dirx, dirz, 0, 'strafe'); if (A.hit && h.alive) { s.stats.grabs++; A.phase = 'carry'; A.t = 0; A.dir = [dirx, dirz]; emit('heroGrab', { t: S.carry }); return; } } }
      const done = Math.hypot(s.x - ax, s.z - az) >= L || !inArena(s.x, s.z, 4);
      if (done) { A.phase = 'rise'; A.t = 0; }
      return;
    }
    if (A.phase === 'carry') { // sobe com o herói nas garras, gira e arremessa
      if (A.grabNow) { A.grabNow = false; s.stats.grabs++; emit('heroGrab', { t: S.carry }); }
      // curva para o centro da arena: o arremesso sempre cai em chão firme (a borda tem água funda)
      const cx = C.x - s.x, cz = C.z - s.z, cl = Math.hypot(cx, cz) || 1, bk = Math.min(1, A.t / .5); A.dir[0] += (cx / cl - A.dir[0]) * bk * dt * 3; A.dir[1] += (cz / cl - A.dir[1]) * bk * dt * 3; { const n = Math.hypot(A.dir[0], A.dir[1]) || 1; A.dir[0] /= n; A.dir[1] /= n; }
      const [dx, dz] = A.dir; s.x += dx * (cl > 4 ? 9 : 2) * dt; s.z += dz * (cl > 4 ? 9 : 2) * dt; s.yaw = Math.atan2(dx, dz); s.alt += (S.carryAlt - s.alt) * Math.min(1, dt * 3); pose.grab = 1; pose.glide = .2; pose.flapAmp = 1.25;
      if (!inArena(s.x, s.z, 6)) { s.x -= dx * 9 * dt; s.z -= dz * 9 * dt; }
      if (A.t >= S.carry) { const tx = A.dir[0], tz = A.dir[1], L = 1; emit('heroThrow', { kx: tx / L, kz: tz / L, speed: S.throwKnock }); heroHit(h, S.throwDmg, tx / L, tz / L, 0, 'throw'); A.phase = 'rise'; A.t = 0; }
      return;
    }
    // subida depois do rasante
    s.alt += (DG.hover.alt[1] - s.alt) * Math.min(1, dt * 2.5); s.x += s.vx * dt * .3; s.z += s.vz * dt * .3; faceTo(toward(h), dt);
    if (A.t > .9) { s.cds.strafe = S.cd; s.airAttacks++; choose(h); }
  }

  function stepGust(dt, h, A, pose, d) {
    const G = DG.gust; s.vx *= .9; s.vz *= .9; faceTo(toward(h), dt, 3); s.alt += (2.2 - s.alt) * Math.min(1, dt * 2);
    if (A.t < G.windup) { pose.glide = .2; return; }
    const bt = (A.t - G.windup) / G.beatT, beat = Math.floor(bt);
    s.flap = Math.floor(s.flap) + (bt % 1); // batida forte, sincronizada
    if (beat < G.beats) {
      if (beat >= A.beat && bt % 1 > .45) { A.beat = beat + 1; s.stats.gusts++;
        const a = toward(h), off = Math.abs(wrap(a - s.yaw)); emit('gustBeat', { n: A.beat });
        if (d < G.range && off < G.cone) { const kx = (h.x - s.x) / (d || 1), kz = (h.z - s.z) / (d || 1); if (!h.dashing) emit('heroPush', { kx, kz, speed: G.push * (1 - d / G.range * .4), t: G.pushT }); heroHit(h, G.dmg, kx, kz, 0, 'gust'); } }
      s.gust = { k: bt % 1, dir: s.yaw, range: G.range };
    }
    if (A.t >= A.dur) { s.cds.gust = G.cd; s.airAttacks++; if (s.phase >= 2 && !s.cds.strafe) return begin('strafe', { phase: 'climb', dur: 99 }); choose(h); }
  }

  function stepLash(dt, h, A, pose) {
    const L = DG.lash; faceTo(toward(h), dt, 2); s.alt += (1.6 - s.alt) * Math.min(1, dt * 3);
    if (A.t < L.windup) { const d0 = Math.hypot(h.x - s.x, h.z - s.z); if (d0 > 3.5) { const k = Math.min(1, 9 * dt / d0); s.x += (h.x - s.x) * k; s.z += (h.z - s.z) * k; } } else { s.vx *= .9; s.vz *= .9; } // avança por cima do herói antes do açoite
    pose.whip = A.t < L.windup ? -A.t / L.windup * .6 : Math.sin(Math.min(1, (A.t - L.windup) / L.dur) * Math.PI) * 1.2;
    if (A.t >= L.windup && A.t < L.windup + L.dur) { s.lashOn = { r: L.r, k: (A.t - L.windup) / L.dur };
      if (!A.hit) { const d = Math.hypot(h.x - s.x, h.z - s.z); if (d < L.r && (h.y - h.ground) < 1.4) { s.stats.lashes++; A.hit = heroHit(h, L.dmg, (h.x - s.x) / (d || 1), (h.z - s.z) / (d || 1), L.knock, 'lash'); } } }
    if (A.t >= A.dur) { s.cds.lash = L.cd; s.airAttacks++; choose(h); }
  }

  function stepLand(dt, h, A, pose) {
    if (!A.spot) { const a = toward(h) + Math.PI, r = 6.5; A.spot = [h.x + Math.sin(a) * r, h.z + Math.cos(a) * r]; if (!inArena(A.spot[0], A.spot[1], 5)) A.spot = [C.x, C.z]; }
    flyToward(A.spot[0], A.spot[1], 0, 9, dt, true, h); pose.glide = .4; pose.land = Math.max(0, 1 - s.alt / 4);
    if (s.alt <= .05 && Math.hypot(s.x - A.spot[0], s.z - A.spot[1]) < 1) {
      s.alt = 0; s.airborne = false; s.landedAt = s.t; s.groundStay = DG.land.stay[0] + rand() * (DG.land.stay[1] - DG.land.stay[0]); s.airAttacks = 0; s.wingDmg = 0; s.stats.landings++;
      emit('landSlam', { x: s.x, z: s.z, r: DG.land.slam });
      const d = Math.hypot(h.x - s.x, h.z - s.z); if (d < DG.land.slam && (h.y - h.ground) < .6) heroHit(h, DG.land.dmg, (h.x - s.x) / (d || 1), (h.z - s.z) / (d || 1), DG.land.knock, 'land');
      begin('stalk', { dur: .5 });
    }
  }

  function stepTail(dt, h, A, pose) {
    const T = DG.tail; s.alt = 0;
    pose.tailWhip = A.t < T.windup ? -A.side * A.t / T.windup * .7 : A.side * Math.sin(Math.min(1, (A.t - T.windup) / T.dur) * Math.PI * .9);
    if (A.t >= T.windup && A.t < T.windup + T.dur) { s.yaw += A.side * 4.2 * dt; // gira o corpo com a cauda
      if (!A.hit) { const [fx, fz] = fwd(), d = Math.hypot(h.x - s.x, h.z - s.z), dot = ((h.x - s.x) * fx + (h.z - s.z) * fz) / (d || 1);
        if (d < T.r && dot < .45 && (h.y - h.ground) < 1.1) { s.stats.tails++; A.hit = heroHit(h, T.dmg, (h.x - s.x) / (d || 1), (h.z - s.z) / (d || 1), T.knock, 'tail'); } } }
    if (A.t >= A.dur) { s.cds.tail = T.cd; choose(h); }
  }
  function stepBite(dt, h, A, pose) {
    const B = DG.bite; s.alt = 0;
    if (A.t < B.windup) { faceTo(toward(h), dt, 3.2); pose.biteU = A.t / B.windup * .5; A.reach = clamp(Math.hypot(h.x - s.x, h.z - s.z) - (DG.body.half + .4), 0, B.lunge); return; }
    const u = (A.t - B.windup) / B.dur, [fx, fz] = fwd();
    if (u <= 1) { s.x += fx * (A.reach ?? B.lunge) / B.dur * dt; s.z += fz * (A.reach ?? B.lunge) / B.dur * dt; pose.biteU = .5 + u * .3; // o focinho para no herói: o corpo nunca o atravessa
      if (!A.hit) { const mx = s.x + fx * (DG.body.half + .6), mz = s.z + fz * (DG.body.half + .6), d = Math.hypot(h.x - mx, h.z - mz); if (d < B.reach && (h.y - h.ground) < 1.6) { s.stats.bites++; A.hit = heroHit(h, B.dmg, fx, fz, B.knock, 'bite'); } }
    } else pose.biteU = Math.min(1, .8 + (u - 1) * .4);
    if (A.t >= A.dur) { s.cds.bite = B.cd; choose(h); }
  }
  function stepClaw(dt, h, A, pose) {
    const K = DG.claw; s.alt = 0; const n = A.n || 1, one = A.one || (K.windup + K.dur), slot = one + K.gap, i = Math.min(n - 1, Math.floor(A.t / slot)), lt = A.t - i * slot;
    if (A.i !== i) { A.i = i; A.hit = false; } // cada garra do combo acerta uma vez
    pose.clawSide = (A.side || 1) * (i % 2 ? -1 : 1);
    if (lt < K.windup) { faceTo(toward(h), dt, 3); pose.clawU = lt / K.windup * .55; const [fx, fz] = fwd(); if (Math.hypot(h.x - s.x, h.z - s.z) > 4.6) { s.x += fx * 2.2 * dt; s.z += fz * 2.2 * dt; } return; }
    if (A.sw !== i) { A.sw = i; emit('clawSwipe', { side: pose.clawSide, n: i + 1 }); }
    const u = (lt - K.windup) / K.dur, [fx, fz] = fwd(); pose.clawU = u <= 1 ? .55 + u * .3 : Math.min(1, .85 + (lt - one) / Math.max(.05, K.gap + (i === n - 1 ? .45 : 0)) * .15);
    if (u <= 1 && !A.hit) { const mx = s.x + fx * (DG.body.half * .7), mz = s.z + fz * (DG.body.half * .7), d = Math.hypot(h.x - mx, h.z - mz); if (d < K.reach && (h.y - h.ground) < 1.2) { s.stats.claws++; A.hit = heroHit(h, K.dmg, fx, fz, K.knock, 'claw'); } }
    if (A.t >= A.dur) { s.cds.claw = K.cd; s.cds.bite = Math.max(s.cds.bite, .6); choose(h); }
  }
  function stepTakeoff(dt, h, A, pose) {
    const L = DG.land;
    if (!A.pushed && A.t > .35) { A.pushed = true; s.airborne = true; emit('takeoff', { x: s.x, z: s.z }); const d = Math.hypot(h.x - s.x, h.z - s.z); if (d < L.takeoffR && !h.dashing) emit('heroPush', { kx: (h.x - s.x) / (d || 1), kz: (h.z - s.z) / (d || 1), speed: L.takeoffPush, t: .35 }); }
    if (A.pushed) s.alt += (DG.hover.alt[1] + .6 - s.alt) * Math.min(1, dt * 2.2);
    pose.crouch = A.t < .35 ? A.t / .35 : Math.max(0, 1 - (A.t - .35) * 6); pose.flapAmp = A.t < .3 ? .4 : 1.3; if (A.t >= A.dur) { s.airborne = true; choose(h); }
  }
  function stepDowned(dt, h, A, pose) {
    s.alt = Math.max(0, s.alt - dt * 12); s.vx = s.vz = 0; pose.hit = A.t < .5 ? 1 : .35; pose.fold = .5; pose.roar = A.t > A.dur - 1 ? (A.t - (A.dur - 1)) : 0;
    if (s.alt === 0 && !A.slam) { A.slam = true; emit('crash', { x: s.x, z: s.z, core: !!A.core }); s.airborne = false; }
    if (A.t >= A.dur) { s.coreOpen = false; s.landedAt = s.t; s.groundStay = 3.5; emit('coreClose', {}); begin('stalk', { dur: .4 }); }
  }

  function stepCore(dt, h, A, pose) {
    const K = DG.core;
    if (A.type === 'coreRise') { flyToward(C.x, C.z, K.alt, 10, dt, true, h); pose.roar = Math.min(1, A.t / K.rise); s.airborne = true;
      if (A.t >= K.rise) { s.coreOpen = true; s.coreDmg = 0; s.stats.cores++; s.absorbedNow = 0; emit('coreOpen', {}); begin('coreCharge', { dur: K.charge }); } return; }
    if (A.type === 'coreCharge') {
      s.vx = s.vz = 0; faceTo(toward(h), dt, 1.5); pose.breath = .4 + .4 * Math.min(1, A.t / K.charge); pose.glide = .5; pose.roar = .3;
      // as poças correm de volta para ele
      for (const p of s.pools) { p.flow = Math.min(1, p.flow + dt / K.absorb); }
      const before = s.pools.length; s.pools = s.pools.filter(p => p.flow < 1); const took = before - s.pools.length; if (took) { s.absorbedNow += took; s.stats.absorbed += took; emit('absorb', { n: took }); }
      if (s.coreDmg >= s.maxHp * K.breakFrac) { s.stats.coreBroken++; emit('coreBreak', {}); return begin('downed', { dur: K.topple, core: true }); }
      if (A.t >= K.charge) { s.coreOpen = false; emit('coreClose', {}); const n = 1 + (s.absorbedNow >= 6 ? 1 : 0) + (s.absorbedNow >= 12 ? 1 : 0); for (let i = 0; i < n; i++) s.wave.push({ r: 1 - i * DG.core.waveGap * DG.core.waveSpeed, hit: false }); s.stats.waves += n; emit('coreWave', { n }); begin('coreWave', { dur: 2.2 }); }
      return;
    }
    // derrame: desce um pouco, rugindo; o anel corre sozinho (stepWaves)
    pose.roar = Math.max(0, 1 - A.t / 1.4); s.alt += (DG.hover.alt[1] - s.alt) * Math.min(1, dt * 1.5);
    if (A.t >= A.dur) { s.coreNext = s.t + K.every; choose(h); }
  }

  function stepPools(dt, h) {
    const P = DG.pool, hg = h.y - h.ground < .25;
    for (const p of s.pools) {
      p.age += dt;
      if (p.flow > 0) continue; // correndo para o núcleo: não fere
      const d = Math.hypot(h.x - p.x, h.z - p.z); if (d > p.r || !hg || !h.alive) continue;
      if (p.age < P.molten) { if (s.t - p.burnAt >= P.burnEvery && !h.dashing) { p.burnAt = s.t; if (heroHit(h, P.burn, 0, 0, 0, 'pool')) ignite(h); } }
      else if (s.t - p.rootAt >= P.rootCd && !h.dashing) { p.rootAt = s.t; s.stats.roots++; emit('heroRoot', { t: P.root, pool: p.id }); }
    }
    s.pools = s.pools.filter(p => p.age < p.life || p.flow > 0);
  }
  function stepWaves(dt, h) {
    const K = DG.core;
    for (const w of s.wave) { w.r += K.waveSpeed * dt; if (w.r <= 0 || w.hit) continue;
      const d = Math.hypot(h.x - s.x, h.z - s.z);
      if (Math.abs(d - w.r) < K.waveW * .5 && (h.y - h.ground) < K.waveH && h.alive && !h.dashing) { w.hit = heroHit(h, K.waveDmg, (h.x - s.x) / (d || 1), (h.z - s.z) / (d || 1), 3, 'wave'); if (w.hit) emit('heroRoot', { t: K.waveRoot, pool: 0 }); } }
    s.wave = s.wave.filter(w => w.r < R + 4);
  }
  function stepDeath(dt) {
    const A = s.act; s.alt = Math.max(0, s.alt - dt * 9); s.vx = s.vz = 0;
    s.pose = { dead: Math.min(1, A.t / DG.deathFall), fold: .4, t: s.t, flap: s.flap, flapAmp: 0 };
    if (!A.crashed && s.alt === 0) { A.crashed = true; emit('crash', { x: s.x, z: s.z, death: true }); }
    s.pools = s.pools.filter(p => (p.age += dt) < p.life); s.wave = [];
  }

  /** Dano do herói no dragão. Devolve o dano aplicado (o núcleo exposto no chão multiplica). */
  function hurt(n) {
    if (s.dead || !(n > 0)) return 0;
    const A = s.act;
    if (A.type === 'intro') return 0;
    const mult = A.type !== 'downed' ? 1 : A.core ? DG.core.mult : A.corrente ? 1.25 : 1, dmg = Math.round(n * mult);
    s.hp = Math.max(0, s.hp - dmg);
    if (s.coreOpen) s.coreDmg += dmg;
    if (s.airborne && A.type !== 'downed' && !A.type.startsWith('core')) { s.wingDmg += dmg; if (s.wingDmg >= s.maxHp * DG.wing.frac) { s.wingDmg = 0; s.stats.wingDowns++; emit('wingDown', {}); begin('downed', { dur: DG.wing.down }); } }
    if (s.hp === 0) { s.dead = true; s.coreOpen = false; s.wave = []; s.act = { type: 'death', t: 0 }; emit('death', {}); }
    return dmg;
  }
  /** Ponto do corpo mais perto do herói (o jogo põe ali o alvo dos golpes) e a altura dos pés. */
  function target(h) {
    const [ax, az, bx, bz] = capsule(), sd = segDist(h.x, h.z, ax, az, bx, bz), cx = ax + (bx - ax) * sd.u, cz = az + (bz - az) * sd.u, r = DG.body.radius;
    const k = sd.d > r ? r / sd.d : 0; // na superfície da cápsula, do lado do herói (dentro dela: na linha do corpo)
    return { x: cx + (h.x - cx) * k, z: cz + (h.z - cz) * k, alt: s.alt };
  }
  function forceAct(name) { // QA/ADM
    const map = { breath: () => begin('breath', { dur: DG.breath.windup + DG.breath.dur + DG.breath.recover, side: 1 }), strafe: () => begin('strafe', { phase: 'climb', dur: 99 }), gust: () => begin('gust', { dur: DG.gust.windup + DG.gust.beats * DG.gust.beatT + .4, beat: 0 }),
      lash: () => begin('lash', { dur: DG.lash.windup + DG.lash.dur + .4 }), land: () => begin('land', { dur: 1.4 }), core: () => { s.phase = 3; s.coreNext = 0; begin('coreRise', { dur: DG.core.rise }); }, down: () => begin('downed', { dur: DG.wing.down }),
      grab: () => { s.airborne = true; s.alt = Math.max(s.alt, 2.5); begin('strafe', { phase: 'carry', dur: 99, dir: [Math.sin(s.yaw), Math.cos(s.yaw)], grabNow: true }); },
      roar: () => begin('roar', { dur: DG.roar.windup + DG.roar.dur }), soar: () => { s.airborne = true; begin('soar', { dur: 5, dir: 1, ang: Math.atan2(s.x - C.x, s.z - C.z) }); },
      claw: () => { s.airborne = false; s.alt = 0; s.landedAt = s.t; s.groundStay = 9; const one = DG.claw.windup + DG.claw.dur; begin('claw', { dur: one * 3 + DG.claw.gap * 2 + .45, n: 3, one, side: 1 }); },
      bite: () => { s.airborne = false; s.alt = 0; s.landedAt = s.t; s.groundStay = 9; begin('bite', { dur: DG.bite.windup + DG.bite.dur + .5 }); },
      tail: () => { s.airborne = false; s.alt = 0; s.landedAt = s.t; s.groundStay = 9; begin('tail', { dur: DG.tail.windup + DG.tail.dur + .55, side: 1 }); } };
    if (map[name]) { map[name](); return true; } return false;
  }
  /** Mod 510: a corrente do guincho puxa ele para o chão e segura; preso, o dano é maior. */
  function prende(dur) { if (s.dead || /^core|downed|intro/.test(s.act.type)) return false; s.wingDmg = 0; s.mark = null; s.stats.presas = (s.stats.presas || 0) + 1; begin('downed', { dur, corrente: true }); emit('corrente', {}); return true; }
  return { s, step, hurt, target, capsule, forceAct, prende, addPool, get state() { return s; } };
}
