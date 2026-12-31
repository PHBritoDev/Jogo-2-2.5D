/**
 * MISSÃO 21/11 — GANÂNCIA (Pecado da Dimensão V) no motor da esquadra, com os GLBs NOVOS e TRÊS FASES.
 *  I  · NewGanancia1.glb (12 clipes reais: Idle_14, baseball_pitching, Arise, Dead…) — par de foices ↔ lança + picareta.
 *  II · NewGanancia2.glb (18 clipes reais: Dive_Down_and_Land(_2), Upside_Down_Rope_Hang_1, Weapon_Combo_2…) — voo real,
 *       mergulho, pouso invertido no teto, duas foices autônomas enquanto luta e QUATRO mini-sóis.
 *  III· o MESMO corpo da fase II: cai, se ergue (Arise) e explode em energia; chifres ×2, asas maiores, par inferior de
 *       asas (GananciaAsas2.glb), arsenal telecinético das 4 armas em órbita, garras demoníacas e a BOCA do abismo.
 * Esta é a LÓGICA (determinística por dt, sem Three.js). Desenho/rig: greed-runtime3d.js; VFX: greed-vfx3d.js.
 *
 * Regras de dano (todas com ID próprio de ataque e teste varrido de segmento):
 *  • golpe corpo a corpo: um dano por janela de contato (motor + traço real do GLB), cada janela conta;
 *  • arma autônoma: cada golpe da coreografia tem janela própria (strike.id) e testa o gume do quadro anterior→atual;
 *  • lança: um acerto por arremesso, PERFURA o escudo (pierceShield), não pode ser rebatida; some em 5 s;
 *  • mini-sol: impacto direto OU explosão (nunca os dois do mesmo sol no mesmo alvo); cada sol é independente;
 *  • esfera do abismo: idem (impacto direto OU explosão), primeira aos ~34 s da fase III, depois 36 → 22 s com a vida.
 */
import { paradoVivo } from './parado-vivo.js';
import { registerKind, E1, SKILLS } from './enemy1-squad3d.js';
import { withDirector, registerBossPowers } from './boss-director3d.js';
import { SHIELD_SPECS } from './combat-defense3d.js';
import { GA, arcanaLive, arcanaCd } from './greed-arcana3d.js'; // Mod 389: vórtice, selos e portais
import { BOSS_MOVES } from './boss-choreography3d.js';
import { bladeContact } from './sword-rites3d.js';
import { vxAim } from './veraxion-squad3d.js';
import { RITE } from './greed-eye-rite3d.js?v=mod377'; // MOD 377: durações do Rito do Olho (transição II → III)

export const GREED_BOSS_BUILD = '342-ganancia-tres-fases';
export const GK_FILE1 = './NewGanancia1.glb?v=mod379-modelos', GK_FILE2 = './NewGanancia2.glb?v=mod390-asas', GK_WINGS = './GananciaAsas2.glb?v=mod342';
const COMMON_ROLES = { walk: 'Walking', run: 'Running', dash: 'Unarmed_Vault', attack: 'Double_Combo_Attack', attack2: 'Left_Slash', block: 'GK_guard', hit: 'GK_hit', cast: 'GK_cast', death: 'Dead', arise: 'Arise',
  gk_double: 'Double_Combo_Attack', gk_left: 'Left_Slash', gk_triple: 'Triple_Combo_Attack', gk_wc: 'Weapon_Combo', gk_wc1: 'Weapon_Combo_1' };
export const GK_ROLES_A = Object.freeze({ ...COMMON_ROLES, idle: 'GK_idle', gk_pitch: 'baseball_pitching' });
export const GK_ROLES_B = Object.freeze({ ...COMMON_ROLES, idle: 'GK_idle', gk_pitch: 'GK_pitch', gk_wc2: 'Weapon_Combo_2', gk_rslash: 'Right_Hand_Sword_Slash', gk_axe: 'Axe_Spin_Attack', gk_spin: 'Double_Blade_Spin',
  gk_fly: 'GK_fly', gk_dive: 'GK_dive', gk_land: 'GK_land', gk_hang: 'Upside_Down_Rope_Hang_1', gk_jump: 'GK_jump', gk_perch: 'GK_perch' });
export const GK_IN_PLACE = Object.freeze(['dash', 'attack', 'attack2', 'death', 'hit', 'arise', 'gk_double', 'gk_left', 'gk_triple', 'gk_wc', 'gk_wc1', 'gk_wc2', 'gk_pitch', 'gk_rslash', 'gk_axe', 'gk_spin', 'gk_dive', 'gk_land', 'gk_jump', 'gk_fly', 'gk_perch']);
export const GK_TIME = Object.freeze({ dash: { from: .05, speed: 1.35 } });
/** Ossos das asas da fase II (inspeção do GLB): bases nas costas e cadeias superiores; chifres e mandíbula. */
export const GK_BONES = Object.freeze({ wingParts: ['Root', 'Arm', 'Fore', 'Hand', 'FrontA', 'FrontB', 'BackA', 'BackB'], wingBaseR: 'WingR_Root', wingBaseL: 'WingL_Root', /* MOD 390: rig novo (Blender) */ horns: ['Bone_043', 'Bone_045'], jaw: 'Bone_047' });

const ROOTED = new WeakSet();
function anchorRoot(clips, refName) { // raiz única: quadril horizontal fixo no do clipe de referência (sem salto entre golpes)
  const ref = clips.find(c => c.name === refName)?.tracks.find(t => /hips[^.]*\.position$/i.test(t.name)); if (!ref) return; const ax = ref.values[0], az = ref.values[2];
  for (const c of clips) { if (ROOTED.has(c)) continue; ROOTED.add(c); const tr = c.tracks.find(t => /hips[^.]*\.position$/i.test(t.name)); if (!tr) continue; const v = tr.values, dx = ax - v[0], dz = az - v[2]; for (let i = 0; i < v.length; i += 3) { v[i] += dx; v[i + 2] += dz; } }
}
function synth(T, clips, specs, ref) {
  anchorRoot(clips, ref); const by = n => clips.find(c => c.name === n), out = [], refY = by(ref)?.tracks.find(t => /hips[^.]*\.position$/i.test(t.name))?.values[1] ?? .85;
  for (const [name, src, a, b, flatY] of specs) { const s = by(src); if (!s) continue; const c = T.AnimationUtils.subclip(s, name, a, b, 30);
    // 22/11 (Etapa 4): Dive_Down_and_Land_2 começa com o quadril a 8,8 u (~14 m) — o corpo "sumia" no voo. A altura do voo é do ator
    // (airY); o clipe só dá a POSTURA: 'flat' fixa o quadril na altura de pé; 'shift' alinha o fim do clipe à altura de pé (pouso).
    if (flatY) for (const tr of c.tracks) if (/hips[^.]*\.position$/i.test(tr.name)) { const v = tr.values, yL = v[v.length - 2], y0 = v[1];
      for (let i = 0; i < v.length; i += 3) v[i + 1] = flatY === 'shift' ? clamp(v[i + 1] - yL + refY, refY * .45, refY * 1.2) : refY + clamp(v[i + 1] - y0, -.15, .15); }
    ROOTED.add(c); out.push(c); }
  return out;
}
export function gkSynthA(T, clips) { return synth(T, clips, [['GK_idle', 'Idle_14', 0, 96], ['GK_guard', 'Weapon_Combo', 0, 6], ['GK_hit', 'Double_Combo_Attack', 52, 62], ['GK_cast', 'Idle_14', 129, 156]], 'Idle_14'); }
export function gkSynthB(T, clips) {
  // Mod 389: o voo usava os quadros 0–3 de Dive_Down_and_Land_2 — pose DEGENERADA (corpo esticado num fio, de cabeça para baixo na
  // leitura). Agora: GK_fly = Basic_Jump 45–50 (ereto, pernas recolhidas, braços abertos) e o mergulho começa no quadro 18 (pose válida).
  // Mod 456: o pouso usava Dive_Down_and_Land 24–48, medido no osso: cabeça 0,7 m ABAIXO do quadril (de ponta-cabeça). Agora são os
  // quadros 76–102 de Weapon_Combo_1: chega agachado, com os pés no chão, e levanta. O voo fica numa pose só (repetia 5 quadros e tremia);
  // o movimento do corpo no ar vem do runtime.
  // asas: sem trilhas (ficam 100 % procedurais — nenhum clipe do GLB as move; o runtime as anima por ossos)
  for (const c of clips) c.tracks = c.tracks.filter(t => !/^Bone_0(4[89]|5[0-9]|8[0-9]|9[0-2]|3[01])\./.test(t.name));
  const out = synth(T, clips, [['GK_guard', 'Weapon_Combo', 0, 6], ['GK_hit', 'Double_Combo_Attack', 52, 62], ['GK_cast', 'Arise', 40, 55], ['GK_pitch', 'Right_Hand_Sword_Slash', 0, 45],
    ['GK_fly', 'Basic_Jump', 46, 48, 'flat'], ['GK_dive', 'Dive_Down_and_Land_2', 18, 30, 'flat'], ['GK_land', 'Weapon_Combo_1', 76, 102, 'shift'], ['GK_jump', 'Basic_Jump', 40, 60, 'flat'], ['GK_perch', 'Basic_Jump', 22, 26, 'flat']], 'Walking'); /* MOD 390: GK_perch = agachamento do salto (pés na parede, mola armada) */
  const p = paradoVivo(T, clips.find(c => c.name === 'Arise'), 'GK_idle', 50, { volta: 6.8 }); if (p) { ROOTED.add(p); out.push(p); } return out;
}
/** Fase II: MOD 390 — as asas têm rig próprio (WingR_/WingL_*, filhos de UpperChest, pesos refeitos no Blender); nada a reparentar. */
export function gkPrepareB(T, model) {
  const bone = {}; model.traverse(o => { if (o.isBone) bone[o.name] = o; });
  const bR = bone[GK_BONES.wingBaseR], bL = bone[GK_BONES.wingBaseL];
  return !!(bR && bL);
}

/* ---------------- golpes (instantes medidos no pico de velocidade da ponta, por mão) ---------------- */
const MA = [
  { id: 'Ceifa_Gemea', clip: 'gk_double', label: 'Ceifa Gêmea', hits: [.7, 1.2], hands: ['R', 'R'], duration: 1.65, advance: 1.2, glide: true, weight: 1, rate: 1.4 },
  { id: 'Tributo_Triplo', clip: 'gk_triple', label: 'Tributo Triplo', hits: [.77, 1.53, 2.23], hands: ['R', 'R', 'R'], duration: 2.55, advance: 1.3, glide: true, weight: 1.1, rate: 1.5 },
  { id: 'Usura_Cruzada', clip: 'gk_wc', label: 'Usura Cruzada', hits: [.77, 1.3, 2.37], hands: ['R', 'R', 'R'], duration: 2.7, advance: 1.1, glide: true, weight: 1, rate: 1.5 },
  { id: 'Pendulo_do_Ouro', clip: 'gk_wc1', label: 'Pêndulo do Ouro', hits: [.67, 1.67, 2.47], hands: ['R', 'L', 'R'], duration: 2.8, advance: 1.2, glide: true, weight: .9, rate: 1.45 },
  { id: 'Corte_Avaro', clip: 'gk_left', label: 'Corte Avaro', hits: [.87, 1.37], hands: ['R', 'R'], duration: 1.8, advance: .7, weight: .8, rate: 1.35 }
];
const MB = [
  ...MA.map(m => ({ ...m })),
  { id: 'Juizo_Quadruplo', clip: 'gk_wc2', label: 'Juízo Quádruplo', hits: [1.17, 2.0, 2.17, 3.0], hands: ['R', 'R', 'R', 'R'], duration: 3.35, advance: 1.4, glide: true, weight: .9, rate: 1.55, minPhase: 1 },
  { id: 'Rodopio_Asas', clip: 'gk_spin', label: 'Rodopio das Asas', hits: [.83, 1.37, 1.7], hands: ['R', 'L', 'R'], duration: 2.1, advance: .5, spin: true, weight: .8, rate: 1.35, aimMax: 2.2 },
  { id: 'Machado_do_Dizimo', clip: 'gk_axe', label: 'Machado do Dízimo', hits: [.97, 1.17], hands: ['R', 'R'], duration: 1.6, advance: .8, weight: .8, rate: 1.3 },
  { id: 'Talho_Relampago', clip: 'gk_rslash', label: 'Talho Relâmpago', hits: [.7], hands: ['R'], duration: 1.15, advance: 1.6, fast: true, weight: .7, rate: 1.2 }
];
for (const m of MA) m.kindKey = 'greedA'; for (const m of MB) m.kindKey = 'greedB';
BOSS_MOVES.greedA = MA; BOSS_MOVES.greedB = MB;
for (const [k, list] of [['greedA', MA], ['greedB', MB]]) for (const m of list) { m.kind = k; m.open = m.hits[0] - .11; m.close = m.hits.at(-1) + .11; m.recovery = m.duration - m.close; m.damageScale = 1.05; }
export const GK_MOVES_A = MA, GK_MOVES_B = MB;

/* ---------------- números (frações da vida do herói ~500–650; nada de one-shot) ---------------- */
export const GK = Object.freeze({
  dash: { speed: 13.5, time: .22, cd: .6, minStart: .6 },
  scythe: { life: 10, speed: 11, maxSpeed: 7.8, accel: 20, keep: 1.35, windup: .34, strikeDur: .3, recoil: .38, dmg: 9, reach: 1.45, clashR: 2.3, clashCd: .6, stun: .9, repel: 9 },
  spear: { speed: 18, turn: 1.7, life: 5, radius: .55, dmg: 22, gap: [3.5, 16], cd: 9, release: 1.15 },
  throw: { release: 1.15, gap: [2, 12], cd: 8, phase2Release: .7, p1Dur: 1.6, p1Speed: 1.45 }, // 22/11: arremesso da fase I 45% mais rápido (o vídeo de 9 s mostrava ritmo lento)
  fly: { crouch: .24, /* Mod 456: agacha antes de subir */ alt: 4.4, ceilMargin: 2.2, rise: 6, cruise: [1.4, 2.4], radius: 7, speed: 6.5, diveSpeed: 15, hang: 3.6, cd: 18, minCeil: 7.5, maxCeil: 22, spotSpeed: 11 },
  suns: { n: 4, form: .55, hold: .35, gap: .3, speed: 30, radius: 1.7, /* Mod 427→428: o criador achou os sóis lentos demais (13 m/s): 30 m/s, mira com antecipação; ainda dá para desviar no dash */ boom: 4.6, direct: 14, area: 8, cd: 30 },
  // MOD 377 — MERGULHO BALÍSTICO DE RUPTURA: do ponto de apoio válido, telegraph curto (fratura + linha de mira), impulso
  // de projétil rumo à posição REAL do herói (travada no fim da preparação), impacto concentrado e recuperação no chão.
  rupture: { chance: 1, cd: 18, brace: .62, speed: 34, radius: 1.35, dmg: 26, recover: .9, minDist: 5, maxDist: 34, slide: { v: 10, decay: 4.2, dur: .7, radius: 1.05, dmg: 9 } }, // Mod 389: SEMPRE após a rajada (se válido) + arrasto do impacto // 22/11 (Etapa 5): sóis ~4× maiores (raio 1,7 m) e área proporcional
  // MOD 390 — INVESTIDA DA PAREDE: voa (batida real) até um ponto da PAREDE, pousa de pés nela, encolhe mirando o herói e dispara
  // como bala (mesmo mergulho/impacto/arrasto da ruptura): impacto pequeno e rachadura curta no chão.
  wall: { alt: [4.2, 8.5], minD: 7, maxD: 44, approach: 13, flare: 3.2, perch: .78, cd: 16, foot: .22 },
  abyss: { first: [32, 38], slow: 25, fast: 20, charge: 4.2, speed: 42, /* Mod 456: 24 → 42 m/s (o criador achou lenta); o dash ainda livra */ radius: 2.6, boom: 6.5, direct: 24, area: 12 }, // 22/11 (Etapa 6): carga gradual dentro da garganta, ~2,5× mais rápida, ~3× maior
  tele: { duel: [6, 8], orbitR: 1.7 },
  phase: { fall: 2.6, vanish: 2.5 /* Mod 430: o corpo da fase I vira cinza ANTES do corpo da fase II surgir (nunca dois corpos juntos) */, arise: 1.9, revive: { die: 2.2, hold: .8, charge: RITE.charge, rise: RITE.rise, burst: RITE.burst, reveal: RITE.reveal } } // MOD 377: diretor II→III com o Rito do Olho (~15,5 s; HP/fases/hitboxes inalterados, i-frames em todo o rito)
});
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const SETS = { scythes: { R: 'B', L: 'A' }, spearblade: { R: 'C', L: 'D' } };

