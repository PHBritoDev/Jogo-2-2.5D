/**
 * Mod 437 (C2) — DIRETOR DOS DEMÔNIOS 1–4. O pedido do criador: "IA muito melhor, vários combos; sabe recuar, atacar, dar
 * dash, combos aéreos; ataca recuando; combina esgrima com os poderes que eles têm".
 *
 * Medição antes (tools/qa/ia-demonios.cjs, 40 s contra herói parado/pressionando/recuando/esquivando, 1 demônio):
 * Demônio 2 começou 2 golpes, Demônio 4 começou 5; nenhum se defendeu, quase nenhum dash. O motor tinha bons
 * golpes nativos e poderes, mas o "cérebro" de utilidade escolhia andar em volta (strafe/approach) na maior parte do tempo.
 *
 * Princípios (nada copiado): fichas de ataque por alvo (DOOM 2016 / Arkham: só quem tem a ficha pressiona, os outros
 * cercam), telegraph legível (o motor já emite 'windup'), Souls: castigar quem recua depois de cada sequência,
 * Genshin/WuWa: inimigos comuns alternam combo curto → reposiciona → técnica.
 *
 * O diretor envolve o cérebro de cada espécie e só age quando o demônio está LIVRE (sem ato, sem reação, no chão):
 *  1. sequência: depois de um golpe, emenda outro (2–4 conforme a espécie e a vida) — fecha a distância com um passo-dash;
 *  2. ruptura: no fim da sequência recua com dash (1º passo invulnerável) e solta um poder, ou salta (Demônio 1), ou volta;
 *  3. herói fugindo → dash de perseguição + golpe; herói atacando colado → esquiva lateral e contra-golpe;
 *  4. relógio de poder: nunca uma luta só de garra — passou do tempo, o próximo respiro é poder (recua antes se colado);
 *  5. ficha: só o demônio que pode atacar o alvo (canAttack) pressiona; os outros continuam no papel do grupo.
 */
import { startAerial, aerialReady } from './demon-aerial3d.js'; // Mod 444: combo aéreo dos Demônios 2–4
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export const DD = Object.freeze({
  /** golpes por sequência: base + 1 abaixo de 50 % da vida (fúria); por espécie */
  string: Object.freeze({ common: 2, e2: 3, e3: 3, e4: 2 }),
  /** relógio de poder (s): cheio / abaixo da metade */
  clock: [6.5, 4.2],
  dash: Object.freeze({ speed: 13, time: .2 }),
  chase: Object.freeze({ gap: [2.2, 11], cd: 1.6, hold: .3 }),
  evade: Object.freeze({ cd: 2.2, chance: .45, near: 2.4 }),
  kite: Object.freeze({ cd: 2.4, time: .3 }), // recuo de ~3,9 m: sai do alcance da espada e entra no do poder
  leap: Object.freeze({ chance: .4 }),
  guard: Object.freeze({ chance: .5 }), // Demônios 2–4: metade das reações coladas é apara visível com contra-golpe
  aerial: Object.freeze({ chance: .5, chase: .5, counter: .4 }), // no fim da sequência / na perseguição; herói no ar: sempre que puder
  idle: .12
});
export const DIRECTED_DEMONS = Object.freeze({ common: 1, e2: 1, e3: 1, e4: 1 });

const gapOf = (a, t) => Math.hypot(t.x - a.x, t.z - a.z) - (t.radius || .4) - (a.T.radius || .5);

function init(a) {
  return a.dd || (a.dd = { str: 0, strMax: 2, prevType: null, prev: null, idle: 0, retreat: 0, lastPower: -2, plan: [],
    stats: { strings: 0, maxString: 0, chase: 0, kite: 0, evade: 0, power: 0, leap: 0, fills: 0 } });
}

