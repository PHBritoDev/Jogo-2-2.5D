import { withAerial } from './bishop-aerial3d.js';
import { withDirector, registerBossPowers } from './boss-director3d.js';
import { TEMP_MELEE_ONLY_TEST, BISHOP_DUEL_ONLY } from './combat-melee-test-mode.js?v=mod329-export-bishop-duel';
import { orbitalPath, orbitalMeteorAt, segSegDist, orbitalBlastR } from './vhazrael-orbital-path.js';
import { registerKind, registerSkill, E1 } from './enemy1-squad3d.js';
import { BOSS_MOVES } from './boss-choreography3d.js';
import { SHIELD_SPECS } from './combat-defense3d.js';
import { VZ_MOVES } from './vhazrael-rig3d.js';
// Selo do motor, importado pela página para provar que a lógica nova carregou.
export const VHAZRAEL_BUILD = '320-ceifador-glb';
/** TESTE TEMPORÁRIO solicitado pelo criador: duelo de espada sem poderes. Mudar para false restaura o kit original. */
/* Mod 395: o Primeiro Bispo volta a lutar com o kit (o treino de espada dos Bispos segue só para os outros). ?treinoFisico=1 ainda tira os poderes. */
export const VHAZRAEL_SWORD_ONLY_TEST = TEMP_MELEE_ONLY_TEST; void BISHOP_DUEL_ONLY;
/**
 * MOD 247 — VHAZRAEL, o Primeiro Bispo (Bispo1-lod.glb), refeito sobre a esquadra da Mod 237 (lógica pura, 120 Hz).
 * Kit novo (os poderes antigos saem do jogo jogável) e a IA mais inteligente do jogo até aqui:
 *
 *  • Cérebro adaptativo (brain): memória curta do ESTILO observado do jogador — dash e lado preferido, tempo de guarda,
 *    agressividade, distância favorita, uso de magia — que muda pesos e parâmetros DENTRO DE LIMITES: espinhos
 *    interceptam o lado preferido, guarda constante recebe quebra de guarda, quem foge recebe dash de aproximação,
 *    quem ataca demais recebe defesa/recuo e contra-ataque. Só sinais visíveis; nada de ler botão futuro.
 *  • Ruptura do Trono Abissal (throne, MOD 252): golpe especial INCANCELÁVEL (superarmadura do lançamento ao fim da
 *    recuperação: nenhum golpe, magia, stagger, knockback ou dano do herói o interrompe; vida zerada no meio adia a morte
 *    para o fim do golpe). Erguer a espada (0–1,65 s) → carga com pilar colossal (1,65–4,45 s) → preparo e CORTE (5,15 s) →
 *    feixe rasga o chão até tocar o herói/obstáculo → dano no contato → núcleo e choque no MESMO ponto → recuperação.
 *  • Floresta de Espinhos Abissais (thorns): ondas de espinhos finos e diagonais; rachadura no chão mostra cada um
 *    antes; arcos assimétricos com vãos, um dano por onda e alvo.
 *  • Bombardeio Abissal Perseguidor (bombard, MOD 254): um emissor suspenso de lâminas rubro-negras dispara descargas em
 *    SEQUÊNCIA contra o chão por ~5,6 s. A mira é recalculada ANTES de cada disparo (posição atual + previsão curta e
 *    limitada da velocidade, com padrões centro/lateral e erro controlado); depois de disparada, a rajada tem rumo e ponto
 *    de impacto TRAVADOS. Marca no chão antes de cada impacto; dano só no contato com a explosão; fogo residual leve com
 *    tique por alvo. (MOD 254 removeu a Entidade do Terror e a Ninhada; a futura invocação terá modelo próprio.)
 *  • Extinção Orbital (orbital): ultimate ÚNICA por encontro, ~18 s (Mod 253: 7 fases/tomadas), só depois de mostrar três poderes (ou com
 *    pouca vida). O dano no impacto depende da RESPOSTA do jogador: guarda (dano residual), duelo de ultimates
 *    (anula) ou nada (dano massivo). Sem ponto seguro, sem dash que salve. Depois: sem exaustão nem fraqueza.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const live = sq => sq.targets.filter(t => t.alive);
const lead = (t, k, cap) => ({ x: t.x + clamp((t.vx || 0) * k, -cap, cap), z: t.z + clamp((t.vz || 0) * k, -cap, cap) });
const anyActive = (sq, type) => sq.spells.some(s => s.type === type && !s.dead && s.phase !== 'fade');
const channeling = (sq, s) => { const o = sq.actor(s.owner); return !!(o && o.alive && o.act && o.act.type === 'cast' && o.act.spellId === s.id); };

/* Mod 395: Lâmina do Crepúsculo — carga curta (1,5 s) e corte a 1,95 s; o bispo não fica mais 9 s parado. */
export const THRONE = { min: 4, max: 30, cast: 7.05, release: .02, cd: 15, anim: 'idle', channel: true, unstoppable: true, raise: .55, charge: 5.5, cut: 5.95, /* MOD 402: +4 s segurando a carga (pedido do criador) */ speed: 24, range: 32, w: 4.6, h: 6, dmg: 66, endR: 6, endDmg: 34, impact: 3.6, shockAt: .25, shockTravel: 1.6, blast: .6, fade: 2.8,
  /* Mod 320: SEGUNDA explosão — mesmo epicentro do contato, .6 s após a primeira (compressão + detonação), frente que cresce até r em grow s;
     dano próprio por CONTATO da frente (no máximo 1 por alvo), telegrafado desde o impacto pelo anel no chão; pular acima de h, dash (iframes) ou sair do raio escapa. */
  second: { r: 4.8, grow: .42, h: 3.2, dmg: 40 } };
export const THORNS = { min: 2, max: 18, cast: 1.1, release: .45, cd: 14, anim: 'idle', waves: 3, per: 6, gap: .75, warn: .85, active: .35, hold: .8, r: .42, len: 1.6, dmg: 9, ring: [1.2, 3.6], arc: 4.2, lead: .45 };
export const BOMBARD = { min: 3, max: 26, cast: .9, release: .45, cd: 18, anim: 'idle', channel: false, rise: .6, dur: 5.6, every: .22, fall: .62, r: 1.45, dmg: 6, lead: .12, leadCap: 1.6, side: 2.6, jitter: .5, fireR: 1.45, fireLife: 2.6, fireTick: .6, fireDmg: 2, maxFires: 12, alt: 10.5 };
/* Mod 320 — Extinção Orbital refeita (briefing §7/§8): 3 tomadas LONGAS travadas (awaken 3,2 s · orbit 6,4 s contínua · entry 2,6 s
   reentrada→plano aberto→câmera devolvida) e então a QUEDA jogável (fall) com tudo liberado menos a ultimate do herói.
   Dano SÓ por contato: corpo do meteoro (esfera meteorR, teste contínuo do segmento percorrido contra a cápsula) e a
   explosão (domo que cresce de 0 a blastR em blastGrow s; altura blastH), no máximo 1 acerto de cada por alvo. */
export const ORBITAL = { min: 0, max: 60, cast: 11.7, release: .05, cd: 999, anim: 'idle', channel: true, awaken: 1.7, orbit: 2.7, entry: 1.5, fall: 4.2, impact: 1.6, after: 2.4,
  meteorR: 6.5, approach: 300, sink: .35, meteorDmg: 150, blastR: 19, blastH: 7.6, /* Mod 429: alcance maior (pedido do criador; antes 15 × 6) */ blastGrow: .95, blastDmg: 120, needSkills: 3, lowHp: .45 }; /* Mod 514: a ultimate voltou; as tomadas sem controle caíram de 12,2 s para 5,9 s */

/* Mod 320 — vida e fases. Baseline REAL da luta jogável = DIMENSIONS.bishop1.hp 260 × squadHp 2,5 = 650 (o 900 daqui
   nunca valia na dimensão). 4× → 2600 em jogo (DIMENSIONS 1040 × 2,5) e aqui. Fases pela vida: 0 ensino (>70 %), 1 técnica (70–40 %), 2 ritmo (40–15 %),
   3 fúria (≤15 %). Fases sobem a variedade e a pressão de ESPADA, nunca transformam o chefe em canhão de magia. */
export const VZ_HP = 2600, VZ_PHASES = [.75, .5, .2]; /* Mod 395: FÚRIA (fase 2+) começa abaixo de 50 % */
/** Mod 320: o golpe do herói pesa 1,6× no VHAZRAEL — vida 4× maior sem virar desgaste (tempo de luta ≈ 2,5× o antigo, com herói 5× mais resistente). */
export const VZ_HERO_DMG = 1.6;
export const vzPhaseOf = (hp, max) => { const k = hp / Math.max(1, max); return k > VZ_PHASES[0] ? 0 : k > VZ_PHASES[1] ? 1 : k > VZ_PHASES[2] ? 2 : 3; };
/** Mod 395 — SALTO GIRATÓRIO (Queda do Juízo): preparação curta e agressiva, salto forte, giro completo para a frente e
    golpe descendente com a espada acompanhando o corpo. O ponto de queda SEGUE o herói durante a subida (caminhar não
    escapa) e TRAVA no topo do giro (~0,3 s antes do impacto): o dash, o pulo alto ou a leitura do anúncio escapam.
    A área de dano é a do impacto real (onde o corpo caiu), com tolerância de altura para relevo e degraus. */