/* ---------------- estado por chefe ---------------- */
function gkInit(sq, a) {
  if (a.gk) return a.gk;
  const g = a.gk = { phase: a.kind === 'greedA' ? 1 : 2, set: 'scythes', hands: { ...SETS.scythes }, away: {}, ents: [], spear: null, suns: [], sphere: null, abyssT: null, nextId: 1,
    stats: { combos: 0, throws: 0, spears: 0, spearHit: 0, spearPierce: 0, flights: 0, dives: 0, hangs: 0, suns: 0, sunHit: 0, sunArea: 0, scytheHit: 0, scytheBlock: 0, clash: 0, falls: 0, abyss: 0, abyssHit: 0, tele: 0, swaps: 0 }, swapT: 0 };
  a.vgStats = g.stats; return g;
}
function setHands(a, set) { const g = a.gk; g.set = set; for (const h of ['R', 'L']) { const k = SETS[set][h]; g.hands[h] = g.away[k] ? null : k; } }
/** Se uma arma sai da mão, o chefe materializa na mão o PAR alternativo (o que não estiver em campo). */
function resummon(sq, a) {
  const g = a.gk; if (g.phase >= 3) { g.hands.R = g.hands.L = null; return; }
  const want = g.away.A || g.away.B ? 'spearblade' : g.away.C || g.away.D ? 'scythes' : g.set;
  if (want !== g.set || !g.hands.R || !g.hands.L) { const before = JSON.stringify(g.hands); setHands(a, want); if (JSON.stringify(g.hands) !== before) { g.stats.swaps++; sq.event('gkSwap', { actor: a, hands: { ...g.hands } }); } }
}
/** Vida zerada nas fases I e II: em vez de morrer, começa a transição (o motor não mata porque a vida volta a 1). */
export function gkHoldDeath(sq, a) { const g = gkInit(sq, a); if (g.phase >= 3 || (a.act && a.act.type === 'gkPhase')) return false; if (a.kind === 'greedA') startPhaseOut(sq, a); else startRevive(sq, a); return false; }

/* ---------------- armas autônomas (foices; na fase III, as quatro) ---------------- */
/** 22/11 (Etapa 2) — COREOGRAFIA das armas autônomas: cada golpe é um arco REAL num plano (h horizontal, d diagonal, v
 *  vertical, spin giro, thrust estocada): preparo (recua/sobe ao ângulo inicial + avanço do "empunhador invisível"),
 *  varredura rápida com o gume liderando, continuação com freio e retirada. a0/a1 = ângulo da haste no plano (rad), h = altura
 *  do pivô (punho), r = distância de golpe, lunge = avanço no preparo, win = janelas de dano (giro tem 2). */
const CHOREO = {
  A: [{ p: 'h', a0: -2.1, a1: 1.9, h: 1.15, r: 1.2, lunge: 1.1 }, { p: 'd', a0: 2.2, a1: -1.5, h: 1.55, r: 1.15, tilt: .75, lunge: .9 }, { p: 'spin', a0: 0, a1: 4 * Math.PI, h: 1.05, r: 1.0, lunge: 2.2, win: 2, dur: .62 },
    { p: 'v', a0: 2.4, a1: -.55, h: 1.5, r: 1.05, lunge: 1 }, { p: 'dive', h: 3.3, r: 1, lunge: 0, ph3: true, dur: .3 }, { p: 'h', a0: 2.0, a1: -2.0, h: .95, r: 1.25, lunge: 1.2 }],
  B: [{ p: 'd', a0: -2.2, a1: 1.6, h: 1.6, r: 1.15, tilt: -.7, lunge: 1 }, { p: 'h', a0: 2.1, a1: -1.9, h: 1.1, r: 1.2, lunge: 1.1 }, { p: 'v', a0: 2.5, a1: -.6, h: 1.6, r: 1.0, lunge: .9, slam: true },
    { p: 'spin', a0: 0, a1: -4 * Math.PI, h: 1.1, r: 1.0, lunge: 2, win: 2, dur: .6 }, { p: 'dive', h: 3.1, r: 1, lunge: 0, ph3: true, dur: .3 }, { p: 'd', a0: 1.9, a1: -2.0, h: 1.4, r: 1.2, tilt: .6, lunge: 1 }],
  C: [{ p: 'thrust', h: 1.25, r: 2.15, lunge: 1.6 }, { p: 'thrust', h: .95, r: 2.05, lunge: 1.8 }, { p: 'h', a0: -1.8, a1: 1.8, h: 1.1, r: 1.85, lunge: .8 }],
  D: [{ p: 'v', a0: 2.5, a1: -.7, h: 1.6, r: 1.0, lunge: 1, slam: true }, { p: 'd', a0: -2.0, a1: 1.7, h: 1.5, r: 1.05, tilt: -.6, lunge: 1 }, { p: 'h', a0: 1.9, a1: -1.9, h: 1.05, r: 1.1, lunge: 1.1 },
    { p: 'thrust', h: 1.2, r: 1.25, lunge: 1.4 }]
};
/** Trechos de dano LOCAIS (o gume real de greed-weapons3d.js: 3 trechos do fio + haste; lança: ponta + haste). Teste: iguais ao userData.edges. */
export const GK_WEAPON_EDGES = Object.freeze({
  A: [[[.21, 1.19, 0], [.43, 1.21, 0]], [[.43, 1.21, 0], [.87, .94, 0]], [[.87, .94, 0], [1.25, .46, 0]], [[0, .6, 0], [0, 1.52, 0]]],
  B: [[[.22, 1.17, 0], [.4, 1.2, 0]], [[.4, 1.2, 0], [.82, .92, 0]], [[.82, .92, 0], [1.19, .42, 0]], [[0, .6, 0], [0, 1.5, 0]]],
  C: [[[0, 1.5, 0], [0, 2.56, 0]], [[0, .4, 0], [0, 1.5, 0]]],
  D: [[[.13, .97, 0], [.42, .93, 0]], [[.42, .93, 0], [.85, .6, 0]], [[-.13, .98, 0], [-.79, .66, 0]], [[0, .5, 0], [0, 1.42, 0]]]
});
function weaponSegs(e) { const L = GK_WEAPON_EDGES[e.key] || GK_WEAPON_EDGES.A, [X0, X1, X2] = e.X || [1, 0, 0], [Y0, Y1, Y2] = e.ax, [Z0, Z1, Z2] = e.nrm;
  const w = ([x, y, z]) => ({ x: e.x + X0 * x + Y0 * y + Z0 * z, y: e.y + X1 * x + Y1 * y + Z1 * z, z: e.z + X2 * x + Y2 * y + Z2 * z }); return L.map(([a, b]) => [w(a), w(b)]); }
/** Pose da arma num golpe: haste = cos θ·u + sin θ·v no plano do golpe; o gume (+X do modelo) LIDERA a varredura. */
function strikePose(e, c, th, sgn, f, r) { const up = [0, 1, 0]; let u, v;
  if (c.p === 'v') { u = f; v = up; } else if (c.p === 'd') { const t = c.tilt || .7; u = f; v = [r[0] * Math.cos(t), Math.sin(t), r[2] * Math.cos(t)]; } else { u = f; v = r; }
  const cs = Math.cos(th), sn = Math.sin(th), h = [cs * u[0] + sn * v[0], cs * u[1] + sn * v[1], cs * u[2] + sn * v[2]], tg = [-sn * u[0] + cs * v[0], -sn * u[1] + cs * v[1], -sn * u[2] + cs * v[2]];
  const X = tg.map(q => q * sgn), N = [X[1] * h[2] - X[2] * h[1], X[2] * h[0] - X[0] * h[2], X[0] * h[1] - X[1] * h[0]]; e.ax = h; e.X = X; e.nrm = N; }

function launchBlade(sq, a, key, t, side, mode = 'outbound') {
  const g = a.gk, S = GK.scythe, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fx;
  const e = { id: g.nextId++, key, owner: a.id, mode, t: 0, life: mode === 'tele' ? GK.tele.duel[0] + sq.rand() * (GK.tele.duel[1] - GK.tele.duel[0]) : S.life,
    x: a.x + rx * side * .6, y: a.y + 1.5, z: a.z + rz * side * .6, vx: (rx * side * .85 + fx * .55) * S.speed, vz: (rz * side * .85 + fz * .55) * S.speed, spin: 0, yaw: a.yaw,
    wx: 0, wz: 0, side, strike: null, cool: .2, combo: 0, stun: 0, clashCd: 0, base: null, tip: null, hits: 0, ax: [0, 1, 0], nrm: [1, 0, 0] };
  e.wx = e.x; e.wz = e.z; g.ents.push(e); g.away[key] = true; sq.event('gkBlade', { actor: a, ent: e, phase: 'launch' }); return e;
}
/** Segmento do gume no mundo a partir da pose da arma (centro W, eixo da haste e alcance). */
/** esquiva real (dash/esquiva perfeita) anula; a graça pós-acerto (iframes sem `evading`) vai ao resolvedor do jogo, que libera fontes independentes */
const evades = tg => !!tg.iframes && tg.evading !== false;
/** MOD 377: segmento livre na geometria REAL da dimensão (raios no mundo, com raio de corpo); sem o gancho, aceita. */
const clear3 = (sq, ax, ay, az, bx, by, bz, r = 0) => !sq.segClear || sq.segClear(ax, ay, az, bx, by, bz, r);
/** Ponto de apoio válido: volume do corpo pendurado livre (corpo + asas recolhidas) e trajetória da posição atual até ele livre. */
function perchOk(sq, a, p) { const by = p.y - 1.25, gy = sq.ground(p.x, p.z); if (by - gy < 3) return false;
  if (!clear3(sq, p.x, p.y - .25, p.z, p.x, by - 1.2, p.z, .85)) return false; // corpo sob a superfície
  const ay = (a.y || 0) + Math.max(a.airY || 0, 2.6); return clear3(sq, a.x, ay, a.z, p.x, by, p.z, .8); }
/** MOD 390: ponto de PAREDE válido: altura útil, alvo a distância de bala, corpo livre diante da parede, trajetória até lá e tiro livres. */
function wallOk(sq, a, t, p) { const W = GK.wall, gy = sq.ground(p.x, p.z), h = p.y - gy; if (h < W.alt[0] || h > W.alt[1]) return false; // o mapa 2D marca a borda da arena como bloqueada: aqui só vale a geometria 3D (corpo/trajetória/tiro)
  const tx = t ? t.x : a.x, tz = t ? t.z : a.z, tg = sq.ground(tx, tz), d = Math.hypot(tx - p.x, tg - p.y, tz - p.z); if (t && (d < W.minD || d > W.maxD)) return false;
  if (!clear3(sq, p.x + p.nx * .8, p.y + .4, p.z + p.nz * .8, p.x + p.nx * 1.9, p.y + .4, p.z + p.nz * 1.9, .55)) return false; // corpo deitado diante da parede (pés encostados)
  const ay = (a.y || 0) + Math.max(a.airY || 0, 2.6); if (!clear3(sq, a.x, ay, a.z, p.x + p.nx * .9, p.y + .5, p.z + p.nz * .9, .7)) return false; // voo até lá
  return !t || clear3(sq, p.x + p.nx * 1.2, p.y + .4, p.z + p.nz * 1.2, tx, tg + .9, tz, .8); } // tiro até o herói
