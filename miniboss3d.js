/**
 * Mod 445 (C5) — MINI-CHEFES DE VERDADE. Lógica pura, sem Three.js (o visual está em miniboss-look3d.js).
 *
 * Pedido do criador: "o mini boss é tipo a evolução dos demônios: mais forte, maior, com mais vida, com mais ataques e uma
 * barra de vida igual à dos Bispos". Antes eles tinham MENOS recursos que os demônios comuns: a ficha de mini-chefe apagava
 * salto, guarda e escudo, e o diretor de batalha (Mod 437) só valia para os comuns.
 *
 * Princípios (referência: elite/mini-chefe de RPG de ação): a versão evoluída tem de ensinar algo NOVO, não só ter mais vida;
 * golpe grande pede aviso longo; metade da vida muda o ritmo. Aqui cada um ganha golpes próprios na arma que já usa, o
 * combo aéreo da sua espécie (mais forte), escudo, e o MESMO diretor dos Bispos num ritmo abaixo do deles (bdTune).
 */
import { KINDS, SKILLS } from './enemy1-squad3d.js';
import './enemy2-squad3d.js';
import './enemy3-squad3d.js';
import './enemy4-squad3d.js';
import { BOSS_MOVES } from './boss-choreography3d.js';
import { withDirector, registerBossPowers } from './boss-director3d.js';
import { DEMON_AERIAL, startAerial, aerialReady } from './demon-aerial3d.js';
import { DEMON1_LEAP, DEMON1_SHIELD } from './demon1-combat3d.js';
import { SHIELD_SPECS } from './combat-defense3d.js';
import { MINI } from './miniboss-info3d.js';
import { TEMP_MELEE_ONLY_TEST } from './combat-melee-test-mode.js?v=mod329-export-bishop-duel';
export * from './miniboss-info3d.js';

/* ---------- golpes novos (mesma coreografia das armas: a lâmina desenhada é a que acerta) ----------
 * role: 'abre' (curto) · 'longo' (sequência da fúria) · 'fecha' (cobre distância) · 'pune' (herói errou ou defende) */
export const MINI_MOVES = Object.freeze({
  warden: [
    { id: 'Predator_Frenzy', label: 'Frenesi do Guardião', patterns: ['diagonal', 'reverse', 'diagonal', 'overhead'], hits: [.42, .72, 1.02, 1.5], duration: 2.15, advance: 1.2, glide: true, role: 'longo' },
    { id: 'Predator_Uproot', label: 'Garra Ascendente', patterns: ['rise', 'overhead'], hits: [.46, 1.02], duration: 1.6, advance: .6, role: 'pune' },
    { id: 'Predator_Pounce', label: 'Bote do Alto', patterns: ['overhead'], hits: [1.0], duration: 1.75, advance: 3.1, jump: 1.3, range: [2.3, 5], score: 1, cd: 6.5, role: 'fecha' }
  ],
  e2boss: [
    { id: 'Executor_Cyclone', label: 'Ciclone da Foice', patterns: ['spin', 'spin', 'overhead'], hits: [.82, 1.36, 2.05], duration: 2.9, advance: 1.9, glide: true, role: 'longo' },
    { id: 'Executor_Harvest', label: 'Colheita', patterns: ['reverse', 'rise'], hits: [.66, 1.2], duration: 1.95, advance: .7, role: 'pune' },
    { id: 'Executor_Charge', label: 'Investida do Carrasco', patterns: ['dash'], hits: [.84], duration: 1.7, advance: 3.4, range: [2.6, 6], score: 1, cd: 7, role: 'fecha' }
  ],
  e3boss: [
    { id: 'Katana_Tempestade', label: 'Tempestade Carmim', patterns: ['diagonal', 'reverse', 'rise', 'spin', 'overhead'], hits: [.5, .84, 1.18, 1.6, 2.18], duration: 2.85, advance: 1.7, glide: true, role: 'longo' },
    { id: 'Katana_Lua', label: 'Meia-lua Dupla', patterns: ['spin', 'reverse'], hits: [.62, 1.04], duration: 1.6, advance: .5, role: 'abre' },
    { id: 'Katana_Partida', label: 'Corte de Partida', patterns: ['reverse'], hits: [.46], duration: 1.25, advance: .4, retreat: 1.7, role: 'pune' }
  ]
});
const SCALE = { warden: .95, e2boss: 1.12, e3boss: 1 };
for (const [kind, list] of Object.entries(MINI_MOVES)) for (const m of list) {
  if (BOSS_MOVES[kind].some(x => x.id === m.id)) continue;
  m.kind = kind; m.open = m.hits[0] - .11; m.close = m.hits.at(-1) + .11; m.recovery = m.duration - m.close; m.damageScale = SCALE[kind] * (m.hits.length >= 4 ? .8 : m.hits.length === 1 ? 1.3 : 1);
  BOSS_MOVES[kind].push(m);
}

