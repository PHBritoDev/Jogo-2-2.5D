/**
 * MOD 424 — DIRETOR DE BATALHA DOS CHEFES (os 4 Bispos e a Ganância). Lógica pura, passo fixo do motor da esquadra.
 *
 * Pedido do criador (12/12/2026): "batalha épica, nada genérico": atacar mais rápido, combos mais longos, spam de dash e
 * de pulo, ler quando o herói RECUA (vários dashes para cima dele) e quando ele AVANÇA demais (dashes para trás atacando),
 * tecer ataque + poder (combo de espada → recua → poder → volta → combo de novo), nada de "deu 2 golpes e recuou",
 * nada de "usou uma habilidade e ficou parado", e escudo em sequência quando o herói ataca ou usa poder demais.
 *
 * Referências estudadas (princípios, nada copiado):
 *  • Vergil (DMC5): sequências rápidas e teleporte para trás/do lado do jogador; na metade da vida tudo acelera.
 *  • Death's Gambit / Souls: castigar quem recua depois de cada combo; ler o espaço, não o botão (nada de ler input
 *    futuro: só o que o herói FEZ — velocidade, golpe começando, magia saindo, dano recebido).
 *  • DOOM (2016) / Spider-Man: fichas de ataque — o motor já tem; o diretor só libera a cadeia do PRÓPRIO chefe.
 *  • Genshin/Wuthering Waves: chefe com repertório misto (golpes + técnicas) em ritmo contínuo, janelas curtas e legíveis.
 *
 * O diretor envolve o cérebro de cada espécie (withDirector). O cérebro próprio continua decidindo primeiro (identidade
 * de cada Bispo); o diretor só (1) percebe o estilo do herói, (2) liga o escudo em sequência sob pressão, (3) encadeia
 * golpes sem pausa morta, (4) lê recuo/avanço com cadeias de dash, (5) tece golpe → recuo → poder → volta e (6) nunca
 * deixa o chefe parado mais que um instante.
 */
import { registerSkill } from './enemy1-squad3d.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export const BD = Object.freeze({
  /** cadeia de dash do diretor: passos curtos, quase colados (spam legível: ≥ 0,2 s início a início) */
  dash: Object.freeze({ time: .17, speed: 17, minStart: .2, budget: 9, window: 3 }),
  /** golpes encadeados antes do "rompe" (recuo/poder/salto): 3–4 na fase 0, até 7 na fúria */
  string: Object.freeze({ base: 3, perPhase: 1, extra: 1, reach: 1.25 }),
  /** leitura do herói */
  read: Object.freeze({ retreat: -1.15, push: 1.35, hold: .22, pressDecay: 2.6 }),
  chase: Object.freeze({ gap: [1.2, 14], cd: .7 }),
  kite: Object.freeze({ gap: 2.8, cd: 1.1 }),
  evade: Object.freeze({ cd: 1.15, chance: .5 }),
  /** escudo em sequência: pressão (golpes/magias/acertos recentes) derruba a recarga até o piso */
  shield: Object.freeze({ press: 1.25, cdMin: 1.35, durMax: 1.8, react: .05 }),
  /** poderes do diretor: intervalo mínimo por fase e janela de distância padrão */
  power: Object.freeze({ every: [3.6, 2.7, 1.9, 1.3], chanceAfterString: [.4, .55, .7, .85], clock: [10, 6.5, 4, 2.6], open: [.3, .45, .65, .8] }),
  /** salto/investida aérea como parte da perseguição */
  leap: Object.freeze({ cd: 5.5, chance: .32 }),
  /** tempo parado tolerado antes de o diretor agir (o cérebro da espécie tem a primeira chance) */
  idle: Object.freeze({ react: .04, fill: [.2, .16, .1, .06], handoff: .4 }),
  furyCd: [1, .8, .6, .45]
});