function wallShot(sq, sp, t) { const W = GK.wall, tg = sq.ground(t.x, t.z), d = Math.hypot(t.x - sp.x, tg - sp.y, t.z - sp.z); return d >= W.minD * .7 && d <= W.maxD * 1.15 && clear3(sq, sp.x + sp.nx * 1.2, sp.y + .4, sp.z + sp.nz * 1.2, t.x, tg + .9, t.z, .8); } // herói pode ter andado: margem
function findWall(sq, a, t) { if (!sq.wallSpot) return null; const sp = sq.wallSpot(a, t, p => wallOk(sq, a, t, p)); return sp && wallOk(sq, a, t, sp) ? sp : null; }
/** Origem dos projéteis: soquete REAL (mão) quando o runtime informa; senão o peito pela pose (pendurada: abaixo). */
/** Mergulho só com o alvo a distância útil e a trajetória inteira livre (corpo como cápsula de raio ~0,9). */
function ruptureOk(sq, a, t) { const U = GK.rupture, gy = sq.ground(t.x, t.z), d = Math.hypot(t.x - a.x, gy - a.y, t.z - a.z); return d >= U.minDist && d <= U.maxDist && clear3(sq, a.x, a.y - .4, a.z, t.x, gy + .9, t.z, .9); }
function socketOf(sq, a, name = 'RightHand') { const s = sq.socketOf && sq.socketOf(a, name); if (s) return s; const hang = (a.gkFlip || 0) > .5; return { x: a.x + Math.sin(a.yaw) * .35, y: a.y + (hang ? -.9 : 1.3), z: a.z + Math.cos(a.yaw) * .35 }; }
function stepBlades(sq, a, dt, t) {
  const g = a.gk, S = GK.scythe; if (!g.ents.length) return;
  for (const e of g.ents) { if (e.mode === 'gone') continue; e.t += dt; e.clashCd = Math.max(0, e.clashCd - dt);
    const tgt = t && t.alive !== false ? t : null;
    if (e.mode === 'orbit') { // fase III: formação em volta do chefe, com inércia e sem atravessar o corpo
      const i = ['A', 'B', 'C', 'D'].indexOf(e.key), ang = a.yaw + Math.PI + (i - 1.5) * .7 + Math.sin(sq.time * .8 + i) * .08, R = GK.tele.orbitR + (i % 2) * .35;
      const px = a.x + Math.sin(ang) * R, pz = a.z + Math.cos(ang) * R, py = a.y + 1.9 + (i % 2) * .45 + Math.sin(sq.time * 1.6 + i * 1.7) * .12, k = 1 - Math.exp(-dt * 6);
      e.x += (px - e.x) * k; e.z += (pz - e.z) * k; e.y += (py - e.y) * k; e.ax = [Math.sin(ang) * .2, .97, Math.cos(ang) * .2]; e.nrm = [Math.cos(ang), 0, -Math.sin(ang)]; e.strike = null; continue; }
    if (e.mode === 'fall') { e.vy = (e.vy ?? 0) - 14 * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.z += e.vz * dt; e.vx *= .96; e.vz *= .96; const gy = sq.ground(e.x, e.z) + .15;
      if (e.y <= gy) { e.y = gy; e.vx = e.vz = e.vy = 0; if (!e.landed) { e.landed = true; sq.event('gkBlade', { actor: a, ent: e, phase: 'land' }); } }
      e.ax = [Math.sin(e.yaw) * .8, e.landed ? .2 : .6, Math.cos(e.yaw) * .8]; if (e.t > e.fallAt + 1.4) { e.mode = 'gone'; sq.event('gkBlade', { actor: a, ent: e, phase: 'gone' }); } continue; }
    if (e.mode === 'return') { const k = 1 - Math.exp(-dt * 5), tx = a.x, tz = a.z, ty = a.y + 1.8; e.x += (tx - e.x) * k; e.z += (tz - e.z) * k; e.y += (ty - e.y) * k;
      if (Math.hypot(tx - e.x, tz - e.z) < .6) { e.mode = g.phase >= 3 ? 'orbit' : 'gone'; if (e.mode === 'gone') sq.event('gkBlade', { actor: a, ent: e, phase: 'gone' }); } continue; }
    if (e.t >= e.life) { // fim do tempo: cai fisicamente (fases I–II) ou volta à órbita (fase III telecinética)
      if (e.mode === 'tele') { e.mode = 'return'; sq.event('gkBlade', { actor: a, ent: e, phase: 'return' }); continue; }
      e.mode = 'fall'; e.fallAt = e.t; e.vy = 1.5; e.strike = null; g.stats.falls++; sq.event('gkBlade', { actor: a, ent: e, phase: 'fall' }); continue; }
    if (e.stun > 0) { // Mod 389: rebatida FÍSICA — recua com o empunhador, perde altura e energia girando, depois se recompõe
      e.stun -= dt; const k = clamp(e.stun / GK.scythe.stun, 0, 1), nx = e.wx + e.vx * dt, nz = e.wz + e.vz * dt; if (!sq.blocked(nx, nz)) { e.wx = nx; e.wz = nz; } else { e.vx *= -.3; e.vz *= -.3; }
      e.x = e.wx; e.z = e.wz; e.vx *= Math.exp(-dt * 3); e.vz *= Math.exp(-dt * 3); e.y += (sq.ground(e.x, e.z) + .75 + .55 * (1 - k) - e.y) * Math.min(1, dt * 5); e.tumble = (e.tumble || 0) + dt * (4 + 18 * k);
      e.ax = [Math.sin(e.tumble), .25 + .5 * Math.cos(e.tumble * .7), Math.cos(e.tumble)]; { const l = Math.hypot(...e.ax); e.ax = e.ax.map(q => q / l); } e.segs = null; continue; }
    if (!tgt) continue;
    const dx = tgt.x - e.wx, dz = tgt.z - e.wz, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
    if (e.mode === 'outbound') { // arremesso lateral/oblíquo que curva até o herói, girando
      const ax = ux * S.accel * 1.4 - e.vx * .6, az = uz * S.accel * 1.4 - e.vz * .6; e.vx += ax * dt; e.vz += az * dt; const sp = Math.hypot(e.vx, e.vz), mx = S.speed; if (sp > mx) { e.vx *= mx / sp; e.vz *= mx / sp; }
      const nx = e.wx + e.vx * dt, nz = e.wz + e.vz * dt; if (sq.blocked(nx, nz)) { e.vx *= -.4; e.vz *= -.4; } else { e.wx = nx; e.wz = nz; }
      e.spin += dt * 16; e.ax = [Math.cos(e.spin) * Math.cos(e.yaw), .15, Math.cos(e.spin) * -Math.sin(e.yaw)]; { const l = Math.hypot(...e.ax); e.ax = e.ax.map(q => q / l); } e.nrm = [-Math.sin(e.spin) * Math.cos(e.yaw), 0, Math.sin(e.spin) * Math.sin(e.yaw)]; e.x = e.wx - e.ax[0] * .7; e.z = e.wz - e.ax[2] * .7; e.y += (sq.ground(e.x, e.z) + 1.3 - e.ax[1] * .7 - e.y) * Math.min(1, dt * 3); e.segs = null;
      if (d < 4 || e.t > 1.6) { e.mode = e.key && a.gk.phase >= 3 ? 'tele' : 'duel'; if (e.mode === 'tele') e.life = e.t + (e.life - e.t); sq.event('gkBlade', { actor: a, ent: e, phase: 'duel' }); }
      continue; }
    // DUELO (22/11): empunhador invisível W circula o herói; golpe = preparo (recua ao ângulo inicial e avança) → arco completo
    // num plano real com o gume liderando → freio → retirada. Dano só do GUME/haste no espaço (varredura quadro anterior→atual).
    let st = e.strike, want = S.keep + .45, strafe = !st;
    if (st) { const ph = st.t < st.w ? 0 : st.t < st.w + st.d ? 1 : 2; want = ph === 2 ? S.keep + .85 : st.c.p === 'dive' ? Math.max(2.2, st.lockD || d) : st.c.r - (st.c.p === 'spin' && ph === 1 ? .7 : 0);
      if (st.feint && !st.feintDone && st.t >= st.w * .6) { st.feintDone = true; st.t = st.w * .15; e.side = -e.side; e.vx += -uz * e.side * 7; e.vz += ux * e.side * 7; sq.event('gkBlade', { actor: a, ent: e, phase: 'feint' }); } } // finta: aborta o preparo, troca de lado e golpeia
    const err = d - want, gain = st ? S.accel * 1.7 : S.accel;
    let ax = ux * clamp(err, -1.6, 1.6) * gain - e.vx * 3, az = uz * clamp(err, -1.6, 1.6) * gain - e.vz * 3;
    if (strafe) { ax += -uz * e.side * 4.5; az += ux * e.side * 4.5; }
    e.vx += ax * dt; e.vz += az * dt; const vmax = st && st.t < st.w + st.d ? S.maxSpeed * 1.6 : S.maxSpeed, sp = Math.hypot(e.vx, e.vz); if (sp > vmax) { e.vx *= vmax / sp; e.vz *= vmax / sp; }
    const nx = e.wx + e.vx * dt, nz = e.wz + e.vz * dt; if (!sq.blocked(nx, nz)) { e.wx = nx; e.wz = nz; } else { e.vx = e.vz = 0; }
    const p3 = g.phase >= 3, other = g.ents.find(o => o !== e && o.strike && o.strike.t < o.strike.w + o.strike.d); // Mod 389: coordenação — II alterna (uma lâmina por vez); III faz pinça com atraso legível
    if ((e.cool -= dt) <= 0 && !st && d < S.keep + 1.8 && (!other || (p3 && other.strike.t > other.strike.w * .6))) { const list = CHOREO[e.key]; let c = list[e.combo++ % list.length]; for (let n = 0; n < list.length && c.ph3 && !p3; n++) c = list[e.combo++ % list.length];
      const sgn = c.p === 'thrust' || c.p === 'dive' ? 1 : Math.sign(c.a1 - c.a0) || 1;
      st = e.strike = { id: g.nextId++, c, t: 0, w: S.windup * (c.p === 'spin' ? 1.25 : c.p === 'v' ? 1.15 : c.p === 'dive' ? 1.9 : 1), d: c.dur || S.strikeDur, rec: S.recoil, hit: new Set(), face: Math.atan2(ux, uz), sgn, feint: p3 && c.p !== 'dive' && sq.rand() < .22 };
      sq.event('gkBlade', { actor: a, ent: e, phase: 'windup', strike: st }); }
    if (st && st.t < st.w * .7) { st.face = Math.atan2(ux, uz); st.lockD = d; } // mira só no começo do preparo; depois o arco é comprometido (esquivável)
    const face = st ? st.face : Math.atan2(ux, uz), f = [Math.sin(face), 0, Math.cos(face)], r = [f[2], 0, -f[0]];
    let hy = 1.35, reach = .25, exact = false;
    if (st) { const c = st.c; st.t += dt; const tA = st.t - st.w, u = tA / st.d; hy = c.h;
      if (c.p === 'dive') { // Mod 389 (fase III): sobe girando, vira a ponta para baixo, pausa curta e MERGULHA no ponto travado
        const L = st.lockD || 2.4; let pitch; if (st.t < st.w) { const k = ease(st.t / (st.w * .8)); hy = 1.35 + (c.h - 1.35) * k; reach = .25 - .2 * k; pitch = -1.2 + 2.4 * k; e.spinD = (e.spinD || 0) + dt * 14 * (1 - k); }
        else if (u < 1) { const k = ease(u); hy = c.h + (.55 - c.h) * k; reach = .05 + L * k; pitch = Math.atan2(c.h - .55, L) + .15; } else { const k = ease((tA - st.d) / st.rec); hy = .55 + .8 * k; reach = L * (1 - k * .6); pitch = .9 - .8 * k; }
        e.ax = [f[0] * Math.cos(pitch), -Math.sin(pitch), f[2] * Math.cos(pitch)]; e.X = [r[0] * Math.cos(e.spinD || 0), Math.sin(e.spinD || 0) * .3, r[2] * Math.cos(e.spinD || 0)]; { const l = Math.hypot(...e.X) || 1; e.X = e.X.map(q => q / l); }
        e.nrm = [e.X[1] * e.ax[2] - e.X[2] * e.ax[1], e.X[2] * e.ax[0] - e.X[0] * e.ax[2], e.X[0] * e.ax[1] - e.X[1] * e.ax[0]]; exact = true; }
      else if (c.p === 'thrust') { const k = st.t < st.w ? -.55 * ease(st.t / st.w) : u < 1 ? -.55 + 1.45 * ease(u * 1.25) : .9 * (1 - ease((u - 1) * .9));
        reach = .25 + k; e.ax = [f[0] * .99, -.12, f[2] * .99]; e.X = [r[0], 0, r[2]]; e.nrm = [e.X[1] * e.ax[2] - e.X[2] * e.ax[1], e.X[2] * e.ax[0] - e.X[0] * e.ax[2], e.X[0] * e.ax[1] - e.X[1] * e.ax[0]]; exact = u >= -.1 && u < 1.2; }
      else { const th = st.t < st.w ? c.a0 - st.sgn * .5 * Math.sin(Math.PI * .5 * (1 - st.t / st.w)) : u < 1 ? c.a0 + (c.a1 - c.a0) * (c.p === 'spin' ? u : ease(u)) : c.a1 + st.sgn * .4 * ease((tA - st.d) / st.rec);
        strikePose(e, c, th, st.sgn, f, r); if (c.slam && u >= 0) hy = c.h - .55 * ease(Math.min(1, u)); exact = u >= -.15; }
      if (st.t >= st.w + st.d + st.rec) { e.strike = null; e.cool = .18 + sq.rand() * .4; if (e.combo % 3 === 0) { e.cool += .45; e.side = -e.side; } } }
    if (!exact) { // guarda / transição: orientação suavizada (sem estalo entre a guarda e o plano do golpe)
      const ax0 = e.ax, X0 = e.X || [1, 0, 0]; if (!st) strikePose(e, { p: 'd', tilt: .95 }, 2.25 + .15 * Math.sin(e.t * 2.4), 1, f, r);
      const k = 1 - Math.exp(-dt * 16), mix = (A, B) => { const m = A.map((q, i) => q + (B[i] - q) * k), l = Math.hypot(...m) || 1; return m.map(q => q / l); };
      if (!st || st.t < .14) { e.ax = mix(ax0, e.ax); e.X = mix(X0, e.X); const Y = e.ax, X = e.X; e.nrm = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; }
      if (!st) hy = 1.35 + .1 * Math.sin(e.t * 2.1); }
    e.x = e.wx + f[0] * reach; e.z = e.wz + f[2] * reach; e.y += (sq.ground(e.x, e.z) + hy - e.y) * Math.min(1, dt * (st ? 14 : 6));
    // contato varrido do gume real (trechos do modelo), 1 acerto por janela; o giro tem 2 janelas
    const segs = weaponSegs(e), s = e.strike, open = s && s.t >= s.w - .02 && s.t <= s.w + s.d + .04, win = s ? Math.floor(clamp((s.t - s.w) / s.d, 0, .999) * (s.c.win || 1)) : 0, hk = tgt.id + ':' + win;
    if (open && e.segs && !s.hit.has(hk)) { const cap = { ...tgt, y: (tgt.y || 0) + (tgt.height || 1.8) * .5 }, rad = (tgt.radius || .4) + .08;
      if (segs.some((sg, i) => bladeContact(e.segs[i][0], e.segs[i][1], sg[0], sg[1], cap, rad)) && sq.los(e.wx, e.wz, tgt.x, tgt.z)) { s.hit.add(hk);
        if (evades(tgt)) sq.event('evaded', { spell: { type: 'gkBlade' }, target: tgt.id });
        else { const r2 = sq.damageTarget(tgt.id, S.dmg, { kind: 'gkBlade', actor: a.id, x: e.wx, z: e.wz, knock: .35, combo: 1, gkSrc: 'blade' + e.id, attackToken: win ? (s['tok' + win] ||= { strike: s.id, win }) : s, weapon: e.key, seqKey: s.c.win > 1 ? 'gkb' + e.id + ':' + s.id : undefined, seqN: win + 1 }); // cada JANELA tem token próprio (o giro tem duas)
          if (r2 === 'blocked') g.stats.scytheBlock++; else if (r2 === 'hit') g.stats.scytheHit++; sq.event('gkBlade', { actor: a, ent: e, phase: 'hit', result: r2, x: tgt.x, z: tgt.z, y: (tgt.y || 0) + 1.1 }); } } }
    // CHOQUE de lâminas: herói golpeando DE FRENTE no preparo/golpe rebate a arma (lança não — regra própria)
    if (s && tgt.attacking && !e.clashCd && e.key !== 'C' && (s.c.p === 'dive' ? s.t >= s.w - .08 && Math.hypot(e.x - tgt.x, e.z - tgt.z) < S.clashR * .8 : d < S.clashR) && s.t < s.w + s.d) { /* Mod 389: no mergulho o rebate vale só no contato real da lâmina */ const cx = e.x - tgt.x, cz = e.z - tgt.z, cl = Math.hypot(cx, cz) || 1, fdot = (cx * Math.sin(tgt.yaw ?? 0) + cz * Math.cos(tgt.yaw ?? 0)) / cl; // frente do herói → a ARMA (não o empunhador)
      if (tgt.yaw === undefined || fdot > .2) { e.strike = null; e.stun = S.stun; e.vx = -ux * S.repel; e.vz = -uz * S.repel; e.clashCd = S.clashCd; g.stats.clash++; sq.event('gkBlade', { actor: a, ent: e, phase: 'clash', x: e.x, y: e.y + 1, z: e.z }); } }
    e.segs = segs; }
  // armas que acabaram: liberam a mão (a fase I/II re-materializa o par)
  for (const e of g.ents) if (e.mode === 'gone' && g.away[e.key]) { g.away[e.key] = false; sq.event('gkBlade', { actor: a, ent: e, phase: 'free' }); }
  g.ents = g.ents.filter(e => e.mode !== 'gone'); resummon(sq, a);
}

