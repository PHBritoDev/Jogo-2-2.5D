import { lePerigos, andaPerigos, LEITURA } from './leitura-inimigos.js'; // Mod 548: desvia dos poderes do herói
import { guia, foraDaParede } from './contorna-parede3d.js'; // Mod 573
import { directDemon, DIRECTED_DEMONS } from './demon-director3d.js';
import { TEMP_MELEE_ONLY_TEST } from './combat-melee-test-mode.js?v=mod329-export-bishop-duel';
import {BOSS_MOVES,bossTravel,bossLift} from './boss-choreography3d.js';
/** CLAUDE (P3): pausa entre golpes de chefe — cadeia de 3–4 golpes quase colados, depois uma respiração tática curta. */
export function bossGap(a){a.bossChain=(a.bossChain||0)+1;if(a.bossChain>=4+((a.bossChain*7+(a.id||"").length)%2)){a.bossChain=0;return .62;}return .1;} /* Mod 424: cordas de 4–5 golpes colados, respiro curto (era 3–4 e .85 s) */
import { EnergyShield, SHIELD_SPECS } from './combat-defense3d.js';
import { MOBILITY } from './combat-mobility3d.js';
import { stepAerial } from './demon-aerial3d.js';
import { DEMON1_MOVES, DEMON1_COMBOS, DEMON1_LEAP, DEMON1_SHIELD, DEMON1_TACTICS, demon1Tactics, clawReaches } from './demon1-combat3d.js';
import { makeEnergy, energyStep } from './combat-energy3d.js';
import { projectileWallFraction } from './projectile-occlusion3d.js';
/**
 * MOD 237 — Enemy1: esquadra simultânea, IA tática, três poderes sombrios e o Guardião do Portal.
 *
 * Lógica pura (sem Three.js), passo fixo de 120 Hz e aleatoriedade com semente: os mesmos comandos dão o mesmo combate
 * a 20 ou a 144 FPS. O jogo só lê o estado (posições, animação pedida, magias ativas) e desenha.
 *
 *  • Ator (Enemy1 comum ou Guardião): vida, postura, estamina, recargas, ação e intenção de movimento próprias.
 *  • Cérebro por utilidade + quadro-negro: decide a cada 0,3–0,45 s com histerese (não treme nem gira no lugar).
 *  • Estudo do alvo: memória curta (médias que decaem) do que o alvo FEZ — golpes, dashes, defesa, magias, distância.
 *    Nada de ler comando futuro: só reage ao que dá para ver (golpe começando, magia saindo, projétil vindo), com tempo
 *    de reação humano e chance de errar.
 *  • Diretor da esquadra: papéis (agressor, flanqueador, controle, distância), uma ficha de golpe e uma de magia por
 *    alvo, intervalo mínimo entre ataques do grupo, uma prisão de garras por alvo e um Juízo por vez.
 *  • Poderes: Garras do Abismo (área + imobilização curta; escapa com dash), Espiral Devoradora (projétil volumoso, um
 *    impacto), Juízo Violeta (orbe → coluna → esfera, dano por distância) e Contra-selo (magia que colide com magia).
 *  • Alvos genéricos (CombatTarget): herói ou NPC aliado. Nada aqui conhece "player".
 *
 * CombatTarget (o jogo atualiza a cada quadro): { id, team, x, y, z, vx, vz, radius, height, alive, priority,
 *   iframes, dashing, blocking, attacking, casting, ccResist }.
 * Magia externa (do herói/aliado), para colisão magia × magia: { id, team, x, y, z, dx, dz, speed, r, power,
 *   kill(), weaken(n) }.
 */
const TAU = Math.PI * 2, STEP = 1 / 120;
/** 22/11 — empurrão dos golpes intermediários de um combo (fração do knock do golpe final): o herói continua no alcance do próximo corte. */
export const COMBO_MID_KNOCK = .3;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

/** Gerador com semente (mulberry32). */
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const COMMON = {
  hp: 180, radius: .42, height: 1.85, poise: 14, stamina: 100, leash: 34, sight: 26,
  /* CLAUDE: andar 30 % mais ágil */ speed: { walk: 2.15, run: 3.4, strafe: 1.3, back: 1.9, turn: 8 },
  melee: { max: 2.5, reach: 2.4, arc: .34, windup: .46, hits: [.46], dur: 1.02, dmg: 10, cd: 1.7, knock: .55 },
  dash: { speed: 8.5, time: .32, cd: 3.4 },
  block: { chance: .2, dur: .8, cd: 2.6, cost: 24, reduce: .7 },
  dodge: { chance: .24, cd: 3.4 },
  claws: { min: 2.4, max: 11, cast: .7, release: .5, cd: 10, r: 1.9, hands: 5, telegraph: .9, rise: .38, hold: .8, grabDmg: 9, endDmg: 4, lash: 5, lashT: 1.5, sink: .7, lead: .55 },
  spiral: { min: 3, max: 14, cast: 1.05, release: .86, cd: 7.5, speed: 11, r: .55, range: 19, dmg: 15, knock: 1.4, steer: 1.1, steerT: .35, burst: .8 },
  judgment: { min: 4.5, max: 17, cast: 1.4, release: .22, cd: 16, prep: 1.1, lock: .45, beam: .3, r: 2.6, dmg: 24, edge: 9, fade: 1.4, lead: .45, chase: 6 },
  counter: { chance: .16, cd: 11, cast: .3, speed: 16, r: .45, power: 14, life: 1.5 },
  decide: [.3, .45], gap: .85, cdMul: 1
};
/** Mod 315: o Demônio1 (Enemy1 comum) luta com GARRAS — clipes nativos recortados, salto predatório (2 saltos + dash aéreo)
    e escudo próprio. Só ele: as outras espécies que herdam o tuning base não ganham estes campos. */
const DEMON1 = { ...COMMON, native: DEMON1_MOVES, combos: DEMON1_COMBOS, leap: TEMP_MELEE_ONLY_TEST ? null : DEMON1_LEAP, shield: TEMP_MELEE_ONLY_TEST ? null : SHIELD_SPECS.demon1,
  kit: TEMP_MELEE_ONLY_TEST ? [] : undefined, counter: { ...COMMON.counter, chance: TEMP_MELEE_ONLY_TEST ? 0 : .07 },
  // Mod 395: mais físico — cadeias de 3 garras, dashes de perseguição/flanco, esquiva mais pronta; poderes bem mais raros
  tactics: c => demon1Tactics(c), dashTactics: DEMON1_TACTICS, chainGap: DEMON1_TACTICS.chainGap, comboGap: DEMON1_TACTICS.comboGap,
  dash: { ...COMMON.dash, speed: 9.5, cd: 2.4 }, dodge: { chance: .3, cd: 2.6 },
  claws: { ...COMMON.claws, min: 4.5, cd: 24 }, spiral: { ...COMMON.spiral, min: 5.5, cd: 20 }, judgment: { ...COMMON.judgment, min: 6.5, cd: 36 } };
const WARDEN = {
  ...COMMON, hp: 480, radius: .55, height: 2.25, poise: 32, leash: 40,
  speed: { walk: 2.27, run: 3.7, strafe: 1.45, back: 2.1, turn: 7 },
  melee: { max: 1.45, reach: 1.8, arc: -.05, windup: .5, hits: [.5, .92], dur: 1.6, dmg: 15, cd: 2.3, knock: 1 },
  block: { chance: .3, dur: .85, cd: 2.4, cost: 16, reduce: .75 },
  dodge: { chance: .3, cd: 3 },
  claws: { ...COMMON.claws, r: 2.6, hands: 7, hold: 1, grabDmg: 12, endDmg: 6, lash: 7, cd: 9 },
  spiral: { ...COMMON.spiral, r: .8, speed: 12, dmg: 21, knock: 2, cd: 6.5 },
  judgment: { ...COMMON.judgment, r: 3.4, dmg: 32, edge: 12, prep: 1.2, cd: 13 },
  counter: { ...COMMON.counter, chance: .42, cd: 7, power: 22, r: .6 },
  gap: .6, phase2: .5, boss: true, pref: [.95, 1.5], kit: TEMP_MELEE_ONLY_TEST ? [] : undefined,
  counter: { ...COMMON.counter, chance: TEMP_MELEE_ONLY_TEST ? 0 : .42, cd: 7, power: 22, r: .6 },
  reap: TEMP_MELEE_ONLY_TEST ? null : 'claws', feint: TEMP_MELEE_ONLY_TEST ? null : 'spiral'
};
export const E1 = Object.freeze({ common: COMMON, demon1: DEMON1, warden: WARDEN, step: STEP, ccImmune: 3.5, escapeAfter: .3 });
/** MOD 238 — espécies e poderes registráveis: outra espécie (Enemy2) entra com tuning e kit próprios sem tocar no
    Enemy1. Um poder registrado traz score(sq,a,t,ctx) → utilidade (ou null), spawn(sq,a,t,opts), step(sq,s,dt),
    danger(s) → zona telegrafada e, se for projétil, clash: true (colide com magias externas como a espiral). */
export const KINDS = { common: DEMON1, warden: WARDEN };
export const SKILLS = {};
/** Mod 389: quem usa o DASH NOVO (arranque explosivo + linha de luz). Os Demônios ficam com o antigo. */
/** Mod 481: inclinação do corpo e risco de luz também na investida dos Cobradores (a curva de velocidade é a mesma). */
export const NEW_DASH = Object.freeze({ bandit: 1, banditR: 1, banditP: 1, mestra: 1, campeao: 1, vhazrael: 1, vorgazhek: 1, zarkhael: 1, veraxion: 1, greedA: 1, greedB: 1 });
export function registerKind(name, T) { KINDS[name] = T; return T; }
export function registerSkill(id, def) { SKILLS[id] = def; return def; }

/** Memória curta do que um alvo fez (taxas por segundo que decaem em ~6 s). */
export class TargetStudy {
  constructor() { this.melee = 0; this.dash = 0; this.block = 0; this.cast = 0; this.dist = 6; this.lastDash = -9; this.lastCast = -9; this.lastAttack = -9; }
  observe(kind, now) { if (kind in this) this[kind] += 1; if (kind === 'dash') this.lastDash = now; if (kind === 'cast') this.lastCast = now; if (kind === 'melee') this.lastAttack = now; }
  tick(dt, dist) { const k = Math.exp(-dt / 6); this.melee *= k; this.dash *= k; this.block *= k; this.cast *= k; if (Number.isFinite(dist)) this.dist += (dist - this.dist) * Math.min(1, dt * .5); }
  /** Taxas em eventos por segundo (a média decai com constante de 6 s). */
  get rates() { return { melee: this.melee / 6, dash: this.dash / 6, block: this.block / 6, cast: this.cast / 6, dist: this.dist }; }
}

const ROLES = ['aggressor', 'flanker', 'controller', 'ranged'];
const PREF = { aggressor: [1.6, 2.3], flanker: [1.8, 2.6], controller: [6, 9], ranged: [8, 11.5] };