export const VZ_LEAP = Object.freeze({ min: 3.2, max: 12, crouch: .3, height: 7.4, rise: .5, hover: .16, fall: .3, maxAir: 1.1, strike: { r: 2.7, dmg: 18, arc: -.3, up: 1.7, down: 1.2 }, recover: .5, cd: 6.5, role: 'jump', from: 1.45, speed: 1.2, lead: .35, leadCap: 3 });
function leapMark(sq, a, target, L) {
  const p = { x: target.x + clamp((target.vx || 0) * L.lead, -L.leadCap, L.leadCap), z: target.z + clamp((target.vz || 0) * L.lead, -L.leadCap, L.leadCap) };
  const dx = p.x - a.x, dz = p.z - a.z, distance = Math.hypot(dx, dz) || 1, reach = Math.min(L.max + 1, distance - (target.radius || .4) - a.T.radius * .5);
  let x = a.x, z = a.z;
  for (let d = .25; d <= reach; d += .25) { const nx = a.x + dx * d / distance, nz = a.z + dz * d / distance, ny = sq.ground(nx, nz); if (!Number.isFinite(ny) || sq.blocked(nx, nz)) break; x = nx; z = nz; }
  return { x, y: sq.ground(x, z), z };
}
function judgment(sq, a, act, target, dt) {
  const L = a.T.leap, { rise, hover, fall } = L;
  if (!act.mark) {
    if (!target) { act.t = act.dur; return; }
    act.start = { x: a.x, z: a.z }; act.mark = leapMark(sq, a, target, L); act.face = true; act.locked = false;
    act.dur = L.crouch + rise + hover + fall + L.recover; act.tid = target.id;
    sq.event('vzMark', { actor: a, mark: act.mark, r: L.strike.r, tracking: true });
  }
  const air = act.t - L.crouch;
  a.flip = 0;
  if (air < 0 || act.phase === 'land') return;
  if (act.phase === 'crouch' || !act.phase) { act.phase = 'rise'; sq.event('jump', { actor: a, n: 1 }); }
  // o ponto de queda acompanha o herói até travar no topo do giro
  const lockAt = rise + hover * .5, tg = sq.target(act.tid);
  if (!act.locked) {
    if (tg && tg.alive) { const m = leapMark(sq, { x: act.start.x, z: act.start.z, T: a.T }, tg, L); act.mark = m; sq.event('vzMarkMove', { actor: a, mark: m }); }
    if (air >= lockAt) { act.locked = true; act.face = false; sq.event('vzMarkLock', { actor: a, mark: act.mark, r: L.strike.r }); }
  }
  const u = Math.min(1, air / rise), dive = clamp((air - rise - hover) / fall, 0, 1), travel = smooth(clamp(air / (rise + hover + fall * .6), 0, 1));
  sq.move(a, act.start.x + (act.mark.x - act.start.x) * travel - a.x, act.start.z + (act.mark.z - act.start.z) * travel - a.z);
  a.yaw = Math.atan2(act.mark.x - act.start.x, act.mark.z - act.start.z) || a.yaw;
  a.airY = L.height * (1 - (1 - u) * (1 - u)) * (1 - dive * dive * dive);
  a.y = sq.ground(a.x, a.z) + a.airY;
  // giro completo para a frente: começa no topo, termina com a lâmina descendo no impacto
  a.flip = 6.2832 * smooth(clamp((air - rise * .6) / (rise * .4 + hover + fall * .85), 0, 1));
  if (dive < 1) return;
  act.phase = 'land'; act.landAt = act.t; a.airY = a.airV = a.jumps = 0; a.flip = 0;
  const gx = a.x, gz = a.z, gy = sq.ground(gx, gz);
  sq.event('leapStrike', { actor: a, mark: { x: gx, y: gy, z: gz } });
  for (const t of sq.enemyTargets()) {
    const dy = t.y - gy;
    if (Math.hypot(t.x - gx, t.z - gz) > L.strike.r + (t.radius || .4) || dy > L.strike.up || dy < -L.strike.down || !sq.los(gx, gz, t.x, t.z) || t.iframes) continue;
    const result = sq.damageTarget(t.id, L.strike.dmg, { kind: 'melee', actor: a.id, x: gx, z: gz, knock: 1.3, combo: 1 });
    sq.event('meleeHit', { actor: a, target: t.id, result, n: 1, move: 'salto-giratorio' });
  }
}
/** Até três dashes na janela, incluindo o flanco que encerra a sequência. */
export const VZ_DASH = Object.freeze({ speed: 13, time: .24, cd: .5, budget: 3, window: 2.5, lockout: 1.3 });
/** Proporção de decisões ofensivas: a magia é pontuação de ritmo (alvo 25–40 % das últimas 12 decisões). */
export const VZ_MIX = Object.freeze({ window: 12, maxSpell: .34, minSpellGap: 6 });
const VHAZ = {
  /* Missão 19/11: raio .68 (o corpo de 2,3 m com asas encostava/atravessava o herói a 1,2 m) e armadura de cambaleio de 2,2 s */
  ...E1.common, hp: VZ_HP, radius: .68, height: 2.3, poise: 70, flinch: 99, staggerArmor: 2.2, stamina: 160, sight: 40, leash: 60, boss: true, pref: [1.6, 2.4], phase2: .5, furyCd: .8,
  speed: { walk: 2.86, run: 5.63, strafe: 2.86, back: 3.5, turn: 10 },
  melee: { max: 2.8, reach: 2.7, arc: .1, windup: .42, hits: [.42, .76], dur: 1.05, dmg: 13, cd: 1.1, knock: .8 },
  /* Combate de referência (esgrima rápida com dashes): no modo de espada o bispo também esquiva com dash (é físico, não
     poder) e defende menos e mais curto — a defesa vira aparar e responder (riposta), não parede. */
  dash: VZ_DASH, block: { chance: VHAZRAEL_SWORD_ONLY_TEST ? .24 : .32, dur: VHAZRAEL_SWORD_ONLY_TEST ? .48 : .7, cd: 1.6, cost: 12, reduce: .8 }, dodge: { chance: VHAZRAEL_SWORD_ONLY_TEST ? .3 : .42, cd: VZ_DASH.cd },
  counter: { ...E1.common.counter, chance: 0, cd: 99 },
  stepJudgment: judgment, leap: VZ_LEAP, shield: SHIELD_SPECS.vhazrael, shieldAI: { react: .22, chanceVsCast: .5, chanceVsMelee: .26, minGap: 1.1, maxGap: 10, gap: 2.4 },
  decide: [.16, .26], gap: .42, spellGap: VZ_MIX.minSpellGap, maxBig: 1, interrupt: !VHAZRAEL_SWORD_ONLY_TEST, feint: VHAZRAEL_SWORD_ONLY_TEST ? null : 'throne',
  kit: VHAZRAEL_SWORD_ONLY_TEST ? [] : ['throne', 'thorns', 'bombard', 'orbital'] /* Mod 514: a Extinção Orbital voltou, uma vez por luta, abaixo de metade da vida */, throne: THRONE, thorns: THORNS, bombard: BOMBARD, orbital: ORBITAL,
  brain: withDirector(withAerial(vhazraelBrain)), // Mod 389: investida aérea com penas · Mod 424: diretor de batalha
  pickMove: vhazraelPickMove, holdDeath: (sq, a) => orbitalHoldsDeath(sq, a)
};
/* Mod 320 — golpes de espada NATIVOS do VHAZRAEL.glb (vhazrael-rig3d.js): clipes reais, janelas nos picos medidos da
   mão, contato pelo traço da lâmina amostrado do mesmo clipe. Substituem os 3 golpes de IK do rig antigo. */
BOSS_MOVES.vhazrael = VZ_MOVES.map(m => ({ ...m, patterns: ['diagonal'] }));
/* CLAUDE (P3) — esgrima mais rápida e contínua, por golpe (não acelerar tudo igual): leves ~0,6 s, médios ~1,1 s,
   pesados ~1,4 s em tempo real. A janela de dano, o traço da lâmina, o avanço e o clipe andam juntos no tempo do clipe
   (enemy1-squad3d.stepAction × rate), então o telegraph continua legível (1º impacto ≥ 0,33 s). */
const VZ_RATE = { Trono_Duplo: 1.55, Trono_Queda: 1.2, Trono_Moinho: 1.35, Trono_Riposta: 1.3, Trono_Triplo: 1.6, Trono_Danca: 1.6, Trono_Estocada: 1.15 };
/* combate de referência: no modo de espada, cadência 12 % maior (o telegraph do 1º impacto continua ≥ 0,3 s) */
const VZ_RATE_MUL = VHAZRAEL_SWORD_ONLY_TEST ? 1.12 : 1;
for (const m of BOSS_MOVES.vhazrael) { m.kind = 'vhazrael'; m.rate = (VZ_RATE[m.id] || 1) * VZ_RATE_MUL; m.open = m.hits[0] - .11; m.close = m.hits.at(-1) + .11; m.recovery = m.duration - m.close; m.damageScale = m.heavy ? 1.35 : m.fast ? .8 : m.range ? 1.1 : m.hits.length > 2 ? .85 : 1; }
/** Escolha do golpe: fase, situação observada (guarda → golpe pesado; alvo de lado/atrás → giro; janela de castigo →
    abertura rápida) e anti-repetição (nunca o mesmo duas vezes seguidas; peso cai para os recentes). */