/* ---------------- lança solar ---------------- */
function launchSpear(sq, a, t) {
  const g = a.gk, P = GK.spear, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fx;
  const sp = { id: g.nextId++, x: a.x + fx * .9 + rx * .35, y: a.y + 1.75, z: a.z + fz * .9 + rz * .35, t: 0, alive: true, hit: false, yaw: 0, pitch: 0 };
  const ty = t ? (t.y || 0) + (t.height || 1.8) * .55 : sp.y, dx = (t ? t.x : sp.x + fx) - sp.x, dz = (t ? t.z : sp.z + fz) - sp.z, d = Math.hypot(dx, dz) || 1;
  sp.dx = dx / d; sp.dz = dz / d; sp.dy = clamp((ty - sp.y) / d, -.4, .4); sp.yaw = Math.atan2(sp.dx, sp.dz); g.spear = sp; g.away.C = true; g.hands.R = null; g.stats.spears++;
  sq.event('gkSpear', { actor: a, spear: sp, phase: 'launch' }); resummon(sq, a);
}
function stepSpear(sq, a, dt, t) {
  const g = a.gk, sp = g.spear, P = GK.spear; if (!sp) return;
  if (!sp.alive) { sp.dead = (sp.dead || 0) + dt; if (sp.dead > .9) { g.spear = null; g.away.C = false; if (g.phase >= 3 && !g.ents.some(e => e.key === 'C')) launchBlade(sq, a, 'C', null, 1, 'orbit'); resummon(sq, a); } return; }
  sp.t += dt; const tgt = t && t.alive !== false ? t : null;
  if (tgt && sp.t > .12) { const want = Math.atan2(tgt.x - sp.x, tgt.z - sp.z), cur = Math.atan2(sp.dx, sp.dz), d = clamp(wrap(want - cur), -P.turn * dt, P.turn * dt), n = cur + d; sp.dx = Math.sin(n); sp.dz = Math.cos(n); // rota corrigida com curva limitada
    const ty = (tgt.y || 0) + (tgt.height || 1.8) * .55; sp.dy += clamp((ty - sp.y) / Math.max(1, Math.hypot(tgt.x - sp.x, tgt.z - sp.z)) - sp.dy, -dt, dt); }
  const st = P.speed * dt, n = Math.max(1, Math.ceil(st / .3)); let end = null;
  for (let i = 0; i < n && !end; i++) { const px = sp.x, py = sp.y, pz = sp.z; sp.x += sp.dx * st / n; sp.y += sp.dy * st / n; sp.z += sp.dz * st / n;
    if (sq.blocked(sp.x, sp.z)) { end = 'wall'; break; }
    const gy = sq.ground(sp.x, sp.z); if (sp.y < gy + .35) { if (sp.dy < -.35) { end = 'wall'; break; } sp.y = gy + .35; sp.dy = Math.max(0, sp.dy); } // raso: nivela e segue reta (só crava se mergulhar)
    for (const tg of sq.enemyTargets()) { if (!tg.alive) continue; const cap = { ...tg, y: (tg.y || 0) + (tg.height || 1.8) * .5 };
      if (!bladeContact({ x: px, y: py, z: pz }, { x: px + sp.dx * .9, y: py + sp.dy * .9, z: pz + sp.dz * .9 }, { x: sp.x, y: sp.y, z: sp.z }, { x: sp.x + sp.dx * .9, y: sp.y + sp.dy * .9, z: sp.z + sp.dz * .9 }, cap, (tg.radius || .4) + P.radius * .5)) continue;
      if (evades(tg)) { if (!sp.evaded) { sp.evaded = true; sq.event('evaded', { spell: { type: 'gkSpear' }, target: tg.id }); } continue; }
      const r = sq.damageTarget(tg.id, P.dmg, { kind: 'gkSpear', actor: a.id, x: sp.x, z: sp.z, knock: .9, combo: 1, pierceShield: true, gkSrc: 'spear' + sp.id });
      if (r === 'hit' || r === 'blocked') { g.stats.spearHit++; if (r === 'blocked') g.stats.spearPierce++; } end = 'hit'; sp.target = tg.id; break; } }
  if (!end && sp.t >= P.life) end = 'timeout';
  if (end) { sp.alive = false; sp.end = end; sq.event('gkSpear', { actor: a, spear: sp, phase: 'end', end }); }
}

/* ---------------- quatro mini-sóis ---------------- */
function startSuns(sq, a, t) {
  const g = a.gk, U = GK.suns, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fx; g.stats.suns++; g.sunWave = (g.sunWave || 0) + 1;
  const hang = (a.gkFlip || 0) > .5; // pendurada: os sóis nascem ABAIXO dela (a cabeça aponta para o chão), afastados do teto
  // MOD 377: nascem no SOQUETE real (mão) e vão até a formação; a formação abre na direção do alvo e cada ponto é validado na
  // geometria (encolhe em direção à mão se a parede/arcada estiver no caminho) — nada nasce dentro da parede em que ela se apoia
  const o = socketOf(sq, a), ax = t ? t.x - a.x : fx, az = t ? t.z - a.z : fz, al = Math.hypot(ax, az) || 1, dx0 = ax / al, dz0 = az / al, lx = dz0, lz = -dx0;
  for (let i = 0; i < U.n; i++) { let off = (i - 1.5) * 2.6, fwd = 2.2, up = hang ? -(2.2 + (i % 2) * 1.1) : 1.2 + (i % 2) * 1.1 + Math.abs(off) * .1, ok = false;
    for (let k = 0; k < 4 && !ok; k++) { const px = o.x + dx0 * fwd + lx * off, py = o.y + up, pz = o.z + dz0 * fwd + lz * off; ok = clear3(sq, o.x, o.y, o.z, px, py, pz, U.radius * .6) && !(sq.segClear ? false : sq.blocked(px, pz)); if (!ok) { off *= .5; fwd *= .6; up *= .7; } }
    let ox = o.x - a.x + dx0 * fwd + lx * off, oz = o.z - a.z + dz0 * fwd + lz * off, oy = o.y - a.y + up;
    /* Mod 456: encostada na parede nenhum ponto da formação passava e ela anunciava sóis que não nasciam. A reta até o herói já foi conferida: usa ela */
    if (!ok && t) { const ty = (t.y || 0) + .9 - o.y, d = Math.hypot(t.x - o.x, ty, t.z - o.z) || 1, k = Math.min(.5, (1.5 + i * 2.6) / d); ox = o.x - a.x + (t.x - o.x) * k; oy = o.y - a.y + ty * k; oz = o.z - a.z + (t.z - o.z) * k; ok = clear3(sq, o.x, o.y, o.z, a.x + ox, a.y + oy, a.z + oz, U.radius * .5); }
    if (!ok) continue;
    g.suns.push({ id: g.nextId++, owner: a, wave: g.sunWave, i, state: 'forming', t: -i * U.form, x: o.x, y: o.y, z: o.z, sx: o.x - a.x, sy: o.y - a.y, sz: o.z - a.z, ox, oy, oz,
      launchAt: U.n * U.form + U.hold + i * U.gap + sq.rand() * .12, vx: 0, vy: 0, vz: 0, hit: new Set(), r: 0 }); }
  sq.event('gkSuns', { actor: a, phase: 'summon', suns: g.suns });
}
function stepSuns(sq, a, dt, t) {
  const g = a.gk, U = GK.suns; if (!g.suns.length) return; const tgt = t && t.alive !== false ? t : null;
  for (const s of g.suns) { if (s.state === 'done') continue; s.t += dt;
    if (s.state === 'forming') { s.r = clamp(s.t / U.form, 0, 1); const k = s.t <= 0 ? 0 : ease(s.r); s.x = a.x + (s.sx ?? s.ox) + (s.ox - (s.sx ?? s.ox)) * k; s.y = a.y + (s.sy ?? s.oy) + (s.oy - (s.sy ?? s.oy)) * k; s.z = a.z + (s.sz ?? s.oz) + (s.oz - (s.sz ?? s.oz)) * k; if (s.t >= U.form) { s.state = 'hold'; sq.event('gkSuns', { actor: a, phase: 'formed', sun: s }); } continue; }
    if (s.state === 'hold') { s.x = a.x + s.ox; s.z = a.z + s.oz; s.y = a.y + s.oy + Math.sin(sq.time * 3 + s.i) * .06; const since = s.t + s.i * U.form;
      if (since >= s.launchAt && tgt) { // predição moderada + separação: cada sol mira um ponto próprio ao redor do herói
        const lead = .3 + s.i * .1, px = tgt.x + (tgt.vx || 0) * lead, pz = tgt.z + (tgt.vz || 0) * lead, ang = s.i * Math.PI / 2 + sq.rand() * .6, spread = s.i === 0 ? 0 : .9 + sq.rand() * .7;
        let gx = px + Math.sin(ang) * spread, gz = pz + Math.cos(ang) * spread; if (!clear3(sq, s.x, s.y, s.z, gx, sq.ground(gx, gz) + .9, gz, .4)) { gx = tgt.x; gz = tgt.z; } // linha de visada: sem ela, mira o herói direto
        if (!clear3(sq, s.x, s.y, s.z, gx, sq.ground(gx, gz) + .9, gz, .4)) { s.blockT = (s.blockT || 0) + dt; if (s.blockT > 1.2) { s.state = 'done'; sq.event('gkSuns', { actor: a, phase: 'fizzle', sun: s }); } continue; } // bloqueado: segura e se desfaz (não explode na parede)
        const gy = sq.ground(gx, gz) + .35, dx = gx - s.x, dy = gy - s.y, dz = gz - s.z, d = Math.hypot(dx, dy, dz) || 1;
        s.vx = dx / d * U.speed; s.vy = dy / d * U.speed; s.vz = dz / d * U.speed; s.state = 'fly'; s.ft = 0; sq.event('gkSuns', { actor: a, phase: 'launch', sun: s }); }
      continue; }
    if (s.state === 'fly') { s.ft += dt; const steps = Math.max(1, Math.ceil(U.speed * dt / .3)); let boom = null;
      for (let k = 0; k < steps && !boom; k++) { const qx = s.x, qy = s.y, qz = s.z; s.x += s.vx * dt / steps; s.y += s.vy * dt / steps; s.z += s.vz * dt / steps;
        // MOD 377: parede = geometria 3D real no trecho percorrido (o mapa 2D de bloqueio marcava a própria parede de apoio)
        const wall = sq.segClear ? !clear3(sq, qx, qy, qz, s.x, s.y, s.z, 0) : sq.blocked(s.x, s.z); if (wall && s.ft > .05) { boom = 'wall'; break; } if (s.y <= sq.ground(s.x, s.z) + .3) { boom = 'ground'; break; }
        for (const tg of sq.enemyTargets()) { if (!tg.alive) continue; const cy = (tg.y || 0) + (tg.height || 1.8) * .5, dd = Math.hypot(tg.x - s.x, (cy - s.y) * .6, tg.z - s.z);
          if (dd > U.radius + (tg.radius || .4)) continue; if (evades(tg)) { sq.event('evaded', { spell: { type: 'gkSun' }, target: tg.id }); continue; }
          s.hit.add(tg.id); const r = sq.damageTarget(tg.id, U.direct, { kind: 'gkSun', actor: a.id, x: s.x, z: s.z, knock: .7, combo: 1, gkSrc: 'sun' + s.id }); if (r === 'hit') g.stats.sunHit++; boom = 'hero'; break; } }
      if (!boom && s.ft > 5) boom = 'air';
      if (boom) { s.state = 'done'; // explosão: área só em quem NÃO levou o impacto direto deste mesmo sol
        for (const tg of sq.enemyTargets()) { if (!tg.alive || s.hit.has(tg.id)) continue; if (Math.hypot(tg.x - s.x, tg.z - s.z) > U.boom + (tg.radius || .4) || Math.abs((tg.y || 0) - s.y) > 2.5) continue; if (!sq.los(s.x, s.z, tg.x, tg.z)) continue;
          if (evades(tg)) continue; const r = sq.damageTarget(tg.id, U.area, { kind: 'gkSunArea', actor: a.id, x: s.x, z: s.z, knock: .5, area: true, gkSrc: 'sunA' + s.id }); if (r === 'hit') g.stats.sunArea++; }
        sq.event('gkSuns', { actor: a, phase: 'boom', sun: s, where: boom, gy: sq.ground(s.x, s.z) }); } } }
  if (g.suns.every(s => s.state === 'done')) g.suns = [];
}