export const DIRECTED = Object.freeze({ vhazrael: 1, vorgazhek: 1, zarkhael: 1, veraxion: 1, greedA: 1, greedB: 1 });
/** Poderes por espécie: [{ id, gap:[lo,hi], cd, minPhase?, weight?, ok?(sq,a,t), start(sq,a,t) }] */
export const BOSS_POWERS = {};
/**
 * Mod 424 — PODERES AUTORAIS DO KIT CLÁSSICO de volta (o "treino dos Bispos" de 19/11 era temporário, pedido do criador).
 * VORGAZHEK: Vórtices do Pacto Escarlate (s1), Domínio das Lâminas Endividadas (s3), Eclipse da Dívida (sw).
 * ZAR'KHAEL: Hidra do Juízo (s1), Chamas Negras (s2), Sentença Omnidirecional (sw).
 * VÉRAXION: Quatro Sentenças do Abismo (s1), Quatro Vórtices do Juízo Azul (s2).
 * Os módulos desses poderes vivem no jogo (mundo-3d-prototype.js); aqui só entram no ritmo do diretor. O chefe arma o
 * gesto (cast 'bdKit') e, na soltura, `sq.kitBridge.fire` chama o poder original. Sem ponte (testes puros) nada nasce.
 * As ultimates (Juízo da Espada Cósmica, Seis Selos, Devorador Lunar) saem nos limiares de vida do próprio jogo.
 */
export const KIT_CAST = Object.freeze({ cast: .8, release: .5, cd: 0, anim: 'cast' });
export const KIT_POWERS = Object.freeze({
  vorgazhek: [['s1', [1.5, 20], 16, 1.5], ['s3', [2, 24], 22, 1.3], ['sw', [3, 25], 20, 1.4]],
  zarkhael: [['s1', [5, 23], 24, 1.4], ['s2', [4, 27], 32, 1.2], ['sw', [3, 22], 22, 1.4]],
  veraxion: [['s1', [1.5, 22], 16, 1.5], ['s2', [1.5, 22], 24, 1.3]]
});
registerSkill('bdKit', { spawn(sq, a) { const id = a.bdKitId; a.bdKitId = null; if (id && sq.kitBridge) sq.kitBridge.fire(sq, a, id); return null; }, step() {} });
export function kitStart(sq, a, t, id) {
  const K = sq.kitBridge; if (!K || !K.ready(sq, a, id)) return false;
  if (!a.T.bdKit) a.T = { ...a.T, bdKit: KIT_CAST };
  delete a.cds.bdKit; delete a.cds.spellGap; a.bdKitId = id; sq.startCast(a, t, 'bdKit'); if (a.act) a.act.goal = 'kit:' + id;
  return !!a.act;
}
export const kitPowersOf = kind => (KIT_POWERS[kind] || []).map(([id, gap, cd, weight]) => ({ id: 'kit_' + id, kit: id, gap, cd, weight, start: (sq, a, t) => kitStart(sq, a, t, id) }));
export function registerBossPowers(kind, list) { BOSS_POWERS[kind] = [...list, ...kitPowersOf(kind)]; return BOSS_POWERS[kind]; }

export const bdPhase = a => { const k = a.hp / Math.max(1, a.maxHp); return k > .7 ? 0 : k > .4 ? 1 : k > .15 ? 2 : 3; };
const gapOf = (a, t) => Math.hypot(t.x - a.x, t.z - a.z) - (t.radius || .4) - (a.T.radius || .5);
const speciesChain = a => !!(a.vgChain || a.zkChain || a.vxChain || a.vzChain || (a.gkChain && a.act));
/** Ritmo por espécie (Mod 445): os mini-chefes usam o mesmo diretor num compasso abaixo do dos Bispos. */
const TUNE0 = Object.freeze({ string: 0, power: 1, dash: BD.dash.budget, evade: 1, shield: 1, leap: 0 });
export const tuneOf = a => a.T.bdTune ? { ...TUNE0, ...a.T.bdTune } : TUNE0;
const TAC_TIMERS = ['vgTacT', 'zkTacT', 'vxTacT', 'gkTacT', 'vzTacT'];