export class Enemy1Squad {
  /**
   * ground(x,z) altura; blocked(x,z) obstáculo da locomoção (pode ser cache grosso);
   * wallBlocked(x,z) obstáculo exato dos projéteis — se omitido, usa blocked;
   * los(ax,az,bx,bz) linha de visão; hooks.damageTarget(id, dmg, info) →
   * 'hit' | 'blocked' | 'evaded' | 'immune'; hooks.event(tipo, dados).
   */
  constructor({ ground = () => 0, blocked = () => false, wallBlocked = null, los = () => true, seed = 237, damageTarget = () => 'hit', event = () => {}, meleeTrace = () => false } = {}) {
    Object.assign(this, { ground, blocked, los, damageTarget, event, meleeTrace });
    this.wallBlocked = wallBlocked || blocked; this.vezRota = { livre: 1 }; // Mod 573: no máximo uma busca de caminho por passo
    this.rand = rng(seed); this.actors = []; this.spells = []; this.targets = []; this.foreign = []; this.studies = new Map();
    this.time = 0; this.acc = 0; this.nextId = 1; this.lastAttackAt = -9; this.judgmentUntil = -9; this.ccImmune = new Map(); this.roleT = 0; this.paused = false; this.seen = new Set();
  }
  /** spots: [{x, z, yaw?, kind?: 'common'|'warden', hp?}] */
  spawn(spots) {
    for (const s of spots) {
      const T = KINDS[s.kind] || DEMON1, hp = s.hp || T.hp;
      this.actors.push({ id: 'e' + this.nextId++, kind: s.kind || 'common', T, x: s.x, z: s.z, y: this.ground(s.x, s.z, s.y), yaw: s.yaw || 0, vx: 0, vz: 0, kx: 0, kz: 0,
        hp, maxHp: hp, alive: true, deadT: 0, role: 'aggressor', targetId: null, targetT: 0, act: null, cds: T.abre ? { spellGap: T.abre + this.nextId % 3 * 1.6 } : {}, /* Mod 482: esgrimista abre a luta na lâmina, não na magia */ stamina: T.stamina, poise: T.poise, poiseT: 0,
        intent: { mode: 'hold', side: this.rand() < .5 ? -1 : 1, score: 0 }, decideT: .2 + this.rand() * .4, react: null, phase2: false, home: { x: s.x, z: s.z },
        anim: { role: 'idle', once: false, speed: 1, rev: 0 }, speed: 0, alert: .5 + this.rand() * .4, hitBy: null, cdMul: 1, cast: null,
        shield: T.shield ? new EnergyShield(T.shield) : null, jumps: 0, airY: 0, airV: 0, combo: null, lastDash: -9 });
    }
    this.assignRoles(true); return this.actors;
  }
  clear() { this.actors.length = 0; this.spells.length = 0; this.ccImmune.clear(); this.studies.clear(); this.acc = 0; }
  get alive() { return this.actors.filter(a => a.alive); }
  get done() { return this.actors.length > 0 && this.actors.every(a => !a.alive); }
  actor(id) { return this.actors.find(a => a.id === id) || null; }
  target(id) { return this.targets.find(t => t.id === id && t.alive) || null; }
  study(id) { let s = this.studies.get(id); if (!s) this.studies.set(id, s = new TargetStudy()); return s; }
  /** O jogo avisa o que um alvo fez: 'melee', 'dash', 'block', 'cast'. */
  observe(targetId, kind) { this.study(targetId).observe(kind, this.time); }
  setTargets(list) { this.targets = list || []; }
  setForeignSpells(list) { this.foreign = list || []; }
  /** Zonas de perigo telegrafadas (para NPCs aliados saírem delas). */
  dangerZones() {
    const out = [];
    for (const s of this.spells) {
      if (SKILLS[s.type]) { const z = SKILLS[s.type].danger && SKILLS[s.type].danger(this, s); if (z) out.push(...[].concat(z)); continue; }
      if (s.type === 'claws' && (s.phase === 'telegraph' || s.phase === 'rise' || s.phase === 'lash')) out.push({ x: s.x, z: s.z, r: s.r, until: s.phase === 'lash' ? s.T.lashT - s.t : s.T.telegraph + s.T.rise - s.t });
      if (s.type === 'judgment' && s.phase !== 'fade') out.push({ x: s.mx, z: s.mz, r: s.r, until: Math.max(0, s.T.prep + s.T.lock + s.T.beam - s.t) });
    }
    return out;
  }
  update(dt) {
    if (this.paused || !(dt > 0)) return;
    this.acc += Math.min(dt, .25);
    while (this.acc >= STEP - 1e-9) { this.acc -= STEP; this.step(STEP); }
    this.clashes(dt);
  }
  step(dt) {
    this.time += dt;
    for (const t of this.targets) if (t.alive) { let near = Infinity; for (const a of this.actors) if (a.alive) near = Math.min(near, Math.hypot(a.x - t.x, a.z - t.z)); this.study(t.id).tick(dt, near); }
    if ((this.roleT -= dt) <= 0) this.assignRoles(false);
    this.vezRota.livre = 1; andaPerigos(this, dt); for (const a of this.actors) this.stepActor(a, dt);
    for (let i = this.spells.length - 1; i >= 0; i--) { const s = this.spells[i]; this.stepSpell(s, dt); if (s.dead) this.spells.splice(i, 1); }
    for (const [id, until] of this.ccImmune) if (until <= this.time) this.ccImmune.delete(id);
  }

  /* ---------------- diretor da esquadra ---------------- */
  assignRoles(initial) {
    this.roleT = 2.5; const live = this.alive; if (!live.length) return;
    const tgt = this.targets.find(t => t.alive);
    // O mais perto vira agressor; o Guardião sempre pressiona; os outros se espalham em papéis distintos.
    const order = live.slice().sort((a, b) => (a.T.boss ? -1 : 0) - (b.T.boss ? -1 : 0) || (tgt ? Math.hypot(a.x - tgt.x, a.z - tgt.z) - Math.hypot(b.x - tgt.x, b.z - tgt.z) : 0));
    order.forEach((a, i) => {
      let role = live.length === 1 ? 'aggressor' : ROLES[i % ROLES.length];
      if (!a.T.boss && a.hp < a.maxHp * .35 && live.length > 1) role = i % 2 ? 'ranged' : 'controller';
      if (initial || role !== a.role) { a.role = role; a.intent.score = 0; }
    });
  }
  /** Ficha de ataque: no máximo um golpe e uma magia por alvo ao mesmo tempo, com intervalo mínimo no grupo. */
  canAttack(a, kind, tid) {
    if (kind === 'melee' && a.dd && this.time < (a.dd.yieldUntil || 0)) return false; // Mod 437: cedeu a vez no grupo (revezamento)
    const gap = a.T.boss ? a.T.gap : a.T.gap * (this.alive.length > 2 ? 1.25 : 1);
    if (this.time - this.lastAttackAt < gap) return false;
    // Mod 317: fichas por alvo — padrão 1 golpe; espécies podem liberar mais (bandidos: 2 golpes perigosos simultâneos)
    let busy = 0; const cap = kind === 'melee' ? (a.T.meleeTokens || 1) : 1;
    for (const o of this.actors) if (o !== a && o.alive && o.act && o.act.token === kind && o.act.tid === tid && ++busy >= cap) return false;
    if (kind === 'spell') for (const s of this.spells) if (s.owner !== a.id && s.tid === tid && (s.type === 'spiral' || s.type === 'claws') && s.phase !== 'sink' && s.phase !== 'burst') return false;
    return true;
  }