/* ---------------- esfera do abismo (fase III) ---------------- */
function stepAbyss(sq, a, dt, t) {
  const g = a.gk, B = GK.abyss; if (g.phase < 3 || !sq.abyssAnchor) return; const anc = sq.abyssAnchor, tgt = t && t.alive !== false ? t : null;
  if (g.abyssT === null) g.abyssT = B.first[0] + sq.rand() * (B.first[1] - B.first[0]);
  const s = g.sphere;
  if (!s) { g.abyssT -= dt; if (g.abyssT <= 0 && tgt) { g.sphere = { id: g.nextId++, owner: a, state: 'charge', t: 0, x: anc.x, y: anc.y, z: anc.z, k: 0, hit: new Set(), power: 1 - a.hp / a.maxHp }; g.stats.abyss++; sq.event('gkAbyss', { actor: a, phase: 'charge', sphere: g.sphere }); } return; }
  s.t += dt;
  if (s.state === 'charge') { s.k = clamp(s.t / B.charge, 0, 1); if (s.t >= B.charge && tgt) { const lead = .5, px = tgt.x + (tgt.vx || 0) * lead, pz = tgt.z + (tgt.vz || 0) * lead, py = (tgt.y || 0) + 1, dx = px - s.x, dy = py - s.y, dz = pz - s.z, d = Math.hypot(dx, dy, dz) || 1;
      s.vx = dx / d * B.speed; s.vy = dy / d * B.speed; s.vz = dz / d * B.speed; s.state = 'fly'; s.ft = 0; sq.event('gkAbyss', { actor: a, phase: 'fire', sphere: s }); } return; }
  if (s.state === 'fly') { s.ft += dt; const steps = Math.max(1, Math.ceil(B.speed * dt / .3)); let boom = null;
    for (let k = 0; k < steps && !boom; k++) { s.x += s.vx * dt / steps; s.y += s.vy * dt / steps; s.z += s.vz * dt / steps;
      if (s.y <= sq.ground(s.x, s.z) + .4) { boom = 'ground'; break; } if (!sq.blocked(s.x, s.z)) s.inside = true; else if (s.inside) { boom = 'wall'; break; } // parede só depois de entrar na arena (nasce na boca)
      for (const tg of sq.enemyTargets()) { if (!tg.alive) continue; const cy = (tg.y || 0) + (tg.height || 1.8) * .5; if (Math.hypot(tg.x - s.x, (cy - s.y) * .6, tg.z - s.z) > B.radius + (tg.radius || .4)) continue;
        if (evades(tg)) { sq.event('evaded', { spell: { type: 'gkAbyss' }, target: tg.id }); continue; } s.hit.add(tg.id); const r = sq.damageTarget(tg.id, B.direct, { kind: 'gkAbyss', actor: a.id, x: s.x, z: s.z, knock: 1, gkSrc: 'aby' + s.id }); if (r === 'hit') g.stats.abyssHit++; boom = 'hero'; break; } }
    if (!boom && s.ft > 6) boom = 'air';
    if (boom) { for (const tg of sq.enemyTargets()) { if (!tg.alive || s.hit.has(tg.id) || evades(tg)) continue; if (Math.hypot(tg.x - s.x, tg.z - s.z) > B.boom + (tg.radius || .4)) continue; sq.damageTarget(tg.id, B.area, { kind: 'gkAbyssArea', actor: a.id, x: s.x, z: s.z, knock: .8, area: true, gkSrc: 'abyA' + s.id }); }
      s.state = 'boom'; s.bt = 0; sq.event('gkAbyss', { actor: a, phase: 'boom', sphere: s, where: boom, gy: sq.ground(s.x, s.z) });
      g.abyssT = Math.max(4, B.slow + (B.fast - B.slow) * clamp((1 - a.hp / a.maxHp) / .7, 0, 1) - s.t); /* disparo→disparo: 25 s → 20 s conforme a vida cai */ } return; }
  if (s.state === 'boom') { s.bt += dt; if (s.bt > 1.2) g.sphere = null; }
}

/* ---------------- voo (fases II–III) ---------------- */
/** 22/11 (Etapa 4): ponto de pendurar = superfície REAL do cenário (teto/arcada da garganta) a 7–22 m do chão, achada por raycast no
 *  mundo (sq.hangSpot). Sem esse gancho, usa o teto logo acima (sq.ceilingAt). Sem superfície válida → o plano vira mergulho. */
function findHang(sq, a, t) { const F = GK.fly; if (sq.hangSpot) { const sp = sq.hangSpot(a, t, p => perchOk(sq, a, p)); if (sp && perchOk(sq, a, sp)) return sp; }
  if (sq.ceilingAt) { const c = sq.ceilingAt(a.x, a.z), gr = sq.ground(a.x, a.z); if (c && c - gr >= F.minCeil && c - gr <= F.maxCeil) { const sp = { x: a.x, z: a.z, y: c, local: true }; if (perchOk(sq, a, sp)) return sp; } } return null; } // MOD 377: só superfície com corpo e trajetória livres