/** Poderes que cabem agora (kit da espécie ou as magias clássicas do Demônio 1), respeitando a ficha de magia. */
export function demonPowers(sq, a, t, skills) {
  const d = Math.hypot(t.x - a.x, t.z - a.z), T = a.T, out = [];
  const kit = T.kit && T.kit.length ? T.kit : a.kind === 'common' ? ['claws', 'spiral', 'judgment'].filter(k => T[k]) : []; // só o Demônio 1 tem as magias clássicas; o Demônio 3 voltou a ter duas magias no Mod 482
  if (T.kit && T.kit.length && a.cds.spellGap) return out;
  for (const id of kit) { const ts = T[id]; if (!ts || a.cds[id] || !(d >= ts.min && d <= ts.max)) continue;
    if (id === 'judgment' && sq.time < (sq.judgmentUntil || 0)) continue;
    if (skills && skills[id]?.score) { const st = sq.study(t.id).rates; const u = skills[id].score(sq, a, t, { d, gap: gapOf(a, t), see: true, st, still: false, justDashed: false, recovering: false, R: a.role }); if (u === null || u === undefined) continue; }
    out.push(id); }
  return ownTurn(sq, a, 'spell', t.id) ? out : [];
}

/** Algum poder pronto (fora do cooldown), não importa a distância — decide se o recuo é para soltar poder. */
export function powerReady(sq, a) {
  const T = a.T, kit = T.kit && T.kit.length ? T.kit : a.kind === 'common' ? ['claws', 'spiral', 'judgment'].filter(k => T[k]) : [];
  return !(T.kit && T.kit.length && a.cds.spellGap) && kit.some(id => T[id] && !a.cds[id]);
}
/** A vez é minha: a ficha normal, ou — dentro da minha própria sequência — o intervalo do grupo não conta, desde que
 *  nenhum outro demônio esteja atacando o mesmo alvo agora (a ficha do alvo e o limite de poderes continuam valendo). */
export function ownTurn(sq, a, kind, tid) {
  if (sq.canAttack(a, kind, tid)) return true;
  if (sq.actors.some(o => o !== a && o.alive && o.act && o.act.tid === tid && (o.act.token === 'melee' || o.act.token === 'spell'))) return false;
  const keep = sq.lastAttackAt; sq.lastAttackAt = -9; const ok = sq.canAttack(a, kind, tid); sq.lastAttackAt = keep; return ok;
}
/** Golpe já, dentro da sequência do próprio demônio. */
function strike(sq, a, t) {
  if (!ownTurn(sq, a, 'melee', t.id)) return false;
  delete a.cds.melee; sq.startMelee(a, t); return !!(a.act && a.act.type === 'melee');
}
function dash(sq, a, t, f, s, { iframes = false, then, time = DD.dash.time } = {}) {
  const d = Math.hypot(t.x - a.x, t.z - a.z) || 1, ux = (t.x - a.x) / d, uz = (t.z - a.z) / d;
  let dx = f * ux + s * uz, dz = f * uz - s * ux; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const reach = DD.dash.speed * time; if (sq.blocked(a.x + dx * reach, a.z + dz * reach)) { if (!s) return false; dx = f * ux - s * uz; dz = f * uz + s * ux; const l2 = Math.hypot(dx, dz) || 1; dx /= l2; dz /= l2; if (sq.blocked(a.x + dx * reach, a.z + dz * reach)) return false; }
  const melee = then === 'melee' && ownTurn(sq, a, 'melee', t.id); // a investida só carrega golpe se a vez é dele
  sq.begin(a, { type: 'dodge', dur: time, speed: DD.dash.speed, anim: 'dash', dx, dz, iframes, face: f > 0, chain: melee ? (a.T.native ? 'native' : 'melee') : undefined, token: melee ? 'melee' : undefined, tid: t.id, goal: 'dd' });
  a.lastDash = sq.time; sq.event('dashStart', { actor: a, tactic: 'dd' }); return true;
}
function power(sq, a, t, skills) {
  const list = demonPowers(sq, a, t, skills); if (!list.length) return false;
  const id = list[Math.floor(sq.rand() * list.length)]; sq.startCast(a, t, id); if (!a.act) return false;
  a.dd.lastPower = sq.time; a.dd.stats.power++; return true;
}

/** Salto com combo aéreo (Demônios 2–4), com a ficha do alvo. */
function aerial(sq, a, t, B, gap) {
  if (!aerialReady(a, gap) || !ownTurn(sq, a, 'melee', t.id) || !startAerial(sq, a, t)) return false;
  B.stats.leap++; return true;
}