/** Escolha do golpe: situação + fúria, sem repetir os dois últimos. Só golpes de perto (os de distância têm faixa própria). */
export function pickMiniMove(sq, a, t, near) {
  const st = sq.study(t.id), gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius, recovering = sq.time - st.lastAttack < .9, recent = new Set((a.miniHist || []).slice(-2));
  let best = null, bs = -9;
  for (const m of near) {
    if (recent.has(m.id)) continue;
    let s = .5 + sq.rand() * .45;
    if (m.role === 'longo') s += a.phase2 ? .7 : -.15;
    if (m.role === 'pune') s += recovering || t.blocking ? .4 : 0;
    if (m.advance > 1 && gap > 1.1) s += .25;
    if (m.retreat && a.hp < a.maxHp * .6) s += .1;
    if (s > bs) { bs = s; best = m; }
  }
  if (best) (a.miniHist = [...(a.miniHist || []).slice(-1), best.id]);
  return best;
}

/** Cadeias do Guardião da Torre (Demônio 4): as da espécie mais duas só dele. */
export const MINI_D4_COMBOS = Object.freeze({ colosso: ['rabada', 'ferrao', 'bote'], carnificina: ['gancho', 'reves', 'mordida', 'frenesi'] });

const scaleSeg = (m, k) => Object.freeze({ ...m, reach: m.reach + .45, hits: m.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k), ...(h.wave ? { wave: { ...h.wave, radius: h.wave.radius * 1.35, dmg: Math.round(h.wave.dmg * k) } } : {}) })) });
/** Combo aéreo da espécie na versão do mini-chefe: mais alcance, dano e onda maior; o aviso no chão é mais longo. */
export function miniAerial(A, k = 1.4) { return Object.freeze({ ...A, crouch: A.crouch + .12, cd: A.cd * .85, recover: A.recover + .12, up: scaleSeg(A.up, k), air: scaleSeg(A.air, k), dive: scaleSeg(A.dive, k) }); }

const idle = () => {};
/** Poderes da própria ficha no ritmo do diretor (as recargas deles continuam valendo). */
const powersOf = (kind, ids) => registerBossPowers(kind, ids.map(id => ({
  id, gap: [Math.max(0, KINDS[kind][id].min - .9), KINDS[kind][id].max - .5], cd: KINDS[kind][id].cd,
  ok: (sq, a, t) => !a.cds[id] && !a.cds.spellGap && !(id === 'judgment' && sq.time < (sq.judgmentUntil || 0)) && !(SKILLS[id] && sq.spells.some(s => s.type === id && s.phase !== 'fade')),
  start: (sq, a, t) => { sq.startCast(a, t, id); return !!a.act; } })));

function upgrade(kind, extra) {
  const T = KINDS[kind], M = MINI[kind]; if (T.mini) return; // uma vez só
  Object.assign(T, {
    melee: { ...T.melee, dmg: Math.round(T.melee.dmg * M.dmg) }, radius: T.radius * 1.08, mini: true,
    bdTune: Object.freeze({ string: M.string, power: M.power, dash: M.dash, evade: M.evade, shield: .3, leap: kind === 'warden' ? 0 : .4 }),
    brain: TEMP_MELEE_ONLY_TEST ? undefined : withDirector(idle), shieldAI: { ...DEMON1_SHIELD, gap: 2.4 }
  }, extra);
  if (T.brain && T.kit !== null) powersOf(kind, (T.kit && T.kit.length ? T.kit : kind === 'warden' ? ['claws', 'spiral', 'judgment'] : []).filter(id => T[id]));
}
const air = (A, min = -1) => ({ aerial: TEMP_MELEE_ONLY_TEST ? undefined : miniAerial({ ...A, min }), bdAir: (sq, a, t) => { const gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius; if (aerialReady(a, gap)) startAerial(sq, a, t); } });

upgrade('warden', { pickMove: pickMiniMove, shield: TEMP_MELEE_ONLY_TEST ? null : SHIELD_SPECS.demon1,
  leap: TEMP_MELEE_ONLY_TEST ? null : Object.freeze({ ...DEMON1_LEAP, crouch: .26, cd: 7, recover: .6, strike: { r: 2.2, dmg: 20, arc: -.2 } }) });
upgrade('e2boss', { pickMove: pickMiniMove, shield: TEMP_MELEE_ONLY_TEST ? null : SHIELD_SPECS.demon2, ...air(DEMON_AERIAL.e2) });
upgrade('e3boss', { pickMove: pickMiniMove, ...air(DEMON_AERIAL.e3) });
const pickD4 = KINDS.e4boss.pickCombo;
upgrade('e4boss', { shield: TEMP_MELEE_ONLY_TEST ? null : SHIELD_SPECS.demon4, guardPose: KINDS.e4.guardPose, riposte: 'reves', ...air(DEMON_AERIAL.e4),
  pickCombo: (sq, a, t) => { const own = a.phase2 ? .5 : .22; if (!a.miniOwn && sq.rand() < own) { a.miniOwn = true; return { list: [...MINI_D4_COMBOS[a.phase2 ? 'carnificina' : 'colosso']], i: 0 }; } a.miniOwn = false; return pickD4(sq, a, t); } });