function startFlight(sq, a, t, plan) {
  const g = a.gk, F = GK.fly; let spot = null; if (plan === 'wall') { spot = findWall(sq, a, t); if (!spot) return false; } else if (plan === 'hang' || plan === 'suns') { spot = findHang(sq, a, t); plan = spot ? 'hang' : 'dive'; } // sóis SÓ pendurado
  const ceil = sq.ceilingAt ? sq.ceilingAt(a.x, a.z) : null, alt = Math.min(F.alt, ceil ? ceil - (a.y) - F.ceilMargin : F.alt);
  if (alt < 2.6 && !spot) return false; g.stats.flights++;
  sq.begin(a, { type: 'gkFly', dur: 40, anim: 'gk_jump', token: 'melee', tid: t && t.id, face: true, stage: 'takeoff', st: 0, alt: Math.max(2.6, alt), plan, spot, cruise: F.cruise[0] + sq.rand() * (F.cruise[1] - F.cruise[0]), dives: 0, orbitDir: sq.rand() < .5 ? -1 : 1 });
  a.cds.gkFly = F.cd * a.cdMul; a.cds.gkSuns = Math.max(a.cds.gkSuns || 0, (plan === 'hang' ? GK.suns.cd : 8) * a.cdMul); if (plan === 'wall') a.cds.gkWall = GK.wall.cd * a.cdMul; sq.event('gkFly', { actor: a, phase: 'takeoff', plan }); return true; // voo e pendurar dividem a janela: chão ≥ 60% do tempo
}
const out2 = x => { x = clamp(x, 0, 1); return 1 - (1 - x) * (1 - x); };
function flyAnim(sq, a, role) { if (a.anim.role !== role) a.anim = { role, once: role !== 'gk_fly' && role !== 'gk_hang' && role !== 'gk_perch', speed: 1, rev: a.anim.rev + 1 }; }
function stepFlight(sq, a, dt, t) {
  const act = a.act, F = GK.fly, g = a.gk; act.st += dt; const tgt = t && t.alive !== false ? t : null;
  const air = h => { a.airY = Math.max(0, h); a.airV = 0; a.y = sq.ground(a.x, a.z) + a.airY; };
  /* Mod 380: voo com INÉRCIA (acelera, desacelera ao chegar, faz curva aberta) em vez de deslizar em velocidade constante com giros secos */
  const glide = (tx, tz, sp) => { const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), v = a.gkV || (a.gkV = { x: 0, z: 0 }); const want = d < .05 ? 0 : sp * Math.min(1, d / 2.5), k = 1 - Math.exp(-dt * 2.6);
    v.x += ((d < .05 ? 0 : dx / d * want) - v.x) * k; v.z += ((d < .05 ? 0 : dz / d * want) - v.z) * k; const nx = a.x + v.x * dt, nz = a.z + v.z * dt;
    if (!sq.blocked(nx, nz)) { a.x = nx; a.z = nz; } else { v.x *= -.2; v.z *= -.2; } if (d >= .05) a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(dx, dz) - a.yaw), -6 * dt, 6 * dt)); return d; };
  g.wing = { mode: 'flap', k: 1 };
  if (act.stage === 'takeoff') { const up = F.crouch + .62; if (act.st < F.crouch) { air(0); g.wing = { mode: 'brake', k: 1 }; return; } if (!act.left) { act.left = true; sq.event('gkFly', { actor: a, phase: 'leave' }); } air(act.alt * out2((act.st - F.crouch) / .62)); if (act.st >= up && act.plan === 'wall') { act.stage = 'toWall'; act.st = 0; flyAnim(sq, a, 'gk_fly'); sq.event('gkFly', { actor: a, phase: 'toWall', spot: act.spot }); return; } if (act.st >= up && act.plan === 'hang' && act.spot && !act.home) { act.stage = 'cruise'; act.st = act.cruise; flyAnim(sq, a, 'gk_fly'); return; } /* pendurar: sobe direto rumo à superfície */ if (act.st >= up) { act.stage = 'cruise'; act.st = 0; flyAnim(sq, a, 'gk_fly'); sq.event('gkFly', { actor: a, phase: 'cruise' }); } return; }
  if (act.stage === 'cruise') { air(act.alt + Math.sin(sq.time * 2.2) * .25); act.face = false;
    if (tgt) { const ang = Math.atan2(a.x - tgt.x, a.z - tgt.z) + act.orbitDir * F.speed / F.radius * dt; glide(tgt.x + Math.sin(ang) * F.radius, tgt.z + Math.cos(ang) * F.radius, F.speed); a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.yaw), -5 * dt, 5 * dt)); }
    if (act.st >= act.cruise) { act.st = 0;
      if (act.plan === 'hang' && act.spot && !perchOk(sq, a, act.spot)) { const sp = findHang(sq, a, tgt); if (sp) act.spot = sp; else { act.plan = 'dive'; sq.event('gkFly', { actor: a, phase: 'perchAbort', why: 'trajetória' }); } } // MOD 377: revalida do ponto atual
      if (act.plan === 'hang' && act.spot) { act.stage = 'toCeil'; act.ceil = act.spot.y; act.from = { x: a.x, z: a.z, h: a.airY }; act.home = { x: a.x, z: a.z }; sq.event('gkFly', { actor: a, phase: 'toCeil', ceil: act.ceil, spot: act.spot }); return; }
      act.stage = 'dive'; act.lock = tgt ? { x: tgt.x + (tgt.vx || 0) * .3, z: tgt.z + (tgt.vz || 0) * .3 } : { x: a.x, z: a.z }; act.from = { x: a.x, z: a.z, h: a.airY }; act.hitDone = false; flyAnim(sq, a, 'gk_dive'); g.stats.dives++; sq.event('gkFly', { actor: a, phase: 'dive', lock: act.lock }); }
    return; }
  if (act.stage === 'toCeil') { // voo visível até a superfície: avança no ar (sem colisão de chão) subindo até 1,25 m abaixo dela
    const sp = act.spot, dx = sp.x - a.x, dz = sp.z - a.z, dh = Math.hypot(dx, dz); if (dh > .05) { const stp = Math.min(dh, F.spotSpeed * dt), nx = a.x + dx / dh * stp, nz = a.z + dz / dh * stp, cy = a.y + .9;
      if (!clear3(sq, a.x, cy, a.z, nx, cy + F.rise * dt, nz, .7)) { act.stage = 'cruise'; act.st = 0; act.plan = 'dive'; act.cruise = .5; sq.event('gkFly', { actor: a, phase: 'perchAbort', why: 'colisão' }); return; } // nunca atravessa a geometria
      a.x = nx; a.z = nz; a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(dx, dz) - a.yaw), -5 * dt, 5 * dt)); }
    const want = act.ceil - sq.ground(a.x, a.z) - 1.25; a.gkCeil = act.ceil; a.airY += clamp(want - a.airY, -F.rise * dt, F.rise * dt); air(a.airY); if (dh < .3 && Math.abs(want - a.airY) < .05) { act.stage = 'hang'; act.st = 0; act.flip = 0; flyAnim(sq, a, 'gk_hang'); g.stats.hangs++; sq.event('gkFly', { actor: a, phase: 'hang', ceil: act.ceil }); } return; }
  if (act.stage === 'hang') { g.wing = { mode: 'fold', k: 1 }; air(act.ceil - sq.ground(a.x, a.z) - 1.25); /* preso à superfície (sem gravidade) */ a.gkFlip = clamp(act.st / .45, 0, 1); if (tgt) a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.yaw), -3 * dt, 3 * dt));
    if (!act.sunsCast && act.st > .6) { act.sunsCast = true; const o = socketOf(sq, a); // MOD 377: daqui há linha de visada? senão desce e conjura no ar, em ponto livre
      if (!tgt || clear3(sq, o.x, o.y, o.z, tgt.x, (tgt.y || 0) + .9, tgt.z, .5)) startSuns(sq, a, tgt); else { act.stage = 'drop'; act.st = 0; act.castAfter = true; flyAnim(sq, a, 'gk_fly'); sq.event('gkFly', { actor: a, phase: 'drop', why: 'sem visada' }); return; } }
    if (act.st >= F.hang && !g.suns.some(q => q.state === 'forming' || q.state === 'hold') && tgt && !a.cds.gkRupture && (act.forceRupture || sq.rand() < GK.rupture.chance) && ruptureOk(sq, a, tgt)) { act.stage = 'rupBrace'; act.st = 0; act.forceRupture = false; act.surface = { x: a.x, y: act.ceil, z: a.z }; sq.event('gkRupture', { actor: a, phase: 'brace', surface: act.surface, target: { x: tgt.x, z: tgt.z } }); return; }
    if (act.st >= F.hang && !g.suns.some(q => q.state === 'forming' || q.state === 'hold')) { act.stage = 'drop'; /* solta assim que os 4 sóis partiram */ act.st = 0; flyAnim(sq, a, 'gk_fly'); sq.event('gkFly', { actor: a, phase: 'drop' }); } return; }
  if (act.stage === 'drop') { a.gkFlip = 1 - clamp(act.st / .4, 0, 1); if (act.st > .35 && act.home) { const dx = act.home.x - a.x, dz = act.home.z - a.z, dh = Math.hypot(dx, dz); if (dh > .1) { const stp = Math.min(dh, F.spotSpeed * 1.5 * dt); a.x += dx / dh * stp; a.z += dz / dh * stp; } }
    a.airY = Math.max(act.alt, a.airY - 6 * dt); air(a.airY); if (act.st > .5 && (!act.home || Math.hypot(act.home.x - a.x, act.home.z - a.z) < .4)) { if (act.castAfter) { act.stage = 'cast'; act.st = 0; act.castAfter = false; act.castSuns = true; act.home = null; return; } act.stage = 'cruise'; act.st = 0; act.plan = 'dive'; act.cruise = .6; act.home = null; } return; }
  if (act.stage === 'cast') { air(act.alt + Math.sin(sq.time * 2.2) * .15); g.wing = { mode: 'hover', k: 1 }; if (tgt) a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.yaw), -4 * dt, 4 * dt));
    if (act.castSuns && act.st > .4) { act.castSuns = false; const o = socketOf(sq, a); if (tgt && clear3(sq, o.x, o.y, o.z, tgt.x, (tgt.y || 0) + .9, tgt.z, .5)) startSuns(sq, a, tgt); } // ponto de disparo válido no ar
    if (act.st > 1.2 && !g.suns.length) { act.stage = 'land'; act.st = 0; act.td = null; } return; }
  // MOD 390 — voo até a PAREDE: inércia 3D (acelera, freia com flare das asas perto do apoio), nunca atravessa geometria
  if (act.stage === 'toWall') { const W = GK.wall, sp = act.spot, v = a.gkV3 || (a.gkV3 = { x: (a.gkV && a.gkV.x) || 0, y: 0, z: (a.gkV && a.gkV.z) || 0 });
    const dx = sp.x - a.x, dy = sp.y - a.y, dz = sp.z - a.z, d = Math.hypot(dx, dy, dz), want = Math.min(W.approach, d * 2.2), k = 1 - Math.exp(-dt * 3.2);
    v.x += (dx / (d || 1) * want - v.x) * k; v.y += (dy / (d || 1) * want - v.y) * k; v.z += (dz / (d || 1) * want - v.z) * k;
    const nx = a.x + v.x * dt, ny = a.y + v.y * dt, nz = a.z + v.z * dt;
    if (d > .6 && !clear3(sq, a.x, a.y + .7, a.z, nx, ny + .7, nz, .55)) { a.gkV3 = null; act.stage = 'cruise'; act.st = 0; act.plan = 'dive'; act.cruise = .5; sq.event('gkFly', { actor: a, phase: 'perchAbort', why: 'colisão' }); return; }
    a.x = nx; a.z = nz; a.y = Math.max(sq.ground(nx, nz) + .3, ny); a.airY = a.y - sq.ground(a.x, a.z); a.airV = 0;
    const near = d < W.flare; g.wing = { mode: near ? 'brake' : 'flap', k: 1 }; act.face = false;
    const fy = near && tgt ? Math.atan2(tgt.x - a.x, tgt.z - a.z) : Math.atan2(v.x, v.z); a.yaw = wrap(a.yaw + clamp(wrap(fy - a.yaw), -(near ? 7 : 4) * dt, (near ? 7 : 4) * dt));
    if (d < .22 || act.st > 6) { a.x = sp.x; a.y = sp.y; a.z = sp.z; a.airY = a.y - sq.ground(a.x, a.z); a.gkV3 = null; if (!tgt || !wallShot(sq, sp, tgt)) { act.stage = 'drop'; act.st = 0; act.home = null; flyAnim(sq, a, 'gk_fly'); sq.event('gkRupture', { actor: a, phase: 'cancel' }); return; }
      act.stage = 'wallPerch'; act.st = 0; act.surface = { x: sp.wx, y: sp.y + .5, z: sp.wz, nx: sp.nx, nz: sp.nz, wall: true }; flyAnim(sq, a, 'gk_perch'); g.stats.walls = (g.stats.walls || 0) + 1;
      sq.event('gkRupture', { actor: a, phase: 'brace', surface: act.surface, target: { x: tgt.x, z: tgt.z } }); }
    return; }
  if (act.stage === 'wallPerch') { const U = GK.rupture, W = GK.wall, sp = act.spot; a.x = sp.x; a.y = sp.y; a.z = sp.z; a.airY = a.y - sq.ground(a.x, a.z); a.airV = 0; act.face = false; a.gkFlip = 0;
    g.wing = { mode: act.st < W.perch * .8 ? 'brake' : 'dive', k: 1 }; // asas abertas contra a parede; recolhem no instante do disparo
    if (tgt) { const ty = sq.ground(tgt.x, tgt.z); a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.yaw), -8 * dt, 8 * dt)); act.aim = { x: tgt.x, y: ty, z: tgt.z };
      const k = ease(clamp(act.st / .3, 0, 1)); a.gkDive = { dx: (tgt.x - a.x) * k + sp.nx * (1 - k) * 4, dy: (ty - a.y) * k, dz: (tgt.z - a.z) * k + sp.nz * (1 - k) * 4, perch: true }; } // pés na parede, cabeça no herói
    if (act.st >= W.perch) { if (!tgt || !wallShot(sq, sp, tgt)) { a.gkDive = null; act.stage = 'drop'; act.st = 0; flyAnim(sq, a, 'gk_fly'); sq.event('gkRupture', { actor: a, phase: 'cancel' }); return; }
      const lock = { x: tgt.x, y: sq.ground(tgt.x, tgt.z), z: tgt.z }; act.rfrom = { x: a.x, y: a.y, z: a.z }; act.rlock = lock; act.rlen = Math.hypot(lock.x - a.x, lock.y - a.y, lock.z - a.z); act.stage = 'rupDive'; act.st = 0; act.rhit = false;
      a.cds.gkRupture = U.cd * a.cdMul; g.stats.ruptures = (g.stats.ruptures || 0) + 1; flyAnim(sq, a, 'gk_dive'); sq.event('gkRupture', { actor: a, phase: 'launch', from: act.rfrom, to: lock, surface: act.surface }); }
    return; }
  // MOD 377 — MERGULHO BALÍSTICO DE RUPTURA
  if (act.stage === 'rupBrace') { const U = GK.rupture; air(act.ceil - sq.ground(a.x, a.z) - 1.25); a.gkFlip = 1; g.wing = { mode: 'fold', k: 1 }; act.face = false;
    if (tgt) { a.yaw = wrap(a.yaw + clamp(wrap(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.yaw), -6 * dt, 6 * dt)); act.aim = { x: tgt.x, y: sq.ground(tgt.x, tgt.z), z: tgt.z }; }
    if (act.st >= U.brace) { if (!tgt || !ruptureOk(sq, a, tgt)) { act.stage = 'drop'; act.st = 0; flyAnim(sq, a, 'gk_fly'); sq.event('gkRupture', { actor: a, phase: 'cancel' }); return; }
      const lock = { x: tgt.x, y: sq.ground(tgt.x, tgt.z), z: tgt.z }; act.rfrom = { x: a.x, y: a.y, z: a.z }; act.rlock = lock; act.rlen = Math.hypot(lock.x - a.x, lock.y - a.y, lock.z - a.z); act.stage = 'rupDive'; act.st = 0; act.rhit = false;
      a.cds.gkRupture = U.cd * a.cdMul; g.stats.ruptures = (g.stats.ruptures || 0) + 1; flyAnim(sq, a, 'gk_dive'); sq.event('gkRupture', { actor: a, phase: 'launch', from: act.rfrom, to: lock, surface: act.surface }); }
    return; }
  if (act.stage === 'rupDive') { const U = GK.rupture, F0 = act.rfrom, L = act.rlock, u0 = clamp((act.st - dt) * U.speed / act.rlen, 0, 1), u = clamp(act.st * U.speed / act.rlen, 0, 1);
    const px = F0.x + (L.x - F0.x) * u0, py = F0.y + (L.y - F0.y) * u0, pz = F0.z + (L.z - F0.z) * u0; let nx = F0.x + (L.x - F0.x) * u, ny = F0.y + (L.y - F0.y) * u, nz = F0.z + (L.z - F0.z) * u, wall = false;
    if (u0 > .06 && !clear3(sq, px, py + .6, pz, nx, ny + .6, nz, .5)) { wall = true; nx = px; ny = py; nz = pz; } // nunca atravessa: para no obstáculo
    a.x = nx; a.z = nz; a.y = ny; a.airY = Math.max(0, ny - sq.ground(nx, nz)); a.gkFlip = Math.max(0, 1 - act.st / .12); a.gkDive = { dx: L.x - F0.x, dy: L.y - F0.y, dz: L.z - F0.z }; g.wing = { mode: 'dive', k: 1 };
    if (tgt && !act.rhit) { const cy = (tgt.y || 0) + (tgt.height || 1.8) * .5, cap = { ...tgt, y: cy - .9 }; // contato real: segmento do corpo deste quadro contra a cápsula do herói
      if (bladeContact({ x: px, y: py + .3, z: pz }, { x: px, y: py + 1.5, z: pz }, { x: nx, y: ny + .3, z: nz }, { x: nx, y: ny + 1.5, z: nz }, cap, (tgt.radius || .4) + U.radius * .5)) { act.rhit = true;
        if (evades(tgt)) sq.event('evaded', { spell: { type: 'gkRupture' }, target: tgt.id }); else { const r = sq.damageTarget(tgt.id, U.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: 1.6, combo: 1, gkSrc: 'ruptura' + g.stats.ruptures }); sq.event('meleeHit', { actor: a, target: tgt.id, result: r, n: 1, move: 'ruptura' }); } } }
    if (u >= 1 || wall) { a.y = sq.ground(a.x, a.z); a.airY = 0; a.gkFlip = 0; a.gkDive = null; sq.event('gkRupture', { actor: a, phase: 'impact', x: a.x, y: a.y, z: a.z, wall, hit: act.rhit, perch: !!(act.surface && act.surface.wall) });
      // Mod 389: a massa chega rápida demais para parar seco — arrasta/rola no chão na direção do mergulho (sem atravessar nada)
      const hx = L.x - F0.x, hz = L.z - F0.z, hl = Math.hypot(hx, hz); if (!wall && hl > .5) { act.slide = { ux: hx / hl, uz: hz / hl, v: GK.rupture.slide.v }; act.stage = 'rupSlide'; act.st = 0; a.yaw = Math.atan2(hx, hz); sq.event('gkRupture', { actor: a, phase: 'slide', ux: act.slide.ux, uz: act.slide.uz }); }
      else { act.stage = 'rupRecover'; act.st = 0; } flyAnim(sq, a, 'gk_land'); }
    return; }
  if (act.stage === 'rupSlide') { const S = GK.rupture.slide, sl = act.slide; air(0); g.wing = { mode: 'brake', k: 1 - clamp(act.st / S.dur, 0, 1) }; act.face = false;
    const v = sl.v * Math.exp(-S.decay * act.st), nx = a.x + sl.ux * v * dt, nz = a.z + sl.uz * v * dt; let stop = act.st >= S.dur || v < .6;
    if (!stop && !sq.blocked(nx, nz) && clear3(sq, a.x, a.y + .5, a.z, nx, sq.ground(nx, nz) + .5, nz, .45)) { a.x = nx; a.z = nz; a.y = sq.ground(nx, nz); } else stop = true;
    if (tgt && !act.rhit && !act.shit) { const d = Math.hypot(tgt.x - a.x, tgt.z - a.z) - (tgt.radius || .4); if (d < S.radius && Math.abs((tgt.y || 0) - a.y) < 1.4) { act.shit = true;
        if (evades(tgt)) sq.event('evaded', { spell: { type: 'gkRupture' }, target: tgt.id }); else { const r = sq.damageTarget(tgt.id, S.dmg, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: 1.1, combo: 1, gkSrc: 'arrasto' + g.stats.ruptures }); sq.event('meleeHit', { actor: a, target: tgt.id, result: r, n: 1, move: 'arrasto' }); } } }
    if (stop) { act.stage = 'rupRecover'; act.st = 0; sq.event('gkRupture', { actor: a, phase: 'slideEnd', x: a.x, y: a.y, z: a.z }); } return; }
  if (act.stage === 'rupRecover') { air(0); g.wing = { mode: 'fold', k: 0 }; if (act.st >= GK.rupture.recover) { act.t = act.dur; sq.event('gkRupture', { actor: a, phase: 'recovered' }); } return; } // vulnerável: sem i-frames, sem encadear
  if (act.stage === 'dive') { // mergulho: trajetória reta até o ponto travado, corte na chegada, recua
    const u = clamp(act.st / .62, 0, 1), k = ease(u); a.x = act.from.x + (act.lock.x - act.from.x) * k * .92; a.z = act.from.z + (act.lock.z - act.from.z) * k * .92; if (sq.blocked(a.x, a.z)) { a.x = act.from.x; a.z = act.from.z; act.st = .62; }
    air(act.from.h * (1 - k * k)); g.wing = { mode: 'dive', k: 1 };
    if (!act.hitDone && u >= .86 && tgt) { act.hitDone = true; const d = Math.hypot(tgt.x - a.x, tgt.z - a.z) - (tgt.radius || .4);
      if (d < 2.1 && Math.abs((tgt.y || 0) - a.y) < 1.6) { if (evades(tgt)) sq.event('evaded', { spell: { type: 'gkDive' }, target: tgt.id }); else { const r = sq.damageTarget(tgt.id, 18, { kind: 'melee', actor: a.id, x: a.x, z: a.z, knock: 1.1, combo: 1, gkSrc: 'dive' + act.dives }); sq.event('meleeHit', { actor: a, target: tgt.id, result: r, n: 1, move: 'mergulho' }); } } sq.event('gkFly', { actor: a, phase: 'impact' }); }
    if (u >= 1) { act.dives++; if (act.dives < 2 && sq.rand() < .32) { act.stage = 'takeoff'; act.st = 0; act.left = false; act.cruise = .5; flyAnim(sq, a, 'gk_jump'); } else { act.stage = 'land'; act.st = 0; act.td = null; } } return; }
  if (act.stage === 'land') { a.gkV = null; a.airY = Math.max(0, a.airY - Math.max(1.6, Math.min(9, a.airY * 4.5)) * dt); /* Mod 380: flare — rápido no alto, freia perto do chão */ air(a.airY);
    /* Mod 456: desce de pé, asas abertas freando; só agacha quando o pé toca o chão, e então levanta */
    if (act.td == null && a.airY <= .12) { act.td = act.st; flyAnim(sq, a, 'gk_land'); sq.event('gkFly', { actor: a, phase: 'touch' }); } else if (act.td == null) flyAnim(sq, a, 'gk_fly');
    const pouso = act.td == null ? 0 : act.st - act.td; g.wing = { mode: pouso > .3 ? 'fold' : 'brake', k: 1 - clamp(pouso / .5, 0, 1) }; if (a.airY <= 0 && pouso > .62) { a.gkFlip = 0; g.wing = { mode: 'fold', k: 0 }; act.t = act.dur; sq.event('gkFly', { actor: a, phase: 'landed' }); } }
}

/* ---------------- Mod 389: arcana (vórtice / selos / portais) ---------------- */
const ARC = { vortice: ['gkVortex', 'gkVortex', GA.vortex.cast], selos: ['gkSeals', 'gkSeals', GA.seals.cast + GA.seals.fire * .8] /* MOD 391: segura a pose enquanto o feixe queima */, portais: ['gkPortals', 'gkPortals', .95] };
function endArcana(sq, a) { if (!sq.spells) return; for (const s of sq.spells) if (s.owner === a.id && (s.type === 'gkVortex' || s.type === 'gkSeals' || s.type === 'gkPortals') && s.phase !== 'fade') { s.phase = 'fade'; s.t = 0; if (s.shots) s.shots.length = 0; if (s.booms) s.booms.length = 0; if (s.portals) for (const p of s.portals) p.state = 'gone'; } }
function startArcana(sq, a, t, name) { const g = a.gk, [skill, cdk] = ARC[name], ph = g.phase, rel = name === 'selos' ? .15 : name === 'vortice' ? .75 : .55;
  a.cds[cdk] = arcanaCd(name, ph) * a.cdMul; g.lastTech = sq.time; g.stats[name] = (g.stats[name] || 0) + 1;
  sq.begin(a, { type: 'gkArc', dur: ARC[name][2], anim: 'cast', token: 'melee', tid: t.id, face: name !== 'selos', skill, release: rel, glow: .6 }); sq.event('gkArc', { actor: a, skill, phase: 'cast' }); }
function stepArc(sq, a, dt, t) { const act = a.act; if (act.released || act.t < act.release) return; act.released = true; if (!t) return;
  const s = SKILLS[act.skill] && SKILLS[act.skill].spawn(sq, a, t, a.gk.phase); if (s) act.spellId = s.id; else { act.t = act.dur; a.cds[act.skill] = 3; } // sem ponto válido: desiste (sem magia no vazio)
  if (act.skill !== 'gkSeals') act.t = Math.max(act.t, act.dur - .35); }