function decide(sq, a, t, B, skills) {
  const gap = gapOf(a, t), reach = a.T.melee.reach, hpLow = a.hp < a.maxHp * .5, see = sq.los(a.x, a.z, t.x, t.z);
  if (!see) return false;
  // 0) herói no ar: sobe atrás dele
  if ((t.y || 0) - a.y > .9 && gap < 5 && !(sq.time < (B.yieldUntil || 0)) && aerial(sq, a, t, B, gap)) return true;
  // plano pendente (depois de um recuo): poder, ou volta cortando
  while (B.plan.length) { const p = B.plan.shift();
    if (p === 'power' && power(sq, a, t, skills)) return true;
    if (p === 'air' && aerial(sq, a, t, B, gap)) return true;
    if (p === 'in') { if (gap <= reach - .1) { if (strike(sq, a, t)) return true; } else if (gap < 6 && dash(sq, a, t, .95, (sq.rand() - .5) * .6, { then: 'melee' })) { B.stats.chase++; return true; } } }
  // 1) sequência: emenda o próximo golpe (passo-dash se o herói saiu do alcance)
  if (B.prevType === 'melee' && B.str < B.strMax && gap <= reach + 1.4) {
    if (gap > reach - .1) { if (dash(sq, a, t, .95, (sq.rand() - .5) * .5, { then: 'melee' })) return true; }
    else if (strike(sq, a, t)) return true;
  }
  // 2) ruptura da sequência: recua atacando (dash para trás + poder), salta, ou recua e volta cortando
  if (B.prevType === 'melee' && B.str >= B.strMax) {
    B.str = 0; B.strMax = (DD.string[a.kind] || 2) + (hpLow ? 1 : 0) + (sq.rand() < .35 ? 1 : 0); B.stats.strings++;
    // revezamento: com outros demônios em volta, quem acabou de pressionar cede a vez (recua e cerca) — o grupo se alterna
    const mates = sq.actors.filter(o => o !== a && o.alive && !o.T.boss && Math.hypot(o.x - t.x, o.z - t.z) < 12).length;
    if (mates) { B.yieldUntil = sq.time + 1.8 + sq.rand() * .8; a.role = 'flanker'; }
    const pw = powerReady(sq, a), r = sq.rand();
    if (a.T.leap && !a.cds.leap && r < DD.leap.chance) { a.cds.leap = 0; sq.startLeap(a, t); if (a.act) { B.stats.leap++; return true; } }
    if (a.T.aerial && r < DD.aerial.chance && aerial(sq, a, t, B, gap)) return true;
    if (!a.cds.ddKite && dash(sq, a, t, -.85, (sq.rand() < .5 ? 1 : -1) * .5, { iframes: true, time: DD.kite.time })) { a.cds.ddKite = DD.kite.cd; B.stats.kite++; B.plan = pw && r < .8 ? ['power', 'in'] : ['in']; return true; }
  }
  // 3) relógio de poder (mais curto na fúria)
  if (sq.time - B.lastPower > DD.clock[hpLow ? 1 : 0] && powerReady(sq, a)) {
    if (gap < 2 && !a.cds.ddKite && dash(sq, a, t, -.85, (sq.rand() < .5 ? 1 : -1) * .5, { iframes: true, time: DD.kite.time })) { a.cds.ddKite = DD.kite.cd; B.stats.kite++; B.plan = ['power', 'in']; return true; }
    if (power(sq, a, t, skills)) return true;
  }
  if (sq.time < (B.yieldUntil || 0)) return false; // cedeu a vez
  // 4) herói fugindo → dash de perseguição e golpe
  if (B.retreat > DD.chase.hold && gap >= DD.chase.gap[0] && gap <= DD.chase.gap[1] && !a.cds.ddChase && sq.canAttack(a, 'melee', t.id)) {
    a.cds.ddChase = DD.chase.cd;
    if (a.T.leap && !a.cds.leap && gap >= a.T.leap.min && gap <= a.T.leap.max && sq.rand() < .5) { sq.startLeap(a, t); if (a.act) { B.stats.leap++; return true; } }
    if (a.T.aerial && sq.rand() < DD.aerial.chase && aerial(sq, a, t, B, gap)) return true;
    if (dash(sq, a, t, .95, (sq.rand() - .5) * .7, { then: gap < 5 ? 'melee' : undefined })) { B.stats.chase++; return true; }
  }
  // 5b) ficha livre e ninguém pressionando: quem está mais perto assume com um passo-dash (não fica rodando em volta)
  if (gap > reach - .1 && gap < 6.5 && !a.cds.ddTake && sq.canAttack(a, 'melee', t.id) && !sq.actors.some(o => o !== a && o.alive && o.act && o.act.token === 'melee' && o.act.tid === t.id)) {
    const me = Math.hypot(t.x - a.x, t.z - a.z), closer = sq.actors.some(o => o !== a && o.alive && !o.T.boss && !(sq.time < (o.dd?.yieldUntil || 0)) && Math.hypot(t.x - o.x, t.z - o.z) < me - .3);
    if (!closer) { a.cds.ddTake = 1.2; if (dash(sq, a, t, .95, (sq.rand() - .5) * .6, { then: 'melee' })) { B.stats.chase++; return true; } } }
  // 5) no alcance e com a ficha: começa uma sequência nova
  if (gap <= reach - .15 && sq.canAttack(a, 'melee', t.id) && !(a.cds.melee > .3)) return strike(sq, a, t);
  return false;
}