  /* ---------------- ator ---------------- */
  stepActor(a, dt) {
    if (!a.alive) { a.deadT += dt; return; }
    if (a.pendingDeath) { a.vx = a.vz = 0; a.react = null; if (!a.act || !a.act.held) { a.anim = { role: 'block', once: false, speed: .6, rev: a.anim.rev + 1 }; a.act = { type: 'held', held: true, t: 0, dur: 1e9 }; } if (a.act) a.act.t += dt; return; } // Mod 320: morte pendente — presente só para concluir a ultimate, sem decidir nem atacar
    for (const k in a.cds) if ((a.cds[k] -= dt) <= 0) delete a.cds[k];
    a.stamina = Math.min(a.T.stamina, a.stamina + dt * 14); if ((a.poiseT -= dt) <= 0) a.poise = a.T.poise;
    if (a.alert > 0) a.alert -= dt;
    if (a.shield) a.shield.update(this.time);
    if((a.airY>0||a.airV>0)&&!(a.act&&(a.act.type==='leap'||a.act.type==='bpAir'))){a.airV-=(this.time<(a.juggleUntil||0)?8:18)*dt;/* Mod 436: lançado pelo herói cai devagar (janela do combo aéreo) */a.airY=Math.max(0,a.airY+a.airV*dt);if(!a.airY){a.airV=0;a.jumps=0;}a.y=this.feet(a)+a.airY;}
    // Mod 436: lançado pelo herói (combo aéreo) não decide nem reage até tocar o chão — só termina a reação em curso
    if (a.airY > 0 && this.time < (a.juggleUntil || 0) && !a.T.boss) { if (a.act && a.act.type === 'stagger') this.stepAction(a, dt, null); return; }
    const tgt = this.pickTarget(a, dt);
    if (a.T.brain) a.T.brain(this, a, dt, tgt); // MOD 247: cérebro adaptativo opcional por espécie
    if (!a.T.boss && DIRECTED_DEMONS[a.kind]) directDemon(this, a, dt, tgt, null, SKILLS); // Mod 437 (C2): diretor dos Demônios 1–4
    // reações rápidas (defesa, esquiva, contra-selo) agendadas com tempo de reação humano
    { const f = lePerigos(this, a); if (f) { a.react = f; if (a.act) a.act = null, a.guard = false; } }
    if (!a.react && !a.act && tgt) this.perceive(a, tgt);
    if (a.react && (a.react.t -= dt) <= 0) { const r = a.react; a.react = null; if (!a.act || a.act.type === 'move') this.startReaction(a, r, tgt); }
    if (a.act) { this.stepAction(a, dt, tgt); if (!a.alive) return; }
    else if (!(a.kind==='vhazrael' && a.react) && (a.decideT -= dt) <= 0) { a.decideT = a.T.decide[0] + this.rand() * (a.T.decide[1] - a.T.decide[0]); if (a.alert <= 0) this.decide(a, tgt); }
    this.locomote(a, dt, tgt);
  }
  pickTarget(a, dt) {
    if (a.alvo) { const o = this.target(a.alvo); if (o && o.alive) { if (a.targetId !== o.id) { a.targetId = o.id; a.targetT = .6; } return o; } } // Mod 500: mandado para um alvo (a porta da estalagem)
    a.targetT -= dt; let cur = a.targetId && this.target(a.targetId);
    if (cur && a.targetT > 0) return cur;
    let best = null, bs = -Infinity;
    for (const t of this.targets) {
      if (!t.alive || t.so) continue; const d = Math.hypot(t.x - a.x, t.z - a.z); if (d > a.T.sight * (t === cur ? 1.5 : 1)) continue;
      let s = (t.priority || 1) - d * .04 + (a.hitBy === t.id ? .35 : 0);
      if (t === cur) s += .25; // histerese: só troca se o outro alvo for claramente melhor
      for (const o of this.actors) if (o !== a && o.alive && o.targetId === t.id) s -= .06;
      if (s > bs) { bs = s; best = t; }
    }
    if (best && best !== cur) { a.targetId = best.id; a.targetT = 2.5; if (!cur) this.event('alert', { actor: a, target: best.id }); }
    else if (!best) { if (a.targetId) { const last = this.targets.find(t => t.id === a.targetId); if (last) a.lastSeen = { x: last.x, z: last.z }; } a.targetId = null; a.targetT = .5; }
    else a.targetT = .6;
    return best;
  }
  /** Só reage a sinais visíveis: golpe começando perto, magia/projétil vindo. Com chance de errar. */
  perceive(a, t) {
    const d = Math.hypot(t.x - a.x, t.z - a.z), st = this.study(t.id).rates;
    // Mod 315: escudo — vale defender contra golpe começando perto ou magia/projétil vindo; nunca em spam
    const SA = a.T.shieldAI || DEMON1_SHIELD; // Mod 320: cada espécie com escudo decide com a própria regra
    if (a.shield && !a.act && a.shield.canActivate(this.time) && !a.cds.shieldGap && ((t.attacking && d < 4.6) || (t.casting && d < SA.maxGap)) && d > SA.minGap) {
      const k = t.casting ? SA.chanceVsCast : SA.chanceVsMelee * (d < 3.4 ? 1 : .4);
      a.cds.shieldGap = SA.gap || 1.2; if (this.rand() < k * (a.hp < a.maxHp * .5 ? 1.3 : 1)) { a.react = { type: 'shield', t: SA.react + this.rand() * .12 }; return; }
    }
    if (t.attacking && !a.sawAttack && d < 3.4 && !a.cds.guard) {
      a.sawAttack = true;
      const block = a.T.block.chance + Math.min(.22, st.melee * .12), dodge = a.T.dodge.chance;
      const r = this.rand();
      if (r < block && a.stamina > a.T.block.cost) a.react = { type: 'block', t: .14 + this.rand() * .14 };
      else if (r < block + dodge * .6 && !a.cds.dodge) a.react = { type: 'dodge', t: .16 + this.rand() * .16, from: t };
      return;
    }
    if (!t.attacking) a.sawAttack = false;
    for (const f of this.foreign) {
      const key = a.id + ':' + f.id; if (this.seen.has(key)) continue;
      const rx = a.x - f.x, rz = a.z - f.z, along = rx * f.dx + rz * f.dz; if (along <= 0) continue;
      const miss = Math.abs(rx * f.dz - rz * f.dx), tt = along / Math.max(.1, f.speed);
      if (miss > a.T.radius + f.r + .9 || tt > 1.25 || tt < .22) continue;
      if (this.seen.size > 400) this.seen.clear(); this.seen.add(key);
      const counter = this.forceCounter ? 1 : Math.min(.55, a.T.counter.chance * (1 + st.cast * 1.6) * (a.phase2 ? 1.3 : 1));
      const r = this.rand();
      if (!a.cds.counter && along > 3 && r < counter) a.react = { type: 'counter', t: .12 + this.rand() * .1, spell: f };
      else if (!a.cds.dodge && r < counter + a.T.dodge.chance) a.react = { type: 'dodge', t: .1 + this.rand() * .12, from: f, side: true };
      return;
    }
  }
  startReaction(a, r, tgt) {
    if (r.type === 'shield') { if (a.shield && a.shield.activate(this.time)) { this.event('shield', { actor: a }); if (a.intent) { a.intent.mode = 'strafe'; a.intent.side = this.rand() < .5 ? -1 : 1; } } return; } // não imobiliza: segue se reposicionando
    if (r.type === 'foge') { this.begin(a, { type: 'dodge', dur: LEITURA.tempo, speed: LEITURA.dash, anim: 'dash', dx: r.dx, dz: r.dz, iframes: true, face: false, tid: tgt && tgt.id }); if (r.pula) a.airV = LEITURA.impulso; a.lastDash = this.time; this.event('dashStart', { actor: a, tactic: 'foge' }); this.event('leu', { actor: a }); return; }
    if (r.type === 'block') { const gp = a.T.guardPose; this.begin(a, { type: 'block', dur: a.T.block.dur, anim: gp ? gp.role : 'block', animSpeed: gp && gp.speed, animFrom: gp && gp.from, guard: true, tid: tgt && tgt.id }); a.cds.guard = a.T.block.cd; this.event('guard', { actor: a }); }
    else if (r.type === 'dodge') {
      const src = r.from || tgt; if (!src) return; let dx = a.x - src.x, dz = a.z - src.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (r.side || this.rand() < .5) { const s = this.rand() < .5 ? 1 : -1; [dx, dz] = [dz * s, -dx * s]; if (r.side && src.dx !== undefined) { const ps = this.rand() < .5 ? 1 : -1; dx = src.dz * ps; dz = -src.dx * ps; } }
      this.begin(a, { type: 'dodge', dur: a.T.dash.time, anim: 'dash', dx, dz, iframes: true, face: false, chain: a.T.native ? 'native' : undefined, token: a.T.native ? 'melee' : undefined, tid: tgt && tgt.id }); a.cds.dodge = a.T.dodge.cd; a.lastDash = this.time; this.event('dodge', { actor: a });
    } else if (r.type === 'counter' && r.spell && r.spell.alive !== false) {
      this.begin(a, { type: 'counter', dur: a.T.counter.cast + .35, release: a.T.counter.cast, anim: 'cast', spell: r.spell, token: 'spell', tid: tgt && tgt.id });
      a.cds.counter = this.forceCounter ? 1 : a.T.counter.cd; this.event('counterCast', { actor: a });
    }
  }
  decide(a, t) {
    if (!t) { // perdeu o alvo: investiga o último ponto visto, volta ao território e patrulha
      const far = Math.hypot(a.x - a.home.x, a.z - a.home.z) > 2;
      if (a.lastSeen && Math.hypot(a.lastSeen.x - a.x, a.lastSeen.z - a.z) > 1 && Math.hypot(a.lastSeen.x - a.home.x, a.lastSeen.z - a.home.z) < a.T.leash) a.intent = { mode: 'investigate', side: a.intent.side, score: 0 };
      else { a.lastSeen = null; a.intent = { mode: far ? 'home' : 'patrol', side: a.intent.side, score: 0 }; if (!far && !a.patrol) a.patrol = { x: a.home.x + (this.rand() - .5) * 6, z: a.home.z + (this.rand() - .5) * 6 }; }
      return; }
    const d = Math.hypot(t.x - a.x, t.z - a.z), gap = d - t.radius - a.T.radius, st = this.study(t.id).rates, T = a.T, R = a.role;
    if (Math.hypot(t.x - a.home.x, t.z - a.home.z) > T.leash) { a.intent = { mode: 'home', side: a.intent.side, score: 0 }; return; }
    const see = this.los(a.x, a.z, t.x, t.z), opts = [], r = () => (this.rand() - .5) * .16;
    const recovering = !t.attacking && this.time - this.study(t.id).lastAttack < .9, still = Math.hypot(t.vx || 0, t.vz || 0) < 1;
    const justDashed = this.time - this.study(t.id).lastDash < 1.2;
    if (T.leap && see && !a.cds.leap && !a.airY && gap >= T.leap.min && gap <= T.leap.max && this.canAttack(a, 'melee', t.id))
      opts.push(['leap', .5 + ((t.y || 0) - a.y > .6 ? .55 : 0) + (justDashed ? .25 : 0) + (st.dist > 5 ? .15 : 0) + (R === 'aggressor' || R === 'flanker' ? .15 : -.1) + r()]);
    if (gap + T.radius <= T.melee.reach - .15 && !a.cds.melee && this.canAttack(a, 'melee', t.id))
      opts.push(['melee', .85 + (R === 'aggressor' || R === 'flanker' ? .3 : -.1) + (recovering ? .3 : 0) + (t.casting ? .25 : 0) - (t.blocking ? .35 : 0) + r()]);
    if (!T.kit && see && d >= T.claws.min && d <= T.claws.max && !a.cds.claws && !this.ccImmune.has(t.id) && !this.spells.some(s => s.type === 'claws' && s.tid === t.id) && this.canAttack(a, 'spell', t.id))
      opts.push(['claws', .55 + (R === 'controller' ? .4 : 0) + (still ? .2 : 0) + (justDashed ? .3 : 0) - Math.min(.3, st.dash * .5) + (t.blocking ? .2 : 0) + r()]);
    if (!T.kit && see && d >= T.spiral.min && d <= T.spiral.max && !a.cds.spiral && this.canAttack(a, 'spell', t.id))
      opts.push(['spiral', .5 + (R === 'ranged' ? .4 : 0) + (st.dist > 6 ? .2 : 0) + (t.blocking ? .3 : 0) + r()]);
    if (!T.kit && see && d >= T.judgment.min && d <= T.judgment.max && !a.cds.judgment && this.time >= this.judgmentUntil && this.canAttack(a, 'spell', t.id))
      opts.push(['judgment', .42 + (R === 'controller' ? .25 : 0) + (still ? .3 : 0) + (a.phase2 ? .25 : 0) + Math.min(.25, st.block * .4) + r()]);
    // pausa entre magias do mesmo inimigo e teto de poderes grandes ao mesmo tempo na esquadra (nada de spam)
    const bigLive = this.spells.filter(x => SKILLS[x.type] && x.phase !== 'fade' && x.phase !== 'retract'), mine = bigLive.some(x => x.owner === a.id);
    if (T.kit && !a.cds.spellGap && !mine && bigLive.length < (T.maxBig || 2)) for (const id of T.kit) { const S = SKILLS[id], ts = T[id]; if (!S || !ts || a.cds[id] || !(d >= ts.min && d <= ts.max) || !this.canAttack(a, 'spell', t.id)) continue;
      const u = S.score(this, a, t, { d, gap, see, st, still, justDashed, recovering, R }); if (u !== null && u !== undefined) opts.push([id, u + r()]); }
    // golpes nativos com faixa de distância própria (ex.: dash do Iaijutsu do mini-chefe Enemy3): escolha contextual
    const BM = BOSS_MOVES[a.kind];
    if (BM && see && !a.cds.melee && this.canAttack(a, 'melee', t.id)) for (const m of BM) if (m.range && gap >= m.range[0] && gap <= m.range[1] && !a.cds['mv_' + m.id])
      opts.push(['mv:' + m.id, (m.score || .9) + (recovering ? .3 : 0) + (justDashed ? .2 : 0) - (t.blocking ? .2 : 0) + r()]);
    // espécies que interrompem conjuração: avançam com dash e emendam o golpe (sinal visível: o alvo está conjurando)
    if (T.interrupt && t.casting && gap > T.melee.reach && gap < 8 && !a.cds.lunge && this.canAttack(a, 'melee', t.id)) opts.push(['lunge', 1 + r()]);
    if (T.tactics && t) { const vx = t.vx || 0, vz = t.vz || 0, closing = d > 1e-3 ? -((t.x - a.x) * vx + (t.z - a.z) * vz) / d : 0; // >0 alvo vindo; <0 fugindo
      for (const o of T.tactics({ gap, closing, blocking: !!t.blocking, see, reach: T.melee.reach, cds: a.cds, recovering, canAtk: this.canAttack(a, 'melee', t.id) })) opts.push([o[0], o[1] + r()]); }
    const vez = !T.espera || this.canAttack(a, 'melee', t.id) || !!a.cds.melee && a.role === 'aggressor'; a.naEspera = !vez; // Mod 481: Cobrador sem a vez abre a roda
    const [lo, hi] = vez ? a.T.pref || PREF[R] : T.espera;
    let move = gap > hi + .4 ? (R === 'flanker' && gap < 9 ? 'flank' : 'approach') : gap < lo - .5 && (R === 'controller' || R === 'ranged' || !vez) ? 'retreat' : 'strafe';
    if (a.hp < a.maxHp * .25 && !a.T.boss && this.alive.length > 1 && gap < 3.5) move = 'retreat';
    if ((R === 'aggressor' || R === 'flanker' || a.T.boss) && (T.boss || T.espera && vez && !a.cds.melee /* Mod 481: na vez dele, fecha até o alcance em vez de rodear um passo longe */ ? gap + T.radius > T.melee.reach - .15 : gap > T.melee.max) && gap < hi + 3 && !opts.length) move = 'approach';
    opts.push([move, .35 + (move === a.intent.mode ? .15 : 0) + r()]);
    opts.sort((x, y) => y[1] - x[1]); const [pick] = opts[0];
    // Guardião: finta ocasional (começa o golpe, recua e lança a espiral)
    if (pick === 'melee' && a.T.feint && !a.cds[a.T.feint] && this.rand() < .12) { this.begin(a, { type: 'feint', dur: .62, anim: 'attack', token: 'melee', tid: t.id }); return; }
    if (pick === 'lunge') { const l = d || 1; a.cds.lunge = 4; this.begin(a, { type: 'dodge', dur: a.T.dash.time * 1.3, anim: 'dash', dx: (t.x - a.x) / l, dz: (t.z - a.z) / l, face: true, chain: 'melee', token: 'melee', tid: t.id }); this.event('lunge', { actor: a, target: t.id }); return; }
    if (pick.startsWith('mv:')) { const id = pick.slice(3), m = BM.find(x => x.id === id); this.startMelee(a, t, id); a.cds['mv_' + id] = (m.cd || 6) * a.cdMul; return; }
    if (pick === 'dashPursue' || pick === 'dashFlank') { const key = pick === 'dashPursue' ? 'pursue' : 'flank', P = T.dashTactics[key]; let tx = t.x, tz = t.z;
      if (key === 'pursue') { tx += (t.vx || 0) * P.lead; tz += (t.vz || 0) * P.lead; } // mira onde o alvo VAI estar (curto: sem rastreio injusto)
      let dx = tx - a.x, dz = tz - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (key === 'flank') { const sd = this.rand() < .5 ? 1 : -1, c = Math.cos(P.angle * sd), s2 = Math.sin(P.angle * sd); [dx, dz] = [dx * c - dz * s2, dx * s2 + dz * c]; }
      a.cds[key] = P.cd * a.cdMul; a.lastDash = this.time;
      this.begin(a, { type: 'dodge', dur: P.time, anim: 'dash', dx, dz, speed: P.speed, face: key === 'flank', chain: 'native', token: 'melee', tid: t.id, tactic: key });
      this.event('dashStart', { actor: a, tactic: key }); return; }
    if (pick === 'leap') { this.startLeap(a, t); return; }
    if (pick === 'melee') this.startMelee(a, t);
    else if (pick === 'claws') this.startCast(a, t, 'claws');
    else if (pick === 'spiral') this.startCast(a, t, 'spiral');
    else if (pick === 'judgment' || SKILLS[pick]) this.startCast(a, t, pick);
    else { if (move !== a.intent.mode && this.rand() < .3) a.intent.side = -a.intent.side; a.intent.mode = move; a.intent.score = opts[0][1]; }
  }
  begin(a, act) {
    if (a.act && a.act.type === 'block') a.guard = false;
    a.act = { t: 0, ...act }; a.guard = !!act.guard; a.anim = { role: act.anim || 'idle', once: true, speed: act.animSpeed || 1, from: act.animFrom || 0, rev: a.anim.rev + 1 };
    if (act.type === 'dodge' && act.anim === 'dash' && a.T.boss) this.event('dashStart', { actor: a }); // Mod 378: todo dash de chefe tem evento real (vários caminhos de dash eram mudos)
    if (act.token === 'melee' || act.token === 'spell') this.lastAttackAt = this.time;
  }
  startMelee(a, t, forcedMove) {
    if(BOSS_MOVES[a.kind]){
      const pool=BOSS_MOVES[a.kind],near=pool.filter(m=>!m.range&&!((m.minPhase||0)>(a.vzPhase||0))),move=pool.find(m=>m.id===forcedMove)||(a.T.pickMove&&a.T.pickMove(this,a,t,near))||near[(a.meleeCycle||0)%near.length];a.meleeCycle=(a.meleeCycle||0)+1; // Mod 320: espécie pode escolher o golpe (VHAZRAEL: fase, anti-repetição, situação)
      this.begin(a,{type:'melee',dur:move.duration,hits:move.hits,done:0,anim:move.id,token:'melee',tid:t.id,landed:false,move,contacts:new Set(),phase:'windup'});
      a.vx=a.vz=0;if(move.aim && a.kind!=='vhazrael')a.yaw=Math.atan2(t.x-a.x,t.z-a.z); /* Mod 320: estocada trava a direção no alvo ao começar (telegrafada, sem leitura de input depois) */a.cds.melee=move.rate?(move.duration/move.rate+bossGap(a))*a.cdMul:(move.duration+.45)*a.cdMul;this.event('windup',{actor:a,kind:move.id,at:move.open,label:move.label});return;
    }
    if (a.T.native) return this.startNative(a, t, forcedMove);
    const M = a.T.melee, hits = a.phase2 && a.T.boss ? [...M.hits, M.hits[M.hits.length - 1] + .4] : M.hits;
    this.begin(a, { type: 'melee', dur: M.dur + (hits.length - M.hits.length) * .4, hits, done: 0, anim: 'attack', animSpeed: M.animSpeed, token: 'melee', tid: t.id, landed: false });
    a.cds.melee = M.cd * a.cdMul; this.event('windup', { actor: a, kind: 'melee', at: M.windup });
  }
  /** Mod 315: combos de garra nativos. O combo escolhido segue enquanto o alvo continua ao alcance. */
  pickCombo(a, t) {
    const C = a.T.combos, st = this.study(t.id).rates, gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius;
    const recovering = this.time - this.study(t.id).lastAttack < .9;
    let list = C.pressao;
    if (recovering) list = C.castigo; else if (t.blocking || st.block > .3) list = C.rasteira; else if (this.rand() < .38) list = C.giro; else if (gap < .5 && this.rand() < .3) list = C.rasteira;
    return { list, i: 0 };
  }
  startNative(a, t, forced) {
    if (!a.combo || a.combo.i >= a.combo.list.length || forced) { a.combo = forced && a.T.native[forced] ? { list: [forced], i: 0 } : (a.T.pickCombo ? a.T.pickCombo(this, a, t) : this.pickCombo(a, t)); a.combo.key = a.T.seqCombo ? 'nc' + a.id + ':' + (a.comboSerial = (a.comboSerial || 0) + 1) : null; a.combo.hits = 0; }
    const m = a.T.native[a.combo.list[a.combo.i++]] || a.T.native.gancho;
    this.begin(a, { type: 'melee', nm: m, dur: m.dur, hits: m.hits.map(h => h.t), done: 0, anim: m.role, animSpeed: m.speed, animFrom: m.from, token: 'melee', tid: t.id, landed: false, lunged: 0, seqKey: a.combo.key || undefined, seqBase: a.combo.hits || 0 });
    a.combo.hits = (a.combo.hits || 0) + m.hits.length;
    const more = a.combo.i < a.combo.list.length; // Demonio3: a cadeia emenda sem pausa artificial; fechar a cadeia dá a janela do herói
    a.vx = a.vz = 0; a.cds.melee = (m.dur + (a.T.chainGap !== undefined ? (more ? a.T.chainGap : a.T.comboGap * (a.T.espera && this.alive.length > 2 ? 2.4 : 1) /* Mod 481: em grupo, quem fechou a sequência cede a vez */) : .35)) * a.cdMul;
    this.event('windup', { actor: a, kind: m.id, at: m.hits[0].t, label: m.label, move: m });
  }
  /** Salto predatório: chão → 2º salto → dash aéreo para onde o alvo ESTÁ → garra descendente no pouso. */
  startLeap(a, t) {
    const L = a.T.leap; a.cds.leap = L.cd * a.cdMul; a.cds.melee = Math.max(a.cds.melee || 0, .6); a.combo = null;
    this.begin(a, { type: 'leap', dur: L.maxAir + L.recover + .3, anim: L.role, animSpeed: L.speed, animFrom: L.from, token: 'melee', tid: t.id, phase: 'crouch', face: true, iframes: false });
    this.event('leap', { actor: a, target: t.id });
  }
  stepLeap(a, act, t, dt) {
    if (act.aerial) return stepAerial(this, a, act, t, dt); // Mod 444: combo aéreo dos Demônios 2–4
    if (a.T.stepJudgment) return a.T.stepJudgment(this,a,act,t,dt);
    if (act.rise && a.T.stepRise) return a.T.stepRise(this, a, act, t, dt); // missão 20/11: salto ofensivo próprio da espécie (VORGAZHEK)
    const L = a.T.leap;
    if (act.phase === 'crouch') { if (act.t >= L.crouch) { act.phase = 'rise'; a.airV = L.v1; a.jumps = 1; act.air = 0; this.event('jump', { actor: a, n: 1 }); } return; }
    if (act.phase === 'land') { if (act.t >= act.landAt + L.recover) act.t = act.dur; return; }
    act.air += dt; a.airV -= L.gravity * dt;
    if (a.jumps === 1 && act.air >= L.second) { a.airV = L.v2; a.jumps = 2; this.event('jump', { actor: a, n: 2 }); }
    // dash aéreo (não gasta salto): mira na posição ATUAL do alvo, travado à frente
    if (a.jumps === 2 && !act.dashed && act.air >= L.second + .12 && t) { act.dashed = true; act.dashT = L.dash; const dx = t.x - a.x, dz = t.z - a.z, l = Math.hypot(dx, dz) || 1; act.dx = dx / l; act.dz = dz / l; a.yaw = Math.atan2(dx, dz); this.event('airDash', { actor: a }); }
    if (act.dashT > 0) { act.dashT -= dt; const gap = t ? Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius : 9; if (gap > .35) this.move(a, act.dx * L.dashSpeed * dt, act.dz * L.dashSpeed * dt); a.airV = Math.max(a.airV, -1); if (act.dashT <= 0) a.airV = L.fall; }
    else if (t && act.phase === 'rise') { const dx = t.x - a.x, dz = t.z - a.z, l = Math.hypot(dx, dz) || 1, gap = l - t.radius - a.T.radius; if (gap > .6) this.move(a, dx / l * 4.2 * dt, dz / l * 4.2 * dt); }
    a.airY = Math.max(0, a.airY + a.airV * dt);
    const ground = this.feet(a); a.y = ground + a.airY;
    if ((a.airY <= 0 && a.airV < 0) || act.air > L.maxAir) {
      a.airY = 0; a.airV = 0; a.jumps = 0; a.y = ground; act.phase = 'land'; act.landAt = act.t;
      // garra descendente: área curta à frente no pouso
      const S = L.strike; this.event('leapStrike', { actor: a });
      for (const tg of this.enemyTargets()) { if (!clawReaches(a, tg, { arc: S.arc, low: false }, S.r) || !this.los(a.x, a.z, tg.x, tg.z)) continue;
        const res = this.damageTarget(tg.id, S.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: 1.1, combo: 1 }); if (res === 'hit') act.landed = true; this.event('meleeHit', { actor: a, target: tg.id, result: res, n: 1, move: 'salto' }); }
    }
  }
  startCast(a, t, skill) {
    const S = a.T[skill];
    this.begin(a, { type: 'cast', skill, channel: !!S.channel, dur: S.cast + .3, release: S.release, anim: S.anim || (skill === 'judgment' ? 'cast' : skill === 'spiral' ? 'attack2' : 'cast'), token: 'spell', tid: t.id, unstoppable: !!S.unstoppable, armor: !!S.unstoppable });
    a.cds[skill] = S.cd * a.cdMul; if (SKILLS[skill]) a.cds.spellGap = (a.T.spellGap || 2.5) * (a.phase2 ? .8 : 1); if (skill === 'judgment') this.judgmentUntil = this.time + S.prep + S.lock + S.beam + 3;
    this.event('cast', { actor: a, skill, target: t.id });
  }
  stepAction(a, dt, t) {
    const act = a.act, previous=act.t;
    if (a.kind==='vhazrael' && act.move) act.fromPose={x:a.x,y:a.y,z:a.z,yaw:a.yaw};
    act.t += dt * (act.move?.rate || 1); // CLAUDE (P3): golpe de chefe com cadência própria — tudo (janelas, traço, avanço, clipe) anda no tempo do clipe
    if (act.type === 'dodge') { const u = act.t / act.dur, s = (act.speed || a.T.dash.speed) * (NEW_DASH[a.kind] ? 1.45 * Math.pow(1 - Math.min(1, u), 1.4) + .25 : 1 - u * .4); /* Mod 389: dash novo (arranque forte, freio suave) só p/ Bispos e Ganância */ if (a.kind==='vhazrael') {
      const distance=Math.max(0,s)*dt, steps=Math.max(1,Math.ceil(distance/.15));
      for (let i=0;i<steps;i++) {
        const dx=act.dx*distance/steps,dz=act.dz*distance/steps;
        const floor=this.ground(a.x+dx,a.z+dz,a.feetY ?? a.y);
        if (!Number.isFinite(floor) || Math.abs(floor-this.feet(a))>.45 || this.blocked(a.x+dx,a.z+dz)) break;
        this.move(a,dx,dz);
      }
    } else this.move(a, act.dx * s * dt, act.dz * s * dt); }
    if (a.kind==='vhazrael' && act.move?.aim && t && act.t<=act.move.close) {
      const error=wrap(Math.atan2(t.x-a.x,t.z-a.z)-a.yaw);
      const limit=(act.t<act.move.open?5:.45)*dt;
      a.yaw=wrap(a.yaw+Math.max(-limit,Math.min(limit,error)));
    } else if (act.move && a.T.moveAim) a.T.moveAim(this, a, act, t, dt); // preservar mira exclusiva do VORGAZHEK
    else if (act.face !== false && t && (act.type !== 'melee' || act.t < (act.move?.open||a.T.melee.windup) * .65)) this.face(a, t.x, t.z, dt);
    if(act.move){
      const m=act.move;act.phase=act.t<m.open?'windup':act.t<=m.close?'active':'recovery';
      /* Mod 436: aproximação do golpe (motion warping, como o do herói): o chefe que começa o corte longe estica o avanço do
         clipe até ~0,6 m do herói ANTES do 1º golpe (no máx. +2,2 m), em vez de cortar o ar — Bispo 1 abria o Corte Duplo a 2–3,4 m e errava */
      if(act.warpX===undefined){act.warpX=0;if(t&&m.advance>0){const g=Math.hypot(t.x-a.x,t.z-a.z)-(a.radius||.5)-(t.radius||.4);act.warpX=Math.max(0,Math.min(2.2,g-.6-bossTravel(m,m.hits[0])));}}
      const wu=x=>{const u=Math.max(0,Math.min(1,x/Math.max(.1,m.hits[0]-.06)));return u*u*(3-2*u)*act.warpX;};
      let travel=bossTravel(m,act.t)-bossTravel(m,previous)+wu(act.t)-wu(previous);if(t&&travel>0){const room=Math.hypot(t.x-a.x,t.z-a.z)-(a.radius||.5)-(t.radius||.4)-.05;travel=Math.max(0,Math.min(travel,room));} /* Mod 320: avanço longo (Estocada) para no contato, nunca atravessa o alvo */this.move(a,Math.sin(a.yaw)*travel,Math.cos(a.yaw)*travel);a.y=this.ground(a.x,a.z)+bossLift(m,act.t);
      for(let n=0;n<m.hits.length;n++){
        const w=this.hitWindow?.(a,m,n),open=w?w[0]:m.hits[n]-.10,close=w?w[1]:m.hits[n]+.11; // Mod 432 (B3): janela do arco visível da lâmina
        if(previous<=close&&act.t>=open&&!act.contacts.has(n)&&t&&this.los(a.x,a.z,t.x,t.z)&&this.meleeTrace(a,act,t,Math.max(previous,open),Math.min(act.t,close))){
          act.contacts.add(n);const result=this.damageTarget(t.id,Math.round(a.T.melee.dmg*m.damageScale),{kind:'melee',actor:a.id,x:a.x,z:a.z,knock:n<m.hits.length-1?a.T.melee.knock*COMBO_MID_KNOCK:a.T.melee.knock,combo:n+1,attackToken:act,seqKey:act.seqKey,seqN:act.seqKey?(act.seqBase||0)+n+1:undefined}); /* 22/11: TODA janela de combo carrega o token do ataque (o mundo deixa o 2º/3º corte furar a graça de 850 ms do 1º) e só o golpe final empurra forte — antes, só VÉRAXION/Ganância tinham token e o empurrão do 1º corte tirava o herói do alcance dos seguintes */
          if(result==='hit')act.landed=true;this.event('meleeHit',{actor:a,target:t.id,result,n:n+1});
        }
      }
      if (a.kind==='vhazrael') for (let n=0;n<m.hits.length;n++) {
        const w=this.hitWindow?.(a,m,n),end=w?w[1]:m.hits[n]+.11;
        if(previous<=end && act.t>end && !act.contacts.has(n)) this.event('meleeMiss',{actor:a,move:m.id,n:n+1});
      }
      act.done=m.hits.filter(h=>act.t>h+.11).length;
      if(m.after&&!act.after&&act.t>=m.hits.at(-1)&&SKILLS[m.after]){act.after=true;SKILLS[m.after].spawn(this,a,t,{move:m,landed:act.landed});}
    }
    if (act.type === 'leap') { this.stepLeap(a, act, t, dt); }
    if (act.type === 'melee' && act.nm) {
      const m = act.nm, first = m.hits[0].t;
      // avanço curto do startup: só até ficar no alcance (nunca entra no corpo do alvo)
      if (t && act.t < first && act.lunged < m.lunge) { const dx = t.x - a.x, dz = t.z - a.z, l = Math.hypot(dx, dz) || 1, gap = l - t.radius - a.T.radius, want = m.reach - .55;
        if (gap > want) { const step = Math.min(m.lunge - act.lunged, (gap - want), m.lunge / Math.max(.08, first) * dt); this.move(a, dx / l * step, dz / l * step); act.lunged += step; } }
      while (act.done < m.hits.length && act.t >= m.hits[act.done].t) {
        const h = m.hits[act.done++]; if (!t) continue;
        if (clawReaches(a, t, h, m.reach) && this.los(a.x, a.z, t.x, t.z)) {
          const res = this.damageTarget(t.id, h.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: act.done < m.hits.length ? a.T.melee.knock * COMBO_MID_KNOCK : a.T.melee.knock * (m.finisher || !act.seqKey ? 1 : COMBO_MID_KNOCK), combo: act.done, attackToken: act, seqKey: act.seqKey, seqN: act.seqKey ? (act.seqBase || 0) + act.done : undefined, heavy: !!h.heavy, launch: !!h.launch }); // cadeia: só o finalizador empurra forte (o empurrão do 1º golpe tirava o herói do alcance dos seguintes)
          if (res === 'hit') act.landed = true; this.event('meleeHit', { actor: a, target: t.id, result: res, n: act.done, move: m.id });
        } else this.event('meleeMiss', { actor: a, n: act.done, move: m.id });
        if (h.wave && !act.landed) this.spawnClawWave(a, h.wave);
        if (act.done < m.hits.length) this.lastAttackAt = this.time;
      }
    }
    if (act.type === 'melee' && !act.nm) {
      while (!act.move && act.done < act.hits.length && act.t >= act.hits[act.done]) {
        act.done++; if (!t) continue;
        const d = Math.hypot(t.x - a.x, t.z - a.z), fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), dot = d > 1e-4 ? ((t.x - a.x) * fx + (t.z - a.z) * fz) / d : 1;
        // dano só se a lâmina alcança: distância real até a borda do alvo, arco do golpe, altura e linha de visão
        if (d - t.radius <= a.T.melee.reach && dot >= a.T.melee.arc && Math.abs((t.y || 0) - a.y) < 1.3 && this.los(a.x, a.z, t.x, t.z)) {
          const res = this.damageTarget(t.id, a.T.melee.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: act.done < act.hits.length ? a.T.melee.knock * COMBO_MID_KNOCK : a.T.melee.knock, combo: act.done, attackToken: act });
          if (res === 'hit') act.landed = true; this.event('meleeHit', { actor: a, target: t.id, result: res, n: act.done });
        } else this.event('meleeMiss', { actor: a, n: act.done });
        if (act.done < act.hits.length) this.lastAttackAt = this.time;
      }
      // assinatura do Guardião: o último corte que acerta abre as Garras sob o alvo (telegraph curto, ainda dá para fugir)
      const reap = a.T.reap, RS = SKILLS[reap];
      if (a.T.boss && reap && act.landed && act.done === act.hits.length && !act.reap && t && !a.cds[reap] && (RS ? RS.canReap ? RS.canReap(this, a, t) : true : !this.ccImmune.has(t.id) && !this.spells.some(s => s.type === 'claws' && s.tid === t.id))) {
        act.reap = true; a.cds[reap] = a.T[reap].cd * a.cdMul; if (RS) RS.spawn(this, a, t, { reap: true }); else this.spawnClaws(a, t, .6); this.event('reap', { actor: a, target: t.id, skill: reap });
      }
    } else if (act.type === 'cast' && !act.released && act.t >= act.release) {
      act.released = true; if (t) { if (SKILLS[act.skill]) act.spellId = (SKILLS[act.skill].spawn(this, a, t) || {}).id; else this[act.skill === 'claws' ? 'spawnClaws' : act.skill === 'spiral' ? 'spawnSpiral' : 'spawnJudgment'](a, t); }
    } else if (act.type === 'counter' && !act.released && act.t >= act.release) { act.released = true; this.spawnCounter(a, act.spell); }
    else if (act.type === 'feint' && act.t >= act.dur) {
      a.act = null; const away = t ? Math.atan2(a.x - t.x, a.z - t.z) : a.yaw;
      this.begin(a, { type: 'dodge', dur: a.T.dash.time, anim: 'dash', dx: Math.sin(away), dz: Math.cos(away), iframes: true, face: false, then: a.T.feint || 'spiral' }); this.event('feint', { actor: a }); return;
    } else if (act.type === 'phase2' && act.t >= act.dur) this.event('phase2End', { actor: a });
    if (act.t >= act.dur) {
      const then = act.then; a.act = null; a.guard = false; a.decideT = Math.min(a.decideT, act.type === 'melee' ? .25 : .12);
      if (act.unstoppable && this.settleArmor(a)) return;
      if (act.type === 'melee' || act.type === 'cast') a.recover = act.move ? .45 : act.nm ? .22 : .35;
      if (act.nm && t) { // Mod 315: continua o combo se o alvo segue ao alcance; senão recua e conjura (avanço→garras→recuo→magia)
        const gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius;
        const nextM = a.combo && a.T.seqCombo && a.T.native[a.combo.list[a.combo.i]], chainReach = a.T.melee.reach + (nextM ? nextM.lunge * .7 : 0); // Demonio3: o próximo golpe da cadeia tem avanço próprio
        const keepGap = this.lastAttackAt; if (a.T.seqCombo || a.T.combos) this.lastAttackAt = -9; /* Mod 482: o Demônio 1 perdia a sequência inteira porque o próprio golpe contava como 'ataque recente' */ // a própria cadeia não espera o intervalo global entre ataques (só as fichas por alvo valem)
        if (a.combo && a.combo.i < a.combo.list.length && gap <= chainReach && this.canAttack(a, 'melee', t.id)) { a.cds.melee = 0; this.lastAttackAt = -9; this.startNative(a, t); return; }
        this.lastAttackAt = keepGap;
        a.combo = null;
        if (!a.T.seqCombo && !a.cds.dodge && !a.cds.spiral && this.time - a.lastDash > 1.5 && this.rand() < (a.role === 'aggressor' ? .35 : .6)) { const away = Math.atan2(a.x - t.x, a.z - t.z) + (this.rand() - .5) * .8; a.cds.dodge = a.T.dodge.cd; a.lastDash = this.time; this.begin(a, { type: 'dodge', dur: a.T.dash.time, anim: 'dash', dx: Math.sin(away), dz: Math.cos(away), iframes: true, face: false, then: 'spiral' }); this.event('dodge', { actor: a, retreat: true }); return; }
      }
      if (act.parried && a.T.riposte && t && Math.hypot(t.x - a.x, t.z - a.z) - t.radius <= a.T.melee.reach + .8 && this.canAttack(a, 'melee', t.id)) { a.cds.melee = 0; this.startNative(a, t, a.T.riposte); this.event('counterAttack', { actor: a }); }
      else if (then && t && !a.cds[then] && a.T[then]) this.startCast(a, t, then);
      else if (act.chain === 'melee' && t && Math.hypot(t.x - a.x, t.z - a.z) - t.radius <= a.T.melee.reach) { a.cds.melee = 0; this.startMelee(a, t); }
      else if (act.chain === 'native' && (act.tactic || a.T.espera) && t && Math.hypot(t.x - a.x, t.z - a.z) - t.radius <= a.T.melee.reach + .5 && this.canAttack(a, 'melee', t.id)) { a.cds.melee = 0; this.startNative(a, t); } // Demonio3: o dash tático emenda numa cadeia escolhida pelo contexto
      else if (act.chain === 'native' && !a.T.espera /* Mod 481: Cobrador só ataca na sua vez, com sequência inteira */ && t && Math.hypot(t.x - a.x, t.z - a.z) - t.radius <= a.T.melee.reach + .6 && !a.cds.counterHit) { a.cds.counterHit = 2.5; a.cds.melee = 0; this.lastAttackAt = -9; this.startNative(a, t); /* Mod 482: depois da esquiva sai uma sequência escolhida, não sempre o mesmo gancho */ this.event('counterAttack', { actor: a }); }
    }
  }
  /** Intenção de movimento → velocidade, com separação entre aliados, desvio de obstáculos e sem colar no alvo. */
  locomote(a, dt, t) {
    let wx = 0, wz = 0, speed = 0; const act = a.act;
    if (a.recover > 0) a.recover -= dt;
    if (!act || act.type === 'block') {
      const m = a.intent.mode, S = a.T.speed;
      if (t && m !== 'home' && m !== 'hold') {
        const dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, gap = d - t.radius - a.T.radius;
        const [lo, hi] = a.naEspera ? a.T.espera : a.T.pref || PREF[a.role];
        if (m === 'approach') { const want = a.naEspera ? (lo + hi) / 2 : a.role === 'aggressor' || a.role === 'flanker' || a.T.boss ? a.T.melee.max * .7 : (lo + hi) / 2; if (gap > want) { wx = ux; wz = uz; speed = gap > 6 ? S.run : S.walk; } }
        else if (m === 'flank') { const s = a.intent.side, fx = -uz * s, fz = ux * s; wx = ux * .55 + fx * .85; wz = uz * .55 + fz * .85; speed = gap > 5 ? S.run : S.walk; }
        else if (m === 'retreat') { wx = -ux; wz = -uz; speed = S.back; if (gap > hi + 1) a.intent.mode = 'strafe'; }
        else if (m === 'strafe') { const s = a.intent.side, radial = gap > hi ? .5 : gap < lo ? -.5 : 0; wx = -uz * s + ux * radial; wz = ux * s + uz * radial; speed = S.strafe; }
        if (a.recover > 0) speed *= .35;
        if (act && act.type === 'block') speed = Math.min(speed, .6);
        // não entra no corpo do alvo
        const into = wx * ux + wz * uz; if (gap < .12 && into > 0) { wx -= ux * into; wz -= uz * into; }
        this.face(a, t.x, t.z, dt, speed > S.walk + .5 && m !== 'strafe' && m !== 'retreat' ? .6 : 1);
      } else if ((m === 'investigate' && a.lastSeen) || (m === 'patrol' && a.patrol)) { const p = m === 'patrol' ? a.patrol : a.lastSeen, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); if (d > .7) { wx = dx / d; wz = dz / d; speed = S.walk * (m === 'patrol' ? .6 : 1); this.face(a, p.x, p.z, dt); } else if (m === 'patrol') a.patrol = null; else a.lastSeen = null; }
      else if (m === 'home') { const dx = a.home.x - a.x, dz = a.home.z - a.z, d = Math.hypot(dx, dz); if (d > .8) { wx = dx / d; wz = dz / d; speed = S.walk; this.face(a, a.home.x, a.home.z, dt); } else a.intent.mode = 'hold'; }
    }
    // Mod 573: parede no meio → dá a volta por um caminho de verdade, em vez de correr contra ela
    let volta = null;
    if ((!act || act.type === 'block') && a.alert <= 0 && !(a.airY > 0)) {
      const m = a.intent.mode, p = m === 'home' ? a.home : t && m !== 'retreat' ? t : !t && m === 'investigate' ? a.lastSeen : !t && m === 'patrol' ? a.patrol : null;
      if (p) { volta = guia(a, p.x, p.z, p === t ? t.radius + a.T.radius + .3 : .6, dt, this.blocked, this.vezRota, speed > .3);
        if (volta) { wx = volta.x; wz = volta.z; speed = Math.max(speed, t ? (Math.hypot(p.x - a.x, p.z - a.z) > 4 || volta.d > 2 ? a.T.speed.run : a.T.speed.walk) : a.T.speed.walk * .8); if (a.recover > 0) speed *= .35; this.face(a, volta.px, volta.pz, dt); } }
    }
    if (!act && a.airY <= 0 && this.blocked(a.x, a.z)) { const s = foraDaParede(a, this.blocked); if (s) { const k = Math.min(1, 3 * dt / (s.d || 1)); a.x += (s.x - a.x) * k; a.z += (s.z - a.z) * k; a.y = this.feet(a); if (a.rota) a.rota.L = null; } } // empurrado para dentro de uma casa ou cerca: sai pelo lado mais perto
    // separação: ninguém empilha
    let sx = 0, sz = 0;
    if (a.T.espera && t && (!act || act.type === 'block')) { // Mod 481: a roda se abre — cada um procura o seu lado do alvo
      const me = Math.atan2(a.x - t.x, a.z - t.z), abre = Math.min(1.25, TAU / Math.max(2, this.alive.length)); let g = 0;
      for (const o of this.actors) if (o !== a && o.alive && Math.hypot(o.x - t.x, o.z - t.z) < 7) { const df = wrap(me - Math.atan2(o.x - t.x, o.z - t.z)); if (Math.abs(df) < abre) g += (df >= 0 ? 1 : -1) * (1 - Math.abs(df) / abre); }
      if (g) { const s = clamp(g, -1, 1) * a.T.speed.strafe; sx += Math.cos(me) * s; sz -= Math.sin(me) * s; }
    }
    for (const o of this.actors) { if (o === a || !o.alive) continue; const dx = a.x - o.x, dz = a.z - o.z, d = Math.hypot(dx, dz), min = a.T.radius + o.T.radius + .9; if (d < min && d > 1e-4) { const k = (min - d) / min; sx += dx / d * k * 2.2; sz += dz / d * k * 2.2; } }
    let vx = wx * speed + sx, vz = wz * speed + sz;
    if (act && act.type === 'dodge') vx = vz = 0;
    // desvio: se o caminho à frente está bloqueado, tenta ângulos alternados
    const sp = Math.hypot(vx, vz);
    if (sp > .05) {
      const look = volta ? .3 : Math.min(1.1, .35 + sp * .25); let ang = Math.atan2(vx, vz), ok = !this.blocked(a.x + Math.sin(ang) * look, a.z + Math.cos(ang) * look);
      for (let i = 1; !ok && i <= 4; i++) for (const sg of [a.intent.side, -a.intent.side]) { const t2 = ang + sg * i * .45; if (!this.blocked(a.x + Math.sin(t2) * look, a.z + Math.cos(t2) * look)) { ang = t2; ok = true; break; } }
      if (ok) { vx = Math.sin(ang) * sp; vz = Math.cos(ang) * sp; } else { vx = vz = 0; a.intent.side = -a.intent.side; }
    }
    // empurrão recebido
    if (act && act.unstoppable) { a.kx = a.kz = 0; } // empurrões não deslocam um ato incancelável
    if (Math.abs(a.kx) + Math.abs(a.kz) > .01) { vx += a.kx; vz += a.kz; const k = Math.exp(-dt * 7); a.kx *= k; a.kz *= k; }
    const k = 1 - Math.exp(-dt * 10); a.vx += (vx - a.vx) * k; a.vz += (vz - a.vz) * k;
    this.move(a, a.vx * dt, a.vz * dt);
    a.speed = Math.hypot(a.vx, a.vz);
    if (!a.act) {
      const fwd = a.vx * Math.sin(a.yaw) + a.vz * Math.cos(a.yaw), role = a.speed > 2.6 ? 'run' : a.speed > .3 ? 'walk' : 'idle';
      const sp2 = role === 'idle' ? 1 : (fwd < -.2 ? -1 : 1) * clamp(a.speed / (role === 'run' ? a.T.speed.run : a.T.speed.walk), .6, 1.25);
      if (a.anim.role !== role || a.anim.once) a.anim = { role, once: false, speed: sp2, rev: a.anim.rev + 1 }; else a.anim.speed = sp2;
    }
  }
  move(a, dx, dz) {
    const nx = a.x + dx, nz = a.z + dz, ok = (x, z) => !this.blocked(x, z) && !this.targets.some(t => t.alive && Math.hypot(x - t.x, z - t.z) < t.radius + a.T.radius + .05 && Math.hypot(a.x - t.x, a.z - t.z) >= Math.hypot(x - t.x, z - t.z));
    if (ok(nx, a.z)) a.x = nx; if (ok(a.x, nz)) a.z = nz; a.y = this.feet(a)+(a.act?.move?bossLift(a.act.move,a.act.t):(a.airY||0));
  }
  /** Mod 431: chão sob os pés do ator, medido a partir da altura em que ele já está (deque, escada, terraço: o mesmo apoio do herói). */
  feet(a) { const y = this.ground(a.x, a.z, a.feetY ?? a.y); a.feetY = y; return y; }
  face(a, x, z, dt, w = 1) { const want = Math.atan2(x - a.x, z - a.z); a.yaw = wrap(a.yaw + wrap(want - a.yaw) * Math.min(1, dt * a.T.speed.turn * w)); }

  /* ---------------- dano recebido ---------------- */
  /** opts: { x, z (origem), kind: 'melee'|'spell'|'area', knock, crit }. Retorna o dano aplicado. */
  damageActor(id, amount, opts = {}) {
    const a = typeof id === 'string' ? this.actor(id) : id; if (!a || !a.alive || !(amount > 0)) return 0;
    if (opts.by === 'hero' && this.heroDebuff && this.heroDebuff.hero && this.time < this.heroDebuff.hero.until) amount = Math.max(1, Math.round(amount * this.heroDebuff.hero.mul)); // 21/11: mordida da Fera (Bispo 3) — dano do herói ×0,8, uma vez por acerto
    if (this.imune && this.imune(a, opts)) { this.aoBarrar && this.aoBarrar(a); return 0; } // Mod 508: escudo da Ganância na 4ª luta do Coliseu
    if (a.pendingDeath) return 0; // Mod 320: HP já em 0 aguardando a resolução da ultimate
    if (a.act && a.act.iframes) { this.event('evade', { actor: a }); return 0; }
    // Mod 315: escudo hexagonal do Demônio1 — mesma regra do herói (área por tiques, limiar de ruptura com dano integral)
    if (a.shield && a.shield.active) { const ox = (opts.x ?? a.x) - a.x, oz = (opts.z ?? a.z) - a.z, ol = Math.hypot(ox, oz) || 1;
      const r = a.shield.absorb({ dmg: amount / (this.forca || 1), kind: opts.kind || 'melee', source: opts.source ?? opts.by ?? opts.kind, area: opts.kind === 'area', dir: { x: ox / ol, y: .15, z: oz / ol } }, this.time);
      this.event(r.broke ? 'shieldBreak' : 'shieldHit', { actor: a, result: r });
      if (r.passed <= 0) return 0; amount = r.passed * (this.forca || 1); }
    let dmg = amount*(a.act?.move&&a.act.phase==='recovery'?1.15:1);dmg=Math.round(dmg); const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), ox = (opts.x ?? a.x) - a.x, oz = (opts.z ?? a.z) - a.z, ol = Math.hypot(ox, oz) || 1, front = (ox * fx + oz * fz) / ol > .25;
    if (a.guard && front && opts.kind !== 'area') {
      dmg = Math.max(1, Math.round(amount * (1 - a.T.block.reduce))); a.stamina -= a.T.block.cost * Math.max(.5, amount / (this.forca || 1) / 15);
      if (a.stamina <= 0) { a.stamina = 0; this.stagger(a, .9, true); this.event('guardBreak', { actor: a }); } else { if (a.T.riposte && a.act && a.act.type === 'block' && !a.act.parried) { a.act.parried = true; a.act.dur = Math.min(a.act.dur, a.act.t + .2); } this.event('blocked', { actor: a, dmg }); } // Mod 444: aparou → contra-golpe
    }
    a.hp = Math.max(0, a.hp - dmg); if (opts.by) a.hitBy = opts.by;
    if (a.hp === 0 && a.T.rende) { a.hp = 1; if (!a.rendeu) { a.rendeu = true; a.act = null; this.paused = true; this.event('rendeu', { actor: a }); } return dmg; } // Mod 549: duelo não mata, a Mestra se rende
    const unstoppable = !!(a.act && a.act.unstoppable);
    if (opts.knock && !a.T.boss && !unstoppable) { a.kx -= ox / ol * opts.knock * 4; a.kz -= oz / ol * opts.knock * 4; }
    // Mod 320: vida zerada com a ULTIMATE do próprio chefe em curso → morte pendente (barra em 0, sem recompensa, sem novos ataques)
    if (a.hp === 0 && a.T.holdDeath && a.T.holdDeath(this, a)) { a.pendingDeath = true; a.deathDue = false; a.guard = false; this.event('deathPending', { actor: a }); return dmg; }
    // vida zerada durante um ato incancelável: o golpe termina primeiro, a morte vem no fim do ato (uma vez só)
    if (a.hp === 0 && unstoppable) { a.hp = 1; if (!a.deathDue) { a.deathDue = true; this.event('deathDeferred', { actor: a }); } return dmg; }

    if (a.hp === 0) { this.kill(a); return dmg; }
    if (a.T.boss && !a.phase2 && a.hp <= a.maxHp * a.T.phase2 && unstoppable) { a.phase2Due = true; return dmg; }
    if (a.T.boss && !a.phase2 && a.hp <= a.maxHp * a.T.phase2) { a.phase2 = true; a.cdMul = a.T.furyCd || .75; a.act = null; this.begin(a, { type: 'phase2', dur: 1.15, anim: 'block', armor: true }); this.event('phase2', { actor: a }); return dmg; }
    const peso = dmg / (this.forca || 1); a.poise -= peso; a.poiseT = 3; // Mod 501: postura, escudo e guarda contam na força do ato; sem isso o fim do jogo viraria só cambaleio
    const armored = a.act && (a.act.armor || (a.T.boss && a.act.type === 'melee' && (a.act.move?a.act.phase==='active':a.act.done>0)));
    if (!armored && !a.guard && (a.poise <= 0 || (!a.T.boss && peso >= (a.T.flinch || 8)))) { if (a.poise <= 0) a.poise = a.T.poise; this.stagger(a, a.T.boss ? .22 : .3, false); }
    return dmg;
  }
  /** MOD 249 — fim de um ato incancelável: a morte adiada acontece agora (uma vez); a transição de fúria adiada também. */
  settleArmor(a) {
    if (a.deathDue) { a.deathDue = false; a.hp = 0; this.kill(a); return true; }
    if (a.phase2Due) { a.phase2Due = false; a.phase2 = true; a.cdMul = a.T.furyCd || .75; this.begin(a, { type: 'phase2', dur: 1.15, anim: 'block', armor: true }); this.event('phase2', { actor: a }); return true; }
    return false;
  }
  stagger(a, dur, broken) {
    // MOD 249: superarmadura absoluta (ex.: Ruptura do Trono) — nenhuma reação interrompe o ato
    if (a.act && a.act.unstoppable) { this.event('superArmor', { actor: a }); return; }
    // golpe que ainda não soltou é interrompido; magia já lançada segue o curso dela
    if (a.act && a.act.type === 'cast' && a.act.released && !a.act.channel) return;
    // Missão 19/11: armadura de cambaleio (espécies com T.staggerArmor) — depois de cambalear, não cambaleia de novo por
    // alguns segundos (só a quebra de guarda passa): o chefe não fica preso em cadeia de reações e volta a lutar.
    if (!broken && this.time < (a.staggerArmorUntil || 0)) { this.event('poiseHold', { actor: a }); return; }
    // Mod 433 (B4): todo inimigo — 4 cambaleios em 2,5 s dão 1,4 s de armadura de cambaleio (sai da cadeia e revida; quebra de guarda ainda passa)
    if (!broken && !(a.airY > 0 && this.time < (a.juggleUntil || 0))) { a.stgN = this.time - (a.stgT ?? -9) < 2.5 ? (a.stgN || 0) + 1 : 1; a.stgT = this.time; if (a.stgN >= 4) { a.stgN = 0; a.staggerArmorUntil = Math.max(a.staggerArmorUntil || 0, this.time + dur + 1.4); } }
    a.act = null; a.guard = false; this.begin(a, { type: 'stagger', dur, anim: broken ? 'block' : 'hit', face: false }); a.cds.melee = Math.max(a.cds.melee || 0, .6);
    if (a.T.staggerArmor) a.staggerArmorUntil = this.time + dur + a.T.staggerArmor;
  }
  kill(a) {
    a.alive = false; a.act = null; a.guard = false; a.vx = a.vz = 0; a.anim = { role: 'death', once: true, speed: 1, rev: a.anim.rev + 1 };
    for (const s of this.spells) if (s.owner === a.id && s.type === 'claws' && s.held) this.release(s, false);
    this.event('death', { actor: a }); this.assignRoles(false);
  }
  /** Dano em área (herói): atinge todos na área, uma vez cada, com queda por distância opcional. */
  areaDamage(x, z, r, amount, opts = {}) {
    let n = 0;
    for (const a of this.actors) { if (!a.alive) continue; const d = Math.hypot(a.x - x, a.z - z) - a.T.radius; if (d > r) continue; const k = opts.falloff ? 1 - .5 * clamp(d / r, 0, 1) : 1; if (this.damageActor(a, Math.round(amount * k), { ...opts, x, z, kind: opts.kind || 'area' }) > 0) n++; }
    return n;
  }

  /* ---------------- poderes ---------------- */
  lead(t, k) { return { x: t.x + clamp((t.vx || 0) * k, -3, 3), z: t.z + clamp((t.vz || 0) * k, -3, 3) }; }
  spawnClaws(a, t, telegraph) {
    const S = a.T.claws, p = this.lead(t, S.lead), hands = [];
    for (let i = 0; i < S.hands; i++) { const ang = i / S.hands * TAU + this.rand() * .5, dist = S.r * (.62 + this.rand() * .3); hands.push({ a: ang, d: dist, delay: this.rand() * .18 + (i % 2) * .06, s: .85 + this.rand() * .35, curl: this.rand() }); }
    const s = { id: this.nextId++, type: 'claws', owner: a.id, kind: a.kind, T: { ...S, telegraph: telegraph || S.telegraph }, tid: t.id, x: p.x, z: p.z, y: this.ground(p.x, p.z), r: S.r, hands, t: 0, phase: 'telegraph', held: null, lashed: new Set() };
    this.spells.push(s); this.event('claws', { spell: s, actor: a }); return s;
  }
  spawnSpiral(a, t) {
    const S = a.T.spiral, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    const s = { id: this.nextId++, type: 'spiral', owner: a.id, kind: a.kind, T: S, tid: t.id, x: a.x + fx * (a.T.radius + .55), y: a.y + a.T.height * .62, z: a.z + fz * (a.T.radius + .55), dx: fx, dz: fz, speed: S.speed, r: S.r, power: S.dmg, traveled: 0, t: 0, phase: 'fly', spin: 0 };
    this.spells.push(s); this.event('spiral', { spell: s, actor: a }); return s;
  }
  spawnJudgment(a, t) {
    const S = a.T.judgment, p = this.lead(t, S.lead);
    const s = { id: this.nextId++, type: 'judgment', owner: a.id, kind: a.kind, T: S, tid: t.id, mx: p.x, mz: p.z, my: this.ground(p.x, p.z), r: S.r, t: 0, phase: 'prep',
      ox: a.x, oy: a.y + a.T.height + .9, oz: a.z, from: { x: a.x, y: a.y + a.T.height + .9, z: a.z }, beamY: 0, hits: [] };
    this.spells.push(s); this.event('judgment', { spell: s, actor: a }); return s;
  }
  spawnCounter(a, f) {
    const S = a.T.counter, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    const s = { id: this.nextId++, type: 'counter', owner: a.id, kind: a.kind, T: S, x: a.x + fx * .7, y: a.y + a.T.height * .62, z: a.z + fz * .7, dx: fx, dz: fz, speed: S.speed, r: S.r, power: S.power, t: 0, phase: 'fly', against: f, tid: null };
    this.spells.push(s); this.event('counter', { spell: s, actor: a }); return s;
  }
  enemyTargets() { return this.targets.filter(t => t.alive); }
  spawnClawWave(a, spec) {
    const e = makeEnergy(spec, { x: a.x + Math.sin(a.yaw) * .5, y: a.y + a.T.height * .5, z: a.z + Math.cos(a.yaw) * .5 }, a.yaw, 0);
    const s = Object.assign(e, { id: this.nextId++, type: 'clawwave', owner: a.id, t: 0, phase: 'fly', dmg: spec.dmg, hitIds: new Set() });
    this.spells.push(s); this.event('clawWave', { spell: s, actor: a }); return s;
  }
  stepClawWave(s, dt) {
    const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
    if (this.blocked(s.x + fx * (s.travel + .3), s.z + fz * (s.travel + .3))) { s.done = true; s.blockedAt = s.travel; }
    for (const t of this.enemyTargets()) { if (s.done || s.hitIds.has(t.id)) continue;
      if (energyStep(s, 0, t, { blocked: (p, q) => !this.los(p.x, p.z, q.x, q.z) })) { s.hitIds.add(t.id); this.damageTarget(t.id, s.dmg, { kind: 'melee', spell: s.id, actor: s.owner, x: s.x, z: s.z, knock: .5 }); this.event('clawWaveHit', { spell: s, target: t.id }); } }
    energyStep(s, dt, null); if (s.done) { s.phase = 'gone'; s.dead = true; }
  }
  stepSpell(s, dt) {
    s.t += dt;
    if (s.type === 'clawwave') return this.stepClawWave(s, dt);
    if (SKILLS[s.type]) return SKILLS[s.type].step(this, s, dt);
    if (s.type === 'claws') return this.stepClaws(s, dt);
    if (s.type === 'judgment') return this.stepJudgment(s, dt);
    return this.stepBolt(s, dt);
  }
  stepClaws(s, dt) {
    const T = s.T;
    if (s.phase === 'telegraph' && s.t >= T.telegraph) { s.phase = 'rise'; s.t -= T.telegraph; this.event('clawsRise', { spell: s }); }
    if (s.phase === 'rise' && s.t >= T.rise) {
      s.t -= T.rise;
      // fecham as mãos: quem está dentro e não esquivou é preso (um só); os demais levam o arranhão
      const inside = this.enemyTargets().filter(t => Math.hypot(t.x - s.x, t.z - s.z) <= s.r + t.radius * .5).sort((a, b) => (a.id === s.tid ? -1 : 0) - (b.id === s.tid ? -1 : 0));
      for (const t of inside) {
        if (t.iframes) { this.event('evaded', { spell: s, target: t.id }); continue; }
        const busy = this.spells.some(o => o !== s && o.type === 'claws' && o.held && o.held.id === t.id);
        if (!s.held && !busy && !this.ccImmune.has(t.id)) {
          const res = this.damageTarget(t.id, T.grabDmg, { kind: 'claws', spell: s.id, x: s.x, z: s.z, hold: true });
          if (res === 'hit' || res === 'blocked') { s.held = { id: t.id, t: 0, dur: T.hold * (1 - clamp(t.ccResist || 0, 0, .8)), ax: t.x + (s.x - t.x) * .35, az: t.z + (s.z - t.z) * .35 }; this.event('grab', { spell: s, target: t.id, dur: s.held.dur }); }
        } else if (!s.lashed.has(t.id)) { s.lashed.add(t.id); this.damageTarget(t.id, T.lash, { kind: 'claws', spell: s.id, x: s.x, z: s.z }); }
      }
      s.phase = s.held ? 'grab' : 'lash';
    }
    if (s.phase === 'grab') { s.held.t += dt; if (!this.target(s.held.id)) this.release(s, false); else if (s.held.t >= s.held.dur) this.release(s, true); }
    else if (s.phase === 'lash') {
      for (const t of this.enemyTargets()) if (!t.iframes && !s.lashed.has(t.id) && Math.hypot(t.x - s.x, t.z - s.z) <= s.r * .95) { s.lashed.add(t.id); this.damageTarget(t.id, T.lash, { kind: 'claws', spell: s.id, x: s.x, z: s.z }); }
      if (s.t >= T.lashT) { s.phase = 'sink'; s.t = 0; }
    } else if (s.phase === 'sink' && s.t >= T.sink) s.dead = true;
  }
  release(s, finish) {
    if (!s.held) return; const id = s.held.id;
    if (finish) this.damageTarget(id, s.T.endDmg, { kind: 'claws', spell: s.id, x: s.x, z: s.z });
    this.ccImmune.set(id, this.time + E1.ccImmune); this.event('release', { spell: s, target: id, escaped: !finish });
    s.held = null; s.phase = 'sink'; s.t = 0;
  }
  /** Dash no tempo certo solta das garras (depois de 0,3 s preso). Retorna true se escapou. */
  breakFree(targetId) {
    const s = this.spells.find(o => (o.type === 'claws' || o.grab) && o.held && o.held.id === targetId);
    if (!s || s.held.t < E1.escapeAfter) return false; this.release(s, false); return true;
  }
  heldBy(targetId) { const s = this.spells.find(o => (o.type === 'claws' || o.grab) && o.held && o.held.id === targetId); return s ? s.held : null; }
  stepJudgment(s, dt) {
    const T = s.T, t = this.target(s.tid);
    if (s.phase === 'prep') {
      // a marca acompanha a previsão só na preparação, com velocidade limitada; depois trava para dar esquiva
      if (t) { const p = this.lead(t, T.lead), dx = p.x - s.mx, dz = p.z - s.mz, d = Math.hypot(dx, dz), m = Math.min(d, T.chase * dt); if (d > 1e-4) { s.mx += dx / d * m; s.mz += dz / d * m; } s.my = this.ground(s.mx, s.mz); }
      const k = smooth(s.t / T.prep); s.ox = s.from.x + (s.mx - s.from.x) * k; s.oz = s.from.z + (s.mz - s.from.z) * k; s.oy = s.from.y + (s.my + 7.2 - s.from.y) * k;
      if (s.t >= T.prep) { s.phase = 'lock'; s.t -= T.prep; this.event('judgmentLock', { spell: s }); }
    } else if (s.phase === 'lock' && s.t >= T.lock) { s.phase = 'beam'; s.t -= T.lock; this.event('judgmentBeam', { spell: s }); }
    else if (s.phase === 'beam') {
      s.beamY = s.oy + (s.my - s.oy) * smooth(s.t / T.beam);
      if (s.t >= T.beam) {
        s.phase = 'blast'; s.t -= T.beam;
        for (const t2 of this.enemyTargets()) {
          const d = Math.hypot(t2.x - s.mx, t2.z - s.mz) - t2.radius * .5; if (d > s.r) continue;
          if (t2.iframes) { this.event('evaded', { spell: s, target: t2.id }); continue; }
          const dmg = Math.round(T.edge + (T.dmg - T.edge) * (1 - clamp(d / s.r, 0, 1)));
          s.hits.push(t2.id); this.damageTarget(t2.id, dmg, { kind: 'judgment', spell: s.id, x: s.mx, z: s.mz, knock: 1.2 });
        }
        this.event('judgmentBlast', { spell: s });
      }
    } else if (s.phase === 'blast' && s.t >= .35) { s.phase = 'fade'; s.t = 0; }
    else if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  }
  /** Espiral e Contra-selo: viajam de verdade, colidem com alvos, obstáculos e terreno. */
  stepBolt(s, dt) {
    if (s.phase === 'burst') { if (s.t >= (s.T.burst || .55)) s.dead = true; return; }
    if (s.type === 'spiral') {
      const t = this.target(s.tid);
      if (t && s.t < s.T.steerT) { // correção curta no começo, nunca perseguição impossível
        const want = Math.atan2(t.x - s.x, t.z - s.z), cur = Math.atan2(s.dx, s.dz), turn = clamp(wrap(want - cur), -s.T.steer * dt, s.T.steer * dt);
        s.dx = Math.sin(cur + turn); s.dz = Math.cos(cur + turn);
      }
    } else if (s.type === 'counter') {
      const f = s.against; if (f && f.alive !== false && s.homing !== false) { const want = Math.atan2(f.x - s.x, f.z - s.z), cur = Math.atan2(s.dx, s.dz), turn = clamp(wrap(want - cur), -6 * dt, 6 * dt); s.dx = Math.sin(cur + turn); s.dz = Math.cos(cur + turn); }
      if (s.t >= s.T.life) { this.burst(s, 'fizzle'); return; }
    }
    s.spin += dt * (s.type === 'spiral' ? 9 : 14);
    const ax = s.x, az = s.z, stp = s.speed * dt, bx = ax + s.dx * stp, bz = az + s.dz * stp;
    // Corta o quadro na primeira parede, mas ainda acerta um alvo que está ANTES dela.
    // Só o ponto final deixa um tiro rápido pular uma parede fina e ferir quem está atrás.
    // wallBlocked é a consulta exata; blocked pode continuar no cache de 25 cm da locomoção.
    const wallFraction = projectileWallFraction(ax, az, bx, bz, this.wallBlocked);
    const moveFraction = wallFraction === null ? 1 : wallFraction;
    const ex = (bx - ax) * moveFraction, ez = (bz - az) * moveFraction;
    s.x = ax + ex; s.z = az + ez; s.traveled += (stp || 0) * moveFraction;
    const g = this.ground(s.x, s.z); if (s.y < g + .5) s.y += (g + .5 - s.y) * Math.min(1, dt * 6);
    // varredura contra cada alvo (cápsula vertical) no plano: um impacto autoritativo, nunca um por fita visual
    const fullDx = bx - ax, fullDz = bz - az, fullLengthSq = fullDx * fullDx + fullDz * fullDz || 1;
    for (const t of (s.type === 'counter' && !s.won ? [] : this.enemyTargets())) {
      const u = clamp(((t.x - ax) * fullDx + (t.z - az) * fullDz) / fullLengthSq, 0, 1);
      if (wallFraction !== null && u > wallFraction) continue;
      const cx = ax + fullDx * u, cz = az + fullDz * u;
      if (Math.hypot(t.x - cx, t.z - cz) > t.radius + s.r || s.y < (t.y || 0) - .2 || s.y > (t.y || 0) + (t.height || 1.8) + s.r) continue;
      if (t.iframes) { if (!s.evaded) { s.evaded = true; this.event('evaded', { spell: s, target: t.id }); } continue; }
      s.x = cx; s.z = cz;
      const res = this.damageTarget(t.id, Math.round(s.power), { kind: s.type, spell: s.id, x: ax, z: az, knock: s.T.knock || .8, guardBreak: s.type === 'spiral' });
      this.burst(s, 'hit', t.id, res); return;
    }
    if (wallFraction !== null || s.y < g - .1) { this.burst(s, 'wall'); return; }
    if (s.type === 'spiral' && s.traveled >= s.T.range) this.burst(s, 'fizzle');
  }
  burst(s, why, tid, res) { s.phase = 'burst'; s.t = 0; s.why = why; this.event('burst', { spell: s, why, target: tid, result: res }); }
  /** Magia × magia: espiral ou contra-selo contra magias externas (do herói/aliado). Potência decide quem vence. */
  clashes(dt) {
    for (const s of this.spells) {
      if (s.phase !== 'fly' || (s.type !== 'spiral' && s.type !== 'counter' && !(SKILLS[s.type] && SKILLS[s.type].clash))) continue;
      for (const f of this.foreign) {
        if (f.alive === false || !(f.power > 0)) continue;
        const tol = (s.speed + (f.speed || 0)) * dt * .5, d = Math.hypot(f.x - s.x, (f.y ?? s.y) - s.y, f.z - s.z);
        if (d > s.r + (f.r || .4) + tol) continue;
        const diff = s.power - f.power, x = (s.x + f.x) / 2, y = (s.y + (f.y ?? s.y)) / 2, z = (s.z + f.z) / 2;
        if (Math.abs(diff) <= 4) { f.alive = false; f.kill && f.kill(); this.burst(s, 'clash'); this.event('clash', { x, y, z, outcome: 'neutral', spell: s, foreign: f.id }); }
        else if (diff > 0) { f.alive = false; f.kill && f.kill(); s.power = diff; if (s.type === 'counter') { s.won = true; s.homing = false; s.t = Math.min(s.t, s.T.life - .8); } this.event('clash', { x, y, z, outcome: 'enemy', spell: s, foreign: f.id }); }
        else { f.power = -diff; f.weaken && f.weaken(s.power); this.burst(s, 'clash'); this.event('clash', { x, y, z, outcome: 'foreign', spell: s, foreign: f.id }); }
        break;
      }
    }
  }
  /** Estado resumido (laboratório, testes e HUD). */
  snapshot() {
    return { time: +this.time.toFixed(3), perigos: (this.perigos || []).map(p => ({ poder: p.poder, em: +p.em.toFixed(2), viram: p.viram.size, fogem: p.fogem })), actors: this.actors.map(a => ({ id: a.id, kind: a.kind, role: a.role, hp: a.hp, alive: a.alive, react: a.react && a.react.type, x: +a.x.toFixed(2), z: +a.z.toFixed(2), act: a.act && (a.act.skill || a.act.type), intent: a.intent.mode, target: a.targetId, phase2: a.phase2 })),
      spells: this.spells.map(s => ({ id: s.id, type: s.type, phase: s.phase, owner: s.owner, held: s.held ? s.held.id : null, age: s.age !== undefined ? +s.age.toFixed(2) : undefined, t: +(s.t || 0).toFixed(2) })) };
  }
}
