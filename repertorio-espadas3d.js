import { BASIC_TRAIL } from './prota-combat3d.js';
/**
 * Mod 467 — esgrima própria das quatro espadas da loja (G23). Puro JS, sem Three nem DOM.
 *
 * Cada espada tem o SEU jeito de lutar e nenhum recorte de chão se repete entre elas (nem com o repertório da espada branca):
 *  - aurora   → caveira: pesada. Quatro golpes de corpo inteiro, preparo lento, recuperação longa, dano alto por golpe.
 *  - vigilia  → gótica: rápida. Cinco golpes que giram; dois deles cortam duas vezes. Dano baixo por corte.
 *  - quantum  → dragão: iaidō. Parada curta e corte instantâneo; o corte fica no ar e detona depois (eco).
 *  - sakura   → nodachi da Mestra: cortes longos e encadeados; no fim e na esquiva as pétalas cortam de novo.
 *  - celeste  → sol: arcos largos que emendam um no outro, com um golpe que varre em volta do herói.
 *
 * Campos: clip/start/end = trecho do Prota_otimizado_2K.glb · rev = tocado ao contrário · spin = voltas inteiras do corpo
 * durante o golpe (o fim coincide com o começo) · hop = altura do salto visual (m) · rehit = instantes em que a mesma
 * lâmina pode acertar de novo · eco = {at, k}: segundo dano, atrasado, no alvo cortado · recover = folga até emendar.
 * open/close/aim foram MEDIDOS na ponta da lâmina (work/golpes.html): janela = trecho acima de 45 % do pico de velocidade.
 */