export function vhazraelPickMove(sq, a, t, pool) {
  if (!pool.length) return null; const recent = a.recentMoves || (a.recentMoves = []), st = sq.study(t.id).rates;
  const dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz) || 1, front = (dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)) / d;
  const recovering = sq.time - sq.study(t.id).lastAttack < .9;
  let best = null, bs = -Infinity;
  for (const m of pool) {
    let w = m.weight || 1;
    if (recent[recent.length - 1] === m.id) w -= 2; else if (recent.includes(m.id)) w -= .45;
    if (m.guardBreak && (t.blocking || st.block > .25)) w += 1.1;
    if (m.spin && front < .35) w += 1.2;
    if (m.fast && recovering) w += .8;
    if (m.opener && !a.lastMoveAt) w += .6;
    if (m.hits.length > 2) w += .25 * (a.vzPhase || 0);
    w += (sq.rand() - .5) * .5;
    if (w > bs) { bs = w; best = m; }
  }
  recent.push(best.id); if (recent.length > 3) recent.shift(); a.lastMoveAt = sq.time; return best;
}
export const VZ = Object.freeze({ boss: registerKind('vhazrael', VHAZ) });
/* Mod 424: poderes que o diretor tece entre as cadeias de espada (o Trono, canal longo, só na fúria e raro) */
const vzCast = id => (sq, a, t) => { if (!a.T.kit || !a.T.kit.includes(id)) return false; delete a.cds.spellGap; sq.startCast(a, t, id); return true; };
registerBossPowers('vhazrael', [
  { id: 'thorns', gap: [1.5, 17], cd: 7, weight: 1.2, ok: (sq, a) => !a.cds.thorns, start: vzCast('thorns') },
  { id: 'bombard', gap: [3, 24], cd: 9, weight: 1, ok: (sq, a) => !a.cds.bombard, start: vzCast('bombard') },
  { id: 'throne', gap: [4, 26], cd: 40, minPhase: 2, weight: .35, ok: (sq, a) => !a.cds.throne && !sq.spells.some(s => s.owner === a.id && s.type === 'throne'), start: vzCast('throne') }
]);

/* ---------- cérebro adaptativo ---------- */
/** Estilo observado (médias que decaem em ~8 s) e adaptação limitada dos parâmetros do PRÓPRIO bispo. */
export function vhazraelBrain(sq, a, dt, t) {
  if (!a.ownT) { a.T = { ...a.T, block: { ...a.T.block }, dodge: { ...a.T.dodge }, thorns: { ...a.T.thorns }, throne: { ...a.T.throne } }; a.ownT = true; a.style = { dash: 0, side: 0, guard: 0, aggr: 0, far: 0, cast: 0, near: 0, samples: 0 }; a.used = new Set(); }
  vzTick(sq, a, dt);
  const S = a.style, k = Math.exp(-dt / 8);
  for (const key of ['dash', 'guard', 'aggr', 'far', 'cast', 'near']) S[key] *= k;
  if (t) {
    const dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz) || 1, lat = ((t.vx || 0) * dz - (t.vz || 0) * dx) / d;
    if (t.dashing && !a.sawDash) { a.sawDash = true; S.dash += 1; if (Math.abs(lat) > .5 * Math.hypot(t.vx || 0, t.vz || 0)) S.side = clamp(S.side * .8 + Math.sign(lat) * .2, -1, 1); } /* Mod 436: dash para longe/para perto do chefe não diz o lado preferido */ else if (!t.dashing) a.sawDash = false;
    S.guard += (t.blocking ? 1 : 0) * dt; S.aggr += (t.attacking && d < 3.5 ? 1 : 0) * dt; S.far += (d > 7 ? 1 : 0) * dt; S.near += (d < 3 ? 1 : 0) * dt; S.cast += (t.casting ? 1 : 0) * dt; S.samples += dt;
    // adaptação dentro de limites (nunca infalível): mais defesa contra quem ataca muito, espinhos que cortam o lado preferido
    const aggr = clamp(S.aggr / 4, 0, 1), guard = clamp(S.guard / 4, 0, 1);
    a.T.block.chance = clamp(VHAZ.block.chance + aggr * .22, 0, .55); a.T.dodge.chance = VHAZRAEL_SWORD_ONLY_TEST ? clamp(VHAZ.dodge.chance + aggr * .12, 0, .5) : clamp(VHAZ.dodge.chance + aggr * .12 + clamp(S.cast / 3, 0, 1) * .1, 0, .6);
    a.T.thorns.bias = clamp(S.side, -1, 1) * clamp(S.dash / 3, 0, 1); a.T.thorns.delay = clamp(S.dash / 4, 0, 1) * .35; a.T.throne.guardBreak = guard > .35;
    // quem foge e mantém distância: dash de aproximação emendando o golpe (com recarga própria)
    if (!a.act && !a.react && a.alert <= 0 && clamp(S.far / 4, 0, 1) > .45 && d > 6.5 && d < 14 && !a.cds.close && sq.los(a.x, a.z, t.x, t.z)) {
      a.cds.close = 4.5; sq.begin(a, { type: 'dodge', dur: a.T.dash.time * 1.6, anim: 'dash', dx: dx / d, dz: dz / d, face: true, chain: 'melee', goal:'chase', token: 'melee', tid: t.id }); sq.event('vzClose', { actor: a });
    }
    // contra quem ataca sem parar: passo atrás logo depois de bloquear, e contra-ataque rápido
    if (a.act && a.act.type === 'block' && aggr > (VHAZRAEL_SWORD_ONLY_TEST ? .12 : .4) && a.act.t > (VHAZRAEL_SWORD_ONLY_TEST ? .16 : .3) && !a.cds.riposte) { a.cds.riposte = VHAZRAEL_SWORD_ONLY_TEST ? 1.6 : 3; a.act = null; a.cds.melee = 0; sq.startMelee(a, t); sq.event('vzRiposte', { actor: a }); }
    // strafe para o lado OPOSTO ao dash preferido (fecha a rota de fuga favorita)
    if (Math.abs(S.side) > .3) a.intent.side = -Math.sign(S.side);
    vzTactics(sq, a, t, dt);
  }
  // durante a Extinção Orbital ninguém mais ataca (lacaios seguram); depois, tudo segue com força total
  const orbit = sq.spells.find(s => s.type === 'orbital' && s.phase !== 'after' && s.phase !== 'done');
  for (const o of sq.actors) if (o !== a && o.alive) { if (orbit) { o.alert = Math.max(o.alert, .5); if (o.act && o.act.type !== 'stagger') o.act = null; } }
}
/* ---------- Missão 19/11: matriz de decisão (intenção + distância + estado do jogador + fase) ---------- */
/**
 * Faixas (gap = distância entre as bordas): colado < .5 · espada .5–2.4 · dash 2.4–7.5 · magia > 7.5.
 * Estado visível do herói: atacando, conjurando (projétil vindo), se recuperando de um golpe, defendendo, distante.
 * Cada ação tem OBJETIVO (entrar, flanquear, sair, reposicionar+conjurar, punir, saltar, defender) e recuperação; o dash
 * respeita o orçamento (VZ_DASH: 3 em 2,5 s → trava 1,3 s) e a recarga própria de cada tática. Nunca lê botão futuro:
 * só o que já começou (golpe, projétil no ar, conjuração com mana gasta).
 */
export const VZ_TACTICS = Object.freeze({ every: [.38, .62], enter: { gap: [2.2, 7.5], cd: 2.6, dur: 1.55 }, flank: { gap: [.3, 3], cd: 3.4, dur: 1.15 }, out: { gap: [-1, 1.4], cd: 3, dur: 1.2 },
  magic: { lookahead: 1.3, weights: [[.35, .3, .1, .25], [.3, .3, .2, .2], [.25, .3, .3, .15], [.2, .35, .3, .15]] /* escudo, dash, salto, receber — por fase */ } });