function init(a) {
  if (a.bd) return a.bd;
  const tune = tuneOf(a);
  a.bd = { tune, press: 0, retreat: 0, push: 0, idle: 0, prev: null, prevType: null, str: 0, strMax: 3 + tune.string, lastHp: a.hp, hurtAt: -9, sawAtk: false, sawCast: false,
    chain: null, plan: [], dashAt: [], lastDash: -9, powT: 1.2, lastPower: 0, handed: false,
    stats: { dash: 0, chains: 0, chase: 0, kite: 0, evade: 0, shield: 0, power: 0, string: 0, maxString: 0, leap: 0, fills: 0, minDashGap: 9, powers: {} } };
  return a.bd;
}

/** Percepção: o que o herói FEZ (nunca o comando futuro). */
function perceive(sq, a, t, dt, B) {
  const R = BD.read, k = Math.exp(-dt / R.pressDecay), d = Math.hypot(t.x - a.x, t.z - a.z) || 1;
  B.press *= k;
  if (t.attacking && !B.sawAtk && d < 5.2) B.press += 1;
  if (t.casting && !B.sawCast) B.press += 1.25;
  B.sawAtk = !!t.attacking; B.sawCast = !!t.casting;
  if (a.hp < B.lastHp) { B.press += Math.min(1.2, .35 + (B.lastHp - a.hp) / 40); B.hurtAt = sq.time; }
  B.lastHp = a.hp;
  const toward = -((t.vx || 0) * (t.x - a.x) + (t.vz || 0) * (t.z - a.z)) / d; B.toward = toward;
  B.retreat = toward < R.retreat ? B.retreat + dt : Math.max(0, B.retreat - dt * 2);
  B.push = toward > R.push && d < 5 ? B.push + dt : Math.max(0, B.push - dt * 2);
}

/** Escudo em sequência: sob pressão, a recarga cai até o piso (o herói vê o escudo voltar logo). */
function shieldLogic(sq, a, t, B) {
  const sh = a.shield; if (!sh || !B.tune.shield) return;
  if (!a.bdShieldSpec) { a.bdShieldSpec = sh.spec; sh.spec = { ...sh.spec }; }
  const base = a.bdShieldSpec, S = BD.shield, p = clamp(B.press / 4, 0, 1) * B.tune.shield;
  sh.spec.cooldown = Math.max(S.cdMin, base.cooldown * (1 - .82 * p));
  sh.spec.duration = Math.min(S.durMax, base.duration);
  if (B.press < S.press || !sh.canActivate(sq.time) || (a.act && a.act.iframes)) return;
  const d = Math.hypot(t.x - a.x, t.z - a.z), threat = (t.attacking && d < 5) || t.casting || sq.time - B.hurtAt < .3 || sq.foreign.some(f => Math.hypot(f.x - a.x, f.z - a.z) < 6);
  if (!threat) return;
  if (sh.activate(sq.time)) { B.stats.shield++; sq.event('shield', { actor: a, director: true }); }
}

function dashBudget(sq, B) { B.dashAt = B.dashAt.filter(x => sq.time - x < BD.dash.window); return B.dashAt.length < B.tune.dash; }