/* ---------------- transições de fase ---------------- */
function startPhaseOut(sq, a) { // fase I → II: cai (Dead), dissolve e dá lugar ao corpo alado
  a.pendingDeath = false; a.hp = 1; vanishAll(sq, a); sq.begin(a, { type: 'gkPhase', dur: GK.phase.fall, anim: 'death', iframes: true, armor: true, stage: 'fall', face: false }); a.gkFalling = true;
  sq.event('gkPhase', { actor: a, from: 1, to: 2, stage: 'fall' });
}
function startRevive(sq, a) { // fase II → III: morte real, pausa, levante lento, explosão no próprio corpo
  a.pendingDeath = false; a.hp = 1; vanishAll(sq, a, true); a.airY = 0; a.gkFlip = 0; sq.begin(a, { type: 'gkPhase', dur: 99, anim: 'death', iframes: true, armor: true, stage: 'die', st: 0, face: false });
  sq.event('gkPhase', { actor: a, from: 2, to: 3, stage: 'die' });
}
function vanishAll(sq, a, keep) { const g = a.gk; endArcana(sq, a); for (const e of g.ents) if (e.mode !== 'gone' && e.mode !== 'fall') { e.mode = keep ? 'return' : 'fall'; e.fallAt = e.t; e.vy = 1; } if (g.spear && g.spear.alive) { g.spear.alive = false; g.spear.end = 'phase'; sq.event('gkSpear', { actor: a, spear: g.spear, phase: 'end', end: 'phase' }); } for (const s of g.suns) s.state = 'done'; g.suns = []; }
function stepPhase(sq, a, dt) {
  const act = a.act, P = GK.phase, R = P.revive; act.st = (act.st || 0) + dt;
  if (a.kind === 'greedA') { if (act.t >= P.fall - .05 && act.stage === 'fall') { act.stage = 'vanish'; act.st = 0; act.dur = 99; sq.event('gkPhase', { actor: a, from: 1, to: 2, stage: 'vanish' }); return; }
    if (act.stage === 'vanish' && act.st >= P.vanish && !act.spawned) { act.spawned = true; const hp = a.gkNextHp || Math.round(a.maxHp * 1.15);
      const [b] = sq.spawn([{ x: a.x, z: a.z, yaw: a.yaw, kind: 'greedB', hp }]); b.alert = 0; b.gk = null; gkInit(sq, b); b.gk.phase = 2; b.targetId = a.targetId;
      sq.begin(b, { type: 'gkPhase', dur: P.arise, anim: 'arise', iframes: true, armor: true, stage: 'arise', face: true });
      sq.event('gkPhase', { actor: b, from: 1, to: 2, stage: 'arise', prev: a }); a.gkFalling = false; sq.kill(a); } return; }
  if (act.stage === 'die' && act.st >= R.die) { act.stage = 'hold'; act.st = 0; sq.event('gkPhase', { actor: a, from: 2, to: 3, stage: 'hold' }); return; }
  // 22/11 — CARGA (fonte → compressão): o núcleo cresce sobre o corpo caído antes do levante (evento gkCine; a ordem de gkPhase não muda)
  if (act.stage === 'hold' && act.st >= R.hold) { act.stage = 'charge'; act.st = 0; sq.event('gkCine', { actor: a, stage: 'charge', dur: R.charge }); return; }
  if (act.stage === 'charge' && act.st >= R.charge) { act.stage = 'rise'; act.st = 0; a.anim = { role: 'arise', once: true, speed: 1, rev: a.anim.rev + 1 }; sq.event('gkPhase', { actor: a, from: 2, to: 3, stage: 'rise' }); return; }
  if (act.stage === 'rise' && act.st >= R.rise) { act.stage = 'burst'; act.st = 0; const g = a.gk; g.phase = 3; a.maxHp = a.hp = Math.round(a.gkBaseHp * 1.25); a.vzPhase = 3; a.cdMul = .8;
    g.hands.R = g.hands.L = null; g.ents = g.ents.filter(e => e.mode !== 'fall'); for (const k of ['A', 'B', 'C', 'D']) if (!g.ents.some(e => e.key === k)) { const e = launchBlade(sq, a, k, null, 1, 'orbit'); e.x = a.x; e.y = a.y + 1.5; e.z = a.z; }
    sq.event('gkPhase', { actor: a, from: 2, to: 3, stage: 'burst' }); return; }
  // 22/11 — REVELAÇÃO: a silhueta III (chifres, dois pares de asas, armas em órbita) fica parada e legível antes do combate voltar
  if (act.stage === 'burst' && act.st >= R.burst) { act.stage = 'reveal'; act.st = 0; a.anim = { role: 'cast', once: true, speed: .8, rev: a.anim.rev + 1 }; sq.event('gkCine', { actor: a, stage: 'reveal', dur: R.reveal }); return; }
  if (act.stage === 'reveal' && act.st >= R.reveal) { act.t = act.dur; sq.event('gkPhase', { actor: a, from: 2, to: 3, stage: 'done' }); }
}

/* ---------------- escolha de golpe e cérebro ---------------- */
export function gkPickMove(sq, a, t, pool) {
  if (!pool.length) return null; const hist = a.gkHist || (a.gkHist = []), last = hist.at(-1), list = pool.filter(m => m.id !== last && (!m.minPhase || (a.gk?.phase || 1) - 1 >= m.minPhase)), use = list.length ? list : pool;
  let best = null, bs = -1e9; const op = new Set((GK_CHAINS[a.gk?.phase || 1] || []).map(c => c[0])); for (const m of use) { let w = m.weight || 1; const rep = hist.filter(x => x === m.id).length; w -= .5 * rep; if (op.has(m.id) && !rep) w += .3; /* abre corrente; repetição recente pesa (variedade entre sessões) */ if (m.hits.length > 2) w += .2 * ((a.gk?.phase || 1) - 1); w += (sq.rand() - .5) * .6; if (w > bs) { bs = w; best = m; } }
  return best;
}
function dashTo(sq, a, t, f, s, len = 1) { const d = Math.hypot(t.x - a.x, t.z - a.z) || 1, ux = (t.x - a.x) / d, uz = (t.z - a.z) / d; let dx = f * ux + s * uz, dz = f * uz - s * ux; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const reach = GK.dash.speed * GK.dash.time * len; if (sq.blocked(a.x + dx * reach, a.z + dz * reach)) return false;
  sq.begin(a, { type: 'dodge', dur: GK.dash.time * len, anim: 'dash', animFrom: GK_TIME.dash.from, animSpeed: GK_TIME.dash.speed, dx, dz, iframes: s !== 0, face: true, chain: f > 0 ? 'melee' : undefined, token: f > 0 ? 'melee' : undefined, tid: t.id });
  a.cds.dodge = GK.dash.minStart; a.gkLastDash = sq.time; return true; }
export const GK_TACTICS = Object.freeze({ every: [.2, .38] }); // 22/11: decide mais rápido (menos tempo morto)
/** 22/11 (Etapa 7) — CORRENTES de golpes nativos: o próximo corte cancela a RECUPERAÇÃO do anterior (nunca a janela de dano) se o herói
 *  continua ao alcance; cada golpe mantém janelas/tokens próprios. Fase I: pares curtos; II: pares; III: trios. Esquiva/dash do herói
 *  quebra a corrente (há sempre uma brecha de resposta). */
export const GK_CHAINS = Object.freeze({
  1: [['Ceifa_Gemea', 'Corte_Avaro'], ['Corte_Avaro', 'Tributo_Triplo'], ['Usura_Cruzada', 'Ceifa_Gemea']],
  2: [['Ceifa_Gemea', 'Talho_Relampago'], ['Tributo_Triplo', 'Rodopio_Asas'], ['Usura_Cruzada', 'Machado_do_Dizimo'], ['Pendulo_do_Ouro', 'Juizo_Quadruplo'], ['Talho_Relampago', 'Corte_Avaro']],
  3: [['Talho_Relampago', 'Ceifa_Gemea', 'Rodopio_Asas'], ['Corte_Avaro', 'Tributo_Triplo', 'Machado_do_Dizimo'], ['Machado_do_Dizimo', 'Talho_Relampago', 'Juizo_Quadruplo'], ['Pendulo_do_Ouro', 'Juizo_Quadruplo'], ['Usura_Cruzada', 'Rodopio_Asas', 'Talho_Relampago']]
});
const CHAIN_P = { 1: .4, 2: .6, 3: .8 };
function stepChain(sq, a, t) { const act = a.act, m = act && act.move, g = a.gk, C = a.gkChain; if (!m || !C || !t) return;
  if (C.list[C.i] !== m.id) { a.gkChain = null; return; } if (C.i + 1 >= C.list.length) return;
  if (act.t < m.close + .06) return; // nunca corta a janela de dano: só a recuperação
  const next = C.list[C.i + 1], pool = BOSS_MOVES[a.kind], nm = pool && pool.find(x => x.id === next); if (!nm) { a.gkChain = null; return; }
  const gap = Math.hypot(t.x - a.x, t.z - a.z) - (t.radius || .4) - a.T.radius; if (gap > a.T.melee.reach + 1.4 || t.dashing || t.evading) { a.gkChain = null; return; }
  const base = (act.seqBase || 0) + m.hits.length; C.i++; a.act = null; a.cds.melee = 0; sq.startMelee(a, t, next); if (a.act && a.act.move) { a.act.seqKey = C; a.act.seqBase = base; } g.stats.chainSteps = (g.stats.chainSteps || 0) + 1; } // a corrente é UMA sequência de dano para o resolvedor (o 1º corte do golpe seguinte continua a contagem)
/** Mod 487: o teto e as paredes onde ela se apoia ficam FORA do círculo em que o herói anda. Se o voo era interrompido ali (golpe, corrida de
 *  estágio), ela pousava do lado de fora, sem conseguir voltar, e a luta não acabava. Só estes estágios podem estar fora; em qualquer outro ela volta. */
const FORA_OK = new Set(['toCeil', 'hang', 'rupBrace', 'rupDive', 'toWall', 'wallPerch', 'drop']);
export function gkVoltaArena(sq, a, dt, t) {
  if (!sq.blocked(a.x, a.z)) { const q = a.gkDentro || (a.gkDentro = {}); q.x = a.x; q.z = a.z; return false; }
  const act = a.act; if (act && act.type === 'gkFly' && FORA_OK.has(act.stage)) return false;
  const q = a.gkDentro || t; if (!q) return false; const dx = q.x - a.x, dz = q.z - a.z, d = Math.hypot(dx, dz), stp = Math.min(d, 14 * dt); if (d > .001) { a.x += dx / d * stp; a.z += dz / d * stp; }
  if (a.gkV) a.gkV.x = a.gkV.z = 0; a.y = sq.ground(a.x, a.z) + Math.max(0, a.airY || 0); return true; }