const vzReady = (sq, a, t) => (a.T.kit || []).filter(id => id !== 'orbital' && SKILLS_OK(sq, a, t, id));
function SKILLS_OK(sq, a, t, id) { const ts = a.T[id]; if (!ts || a.cds[id] || a.cds.spellGap) return false; const d = Math.hypot(t.x - a.x, t.z - a.z); return d >= ts.min && d <= ts.max; }
export function vzTactics(sq, a, t, dt) {
  if (t && t.casting && !a.vzSawCast) { a.vzSawCast = true; sq.event('vzSawCast', { actor: a, busy: a.act ? a.act.type : a.react ? 'react:' + a.react.type : a.alert > 0 ? 'alert' : 'livre' }); } else if (t && !t.casting) a.vzSawCast = false;
  if (!t || a.pendingDeath || a.alert > 0 || sq.spells.some(s => s.type === 'orbital' && s.phase !== 'after' && s.phase !== 'done')) return;
  const T = VZ_TACTICS, P = a.vzPhase || 0, rand = () => sq.rand();
  // Reserve a decision during the safe tail of a swing. Neither the
  // tactical brain nor the idle selector may consume a pending guard.
  const strike=a.act?.move;
  const recoveringSword=strike && a.act.t>strike.close+.06;
  if (recoveringSword && !a.react && (t.attacking || t.casting) &&
      Math.hypot(t.x-a.x,t.z-a.z)<4.6 && a.shield?.canActivate(sq.time) && !a.cds.shieldGap) {
    a.cds.shieldGap=1.6;
    if (rand()<.68) { a.act=null; a.react={type:'shield',t:.18}; return; }
  }
  if (recoveringSword && !a.react && !strike.heavy && a.act.t>strike.close+.13 &&
      !t.attacking && Math.hypot(t.x-a.x,t.z-a.z)<2.7 && (a.act.links||1)<3 &&
      sq.los(a.x,a.z,t.x,t.z)) {
    const links=(a.act.links||1)+1;
    sq.startMelee(a,t); a.act.links=links;
    if (links===3) a.cds.melee+=.8;
    sq.event('vzLink',{actor:a,links}); return;
  }
  if (!a.act && !a.react && !a.cds.leap && !a.airY && Math.hypot(t.x-a.x,t.z-a.z)>4 &&
      Math.hypot(t.x-a.x,t.z-a.z)<8 && sq.time-(a.lastDash??-99)<1.8 &&
      sq.los(a.x,a.z,t.x,t.z) && sq.canAttack(a,'melee',t.id)) { sq.startLeap(a,t); return; }
  // Mod 395: herói no ar → salto giratório de interceptação (pune quem fica pulando)
  if (!a.act && !a.react && !a.cds.leap && !a.airY && (t.air || 0) > 1.1 && Math.hypot(t.x - a.x, t.z - a.z) > 2.6 && Math.hypot(t.x - a.x, t.z - a.z) < 10 && sq.los(a.x, a.z, t.x, t.z) && sq.canAttack(a, 'melee', t.id)) { sq.startLeap(a, t); sq.event('vzTactic', { actor: a, goal: 'interceptar-no-ar' }); return; }
  // 0) herói acabou de conjurar (mana gasta — sinal visível; ex.: cerco de lâminas): sair da área com dash, escudo, salto ou aguentar
  if (!a.act && !a.react && t.casting && !a.cds.vzCastRead) {
    a.cds.vzCastRead = 2.4; const w = T.magic.weights[P], r = rand(), d0 = Math.hypot(t.x - a.x, t.z - a.z) || 1; a.vzLast = 'magia';
    if (r < w[0] && a.shield && a.shield.canActivate(sq.time)) { a.react = { type: 'shield', t: .14 + rand() * .1 }; sq.event('vzRead', { actor: a, read: 'conjuração', answer: 'escudo' }); return; }
    if (r < w[0] + w[1] && !a.cds.dodge) { const sgn = rand() < .5 ? 1 : -1, ux = (a.x - t.x) / d0, uz = (a.z - t.z) / d0, fx = ux * .7 + uz * sgn * .7, fz = uz * .7 - ux * sgn * .7, l = Math.hypot(fx, fz) || 1; a.cds.dodge = a.T.dodge.cd;
      sq.begin(a, { type: 'dodge', dur: a.T.dash.time * 1.3, anim: 'dash', dx: fx / l, dz: fz / l, iframes: true, face: false, goal: 'sair-da-magia' }); sq.event('vzRead', { actor: a, read: 'conjuração', answer: 'dash' }); return; }
    if (r < w[0] + w[1] + w[2] && !a.cds.hop && !a.airY) { vzHop(sq, a, t, 'escapar'); sq.event('vzRead', { actor: a, read: 'conjuração', answer: 'salto' }); return; }
    sq.event('vzRead', { actor: a, read: 'conjuração', answer: 'recebe' });
  }
  // 1) magia do herói vindo: escudo, dash lateral, salto ou aceitar o golpe (varia por fase; não esquiva de tudo)
  if (!a.act && !a.react) for (const f of sq.foreign) {
    const key = 'vz:' + a.id + ':' + f.id; if (sq.seen.has(key)) continue;
    const rx = a.x - f.x, rz = a.z - f.z, along = rx * f.dx + rz * f.dz; if (along <= 0) continue;
    const miss = Math.abs(rx * f.dz - rz * f.dx), tt = along / Math.max(.1, f.speed); if (miss > a.T.radius + f.r + .9 || tt > T.magic.lookahead || tt < .18) continue;
    sq.seen.add(key); const w = T.magic.weights[P], r = rand(); a.vzLast = 'magia';
    if (r < w[0] && a.shield && a.shield.canActivate(sq.time)) { a.react = { type: 'shield', t: .12 + rand() * .08 }; sq.event('vzRead', { actor: a, read: 'magia', answer: 'escudo' }); return; }
    if (r < w[0] + w[1] && !a.cds.dodge) { a.react = { type: 'dodge', t: .1 + rand() * .1, from: f, side: true }; sq.event('vzRead', { actor: a, read: 'magia', answer: 'dash' }); return; }
    if (r < w[0] + w[1] + w[2] && !a.cds.hop && !a.airY) { vzHop(sq, a, t, 'escapar'); sq.event('vzRead', { actor: a, read: 'magia', answer: 'salto' }); return; }
    sq.event('vzRead', { actor: a, read: 'magia', answer: 'recebe' }); return;
  }
  if (a.act?.type==='dodge' && a.act.t+dt>=a.act.dur && !a.cds.vzDouble &&
      ['entrar','sair','chase'].includes(a.act.goal) && sq.los(a.x,a.z,t.x,t.z) && (a.vzStats?.dashAt?.length||0)<VZ_DASH.budget) {
    const dx=t.x-a.x,dz=t.z-a.z,d=Math.hypot(dx,dz)||1, side=a.intent.side||1;
    a.cds.vzDouble=4; a.lastDash=sq.time;
    sq.begin(a,{type:'dodge',dur:.21,anim:'dash',dx:side*dz/d,dz:-side*dx/d,face:true,chain:'melee',goal:'flanco-duplo',token:'melee',tid:t.id});
    sq.event('vzTactic',{actor:a,goal:'flanco-duplo'});return;
  }
  if (a.act || a.react) return;
  if ((a.tacT = (a.tacT ?? 0) - dt) > 0) return; a.tacT = T.every[0] + rand() * (T.every[1] - T.every[0]);
  const d = Math.hypot(t.x - a.x, t.z - a.z) || 1, gap = d - (t.radius || .4) - a.T.radius, ux = (t.x - a.x) / d, uz = (t.z - a.z) / d;
  const st = sq.study(t.id), recovering = !t.attacking && sq.time - st.lastAttack < .9 && sq.time - st.lastAttack > .15;
  const dashOk = !a.cds.dodge && !a.cds.close && !a.airY, see = sq.los(a.x, a.z, t.x, t.z), canMelee = sq.canAttack(a, 'melee', t.id);
  const impact=a.shield?.impacts.at(-1);
  if (impact && sq.time-impact.t<.6 && a.vzParriedAt!==impact.t && dashOk && see && gap<2.7) {
    a.vzParriedAt=impact.t; a.cds.vzOut=T.out.cd; a.cds.dodge=a.T.dodge.cd;
    sq.begin(a,{type:'dodge',dur:a.T.dash.time,anim:'dash',dx:-ux,dz:-uz,face:true,goal:'sair',token:'melee',tid:t.id});
    sq.event('vzTactic',{actor:a,goal:'recuo-apos-guarda'});return;
  }
  const opts = [];
  // ENTRAR: dash de aproximação + corte (iniciativa; mais quando o herói conjura ou se recupera de um golpe)
  if (dashOk && see && canMelee && !a.cds.vzEnter && gap >= T.enter.gap[0] && gap <= T.enter.gap[1]) opts.push(['entrar', .32 + P * .07 + (recovering ? .3 : 0) + (t.casting ? .3 : 0) + (gap > 4.5 ? .12 : 0)]);
  // FLANQUEAR: dash lateral + combo (contra guarda e contra quem fica parado de frente)
  if (dashOk && see && canMelee && !a.cds.vzFlank && gap >= T.flank.gap[0] && gap <= T.flank.gap[1]) opts.push(['flanquear', .24 + P * .06 + (t.blocking ? .4 : 0) + (t.attacking ? .06 : 0) + (Math.hypot(t.vx || 0, t.vz || 0) < .5 ? .08 : 0)]);
  // SAIR: dash para trás quando o herói pressiona colado; se houver magia pronta, reposiciona e conjura
  if (dashOk && !a.cds.vzOut && gap <= T.out.gap[1] && t.attacking) opts.push(['sair', .26 + (a.hp < a.maxHp * .5 ? .12 : 0) + (a.style?.aggr > 2 ? .12 : 0) + (sq.time - (a.staggerArmorUntil || -9) < 1.5 ? .25 : 0)]);
  // PUNIR: herói se recuperando de um golpe ao alcance → golpe rápido já
  if (canMelee && recovering && gap <= 2.4 && !a.cds.melee) opts.push(['punir', .4 + P * .05]);
  if (!opts.length) return;
  // escolha por roleta ponderada (imprevisível mas legível): a chance de agir sobe com a melhor utilidade
  const top = Math.max(...opts.map(o => o[1])); if (rand() > Math.min(.85, top)) return;
  let roll = rand() * opts.reduce((x, o) => x + o[1], 0), goal = opts[0][0]; for (const o of opts) { roll -= o[1]; if (roll <= 0) { goal = o[0]; break; } }
  a.vzLast = goal; sq.event('vzTactic', { actor: a, goal, gap: +gap.toFixed(2) });
  if (goal === 'entrar') { a.cds.vzEnter = T.enter.cd * a.cdMul; a.cds.close = Math.max(a.cds.close || 0, 1.2); sq.begin(a, { type: 'dodge', dur: a.T.dash.time * T.enter.dur * Math.min(1.6, .7 + gap / 6), anim: 'dash', dx: ux, dz: uz, face: true, chain: 'melee', token: 'melee', tid: t.id, goal }); return; }
  if (goal === 'flanquear') { const sgn = rand() < .5 ? 1 : -1; a.cds.vzFlank = T.flank.cd * a.cdMul; const fx = uz * sgn * .85 + ux * .35, fz = -ux * sgn * .85 + uz * .35, l = Math.hypot(fx, fz); sq.begin(a, { type: 'dodge', dur: a.T.dash.time * T.flank.dur, anim: 'dash', dx: fx / l, dz: fz / l, face: false, iframes: true, chain: 'melee', token: 'melee', tid: t.id, goal }); return; }
  if (goal === 'sair') { a.cds.vzOut = T.out.cd * a.cdMul; const ready = vzReady(sq, a, t), then = ready.length && rand() < .55 ? ready[Math.floor(rand() * ready.length)] : undefined; sq.begin(a, { type: 'dodge', dur: a.T.dash.time * T.out.dur, anim: 'dash', dx: -ux, dz: -uz, face: false, iframes: true, then, goal: then ? 'reposicionar+' + then : goal }); return; }
  if (goal === 'punir') { const m = (BOSS_MOVES.vhazrael || []).find(x => x.fast && !x.range); sq.startMelee(a, t, m && m.id); if (a.act) a.act.goal = goal; return; }
}
/** Salto curto (Basic_Jump): sai do chão por ~0,7 s — escapa de magia rasteira; não é ataque. */
export function vzHop(sq, a, t, goal = 'saltar') { a.cds.hop = 3.5; a.airV = 7.2; a.airY = .02; sq.begin(a, { type: 'hop', dur: .72, anim: 'jump', animSpeed: 1.3, animFrom: 1.45, face: true, goal }); }
/** Mod 320 — fase pela vida, orçamento de dash e proporção espada × magia (com registro auditável em a.vzStats). */
function vzTick(sq, a, dt) {
  const ph = vzPhaseOf(a.hp, a.maxHp); if (ph !== a.vzPhase) { const was = a.vzPhase; a.vzPhase = ph; if (was !== undefined) sq.event('vzPhase', { actor: a, phase: ph }); }
  a.cdMul = Math.min(a.cdMul || 1, [1, .9, .74, .62][ph]);
  // Mod 395 — FÚRIA (< 50 %): mais rápido, mais dashes encadeados, decisões mais curtas; a aura é desenhada pelo jogo (evento vzFury)
  if (ph >= 2 && !a.vzFury && a.ownT) { a.vzFury = true; const sp = a.T.speed; a.T.speed = { walk: sp.walk * 1.2, run: sp.run * 1.24, strafe: sp.strafe * 1.25, back: sp.back * 1.2, turn: sp.turn * 1.3 }; a.T.dash = { ...a.T.dash, budget: 5, cd: .3, lockout: .75, speed: a.T.dash.speed * 1.15 }; a.T.decide = [.1, .17]; a.T.gap = .26; a.T.leap = { ...a.T.leap, cd: 4.6 }; sq.event('vzFury', { actor: a }); }
  const S = a.vzStats || (a.vzStats = { melee: 0, leap: 0, dash: 0, block: 0, shield: 0, spell: 0, log: [], dashAt: [] });
  if (a.act && a.act !== a._vzAct) { a._vzAct = a.act; const x = a.act, kind = x.type === 'cast' && x.skill && x.skill !== 'counter' ? 'spell' : x.type === 'melee' ? 'melee' : x.type === 'leap' ? 'leap' : x.type === 'dodge' ? 'dash' : x.type === 'block' ? 'block' : null;
    if (kind) { S[kind]++; if (kind !== 'block') { S.log.push(kind); if (S.log.length > VZ_MIX.window) S.log.shift(); } if (kind === 'dash') S.dashAt.push(sq.time); } }
  if (a.shield && a.shield.active && !a._vzShield) { a._vzShield = true; S.shield++; } else if (!(a.shield && a.shield.active)) a._vzShield = false;
  // magia demais nas últimas decisões → segura a próxima até a espada voltar a liderar
  const spells = S.log.filter(k => k === 'spell').length; if (S.log.length >= 6 && spells / S.log.length > VZ_MIX.maxSpell) a.cds.spellGap = Math.max(a.cds.spellGap || 0, 2.5);
  // dash: no máximo VZ_DASH.budget em VZ_DASH.window s; estourou → trava esquiva/avanço por um tempo (compromisso)
  S.dashAt = S.dashAt.filter(t0 => sq.time - t0 < VZ_DASH.window); if (S.dashAt.length >= (a.T.dash.budget || VZ_DASH.budget)) { a.cds.dodge = Math.max(a.cds.dodge || 0, (a.T.dash.lockout || VZ_DASH.lockout)); a.cds.lunge = Math.max(a.cds.lunge || 0, (a.T.dash.lockout || VZ_DASH.lockout)); a.cds.close = Math.max(a.cds.close || 0, (a.T.dash.lockout || VZ_DASH.lockout)); }
}
/** Proporção auditável (testes/QA): fração de decisões ofensivas de espada/manobra × magia. */
export function vzMix(a) { const S = a.vzStats; if (!S) return null; const off = S.melee + S.leap + S.dash, tot = off + S.spell; return { ...S, log: undefined, dashAt: undefined, swordShare: tot ? +(off / tot).toFixed(3) : null }; }
const showDistinct = a => a.used ? [...a.used].filter(id => id !== 'orbital').length : 0;
const varied = (a, id) => (a.lastSkill === id ? -.4 : 0) + (a.used && !a.used.has(id) ? .25 : 0); // não repete; mostra o kit inteiro
const markUsed = (a, id) => { a.lastSkill = id; if (a.used) a.used.add(id); };