/** Um passo de dash: direção = f·(para o herói) + s·(lateral); para antes da cápsula; espelha se o lado estiver bloqueado. */
function dashStep(sq, a, t, s, B, last, then) {
  const D = BD.dash, d = Math.hypot(t.x - a.x, t.z - a.z) || 1, ux = (t.x - a.x) / d, uz = (t.z - a.z) / d;
  const lead = s.lead ? .3 : 0, tx = t.x + (t.vx || 0) * lead, tz = t.z + (t.vz || 0) * lead, l2 = Math.hypot(tx - a.x, tz - a.z) || 1, vx = (tx - a.x) / l2, vz = (tz - a.z) / l2;
  const dir = side => { let dx = s.f * (s.lead ? vx : ux) + side * uz, dz = s.f * (s.lead ? vz : uz) - side * ux; const l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const reach = D.speed * .85 * D.time * (s.len || 1), free = ([x, z]) => !sq.blocked(a.x + x * reach, a.z + z * reach) && !sq.blocked(a.x + x * reach * .5, a.z + z * reach * .5);
  let [dx, dz] = dir(s.s || 0); if (!free([dx, dz]) && s.s) [dx, dz] = dir(-s.s);
  if (!free([dx, dz])) return false;
  const along = dx * (t.x - a.x) + dz * (t.z - a.z), perp = Math.abs(dx * (t.z - a.z) - dz * (t.x - a.x)), room = (t.radius || .4) + (a.T.radius || .5) + .3;
  const len = along > 0 && perp < room ? clamp((along - room) / reach, .2, s.len || 1) : (s.len || 1);
  const melee = last && then === 'melee';
  sq.begin(a, { type: 'dodge', dur: D.time * len, speed: D.speed, anim: 'dash', animFrom: a.T.bdDash?.from, animSpeed: a.T.bdDash?.speed, dx, dz, iframes: !!s.iframes, face: s.face !== false,
    chain: melee ? 'melee' : undefined, token: melee ? 'melee' : undefined, tid: t.id, goal: 'bd:' + (B.chain ? B.chain.goal : 'passo') });
  const gapT = sq.time - B.lastDash; B.stats.minDashGap = Math.min(B.stats.minDashGap, +gapT.toFixed(3)); B.lastDash = sq.time; B.dashAt.push(sq.time); B.stats.dash++;
  return true;
}
function startChain(sq, a, B, goal, steps, then) { B.chain = { goal, steps, n: steps.length, then }; B.stats.chains++; sq.event('bdChain', { actor: a, goal, n: steps.length, then }); }
/** Executa o próximo passo da cadeia (devolve true se a cadeia segue viva). */
function stepChain(sq, a, t, B) {
  const c = B.chain; if (!c) return false; if (a.act) return true;
  if (sq.time - B.lastDash < BD.dash.minStart) return true;
  if (!c.steps.length || !dashBudget(sq, B)) { B.chain = null; afterChain(sq, a, t, B, c.then); return false; }
  const s = c.steps.shift(), last = !c.steps.length;
  if (!dashStep(sq, a, t, s, B, last, c.then)) { c.steps.length = 0; }
  if (!c.steps.length) { const then = c.then; B.chain = null; sq.event('bdChainEnd', { actor: a, goal: c.goal, then }); if (then && then !== 'melee') B.plan.unshift(then); }
  return true;
}
function afterChain(sq, a, t, B, then) { if (then && then !== 'melee') B.plan.unshift(then); }

/** Golpe já (sem esperar a recarga do golpe nem o intervalo global: a cadeia é do próprio chefe). */
function strike(sq, a, t, B) {
  if (!sq.canAttack(a, 'melee', t.id)) { const keep = sq.lastAttackAt; sq.lastAttackAt = -9; if (!sq.canAttack(a, 'melee', t.id)) { sq.lastAttackAt = keep; return false; } }
  a.cds.melee = 0; sq.lastAttackAt = -9; sq.startMelee(a, t);
  return !!(a.act && a.act.type === 'melee');
}

function powerReady(sq, a, t, B, ph, gap) {
  const list = BOSS_POWERS[a.kind]; if (!list || !list.length || B.powT > 0) return [];
  return list.filter(p => !a.cds['bdp_' + p.id] && ph >= (p.minPhase || 0) && gap >= p.gap[0] && gap <= p.gap[1] && (!p.ok || p.ok(sq, a, t)));
}
function castPower(sq, a, t, B, ph, gap) {
  const ready = powerReady(sq, a, t, B, ph, gap), wt = p => (p.weight || 1) * (p.id === B.lastPow ? .2 : 1); // Mod 445: evita repetir o poder que acabou de usar
  while (ready.length) {
    let roll = sq.rand() * ready.reduce((s, p) => s + wt(p), 0), i = 0;
    for (; i < ready.length - 1; i++) { roll -= wt(ready[i]); if (roll <= 0) break; }
    const pick = ready.splice(i, 1)[0];
    a.act = null; const ok = pick.start(sq, a, t); if (!(a.act || (pick.instant && ok))) continue;
    a.cds['bdp_' + pick.id] = pick.cd * BD.furyCd[ph]; B.powT = (BD.power.every[ph] + sq.rand() * .6) * B.tune.power; B.stats.power++; B.stats.powers[pick.id] = (B.stats.powers[pick.id] || 0) + 1;
    B.str = 0; B.lastPow = pick.id; B.lastPower = sq.time; sq.event('bdPower', { actor: a, id: pick.id }); return true;
  }
  return false;
}
function leap(sq, a, t, B, gap) {
  if (a.cds.bdLeap || a.airY > 0) return false;
  if (a.T.leap && !a.cds.leap && gap >= a.T.leap.min && gap <= a.T.leap.max) { sq.startLeap(a, t); }
  else if (a.T.bdAir && gap >= 3.5 && gap <= 15) { a.T.bdAir(sq, a, t); }
  else return false;
  if (!a.act) return false; a.cds.bdLeap = BD.leap.cd; B.stats.leap++; sq.event('bdLeap', { actor: a }); return true;
}

/** Perseguição: 1–3 dashes em zigue-zague até onde o herói VAI estar (lead curto) e corte. */
function chase(sq, a, t, B, gap, ph) {
  if (a.cds.bdChase) return false; a.cds.bdChase = BD.chase.cd;
  const n = gap > 7.5 ? 3 : gap > 3.6 ? 2 : 1, side = sq.rand() < .5 ? 1 : -1, steps = [];
  for (let i = 0; i < n; i++) steps.push({ f: .92, s: side * (i % 2 ? -.42 : .42) * (i === n - 1 ? .5 : 1), len: i === n - 1 ? .9 : 1, lead: true });
  const far = gap > 9.5 && powerReady(sq, a, t, B, ph, Math.max(4, gap - 2.5 * n)).length;
  // Mod 435 (C4): dash + pulo combinados — longe, a cadeia de dashes termina num salto/investida aérea em cima do herói
  const air = !far && gap > 6 && !a.cds.bdLeap && (a.T.leap || a.T.bdAir) && sq.rand() < .35 + ph * .08;
  B.stats.chase++; startChain(sq, a, B, 'perseguir', steps, far ? 'power' : air ? 'leap' : 'melee'); if (air) B.stats.dashLeap = (B.stats.dashLeap || 0) + 1; return true;
}
/** Recuo atacando: 1–2 dashes para trás em diagonal (o 1º com invulnerabilidade) e devolve: poder ou volta cortando. */
function kite(sq, a, t, B, ph) {
  if (a.cds.bdKite) return false; a.cds.bdKite = BD.kite.cd;
  const side = sq.rand() < .5 ? 1 : -1, two = sq.rand() < .55 + ph * .1, steps = [{ f: -.85, s: side * .5, len: 1, iframes: true }];
  if (two) steps.push({ f: -.35, s: -side * .9, len: .85 });
  const pw = powerReady(sq, a, t, B, ph, 3.5).length > 0 && sq.rand() < .65;
  B.stats.kite++; startChain(sq, a, B, 'recuar', steps, undefined);
  B.plan = pw ? ['power', 'in'] : ['in']; return true;
}
/** Esquiva reflexa contra golpe começando perto: passo lateral/trás invulnerável e contra-ataque imediato. */
function evade(sq, a, t, B) {
  if (a.cds.bdEvade || !dashBudget(sq, B)) return false; a.cds.bdEvade = BD.evade.cd;
  const side = sq.rand() < .5 ? 1 : -1; B.stats.evade++;
  startChain(sq, a, B, 'esquiva', [{ f: -.25, s: side, len: .9, iframes: true }, { f: .7, s: -side * .55, len: .85 }], 'melee'); return true;
}

function runPlan(sq, a, t, B, gap, ph) {
  while (B.plan.length) {
    const p = B.plan.shift();
    if (p === 'power' && castPower(sq, a, t, B, ph, gap)) return true;
    if (p === 'in') { if (gap <= a.T.melee.reach - .1) { if (strike(sq, a, t, B)) return true; } else { a.cds.bdChase = 0; if (chase(sq, a, t, B, gap, ph)) return true; } }
    if (p === 'melee' && gap <= a.T.melee.reach + .3 && strike(sq, a, t, B)) return true;
    if (p === 'leap' && leap(sq, a, t, B, gap)) return true;
  }
  return false;
}

/** Decide quando o chefe está livre (sem ato, sem cadeia da espécie). */
function decide(sq, a, t, B, dt) {
  const ph = bdPhase(a), gap = gapOf(a, t), reach = a.T.melee.reach, see = sq.los(a.x, a.z, t.x, t.z), R = BD.read;
  // Mod 445 (C4): quanto menos vida, mais poder. O relógio interrompe a sequência de espada; antes o poder só saía no fim
  // dela e, como a sequência cresce na fúria, o chefe ferido conjurava MENOS que o chefe inteiro.
  const due = !a.cds.bdDue && sq.time - B.lastPower > BD.power.clock[ph] * B.tune.power && powerReady(sq, a, t, B, ph, Math.max(gap, 3.5)).length > 0;
  // 1) a cadeia de golpes segue sem pausa morta
  if (!due && B.prevType === 'melee' && B.str < B.strMax && gap <= reach + BD.string.reach && see) {
    if (gap > reach - .1) { a.cds.bdChase = 0; return chase(sq, a, t, B, gap, ph); }
    return strike(sq, a, t, B);
  }
  // 2) rompe a cadeia: recua e conjura, conjura direto, salta, ou flanqueia e recomeça
  if (B.prevType === 'melee' && B.str >= B.strMax) {
    B.str = 0; B.strMax = BD.string.base + B.tune.string + ph * BD.string.perPhase + Math.floor(sq.rand() * (BD.string.extra + 1));
    if (B.tune.leap && sq.rand() < B.tune.leap && leap(sq, a, t, B, Math.max(gap, 3.6))) return true;
    const r = sq.rand();
    if (r < BD.power.chanceAfterString[ph] && powerReady(sq, a, t, B, ph, 3.5).length) { if (gap < 3.2) return kite(sq, a, t, B, ph); if (castPower(sq, a, t, B, ph, gap)) return true; }
    if (sq.rand() < .5 && leap(sq, a, t, B, Math.max(gap, 3.6))) return true;
    a.cds.bdKite = 0; return kite(sq, a, t, B, ph);
  }
  // relógio de poder: nunca uma luta só de espada — passou do tempo, o próximo respiro é poder (recua antes se colado)
  if (due) {
    a.cds.bdDue = 1.6; // se o recuo não abrir espaço para o poder, volta à espada em vez de recuar de novo
    if (ph >= 2 && gap < 2.6 && castPower(sq, a, t, B, ph, gap)) return true; // ferido, não recua para conjurar o que cabe de perto
    if (gap < 2.6) { a.cds.bdKite = 0; if (kite(sq, a, t, B, ph)) { B.plan = ['power', 'in']; return true; } }
    else if (castPower(sq, a, t, B, ph, gap)) return true;
  }
  // 3) herói recuando → vários dashes para cima dele (ou salto se longe)
  if (B.retreat > R.hold && gap >= BD.chase.gap[0] && gap <= BD.chase.gap[1] && see) {
    if (gap > 5 && sq.rand() < BD.leap.chance && leap(sq, a, t, B, gap)) return true;
    if (dashBudget(sq, B) && chase(sq, a, t, B, gap, ph)) return true;
  }
  // 4) herói avançando demais / pressão → dashes para trás e devolve (poder ou volta cortando)
  if ((B.push > R.hold && gap < BD.kite.gap) || (B.press > 2.2 && gap < 2.2)) { if (dashBudget(sq, B) && kite(sq, a, t, B, ph)) return true; }
  // 5) espaço aberto: poder que cabe na distância, senão fecha com dashes e corta
  if (gap > reach - .1) {
    if (gap > 3.8 && sq.rand() < BD.power.open[ph] && castPower(sq, a, t, B, ph, gap)) return true;
    if (gap > 5.5 && sq.rand() < .22 && leap(sq, a, t, B, gap)) return true;
    a.cds.bdChase = Math.min(a.cds.bdChase || 0, .15); if (dashBudget(sq, B) && chase(sq, a, t, B, gap, ph)) return true;
    return false;
  }
  // 6) no alcance: começa uma cadeia nova
  return strike(sq, a, t, B);
}

/** Mod 445 (C4) — fúria na espada: o golpe inteiro (aviso, janela, traço, avanço e clipe) anda um pouco mais rápido a cada fase. */
export const FURY_RATE = Object.freeze([1, 1.05, 1.12, 1.2]);
const tempoCache = new WeakMap();
function tempo(a, B) {
  const act = a.act; if (!act || act === B.tempoAct || act.type !== 'melee') return; B.tempoAct = act;
  const ph = bdPhase(a), m = act.move; if (!m || !ph) return;
  let row = tempoCache.get(m); if (!row) tempoCache.set(m, row = []);
  act.move = row[ph] || (row[ph] = { ...m, rate: (m.rate || 1) * FURY_RATE[ph] }); // sem Object.freeze: o runtime grava a janela da lâmina (m.win) no golpe
}
export function directBoss(sq, a, dt, t, brain) {
  const B = init(a);
  if (B.powT > 0) B.powT -= dt;
  const live = t && t.alive !== false && !a.pendingDeath && a.alert <= 0;
  if (live) perceive(sq, a, t, dt, B);
  // cadeia do diretor tem prioridade enquanto viva (o cérebro da espécie não a corta no meio)
  if (live && !a.act && B.chain && !a.bdYield) stepChain(sq, a, t, B);
  brain(sq, a, dt, t); tempo(a, B);
  if (!live) { B.chain = null; B.plan.length = 0; return; }
  shieldLogic(sq, a, t, B);
  // o jogo pede a vez (ex.: ultimate da Ganância armada espera o chefe no chão e livre): o diretor não começa nada novo
  if (a.bdYield) { B.chain = null; B.plan.length = 0; B.prev = a.act; return; }
  // fim de ato → conta a cadeia de golpes
  if (a.act !== B.prev) {
    if (B.prev && B.prev.type === 'melee') { B.str++; B.stats.string++; B.stats.maxString = Math.max(B.stats.maxString, B.str); }
    if (B.prev) B.prevType = B.prev.type === 'dodge' && B.prevType === 'melee' && String(B.prev.goal || '').startsWith('bd:') ? 'melee' : B.prev.type;
    if (a.act && a.act.type !== 'melee' && a.act.type !== 'dodge' && a.act.type !== 'block') B.str = 0;
    B.prev = a.act;
  }
  if (a.act) { B.idle = 0; B.handed = false; return; }
  if (a.react || a.airY > 0 || speciesChain(a) || sq.paused) return;
  B.idle += dt;
  // reações imediatas (golpe do herói vindo, magia saindo) — antes do cérebro da espécie ter outra chance
  if (B.idle >= BD.idle.react && t.attacking && gapOf(a, t) < 2.6 && B.press > .9 && sq.rand() < BD.evade.chance * B.tune.evade * (a.shield && a.shield.active ? .3 : 1) && evade(sq, a, t, B)) { B.idle = 0; return; }
  if (B.plan.length && runPlan(sq, a, t, B, gapOf(a, t), bdPhase(a))) { B.idle = 0; return; }
  if (B.chain) return;
  const reactive = B.prevType === 'melee' || B.retreat > BD.read.hold || B.push > BD.read.hold;
  if (B.idle < (reactive ? BD.idle.react : BD.idle.fill[bdPhase(a)])) {
    // deixa o cérebro da espécie decidir primeiro (identidade): zera o relógio tático dele uma vez
    if (!B.handed && !reactive) { B.handed = true; for (const k of TAC_TIMERS) if (a[k] !== undefined) a[k] = 0; }
    return;
  }
  B.stats.fills++;
  if (decide(sq, a, t, B, dt)) B.idle = 0; tempo(a, B);
}

/** Envolve o cérebro (já com withAerial, se houver). */
export function withDirector(brain) {
  return function directedBrain(sq, a, dt, t) { if (sq.directorOff) return brain(sq, a, dt, t); return directBoss(sq, a, dt, t, brain); };
}
export function bdStats(a) { return a && a.bd ? { ...a.bd.stats, press: +a.bd.press.toFixed(2), str: a.bd.str, strMax: a.bd.strMax } : null; }