export function directDemon(sq, a, dt, t, brain, skills) {
  if (brain) brain(sq, a, dt, t);
  if (sq.directorOff || !t || t.alive === false || a.alert > 0 || a.T.boss) return;
  const B = init(a);
  // leitura do herói: fugindo (velocidade para longe)
  const d = Math.hypot(t.x - a.x, t.z - a.z) || 1, away = ((t.vx || 0) * (t.x - a.x) + (t.vz || 0) * (t.z - a.z)) / d;
  B.retreat = away > 1.2 ? B.retreat + dt : Math.max(0, B.retreat - dt * 2);
  // fim de ato → conta a sequência
  if (a.act !== B.prev) {
    if (B.prev && B.prev.type === 'melee' && !(a.act && a.act.type === 'melee' && a.act.seqKey && a.act.seqKey === B.prev.seqKey)) { B.str++; B.stats.maxString = Math.max(B.stats.maxString, B.str); }
    if (B.prev) B.prevType = B.prev.type === 'dodge' && B.prev.goal === 'dd' && B.prevType === 'melee' ? 'melee' : B.prev.type;
    if (a.act && a.act.type === 'cast') B.str = 0;
    B.prev = a.act;
  }
  // sem ver o herói por muito tempo (atrás de pedra/árvore rodando em volta): vai até ele em vez de ficar escondido
  const see = sq.los(a.x, a.z, t.x, t.z); B.blind = see ? 0 : (B.blind || 0) + dt;
  if (B.blind > 1.5 && !a.act && a.intent && a.intent.mode !== 'approach' && d < 18) { a.intent = { mode: 'approach', side: a.intent.side || 1, score: 1 }; a.decideT = Math.max(a.decideT || 0, .8); }
  if (a.act || a.react || a.airY > 0) { B.idle = 0; return; }
  B.idle += dt;
  // reação: herói golpeando colado → apara (Demônios 2–4) ou esquiva lateral invulnerável, e contra-golpe
  if (t.attacking && gapOf(a, t) < DD.evade.near && !a.cds.ddEvade && sq.rand() < DD.evade.chance) {
    a.cds.ddEvade = DD.evade.cd;
    if (a.T.guardPose && !a.cds.guard && a.stamina > a.T.block.cost && sq.rand() < DD.guard.chance) { a.yaw = Math.atan2(t.x - a.x, t.z - a.z); a.sawAttack = true; sq.startReaction(a, { type: 'block' }, t); B.idle = 0; return; } if (dash(sq, a, t, -.2, sq.rand() < .5 ? 1 : -1, { iframes: true })) { B.stats.evade++; B.plan = a.T.aerial && sq.rand() < DD.aerial.counter ? ['air', 'in'] : ['in']; B.idle = 0; return; }
  }
  if (B.idle < DD.idle && B.prevType !== 'melee') return;
  if (t.casting && a.T.interrupt && !a.cds.lunge) return; // herói conjurando: a investida de interrupção da espécie (lunge) tem a vez
  B.stats.fills++;
  if (decide(sq, a, t, B, skills)) B.idle = 0;
}

/** Envolve o cérebro da espécie (ou nenhum) com o diretor dos demônios. */
export function withDemonDirector(brain, skills) {
  return function demonBrain(sq, a, dt, t) { return directDemon(sq, a, dt, t, brain, skills); };
}
export function ddStats(a) { return a && a.dd ? { ...a.dd.stats, str: a.dd.str, strMax: a.dd.strMax } : null; }