/* ---------- Ruptura do Trono Abissal (MOD 252) ---------- */
/** Linha do tempo única (s.age): raise → charge → slash (preparo) → wave (feixe) → impact → fade. O ATO do bispo é
    'cast' com unstoppable (motor da esquadra): só cleanup sistêmico (parar a luta, sair da dimensão, remover o ator)
    pode abortar — e aí a magia é limpa na hora, sem hitbox fantasma. */
registerSkill('throne', {
  score(sq, a, t, c) { if (anyActive(sq, 'throne') || !c.see) return null; return .55 + (c.d > 6 ? .3 : 0) + clamp((a.style?.far || 0) / 4, 0, .3) + (a.T.throne.guardBreak ? .25 : 0) + (c.recovering ? .2 : 0) + varied(a, 'throne'); },
  spawn(sq, a, t) {
    const T = a.T.throne; markUsed(a, 'throne');
    const s = { id: sq.nextId++, type: 'throne', owner: a.id, kind: a.kind, T, tid: t.id, t: 0, age: 0, phase: 'raise', x: a.x, z: a.z, y: a.y, dx: Math.sin(a.yaw), dz: Math.cos(a.yaw), front: 0, len: T.range, hit: new Set(), guardBreak: !!T.guardBreak, dim: 0 };
    if (a.act) a.act.uninterruptibleSwordSpecial = s.id;
    sq.spells.push(s); sq.event('throne', { spell: s, actor: a }); return s;
  },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid) || live(sq)[0]; s.age += dt; if (t && (s.phase === 'raise' || s.phase === 'charge')) { s.aimX = t.x; s.aimZ = t.z; } /* Mod 395: só para a MIRA visual do vídeo de referência (não afeta o golpe) */
    s.dim = s.phase === 'raise' ? .45 * smooth(s.age / T.raise) : s.phase === 'charge' || s.phase === 'slash' ? .45 + .3 * smooth((s.age - T.raise) / (T.charge - T.raise)) : s.phase === 'wave' ? .75 : s.phase === 'impact' ? .75 * (1 - smooth(s.t / 1.2)) : 0;
    if (s.phase === 'raise' || s.phase === 'charge' || s.phase === 'slash') {
      // só cleanup sistêmico chega aqui (o ato é incancelável): limpa sem deixar hitbox
      if (!channeling(sq, s)) { s.phase = 'fade'; s.t = 0; s.cancel = true; s.dim = 0; sq.event('throneEnd', { spell: s, why: 'cleanup' }); return; }
      s.x = o.x; s.z = o.z; s.y = o.y;
      if (s.phase === 'raise' && s.age >= T.raise) { s.phase = 'charge'; s.t = 0; sq.event('throneCharge', { spell: s }); }
      else if (s.phase === 'charge' && s.age >= T.charge) { // mira travada no preparo do corte (com antecipação do alvo)
        const p = t ? lead(t, .3, 2.5) : { x: o.x + Math.sin(o.yaw), z: o.z + Math.cos(o.yaw) }, dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz) || 1;
        s.dx = dx / l; s.dz = dz / l; o.yaw = Math.atan2(s.dx, s.dz); if (o.act) o.act.face = false;
        s.len = clamp(l - 1, 8, T.range); s.phase = 'slash'; s.t = 0; sq.event('throneRaise', { spell: s });
      } else if (s.phase === 'slash' && s.age >= T.cut) {
        Object.assign(s, { phase: 'wave', t: 0, x: o.x + s.dx * 1.2, z: o.z + s.dz * 1.2, y: sq.ground(o.x, o.z), front: 0 }); sq.event('throneSlash', { spell: s });
      }
      return;
    }
    if (s.phase === 'wave') {
      // MOD 252: a lâmina colossal JÁ percorreu a trajetória no corte.
      // O feixe não é um segundo projétil: resolve TODO o contato em um tick
      // imediatamente após a pose da espada atingir T.cut.
      let stopAt = s.len, obstruction = false;
      // varredura de terreno primeiro; nunca dá dano através de parede.
      for (let d = .35; d <= s.len; d += .2) {
        if (sq.blocked(s.x + s.dx * d, s.z + s.dz * d)) {
          stopAt = Math.max(0, d - .12); obstruction = true; break;
        }
      }
      if (!obstruction && sq.blocked(s.x + s.dx * s.len, s.z + s.dz * s.len)) {
        stopAt = Math.max(0, s.len - .12); obstruction = true;
      }
      let contact = null;
      for (const tg of live(sq)) {
        if (s.hit.has(tg.id)) continue;
        const rx = tg.x - s.x, rz = tg.z - s.z;
        const along = rx * s.dx + rz * s.dz;
        const side = Math.abs(rx * s.dz - rz * s.dx);
        // Envelope de dano corresponde à casca visível: o VFX chega a 4,6 m.
        const visibleWidth = 1.1 + (T.w - 1.1) * smooth(along / Math.max(1, s.len * .45));
        if (along < -.3 || along > stopAt + tg.radius ||
            side > visibleWidth + tg.radius) continue;
        if ((tg.air || 0) > T.h) {
          if (!s.jumped) { s.jumped = true; sq.event('jumpedWave', { spell: s, target: tg.id }); }
          continue;
        }
        if (tg.iframes) continue; // dash invulnerável passa pela lâmina
        const at = clamp(along, 0, stopAt);
        if (!contact || at < contact.at) contact = { at, tg };
      }
      let outcome = null;
      if (contact) {
        stopAt = contact.at;
        s.hit.add(contact.tg.id);
        outcome = sq.damageTarget(contact.tg.id, T.dmg, {
          kind: 'throne', spell: s.id,
          x: s.x + s.dx * stopAt, z: s.z + s.dz * stopAt,
          knock: 0, guardBreak: s.guardBreak // Bispo 1: não desloca o herói para fora das explosões
        });
        sq.event('throneContact', { spell: s, target: contact.tg.id,
          result: outcome, damage: T.dmg, at: s.age });
      }
      s.front = stopAt;
      s.phase = 'impact'; s.t = 0; // impacto sempre é a consequência do CORTE
      s.impactKind = contact ? 'target' : obstruction ? 'terrain' : 'ground';
      s.impactTarget = contact?.tg.id ?? null;
      // Acerto: centro coincide com o corpo atingido, não com uma bomba depois.
      s.ix = contact ? contact.tg.x : s.x + s.dx * stopAt;
      s.iz = contact ? contact.tg.z : s.z + s.dz * stopAt;
      s.iy = sq.ground(s.ix, s.iz);
      sq.event('throneImpact', { spell: s, reason: s.impactKind });
      return;
    }
    if (s.phase === 'impact') {
      // MOD 252: a onda de choque varre uma distância REAL a partir do epicentro.
      // Dano direto ocorreu no corte; a expansão só alcança OUTROS alvos.
      if (!s.shocked && s.t >= T.shockAt) {
        s.shocked = true;
        sq.event('throneShockwave', { spell: s });
      }
      if (s.shocked) {
        const k = clamp((s.t - T.shockAt) / T.shockTravel, 0, 1);
        const waveRadius = 1.1 + 19 * (1 - (1 - k) ** 3);
        const oldRadius = s.waveRadius || 0;
        s.wavePassed = s.wavePassed || new Set();
        for (const tg of live(sq)) {
          if (s.hit.has(tg.id) || s.wavePassed.has(tg.id)) continue;
          const d = Math.hypot(tg.x - s.ix, tg.z - s.iz);
          if (d > T.endR + tg.radius || d > waveRadius + tg.radius) continue;
          // A onda PASSOU neste frame: nunca reaplica dano depois de a invulnerabilidade acabar.
          s.wavePassed.add(tg.id);
          if (tg.iframes || d < oldRadius - tg.radius) continue;
          if (sq.los && !sq.los(s.ix, s.iz, tg.x, tg.z)) continue;
          s.hit.add(tg.id);
          sq.damageTarget(tg.id, T.endDmg, { kind: 'throneImpact',
            spell: s.id, x: s.ix, z: s.iz, knock: 0 /* onda de choque sem empurrão */ });
        }
        s.waveRadius = waveRadius;
      }
      if (!s.blasted && s.t >= T.blast) {
        s.blasted = true;
        sq.event('throneBlast', { spell: s }); // Mod 320: segunda explosão no MESMO epicentro (s.ix/s.iz), dano abaixo
      }
      if (s.blasted && T.second && !s.secondDone) { // frente da segunda explosão: só quem ela TOCA, uma vez, nunca o que já passou
        const S2 = T.second, k = clamp((s.t - T.blast) / S2.grow, 0, 1), R = S2.r * (1 - (1 - k) ** 2), R0 = s.r2 || 0;
        s.hit2 = s.hit2 || new Set();
        for (const tg of live(sq)) {
          if (s.hit2.has(tg.id)) continue;
          const d = Math.hypot(tg.x - s.ix, tg.z - s.iz);
          if (d - tg.radius > R || d + tg.radius < R0) continue; // a frente ainda não chegou / já passou por dentro dele
          if ((tg.air || 0) > S2.h || tg.iframes) continue;
          if (sq.los && !sq.los(s.ix, s.iz, tg.x, tg.z)) continue;
          s.hit2.add(tg.id);
          const res = sq.damageTarget(tg.id, S2.dmg, { kind: 'throneSecond', spell: s.id, x: s.ix, z: s.iz, knock: 0 });
          sq.event('throneSecondHit', { spell: s, target: tg.id, result: res, damage: S2.dmg });
        }
        s.r2 = R; if (k >= 1) s.secondDone = true;
      }
      if (s.t >= T.impact) { s.phase = 'fade'; s.t = 0; }
    }
        else if (s.phase === 'fade' && s.t >= T.fade) s.dead = true;
  },
  danger(sq, s) { return s.phase === 'wave' ? { x: s.x + s.dx * s.front, z: s.z + s.dz * s.front, r: s.T.w + 1, until: .4 } : s.phase === 'impact' && s.T.second && !s.secondDone ? { x: s.ix, z: s.iz, r: s.T.second.r + .5, until: Math.max(.1, s.T.blast + s.T.second.grow - s.t) } : null; }
});