const G = (name, clip, start, end, speed, dmg, extra = {}) => ({ name, clip, start, end, speed, dmg, hit: 'physical', ...extra });
export const REPERTORIO = {
  aurora: {
    recover: .17,
    ground: [
      G('Cobrança', 'Weapon_Combo', 1.72, 2.34, 1.12, 1.5, { warp: { max: 2.8, speed: 13 }, hitstop: .085, shake: .035 }),
      G('Juros', 'Weapon_Combo', 2.22, 2.80, 1.05, 1.55, { launcher: true, warp: { max: 2.4, speed: 13 }, hitstop: .09, shake: .035 }),
      G('Penhora', 'Quick_Step_and_Spin_Dodge', .08, .78, 1.02, 1.6, { warp: { max: 2.6, speed: 13 }, hitstop: .09, shake: .04 }),
      G('Execução da dívida', 'Weapon_Combo_1', 1.72, 2.62, 1.12, 2.5, { finisher: true, hop: .55, warp: { max: 3.2, speed: 12 }, hitstop: .13, shake: .1 }),
    ],
    run: G('Arrasto', 'Skill_03', .86, 1.52, 1.15, 1.6, { warp: { max: 3.8, speed: 19 }, hitstop: .085, shake: .045 }),
    dash: G('Cobrança à vista', '_360_Power_Spin_Jump', .62, 1.06, 1, 1.5, { warp: { max: 2 }, hitstop: .085, shake: .04 }),
    air: [
      G('Queda do machado', 'Weapon_Combo', .98, 1.44, 1.12, 1.2, { warp: { max: 2.6, speed: 18 }, hitstop: .07, glide: 1.4 }),
      G('Gancho', 'Weapon_Combo_2', 1.22, 1.74, 1.12, 1.25, { warp: { max: 2.4, speed: 18 }, hitstop: .07, glide: 1.2, lift: 3 }),
      G('Martelo', 'Weapon_Combo_2', .72, 1.22, 1.1, 1.4, { warp: { max: 2.6, speed: 18 }, hitstop: .08, glide: 1.4, lift: 2.6 }),
    ],
    plunge: G('Sepultamento', 'Weapon_Combo_1', 2.12, 2.72, 1.05, 2, { warp: { max: 1.8 }, hitstop: .11, shake: .1 }),
  },
  vigilia: {
    recover: .05,
    ground: [
      G('Bico', 'Triple_Combo_Attack', .14, .54, 1.5, 0.81, { warp: { max: 3, speed: 20 }, hitstop: .03 }),
      G('Volta da asa', 'Weapon_Combo', 1.36, 1.74, 1.45, 0.87, { spin: 1, warp: { max: 2.4, speed: 18 }, hitstop: .03 }),
      G('Rasante', '_360_Power_Spin_Jump', .04, .48, 1.55, 0.89, { spin: -1, warp: { max: 2.6, speed: 18 }, hitstop: .035 }),
      G('Revoada', 'Weapon_Combo_2', 1.24, 1.78, 1.5, 0.81, { launcher: true, rehits: 1, hop: .35, spin: 1, warp: { max: 2.2 }, hitstop: .035 }),
      G('Meia-noite', '_360_Power_Spin_Jump', .98, 2.12, 1.55, 0.78, { finisher: true, rehits: 2, mira: [1.5, -.3], hop: .25, warp: { max: 2.8, speed: 18 }, hitstop: .05, shake: .05 }),
    ],
    run: G('Mergulho rasante', 'Triple_Combo_Attack', 1.10, 1.76, 1.75, 1.24, { rev: true, spin: 1, hop: .3, warp: { max: 4.4, speed: 27 }, hitstop: .04 }),
    dash: G('Bater de asas', 'Weapon_Combo_2', 2.60, 3.15, 1.75, 0.78, { rev: true, rehits: 1, spin: -1, warp: { max: 2 }, hitstop: .04 }),
    air: [
      G('Voo curto', 'Triple_Combo_Attack', .50, 1.00, 1.7, 0.81, { rev: true, spin: 1, warp: { max: 2.8, speed: 22 }, hitstop: .03, glide: 2.4 }),
      G('Parafuso', 'Weapon_Combo', .52, 1.08, 1.75, 0.73, { rev: true, spin: -1, rehits: 1, warp: { max: 2.6, speed: 22 }, hitstop: .035, glide: 2.2, lift: 2.8 }),
      G('Bando', '_360_Power_Spin_Jump', .70, 1.30, 1.65, 1.05, { spin: 1, warp: { max: 2.8, speed: 22 }, hitstop: .045, glide: 2.4, lift: 2.6 }),
    ],
    plunge: G('Presa', 'Weapon_Combo_1', .30, .95, 1.5, 1.63, { spin: 1, warp: { max: 1.8 }, hitstop: .06, shake: .05 }),
  },
  quantum: {
    recover: .1,
    ground: [
      G('Saque', 'Weapon_Combo_2', 1.78, 2.10, 1.05, 0.52, { eco: { at: .22, k: .34 }, warp: { max: 3.6, speed: 24 }, hitstop: .045 }),
      G('Retorno do fio', 'Weapon_Combo_2', 2.06, 2.46, 1.3, 0.53, { eco: { at: .22, k: .34 }, warp: { max: 2, speed: 20 }, hitstop: .045 }),
      G('Escama', 'Weapon_Combo_1', .88, 1.45, 1.55, 0.56, { rev: true, eco: { at: .22, k: .34 }, warp: { max: 2.4 }, hitstop: .05 }),
      G('Cauda', 'Skill_03', .38, .84, 1.35, 0.6, { rev: true, launcher: true, eco: { at: .22, k: .34 }, warp: { max: 2.4 }, hitstop: .05 }),
      G('Dois dragões', 'Weapon_Combo_2', 3.12, 3.84, 1.75, 0.91, { finisher: true, eco: { at: .42, k: .75 }, warp: { max: 3, speed: 20 }, hitstop: .08, shake: .06 }),
    ],
    run: G('Passo vazio', 'Triple_Combo_Attack', 1.95, 2.45, 1.5, 0.7, { rev: true, eco: { at: .24, k: .34 }, warp: { max: 5, speed: 32 }, hitstop: .055 }),
    dash: G('Corte sem sombra', 'Weapon_Combo', 2.22, 2.62, 1.35, 0.66, { rev: true, eco: { at: .2, k: .34 }, warp: { max: 2.4, speed: 22 }, hitstop: .055 }),
    air: [
      G('Nuvem preta', 'Weapon_Combo', 1.36, 1.74, 1.3, 0.5, { eco: { at: .22, k: .34 }, warp: { max: 2.8, speed: 22 }, hitstop: .045, glide: 1.8 }),
      G('Nuvem branca', 'Weapon_Combo', .98, 1.44, 1.45, 0.52, { rev: true, eco: { at: .22, k: .34 }, warp: { max: 2.6, speed: 22 }, hitstop: .045, glide: 1.6, lift: 2.8 }),
      G('Espinha', 'Weapon_Combo_2', .72, 1.22, 1.5, 0.6, { rev: true, eco: { at: .24, k: .4 }, warp: { max: 2.8, speed: 22 }, hitstop: .055, glide: 1.8, lift: 2.6 }),
    ],
    plunge: G('Trovão seco', 'Weapon_Combo', 1.80, 2.32, 1.4, 0.88, { eco: { at: .26, k: .4 }, warp: { max: 1.8 }, hitstop: .07, shake: .06 }),
  },
  celeste: {
    recover: .1,
    ground: [
      G('Alvorada', 'Weapon_Combo_2', .70, 1.24, 1.35, 1.04, { warp: { max: 3, speed: 17 }, hitstop: .05 }),
      G('Manhã', 'Weapon_Combo', 1.00, 1.50, 1.35, 1.04, { rev: true, warp: { max: 2.2 }, hitstop: .05 }),
      G('Meio-dia', '_360_Power_Spin_Jump', .66, 1.02, .95, 1.09, { spin: 1, warp: { max: 2.4 }, hitstop: .055 }),
      G('Tarde', 'Weapon_Combo', 1.80, 2.32, 1.3, 1.14, { rev: true, launcher: true, warp: { max: 2.2 }, hitstop: .055 }),
      G('Coroa do sol', '_360_Power_Spin_Jump', .04, 1.30, 1.6, 1.09, { finisher: true, rehits: 1, mira: [1.5, -.3], spin: 1, hop: .4, warp: { max: 2.8 }, hitstop: .09, shake: .07 }),
    ],
    run: G('Raio rasante', 'Weapon_Combo_2', 1.80, 2.42, 1.45, 1.2, { warp: { max: 3.8, speed: 24 }, hitstop: .055 }),
    dash: G('Clarão', 'Triple_Combo_Attack', .14, .54, 1.2, 1.2, { rev: true, spin: 1, warp: { max: 2 }, hitstop: .055 }),
    air: [
      G('Órbita', 'Quick_Step_and_Spin_Dodge', .08, .66, 1.4, 0.99, { warp: { max: 2.6, speed: 20 }, hitstop: .045, glide: 1.8 }),
      G('Zênite', 'Weapon_Combo', 2.22, 2.70, 1.35, 1.04, { warp: { max: 2.4, speed: 20 }, hitstop: .05, glide: 1.6, lift: 3 }),
      G('Eclipse breve', 'Weapon_Combo_2', 1.80, 2.42, 1.5, 1.09, { rev: true, spin: 1, warp: { max: 2.6, speed: 20 }, hitstop: .06, glide: 1.8, lift: 2.6 }),
    ],
    plunge: G('Pôr do sol', 'Weapon_Combo_1', 1.96, 2.62, 1.3, 1.56, { warp: { max: 1.8 }, hitstop: .075, shake: .07 }),
  },
  sakura: {
    recover: .07,
    ground: [
      G('Botão', 'Triple_Combo_Attack', .14, .90, 1.4, 0.68, { rehits: 1, warp: { max: 3.4, speed: 20 }, hitstop: .045 }),
      G('Vento leste', 'Weapon_Combo', 1.10, 1.66, 1.4, 0.72, { rehits: 1, warp: { max: 2.6, speed: 18 }, hitstop: .045 }),
      G('Galho novo', 'Weapon_Combo_2', 1.20, 1.80, 1.4, 0.76, { launcher: true, warp: { max: 2.4 }, hitstop: .05 }),
      G('Chuva rosa', 'Weapon_Combo_2', 1.84, 2.46, 1.4, 0.64, { rehits: 1, spin: 1, warp: { max: 2.4 }, hitstop: .045 }),
      G('Florada', 'Weapon_Combo', 1.90, 2.75, 1.3, 1.06, { hop: .45, finisher: true, eco: { at: .38, k: .6 }, warp: { max: 3, speed: 18 }, hitstop: .09, shake: .07 }),
    ],
    run: G('Vento do norte', 'Triple_Combo_Attack', 1.28, 1.80, 1.5, 0.87, { spin: 1, warp: { max: 4.6, speed: 28 }, hitstop: .055 }),
    dash: G('Pétala solta', 'Skill_03', .92, 1.42, 1.4, 0.76, { eco: { at: .3, k: .4 }, warp: { max: 2.4 }, hitstop: .05 }),
    air: [
      G('Brisa', 'Triple_Combo_Attack', .22, .62, 1.6, 0.68, { spin: -1, warp: { max: 2.8, speed: 22 }, hitstop: .045, glide: 2.2 }),
      G('Redemoinho', 'Weapon_Combo', 1.10, 1.66, 1.6, 0.64, { rehits: 1, spin: 1, warp: { max: 2.6, speed: 22 }, hitstop: .045, glide: 2, lift: 2.8 }),
      G('Flor que cai', 'Weapon_Combo_2', 1.84, 2.46, 1.5, 0.87, { spin: -1, warp: { max: 2.8, speed: 22 }, hitstop: .055, glide: 2, lift: 2.4 }),
    ],
    plunge: G('Raiz', 'Weapon_Combo', 1.98, 2.66, 1.3, 1.21, { warp: { max: 1.8 }, hitstop: .08, shake: .07 }),
  },
};
/* Medido (não escrever à mão): [open, close, aim.r, aim.ang, rehit…] por golpe, em segundos do trecho. */
export const MEDIDO = {
  Esp467_aurora_ground_0: [0.198, 0.463, 1.32, -0.62],
  Esp467_aurora_ground_1: [0.098, 0.297, 1.49, 1.56],
  Esp467_aurora_ground_2: [0.098, 0.563, 1.58, 0],
  Esp467_aurora_ground_3: [0.465, 0.763, 1.45, -0.44],
  Esp467_aurora_run_0: [0.132, 0.397, 1.38, -1.23],
  Esp467_aurora_dash_0: [0.048, 0.347, 1.43, -0.58],
  Esp467_aurora_air_0: [0.165, 0.33, 1.34, -1.12],
  Esp467_aurora_air_1: [0.065, 0.463, 1.47, 0.21],
  Esp467_aurora_air_2: [0.098, 0.438, 1.38, -0.59],
  Esp467_aurora_plunge_0: [0.048, 0.363, 1.25, -0.31],
  Esp467_vigilia_ground_0: [0.065, 0.36, 1.73, -1.76],
  Esp467_vigilia_ground_1: [0.157, 0.33, 1.1, 0.06],
  Esp467_vigilia_ground_2: [0.123, 0.38, 1.29, -1.11],
  Esp467_vigilia_ground_3: [0.107, 0.43, 1.24, 0.44, 0.3],
  Esp467_vigilia_ground_4: [0.065, 1.1, 2.17, 0.17, 0.375, 0.842],
  Esp467_vigilia_run_0: [0.198, 0.363, 1.4, 1.81],
  Esp467_vigilia_dash_0: [0.14, 0.497, 1.19, 0.05, 0.333],
  Esp467_vigilia_air_0: [0.165, 0.363, 1.4, 0.05],
  Esp467_vigilia_air_1: [0.198, 0.338, 1.41, -2.12, 0.283],
  Esp467_vigilia_air_2: [0.365, 0.522, 1.36, -0.68],
  Esp467_vigilia_plunge_0: [0.157, 0.447, 1.28, 0.07],
  Esp467_quantum_ground_0: [0.073, 0.28, 1.26, -1.37],
  Esp467_quantum_ground_1: [0.032, 0.197, 1.03, 1.04],
  Esp467_quantum_ground_2: [0.198, 0.53, 1.33, 0.7],
  Esp467_quantum_ground_3: [0.165, 0.347, 1.15, -1.11],
  Esp467_quantum_ground_4: [0.032, 0.438, 1.36, -0.4],
  Esp467_quantum_run_0: [0.098, 0.46, 1.03, 1.41],
  Esp467_quantum_dash_0: [0.065, 0.263, 1.55, 1.73],
  Esp467_quantum_air_0: [0.032, 0.23, 1.35, -1.94],
  Esp467_quantum_air_1: [0.132, 0.297, 1.38, -1.22],
  Esp467_quantum_air_2: [0.048, 0.397, 1.36, -0.66],
  Esp467_quantum_plunge_0: [0.098, 0.363, 1.34, -0.7],
  Esp467_celeste_ground_0: [0.098, 0.438, 1.37, -0.59],
  Esp467_celeste_ground_1: [0.198, 0.363, 1.35, -1.3],
  Esp467_celeste_ground_2: [0.123, 0.313, 1.44, -1.65],
  Esp467_celeste_ground_3: [0.098, 0.397, 0.98, -0.85],
  Esp467_celeste_ground_4: [0.032, 1.22, 1.63, -0.44, 1.058],
  Esp467_celeste_run_0: [0.298, 0.463, 1.18, 0.99],
  Esp467_celeste_dash_0: [0.132, 0.305, 1.34, 1.09],
  Esp467_celeste_air_0: [0.098, 0.54, 1.58, 0],
  Esp467_celeste_air_1: [0.098, 0.297, 1.49, 1.56],
  Esp467_celeste_air_2: [0.132, 0.505, 0.83, 0.06],
  Esp467_celeste_plunge_0: [0.215, 0.53, 1.19, -0.29],
  Esp467_sakura_ground_0: [0.075, 0.667, 1.39, -1.53, 0.542],
  Esp467_sakura_ground_1: [0.075, 0.467, 1.31, -1.1, 0.308],
  Esp467_sakura_ground_2: [0.108, 0.467, 1.48, 0.2],
  Esp467_sakura_ground_3: [0.158, 0.3, 1.18, -0.02, 0.217],
  Esp467_sakura_ground_4: [0.408, 0.567, 1.31, 1.38],
  Esp467_sakura_run_0: [0.067, 0.267, 1.6, 0.04],
  Esp467_sakura_dash_0: [0.075, 0.3, 1.39, -1.28],
  Esp467_sakura_air_0: [0.042, 0.192, 1.41, -2.03],
  Esp467_sakura_air_1: [0.075, 0.475, 1.47, 0.1, 0.175],
  Esp467_sakura_air_2: [0.092, 0.467, 1.1, 0],
  Esp467_sakura_plunge_0: [0.375, 0.533, 1.36, 1.37],
};
export const ESPADAS_NOVAS = Object.freeze(Object.keys(REPERTORIO));
const MODOS = ['ground', 'run', 'dash', 'air', 'plunge'];
export const lista = (sword, mode) => { const m = REPERTORIO[sword][mode]; return Array.isArray(m) ? m : [m]; };
export const golpeId = (sword, mode, i) => `Esp467_${sword}_${mode}_${i}`;
const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** Giro do corpo (rad) em t: começa parado, passa pela janela de corte no meio da volta e termina parado, na mesma frente. */
export function giroDoGolpe(def, t) { return def?.spin ? def.spin * Math.PI * 2 * suave(t / def.duration) : 0; }
/** Altura visual (m) do salto do golpe; pousa junto com a janela de corte nos golpes que batem no chão. */
export function saltoDoGolpe(def, t) { if (!def?.hop) return 0; const fim = def.finisher ? Math.max(def.close, def.duration * .6) : def.duration * .9, u = t / fim; return u <= 0 || u >= 1 ? 0 : 4 * def.hop * u * (1 - u); }
/** Definição para o SwordRites (mesmo formato do protaMoveDef). */
export function espadaMoveDef(sword, mode = 'ground', step = 0) {
  const R = REPERTORIO[sword]; if (!R) return null; const modo = R[mode] ? mode : 'ground', L = lista(sword, modo), i = step % L.length, m = L[i], id = golpeId(sword, modo, i), k = MEDIDO[id] || [.12, .3, 1.5, 0];
  const duration = m.end - m.start, close = Math.max(k[1], ...(k.slice(4).map(t => t + .06)));
  /* curto demais para chegar no alvo antes do corte: a aproximação pode seguir até o segundo corte (ou .12 s) */
  const warp = { ...m.warp, until: k[4] || Math.max(k[0], .12) };
  return { ...m, warp, id, step: i, count: L.length, duration, open: k[0], close, aim: { r: (m.mira || k.slice(2))[0], ang: (m.mira || k.slice(2))[1] }, rehit: k.slice(4), trail: BASIC_TRAIL, energy: null, projected: null, multiplier: m.dmg, drive: true, chain: .5,
    buffer: Math.max(.05, k[0] * .5), cancelAt: Math.min(duration - .03, close + R.recover), pattern: m.launcher ? 'rise' : m.finisher ? 'finish' : modo === 'plunge' ? 'plunge' : 'slash' };
}
/** Trechos para recortar no carregamento (rev = tocar ao contrário). */
export function espadaSegments() {
  const out = []; for (const s of ESPADAS_NOVAS) for (const mode of MODOS) lista(s, mode).forEach((m, i) => out.push({ id: golpeId(s, mode, i), clip: m.clip, start: m.start, end: m.end, rev: !!m.rev }));
  for (const [s, r] of Object.entries(RITO_CLIPES)) r.forEach((m, i) => out.push({ id: `Esp467_${s}_rito_${i}`, ...m }));
  return out;
}
/* Gestos dos ritos: trechos ainda diferentes dos golpes comuns de cada espada. */
export const RITO_CLIPES = {
  vigilia: [{ clip: '_360_Power_Spin_Jump', start: .04, end: 2.50 }],
  quantum: [{ clip: 'Skill_03', start: 0, end: 1.62 }],
  celeste: [{ clip: 'Weapon_Combo', start: .55, end: 1.50 }],
  sakura: [{ clip: 'Weapon_Combo_1', start: .10, end: 2.80 }],
};
/** Dano por segundo (multiplicador) da sequência de chão sem parar, contando cortes repetidos e ecos: base do balanceamento. */
export function ritmo(sword, def = espadaMoveDef) { let d = 0, t = 0; const n = def(sword, 'ground', 0).count; for (let i = 0; i < n; i++) { const m = def(sword, 'ground', i); d += m.multiplier * (1 + (m.rehit?.length || 0) + (m.eco?.k || 0)); t += m.cancelAt / m.speed + (m.hitstop || .04) * (1 + (m.rehit?.length || 0)); /* a pausa do impacto também gasta tempo */ } return d / t; }