export function gkBrain(sq, a, dt, t) {
  const g = gkInit(sq, a); if (a.gkBaseHp === undefined) a.gkBaseHp = a.maxHp; gkVoltaArena(sq, a, dt, t);
  if ((a.gkDive || a.gkV3) && !(a.act && a.act.type === 'gkFly')) { a.gkDive = null; a.gkV3 = null; } /* MOD 390: voo interrompido (golpe/reação) nunca deixa o corpo deitado */
  stepBlades(sq, a, dt, t); stepSpear(sq, a, dt, t); stepSuns(sq, a, dt, t); stepAbyss(sq, a, dt, t);
  if (a.pendingDeath && !(a.act && a.act.type === 'gkPhase')) { if (a.kind === 'greedA') startPhaseOut(sq, a); else startRevive(sq, a); return; }
  if (a.act && a.act.type === 'gkPhase') { stepPhase(sq, a, dt); return; }
  if (a.act && a.act.type === 'gkFly') { stepFlight(sq, a, dt, t); return; }
  if (a.act && a.act.type === 'gkThrow') { stepThrow(sq, a, dt, t); return; }
  if (a.act && a.act.type === 'gkArc') { stepArc(sq, a, dt, t); return; }
  if (a.act && a.act.type === 'gkSunsCast') { if (!a.act.cast && a.act.t >= .35) { a.act.cast = true; startSuns(sq, a, t); } return; }
  if (!a.act && a.airY > 0) { a.airY = Math.max(0, a.airY - 6 * dt); a.y = sq.ground(a.x, a.z) + a.airY; }
  g.wing = g.wing && g.wing.mode !== 'fold' ? { mode: 'fold', k: Math.max(0, (g.wing.k || 0) - dt * 2) } : (g.wing || { mode: 'fold', k: 0 });
  if (a.act && a.act.type === 'melee') { const m = a.act.move; if (m && a.act !== a._gkAct) { a._gkAct = a.act; g.stats.combos++; (a.gkHist || (a.gkHist = [])).push(m.id); if (a.gkHist.length > 6) a.gkHist.shift(); a.cds.melee = Math.min(a.cds.melee || 0, (m.duration / (m.rate || 1) + .12) * a.cdMul);
      const U = g.stats.moves || (g.stats.moves = {}); U[m.id] = (U[m.id] || 0) + 1;
      if (!a.gkChain || a.gkChain.list[a.gkChain.i] !== m.id) { a.gkChain = null; const L = (GK_CHAINS[g.phase] || []).filter(c => c[0] === m.id);
        if (L.length && sq.rand() < CHAIN_P[g.phase]) { const list = L[Math.floor(sq.rand() * L.length)]; a.gkChain = { list, i: 0 }; a.act.seqKey = a.gkChain; a.act.seqBase = 0; const K = g.stats.chainsUsed || (g.stats.chainsUsed = {}), key = list.join('>'); K[key] = (K[key] || 0) + 1; } } }
    stepChain(sq, a, t); }
  if (!t || a.alert > 0 || a.act || a.react) return;
  if ((a.gkTacT = (a.gkTacT ?? .3) - dt) > 0) return; a.gkTacT = GK_TACTICS.every[0] + sq.rand() * (GK_TACTICS.every[1] - GK_TACTICS.every[0]);
  const d = Math.hypot(t.x - a.x, t.z - a.z), gap = d - (t.radius || .4) - a.T.radius, see = sq.los(a.x, a.z, t.x, t.z), can = sq.canAttack(a, 'melee', t.id), ph = g.phase, opts = [];
  const toward = -((t.vx || 0) * (t.x - a.x) + (t.vz || 0) * (t.z - a.z)) / (d || 1), side = sq.rand() < .5 ? 1 : -1, hpk = a.hp / a.maxHp;
  const freeScythes = ['A', 'B'].filter(k => !g.away[k] && (g.hands.R === k || g.hands.L === k)), clock = sq.time - (g.lastTech ?? -4) > 7 ? .55 : 0; // relógio de técnica: nada de só combos colados
  if (ph < 3 && can && see && !a.cds.gkThrow && freeScythes.length && gap >= (clock ? .2 : GK.throw.gap[0]) && gap <= GK.throw.gap[1]) opts.push(['foices', .42 + (toward < -1.5 ? .25 : 0) + clock]);
  if (can && see && !a.cds.gkSpear && !g.spear && (!g.away.C || (ph >= 3 && g.ents.some(e => e.key === 'C' && e.mode === 'orbit'))) && (g.hands.R === 'C' || (ph >= 3 && g.ents.some(e => e.key === 'C' && e.mode === 'orbit'))) && gap >= (clock ? 1.6 : GK.spear.gap[0]) && gap <= GK.spear.gap[1]) opts.push(['lanca', .4 + (toward < -1.5 ? .3 : 0) + (t.blocking ? .3 : 0) + clock * .8]);
  if (ph >= 2 && !a.cds.gkFly && can) opts.push(['voo', .18 + (gap > 6 ? .28 : 0) + (ph >= 3 ? .08 : 0) + clock * .6]); // 22/11: voo é pontuação, não o padrão (chão ≥ ~55%)
  if (ph >= 2 && !a.cds.gkSuns && can && see && gap > (clock ? 1.2 : 3) && gap < 16 && !g.suns.length) opts.push(['sois', .3 + clock * .7]);
  if (ph >= 2 && sq.wallSpot && !a.cds.gkWall && !a.cds.gkRupture && can && gap < 22) opts.push(['parede', (gap < 1.5 ? .22 : .3) + (gap > 6 ? .16 : 0) + clock * .6]); // MOD 390: investida da parede (colada = fuga + bala)
  if (ph >= 3 && !a.cds.gkTele) { const orb = g.ents.filter(e => e.mode === 'orbit'), duel = g.ents.filter(e => e.mode === 'tele' || e.mode === 'outbound').length, budget = hpk > .6 ? 2 : hpk > .3 ? 3 : 4;
    if (orb.length && duel < budget) opts.push(['telecinese', .5 + (gap > 3 ? .2 : 0)]); }
  if (g.arcPh !== ph) { g.arcPh = ph; a.cds.gkVortex = Math.max(a.cds.gkVortex || 0, 7); a.cds.gkSeals = Math.max(a.cds.gkSeals || 0, 10); a.cds.gkPortals = Math.max(a.cds.gkPortals || 0, ph >= 2 ? 9 : 14); } // Mod 389: nada de arcana colada na troca de fase
  if (can && see && !g.suns.length && !arcanaLive(sq, a)) { const still = Math.hypot(t.vx || 0, t.vz || 0) < 1.2;
    if (ph >= 2 && !a.cds.gkVortex && gap > 2.2 && gap < 18) opts.push(['vortice', .22 + (gap > 6 ? .18 : 0) + (still ? .12 : 0) + clock * .5]);
    if (ph >= 3 && !a.cds.gkSeals && gap > 3.5 && gap < 17) opts.push(['selos', .24 + (toward < -1.5 ? .18 : 0) + clock * .5]);
    if (!a.cds.gkPortals && gap > 3 && gap < 20) opts.push(['portais', (ph >= 3 ? .26 : ph >= 2 ? .22 : .14) + (gap > 7 ? .14 : 0) + clock * .45]); }
  if (!a.cds.dodge && sq.time - (a.gkLastDash ?? -9) >= GK.dash.minStart) { if (gap > 3.2 && gap < 10) opts.push(['avanco', .36 + (toward < -1 ? .25 : 0)]); if (gap < 1.6 && t.attacking) opts.push(['recuo', .3]); if (gap < 3 && gap > .6) opts.push(['flanco', .22]); }
  if (ph < 3 && !g.away.A && !g.away.B && !g.away.C && !g.away.D && sq.time - g.swapT > 11) opts.push(['troca', .22]);
  if (!opts.length) return;
  const top = Math.max(...opts.map(o => o[1])); if (sq.rand() > Math.min(.9, top + .1)) return;
  let roll = sq.rand() * opts.reduce((x, o) => x + o[1], 0), goal = opts[0][0]; for (const o of opts) { roll -= o[1]; if (roll <= 0) { goal = o[0]; break; } }
  sq.event('gkTactic', { actor: a, goal, gap: +gap.toFixed(2) }); g.stats[goal] = (g.stats[goal] || 0) + 1;
  if (goal === 'foices') { g.lastTech = sq.time; a.cds.gkThrow = GK.throw.cd * a.cdMul; sq.begin(a, { type: 'gkThrow', dur: ph >= 2 ? 1.25 : GK.throw.p1Dur, animSpeed: ph >= 2 ? 1 : GK.throw.p1Speed, anim: 'gk_pitch', token: 'melee', tid: t.id, face: true, keys: ph >= 2 ? freeScythes : [freeScythes[0]], what: 'blades', release: ph >= 2 ? GK.throw.phase2Release : GK.throw.release, rate: 1 }); return; }
  if (goal === 'lanca') { g.lastTech = sq.time; a.cds.gkSpear = GK.spear.cd * a.cdMul; if (ph >= 3 && !g.hands.R) { const e = g.ents.find(x => x.key === 'C'); if (e) e.mode = 'gone'; } sq.begin(a, { type: 'gkThrow', dur: ph >= 2 ? 1.25 : GK.throw.p1Dur, animSpeed: ph >= 2 ? 1 : GK.throw.p1Speed, anim: 'gk_pitch', token: 'melee', tid: t.id, face: true, what: 'spear', release: ph >= 2 ? GK.throw.phase2Release : GK.spear.release }); return; }
  if (goal === 'voo') { if (!startFlight(sq, a, t, sq.rand() < .45 ? 'hang' : sq.rand() < .5 ? 'suns' : 'dive')) a.cds.gkFly = 3; else g.lastTech = sq.time; return; }
  if (goal === 'parede') { if (!startFlight(sq, a, t, 'wall')) a.cds.gkWall = 4; else g.lastTech = sq.time; return; }
  if (goal === 'sois') { g.lastTech = sq.time; a.cds.gkSuns = GK.suns.cd * a.cdMul; if (!startFlight(sq, a, t, 'hang')) a.cds.gkSuns = 3; return; } // 22/11: os 4 sóis SÓ pendurado na superfície
  if (goal === 'telecinese') { const orb = g.ents.filter(e => e.mode === 'orbit'), n = Math.min(orb.length, 1 + Math.floor(sq.rand() * (hpk > .5 ? 2 : 3))); for (let i = 0; i < n; i++) { const e = orb[i]; e.mode = 'outbound'; e.t = 0; e.life = GK.tele.duel[0] + sq.rand() * 2; e.wx = e.x; e.wz = e.z; e.side = i % 2 ? -1 : 1; const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw); e.vx = (fz * e.side + fx * .5) * 9; e.vz = (-fx * e.side + fz * .5) * 9; } a.cds.gkTele = (4 + sq.rand() * 2) * a.cdMul; g.stats.tele++; sq.event('gkTele', { actor: a, n }); return; }
  if (goal === 'vortice' || goal === 'selos' || goal === 'portais') { startArcana(sq, a, t, goal); return; }
  if (goal === 'avanco') { dashTo(sq, a, t, .9, side * .35); return; }
  if (goal === 'flanco') { dashTo(sq, a, t, .15, side, .85); return; }
  if (goal === 'recuo') { dashTo(sq, a, t, -1, side * .3, .8); return; }
  if (goal === 'troca') { g.swapT = sq.time; setHands(a, g.set === 'scythes' ? 'spearblade' : 'scythes'); g.stats.swaps++; sq.event('gkSwap', { actor: a, hands: { ...g.hands } }); sq.begin(a, { type: 'block', dur: .45, anim: 'cast', guard: false }); return; }
}
function stepThrow(sq, a, dt, t) {
  const act = a.act, g = a.gk; if (act.released) return; if (act.t < act.release) return; act.released = true;
  if (act.what === 'spear') { launchSpear(sq, a, t); return; }
  act.keys.forEach((k, i) => { g.hands[g.hands.R === k ? 'R' : 'L'] = null; launchBlade(sq, a, k, t, i ? -1 : 1); }); g.stats.throws++; resummon(sq, a);
}
/** QA (ADM/teste): força uma técnica — nunca usado pela IA. */
export function gkForceTech(sq, a, t, name) {
  const g = gkInit(sq, a); if (!t || (a.act && (a.act.type === 'gkPhase' || a.act.type === 'gkThrow'))) return false; if (a.act && a.act.type === 'gkFly') { for (const q of g.suns) q.state = 'done'; g.suns = []; a.airY = 0; a.gkFlip = 0; a.gkCeil = null; } a.act = null; // QA/ADM: interrompe voo/golpe para forçar a técnica
  if (name === 'foices') { const k = ['A', 'B'].filter(x => !g.away[x]); if (!k.length) return false; if (g.phase < 3) setHands(a, 'scythes'); sq.begin(a, { type: 'gkThrow', dur: g.phase >= 2 ? 1.25 : GK.throw.p1Dur, animSpeed: g.phase >= 2 ? 1 : GK.throw.p1Speed, anim: 'gk_pitch', token: 'melee', tid: t.id, face: true, keys: g.phase >= 2 ? k : [k[0]], what: 'blades', release: g.phase >= 2 ? GK.throw.phase2Release : GK.throw.release }); return true; }
  if (name === 'lanca') { if (g.spear || (g.away.C && !(g.phase >= 3 && g.ents.some(e => e.key === 'C' && e.mode === 'orbit')))) return false; if (g.phase < 3) setHands(a, 'spearblade'); else { const e = g.ents.find(x => x.key === 'C'); if (e) e.mode = 'gone'; } sq.begin(a, { type: 'gkThrow', dur: g.phase >= 2 ? 1.25 : GK.throw.p1Dur, animSpeed: g.phase >= 2 ? 1 : GK.throw.p1Speed, anim: 'gk_pitch', token: 'melee', tid: t.id, face: true, what: 'spear', release: g.phase >= 2 ? GK.throw.phase2Release : GK.spear.release }); return true; }
  if (name.startsWith('voo')) return g.phase >= 2 && startFlight(sq, a, t, name.split('-')[1] || 'dive');
  if (name === 'sois') { if (g.phase < 2 || g.suns.length) return false; return startFlight(sq, a, t, 'hang'); }
  if (name === 'vortice' || name === 'selos' || name === 'portais') { if ((name === 'vortice' && g.phase < 2) || (name === 'selos' && g.phase < 3)) return false; endArcana(sq, a); startArcana(sq, a, t, name); return true; } // QA/ADM
  if (name === 'parede') { if (g.phase < 2) return false; delete a.cds.gkRupture; delete a.cds.gkWall; return startFlight(sq, a, t, 'wall'); } // QA/ADM: investida da parede (MOD 390)
  if (name === 'ruptura') { if (g.phase < 2) return false; delete a.cds.gkRupture; const ok = startFlight(sq, a, t, 'hang'); if (ok && a.act) a.act.forceRupture = true; return ok; } // QA/ADM: Mergulho Balístico de Ruptura
  if (name === 'telecinese') { if (g.phase < 3) return false; const orb = g.ents.filter(e => e.mode === 'orbit'); orb.forEach((e, i) => { e.mode = 'outbound'; e.t = 0; e.life = 7; e.wx = e.x; e.wz = e.z; e.side = i % 2 ? -1 : 1; e.vx = 0; e.vz = 0; }); return orb.length > 0; }
  if (name === 'abismo') { g.abyssT = 0; return g.phase >= 3; }
  return false;
}
export function gkStateOf(a) { const g = a && a.gk; if (!g) return null; return { kind: a.kind, pos: [+a.x.toFixed(2), +((a.y || 0) + (a.airY || 0)).toFixed(2), +a.z.toFixed(2)], phase: g.phase, hp: a.hp, maxHp: a.maxHp, act: a.act && (a.act.type + (a.act.stage ? ':' + a.act.stage : '') + (a.act.move ? ':' + a.act.move.id : '')), hands: { ...g.hands }, ents: g.ents.map(e => e.key + ':' + e.mode), spear: g.spear && (g.spear.alive ? 'fly' : g.spear.end), suns: g.suns.map(s => s.state), sphere: g.sphere && g.sphere.state, sp: g.sphere && [+g.sphere.x.toFixed(2), +g.sphere.y.toFixed(2), +g.sphere.z.toFixed(2)], ep: g.ents.filter(e => e.mode !== 'gone').map(e => [e.key, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), e.strike ? e.strike.c.p : '']), airY: +(a.airY || 0).toFixed(2), x: +a.x.toFixed(2), z: +a.z.toFixed(2), stats: g.stats }; }
/** Cancelamento (saída da dimensão, morte): armas e projéteis somem, nada fica preso no ar. */
export function gkCancel(sq, a) { const g = a.gk; if (!g) return; endArcana(sq, a); for (const q of g.suns) q.state = 'done'; if (g.sphere) g.sphere.state = 'done'; g.ents = []; g.away = {}; g.spear = null; g.suns = []; g.sphere = null; a.airY = 0; a.gkFlip = 0; a.gkDive = null; a.gkV3 = null; }

const BASE = { ...E1.common, radius: .5, height: 2.2, poise: 80, flinch: 99, stamina: 180, sight: 60, leash: 70, boss: true, pref: [1.4, 2.6], phase2: -1, furyCd: .82, staggerArmor: 2,
  speed: { walk: 2.9, run: 6.4, strafe: 3.3, back: 2.4, turn: 10 }, melee: { max: 3, reach: 2.8, arc: .1, windup: .4, hits: [.4], dur: 1, dmg: 13, cd: 1, knock: .45 }, aimWarp: { warp: 2, warpSpeed: 7 },
  dash: { speed: GK.dash.speed, time: GK.dash.time, cd: GK.dash.cd }, block: { chance: .14, dur: .5, cd: 3.4, cost: 14, reduce: .8 }, dodge: { chance: .24, cd: GK.dash.cd },
  counter: { ...E1.common.counter, chance: 0, cd: 99 }, leap: null, shield: SHIELD_SPECS.greed, shieldAI: { react: .14, chanceVsCast: .5, chanceVsMelee: .28, minGap: .8, maxGap: 10, gap: 2.2 }, // Mod 424: escudo de ouro
  decide: [.1, .2], gap: .3, kit: [], interrupt: true, feint: null, maxBig: 1,
  brain: withDirector(gkBrain), pickMove: gkPickMove, moveAim: vxAim, holdDeath: gkHoldDeath };
export const GREED = Object.freeze({ A: registerKind('greedA', { ...BASE, hp: 2300 }), B: registerKind('greedB', { ...BASE, hp: 2600, melee: { ...BASE.melee, dmg: 14 } }) });
/* Mod 424: técnicas da Ganância tecidas pelo diretor (cada uma só quando a forma/fase permite — gkForceTech recusa o resto) */
const gkP = (id, gap, cd, ok) => ({ id, gap, cd, weight: 1, ok: (sq, a, t) => !a.gk || !(ok && !ok(sq, a, t)), start: (sq, a, t) => gkForceTech(sq, a, t, id) });
const GK_POWERS = [
  gkP('foices', [1, 12], 5.5, (sq, a) => !a.cds.gkThrow && a.gk.phase < 3), gkP('lanca', [2, 16], 6.5, (sq, a) => !a.cds.gkSpear && !a.gk.spear),
  gkP('portais', [3, 20], 9, (sq, a) => !a.cds.gkPortals && !arcanaLive(sq, a)), gkP('vortice', [2.2, 18], 9, (sq, a) => !a.cds.gkVortex && a.gk.phase >= 2 && !arcanaLive(sq, a)),
  gkP('selos', [3.5, 17], 11, (sq, a) => !a.cds.gkSeals && a.gk.phase >= 3 && !arcanaLive(sq, a)), gkP('sois', [3, 16], 14, (sq, a) => !a.cds.gkSuns && a.gk.phase >= 2 && !a.gk.suns.length)
];
registerBossPowers('greedA', GK_POWERS); registerBossPowers('greedB', GK_POWERS);