/* ---------- Floresta de Espinhos Abissais ---------- */
registerSkill('thorns', {
  score(sq, a, t, c) { if (anyActive(sq, 'thorns')) return null; return .55 + clamp((a.style?.dash || 0) / 3, 0, .35) + (c.still ? .2 : 0) + (c.d > 3 && c.d < 9 ? .15 : 0) + varied(a, 'thorns'); },
  spawn(sq, a, t) {
    const T = a.T.thorns; markUsed(a, 'thorns');
    const s = { id: sq.nextId++, type: 'thorns', owner: a.id, kind: a.kind, T, tid: t.id, t: 0, phase: 'run', wave: 0, spikes: [], sn: 0, nextAt: 0, waves: T.waves + (a.phase2 ? 1 : 0) };
    sq.spells.push(s); sq.event('thorns', { spell: s, actor: a }); return s;
  },
  step(sq, s, dt) {
    const T = s.T, t = sq.target(s.tid) || live(sq)[0];
    for (let i = s.spikes.length - 1; i >= 0; i--) { const p = s.spikes[i]; p.t += dt;
      if (p.phase === 'warn' && p.t >= p.warn) { p.phase = 'active'; p.t = 0; sq.event('thornRise', { spell: s, spike: p }); }
      else if (p.phase === 'active') {
        for (const tg of live(sq)) { // cápsula do espinho (base → ponta inclinada), um dano por onda e alvo
          const key = p.wave + ':' + tg.id; if (s.hitW && s.hitW.has(key)) continue; const bx = p.x, bz = p.z, ex = p.x + p.lx * T.len, ez = p.z + p.lz * T.len, wx = ex - bx, wz = ez - bz, u = clamp(((tg.x - bx) * wx + (tg.z - bz) * wz) / (wx * wx + wz * wz), 0, 1);
          if (Math.hypot(tg.x - (bx + wx * u), tg.z - (bz + wz * u)) > T.r + tg.radius || (tg.air || 0) > 1.4 + u || tg.iframes) continue;
          (s.hitW = s.hitW || new Set()).add(key); sq.damageTarget(tg.id, T.dmg, { kind: 'thorns', spell: s.id, x: p.x, z: p.z, knock: .5 });
        }
        if (p.t >= T.active) { p.phase = 'hold'; p.t = 0; }
      } else if (p.phase === 'hold' && p.t >= T.hold) { p.phase = 'retract'; p.t = 0; }
      else if (p.phase === 'retract' && p.t >= .35) s.spikes.splice(i, 1);
    }
    if (s.phase === 'run') {
      if (s.wave < s.waves && s.t >= s.nextAt && t) { placeWave(sq, s, t); s.wave++; s.nextAt = s.t + T.gap; }
      if (s.wave >= s.waves) s.phase = 'wait';
    } else if (!s.spikes.length) s.dead = true;
  },
  danger(sq, s) { return s.spikes.filter(p => p.phase === 'warn').map(p => ({ x: p.x, z: p.z, r: s.T.len, until: p.warn - p.t })); }
});
function placeWave(sq, s, t) {
  const T = s.T, bias = T.bias || 0, p = lead(t, T.lead, 2.5), o = sq.actor(s.owner), base = o ? Math.atan2(t.x - o.x, t.z - o.z) : 0;
  // arco assimétrico (nunca o círculo inteiro), deslocado para o lado do dash preferido; a 2ª onda pode atrasar (interceptação)
  const start = base + Math.PI * .5 + bias * .9 + (sq.rand() - .5) * .6, span = T.arc * (.75 + sq.rand() * .25), n = T.per + (s.wave % 2);
  for (let i = 0; i < n; i++) {
    const ang = start + span * (i / Math.max(1, n - 1)), d = T.ring[0] + sq.rand() * (T.ring[1] - T.ring[0]), x = p.x + Math.sin(ang) * d, z = p.z + Math.cos(ang) * d;
    if (sq.blocked(x, z)) continue; const lean = ang + Math.PI + (sq.rand() - .5) * 1.2; // inclinado para dentro, diagonal
    s.spikes.push({ id: ++s.sn, wave: s.wave, x, z, y: sq.ground(x, z), lx: Math.sin(lean), lz: Math.cos(lean), warn: T.warn + (s.wave === 1 ? (T.delay || 0) : 0) + i * .03, t: 0, phase: 'warn', seed: sq.rand() * 100, h: 2.4 + sq.rand() * 1.6 });
  }
  sq.event('thornWave', { spell: s, wave: s.wave });
}

/* ---------- Bombardeio Abissal Perseguidor (MOD 254) ---------- */
/** Padrões de mira por disparo (sem teleguiar depois de lançado): 0 previsão, 1 lateral +, 2 posição atual, 3 lateral −, 4 adiante. */
const BOMB_PATTERN = [0, 1, 2, 3, 0, 4, 1, 2, 3, 0, 4, 2, 1, 3];
registerSkill('bombard', {
  score(sq, a, t, c) { if (anyActive(sq, 'bombard') || !c.see) return null; return .5 + (c.d > 5 ? .25 : 0) + clamp((a.style?.far || 0) / 4, 0, .25) + clamp((a.style?.dash || 0) / 4, 0, .15) + varied(a, 'bombard'); },
  spawn(sq, a, t) {
    const T = a.T.bombard; markUsed(a, 'bombard'); const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    const s = { id: sq.nextId++, type: 'bombard', owner: a.id, kind: a.kind, T, tid: t.id, t: 0, age: 0, phase: 'rise', ox: a.x + fx * 2.5, oz: a.z + fz * 2.5, oy: a.y + T.alt, shots: [], fires: [], fired: 0, next: T.rise, lastFire: {}, hitAt: {} };
    sq.spells.push(s); sq.event('bombard', { spell: s, actor: a }); return s;
  },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner); s.age += dt;
    if (!o || !o.alive) { if (s.phase !== 'fade') { s.phase = 'fade'; s.t = 0; s.shots = s.shots.filter(p => p.state === 'boom'); s.fires.length = 0; sq.event('bombardEnd', { spell: s, why: 'owner' }); } } // sem dano depois do dono morrer
    if (s.phase === 'rise' && s.age >= T.rise) { s.phase = 'fire'; s.t = 0; }
    // emissor acompanha o bispo devagar (sobre o campo, entre ele e o alvo)
    const t = sq.target(s.tid) || live(sq)[0];
    if (o && o.alive && t) { const wx = o.x + (t.x - o.x) * .35, wz = o.z + (t.z - o.z) * .35, k = 1 - Math.exp(-dt * 1.2); s.ox += (wx - s.ox) * k; s.oz += (wz - s.oz) * k; s.oy = sq.ground(s.ox, s.oz) + T.alt; }
    // um disparo por vez: a mira é calculada AGORA e o ponto de impacto fica travado
    if (s.phase === 'fire' && s.age >= s.next && s.age < T.rise + T.dur - T.fall && t && t.alive) {
      const pat = BOMB_PATTERN[s.fired % BOMB_PATTERN.length], sp = Math.hypot(t.vx || 0, t.vz || 0), ux = sp > .3 ? t.vx / sp : 0, uz = sp > .3 ? t.vz / sp : 0;
      const lead = Math.min(T.leadCap, sp * T.lead), r1 = sq.rand(), r2 = sq.rand(), j = T.jitter * (.35 + .65 * r1), ja = r2 * Math.PI * 2;
      let x = t.x + ux * lead, z = t.z + uz * lead;
      if (pat === 1 || pat === 3) { const sd = pat === 1 ? 1 : -1, px = sp > .3 ? -uz : Math.cos(s.fired), pz = sp > .3 ? ux : Math.sin(s.fired); x += px * T.side * sd; z += pz * T.side * sd; }
      else if (pat === 2) { x = t.x; z = t.z; } else if (pat === 4) { const ah = Math.min(2.4, sp * .3); x += ux * ah; z += uz * ah; }
      x += Math.cos(ja) * j; z += Math.sin(ja) * j;
      const shot = { n: s.fired, fx: s.ox, fy: s.oy, fz: s.oz, x, z, y: sq.ground(x, z), tFire: s.age, tImpact: s.age + T.fall, state: 'fall', bt: 0, hit: new Set(), scale: .85 + .3 * sq.rand(), blocked: sq.blocked(x, z) };
      s.shots.push(shot); s.fired++; s.next = s.age + T.every * (.88 + .24 * sq.rand()); sq.event('bombardShot', { spell: s, shot });
    }
    for (const p of s.shots) {
      if (p.state === 'fall' && s.age >= p.tImpact) { // contato com o chão: dano NO ponto travado, uma vez por alvo
        p.state = 'boom'; p.bt = 0;
        for (const tg of live(sq)) { if (p.hit.has(tg.id) || tg.iframes || (tg.air || 0) > 2.4) continue; const d = Math.hypot(tg.x - p.x, tg.z - p.z); if (d > T.r * p.scale + tg.radius || !sq.los(p.x, p.z, tg.x, tg.z)) continue;
          p.hit.add(tg.id); s.hitAt[tg.id] = s.age; sq.damageTarget(tg.id, T.dmg, { kind: 'bombard', spell: s.id, x: p.x, z: p.z, knock: .7 }); }
        if (!p.blocked) { s.fires.push({ x: p.x, z: p.z, y: p.y, r: T.fireR * p.scale, born: s.age }); while (s.fires.length > T.maxFires) s.fires.shift(); }
        sq.event('bombardImpact', { spell: s, shot: p });
      } else if (p.state === 'boom') { p.bt += dt; if (p.bt > 2.2) p.state = 'done'; }
    }
    s.shots = s.shots.filter(p => p.state !== 'done');
    // fogo residual: risco leve, tique por alvo (um só tique mesmo com várias manchas; nunca no mesmo instante da explosão)
    s.fires = s.fires.filter(f => s.age - f.born < T.fireLife);
    for (const tg of live(sq)) { if (tg.iframes || (tg.air || 0) > .6) continue; if (s.age - (s.lastFire[tg.id] ?? -9) < T.fireTick || s.age - (s.hitAt[tg.id] ?? -9) < T.fireTick) continue;
      if (s.fires.some(f => s.age - f.born > .25 && Math.hypot(tg.x - f.x, tg.z - f.z) < f.r + tg.radius * .5)) { s.lastFire[tg.id] = s.age; sq.damageTarget(tg.id, T.fireDmg, { kind: 'bombardFire', spell: s.id, x: tg.x, z: tg.z, knock: 0 }); } }
    if (s.phase === 'fire' && s.age >= T.rise + T.dur) { s.phase = 'fade'; s.t = 0; sq.event('bombardEnd', { spell: s, why: 'done' }); }
    if (s.phase === 'fade' && !s.shots.length && !s.fires.length) s.dead = true;
  },
  danger(sq, s) { return s.shots.filter(p => p.state === 'fall').map(p => ({ x: p.x, z: p.z, r: s.T.r + .6, until: p.tImpact - s.age })); }
});

/* ---------- Extinção Orbital (ultimate única) ---------- */
/* Mod 320 — storyboard em 3 tomadas longas + queda jogável: awaken (A: câmera baixa atrás do herói, o bispo ergue a espada,
   a luz cai e o céu abre) → orbit (B: tomada orbital contínua, o ponto de luz vira meteoro) → entry (C: reentrada e plano
   aberto da arena; a câmera VOLTA ao jogador antes do impacto) → fall (jogável: sombra crescendo sobre o alvo TRAVADO) →
   impact (explosão por contato) → after. Sem dano global, sem cancelar se o dono zerar a vida (morte pendente). */
export const ORBITAL_PHASES = ['awaken', 'orbit', 'entry', 'fall', 'impact', 'after'];
export const ORBITAL_LOCKED = /^(awaken|orbit|entry)$/;
export { orbitalPath, orbitalMeteorAt, segSegDist, orbitalBlastR };
const capsule = (sq, tg) => { const y0 = (sq.ground ? sq.ground(tg.x, tg.z) : (tg.y || 0)) + (tg.air || 0), r = tg.radius || .42, h = tg.height || 1.8; return { a: { x: tg.x, y: y0 + r, z: tg.z }, b: { x: tg.x, y: y0 + Math.max(r, h - r), z: tg.z }, r }; };
/** Ponto da cápsula mais próximo de c, com a escala vertical do domo (elipsoide blastR × blastH). */
/** distância da cápsula ao centro no espaço normalizado do domo: a altura cresce JUNTO com o raio (proporção fixa blastR:blastH), igual ao desenho. */
function domeDist(c, cap, k) { const y = clamp(c.y, cap.a.y, cap.b.y), dy = (c.y - y) * k; return Math.hypot(c.x - cap.a.x, dy, c.z - cap.a.z) - cap.r; }
registerSkill('orbital', {
  score(sq, a) {
    if (a.ultUsed || anyActive(sq, 'orbital') || a.pendingDeath) return null; const T = a.T.orbital;
    if (a.hp >= a.maxHp * .5) return null; // Mod 435 (C4): ultimate de chefe só abaixo de 50 % da vida
    return showDistinct(a) >= T.needSkills || a.hp < a.maxHp * T.lowHp ? 1.8 : null; // só depois de mostrar o kit (ou progresso equivalente)
  },
  spawn(sq, a, t) {
    a.ultUsed = true; markUsed(a, 'orbital'); if (a.act) a.act.armor = true; // não é atordoado no meio do espetáculo
    const s = { id: sq.nextId++, type: 'orbital', owner: a.id, kind: a.kind, T: a.T.orbital, tid: t.id, t: 0, total: 0, phase: 'awaken', x: a.x, z: a.z, y: a.y, result: null, hitM: new Set(), hitB: new Set(), log: [] };
    for (const o of sq.spells) if (o !== s && o.type !== 'orbital' && o.owner === a.id) o.dead = true; // nada sobreposto
    sq.spells.push(s); sq.event('orbital', { spell: s, actor: a }); return s;
  },
  step(sq, s, dt) {
    const T = s.T, o = sq.actor(s.owner), t = sq.target(s.tid); s.total += dt;
    if (!o) { s.dead = true; return; } // limpeza sistêmica (ator removido da cena): nenhum dano
    // Mod 320: NÃO cancela por !owner.alive — o meteoro já foi chamado; com o dono em 0 a morte fica pendente até o resultado
    const dur = { awaken: T.awaken, orbit: T.orbit, entry: T.entry, fall: T.fall, impact: T.impact, after: T.after };
    s.dim = s.phase === 'awaken' ? .7 * smooth(s.t / .8) : s.phase === 'orbit' || s.phase === 'entry' ? .55 : s.phase === 'fall' ? .35 + .25 * smooth(s.t / T.fall) : s.phase === 'impact' ? .6 * (1 - smooth(s.t / 1.4)) : 0;
    if (s.phase === 'after') { if (!s.resolved) this.resolve(sq, s, o); if (s.t >= T.after) s.dead = true; return; }
    if ((s.phase === 'fall' || s.phase === 'impact') && !s.path) this.lock(sq, s, o, t); // PULAR direto para a queda: trava o alvo no mesmo tick
    if (s.phase === 'fall') this.fall(sq, s);
    if (s.phase === 'impact') this.blast(sq, s);
    if (s.t >= dur[s.phase]) {
      s.t -= dur[s.phase]; const next = ORBITAL_PHASES[ORBITAL_PHASES.indexOf(s.phase) + 1];
      if (next === 'entry' || (next === 'fall' && !s.path)) this.lock(sq, s, o, t); // alvo TRAVADO antes do plano aberto (o jogador vê onde cai)
      if (next === 'impact') this.fall(sq, s, true); // fecha o último trecho da trajetória no mesmo tick (nada atravessa entre frames)
      s.phase = next; sq.event('orbital_' + next, { spell: s });
      if (next === 'impact') { s.prevR = 0; sq.event('orbitalImpact', { spell: s, x: s.path.ix, z: s.path.iz }); this.blast(sq, s); }
    }
  },
  /** trava o epicentro: posição do alvo no instante (estável até o fim) e a direção de chegada vinda de trás do bispo */
  lock(sq, s, o, t) {
    const hx = t ? t.x : s.x + 6, hz = t ? t.z : s.z + 6, bx = o.x - hx, bz = o.z - hz, l = Math.hypot(bx, bz) || 1, fx = bx / l, fz = bz / l;
    const dx = -fx * .85 - fz * .25, dz = -fz * .85 + fx * .25, dy = -.62, n = Math.hypot(dx, dy, dz);
    s.path = { ix: hx, iz: hz, iy: sq.ground ? sq.ground(hx, hz) : 0, dx: dx / n, dy: dy / n, dz: dz / n };
    const m = orbitalPath(s); s.prevC = orbitalMeteorAt(s, T_DIST(s), {}); sq.event('orbitalLock', { spell: s, x: hx, z: hz, r: s.T.blastR, meteorR: s.T.meteorR, m });
  },
  /** corpo do meteoro: segmento percorrido neste tick (prevC→C) contra cada cápsula; triscar conta; uma vez por alvo */
  fall(sq, s, final = false) {
    if (!s.path) return; const T = s.T, dist = final ? 0 : orbitalPath(s).dist, C = orbitalMeteorAt(s, dist, {}), P = s.prevC || C;
    for (const tg of live(sq)) {
      if (s.hitM.has(tg.id)) continue; const cap = capsule(sq, tg), d = segSegDist(P, C, cap.a, cap.b) - cap.r;
      if (d > T.meteorR) continue; if (tg.iframes) continue; // esquiva com i-frames atravessa o corpo (não marca: se ainda tocar depois, conta)
      s.hitM.add(tg.id); const res = sq.damageTarget(tg.id, T.meteorDmg, { kind: 'orbitalMeteor', spell: s.id, x: C.x, z: C.z, knock: 0 });
      s.log.push({ k: 'meteor', id: tg.id, res, at: s.total }); sq.event('orbitalMeteorHit', { spell: s, target: tg.id, result: res });
    }
    s.prevC = C; s.meteor = C;
  },
  /** explosão: domo que cresce do epicentro; quem a borda ou o volume ativo TOCA leva 1 acerto; fora dele, zero */
  blast(sq, s) {
    const T = s.T, P = s.path, k = clamp(s.t / T.blastGrow, 0, 1); if (s.t > T.blastGrow + 1e-6 && s.blastDone) return;
    const R = orbitalBlastR(T, s.t), c = { x: P.ix, y: P.iy, z: P.iz };
    for (const tg of live(sq)) {
      if (s.hitB.has(tg.id)) continue; const cap = capsule(sq, tg); if (R <= 0 || domeDist(c, cap, T.blastR / T.blastH) > R) continue;
      if (tg.iframes) continue; if (sq.los && !sq.los(P.ix, P.iz, tg.x, tg.z)) continue;
      s.hitB.add(tg.id); const res = sq.damageTarget(tg.id, T.blastDmg, { kind: 'orbitalBlast', spell: s.id, x: P.ix, z: P.iz, knock: 0 });
      s.log.push({ k: 'blast', id: tg.id, res, at: s.total }); sq.event('orbitalBlastHit', { spell: s, target: tg.id, result: res });
    }
    s.blastR = R; if (k >= 1) s.blastDone = true;
  },
  /** resultado (UMA vez, depois de TODO dano resolvido): herói vivo → morte do chefe pendente se confirma (vitória única) */
  resolve(sq, s, o) {
    s.resolved = true; const t = sq.target(s.tid), heroAlive = !!(t && t.alive);
    s.result = s.hitM.size || s.hitB.size ? 'hit' : 'escaped'; sq.event('orbitalResult', { spell: s, target: s.tid, result: s.result, meteor: s.hitM.has(s.tid), blast: s.hitB.has(s.tid) });
    if (o.pendingDeath) {
      o.pendingDeath = false; o.act = null;
      if (heroAlive) { o.hp = 0; sq.event('deathConfirmed', { actor: o, spell: s }); sq.kill(o); }
      else { o.hp = Math.max(1, o.hp); sq.event('deathPendingDefeat', { actor: o, spell: s }); } // herói caiu: DERROTA, sem recompensa (o jogo reinicia o duelo)
    }
  },
  danger(sq, s) { return s.path && (s.phase === 'fall' || s.phase === 'impact') ? { x: s.path.ix, z: s.path.iz, r: s.T.blastR + 1, until: s.phase === 'fall' ? s.T.fall - s.t : .5 } : null; }
});
const T_DIST = s => orbitalPath(s).dist;
/** Mod 320: chefe com ultimate em curso segura a morte (vale até o resultado; depois, morte normal). */
export function orbitalHoldsDeath(sq, a) { return !!sq.spells.find(s => s.type === 'orbital' && s.owner === a.id && !s.resolved && !s.dead); }
export function orbitalActive(sq) { return sq ? sq.spells.find(s => s.type === 'orbital' && s.phase !== 'after') || null : null; }
export function orbitalSpell(sq) { return sq ? sq.spells.find(s => s.type === 'orbital') || null : null; }
