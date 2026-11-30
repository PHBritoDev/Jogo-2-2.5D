/**
 * Demonio3 — repertório de GARRAS sobre os clipes REAIS do Demonio3.glb (lógica pura, sem Three.js).
 *
 * Janelas de dano medidas no próprio clipe (pico de velocidade da mão no Blender, 24 amostras/s):
 *   Left_Hook_from_Guard 1,00 s — mão esq. 11,7 m/s em 0,31 s
 *   Right_Hand_Sword_Slash 1,50 s — mão dir. 11,2 m/s em 0,52 s
 *   Skill_01 1,04 s — mão esq. 8,5 m/s em 0,44 s (rasgo curto)
 *   Double_Combo_Attack 2,79 s — mão dir. 10,4 m/s em 0,65 s e 9,2 m/s em 1,19 s
 *   Triple_Combo_Attack 4,29 s — mão dir. 9,6 m/s em 0,77 s, 9,8 em 1,52 s e 8,3 em 2,23 s
 *   Charged_Upward_Slash 3,17 s — carga longa, mão dir. 7,9 m/s em 1,02 s (rasgo ascendente)
 *   Attack 2,79 s — as duas mãos a 11,7/14,1 m/s em 1,06 s (golpe duplo de cima)
 *   Weapon_Combo_2 4,50 s — mão dir. 4,6/7,8/6,2 m/s em 1,10/1,98/2,98 s
 * t = tempo de jogo desde o início do golpe; tempo do clipe = from + t·speed. Cada passo de uma cadeia é um golpe
 * nativo completo (janela, alcance, arco). A cadeia inteira compartilha uma chave de sequência: o 2º, 3º… golpe
 * atravessa a graça pós-acerto do herói em ORDEM (o que antes fazia o segundo golpe não causar dano), mas esquiva,
 * dash e esquiva perfeita continuam protegendo (regra do mundo: seqFollowupAllowed).
 */
const H = (t, hand, dmg, extra = {}) => ({ t, hand, dmg, arc: .3, ...extra });
export const DEMON3_MOVES = Object.freeze({
  gancho: { id: 'gancho', label: 'Gancho do Vazio', role: 'gancho', from: .05, speed: 1.25, dur: .6, lunge: 1.4, reach: 2.3, hits: [H(.21, 'L', 8)] },
  corte: { id: 'corte', label: 'Rasgo Lateral', role: 'corte', from: .2, speed: 1.35, dur: .66, lunge: 1.2, reach: 2.4, hits: [H(.24, 'R', 9, { arc: .2 })] },
  rasgo: { id: 'rasgo', label: 'Rasgo Curto', role: 'rasgo', from: .12, speed: 1.3, dur: .58, lunge: 1, reach: 2.2, hits: [H(.25, 'L', 7)] },
  duplo: { id: 'duplo', label: 'Garras Gêmeas', role: 'duplo', from: .3, speed: 1.45, dur: 1.05, lunge: 1.3, reach: 2.4, hits: [H(.24, 'R', 8), H(.61, 'R', 9)] },
  triplo: { id: 'triplo', label: 'Tríade Abissal', role: 'triplo', from: .45, speed: 1.55, dur: 1.45, lunge: 1.5, reach: 2.45, hits: [H(.21, 'R', 7), H(.69, 'R', 8), H(1.15, 'R', 10, { arc: .15 })] },
  ascendente: { id: 'ascendente', label: 'Ceifa Ascendente', role: 'ascendente', from: .55, speed: 1.3, dur: 1.15, lunge: 1.6, reach: 2.5, finisher: true, hits: [H(.36, 'R', 13, { arc: .25, launch: true })] },
  queda: { id: 'queda', label: 'Queda das Garras', role: 'queda', from: .55, speed: 1.6, dur: 1.0, lunge: 1.2, reach: 2.6, finisher: true, hits: [H(.32, 'B', 14, { arc: .1, heavy: true, wave: { kind: 'wave', roll: 0, radius: 1.3, speed: 15, range: 5.5, band: .8, life: .42, dmg: 8 } })] },
  furia: { id: 'furia', label: 'Fúria do Abismo', role: 'furia', from: .75, speed: 1.65, dur: 1.62, lunge: 1.4, reach: 2.45, finisher: true, hits: [H(.21, 'R', 7), H(.74, 'R', 8), H(1.35, 'R', 11, { arc: .15 })] }
});
/** Cadeias: cada uma com função tática. A IA escolhe pela situação e evita repetir as duas últimas. */
export const DEMON3_COMBOS = Object.freeze({
  pressao: ['gancho', 'corte', 'duplo'], // abre rápido e fecha com duas garras
  tecnico: ['corte', 'rasgo', 'triplo'], // ritmo alternado (lento/rápido/lento) que quebra a leitura do herói
  castigo: ['triplo', 'ascendente'], // pune quem acabou de errar um golpe
  quebra: ['queda', 'gancho'], // contra quem defende: golpe pesado de cima, depois gancho
  furia: ['rasgo', 'furia'], // fase final: sequência longa
  curto: ['rasgo', 'corte'] // janela curta (alvo já se afastando)
});
export const DEMON3_TACTICS = Object.freeze({
  chainGap: .06, // entre golpes da MESMA cadeia: emenda imediata (sem pausa artificial)
  comboGap: .42, // depois de fechar uma cadeia
  pursue: { min: 3.2, max: 11, cd: 2.6, lead: .35, speed: 12.5, time: .3, fleeV: 1.2 }, // dash de perseguição (alvo fugindo)
  flank: { cd: 4.2, angle: 1.1, speed: 11, time: .26 } // dash lateral quando o alvo está defendendo/encarando
});
/**
 * Escolhe a cadeia pelo contexto (distância, defesa, recuperação, vida) sem repetir as duas últimas.
 * c = { gap, recovering, blocking, fleeing, low } — números/flags do estudo do alvo.
 */
export function pickDemon3Combo(c, history = [], rand = Math.random) {
  const score = {
    pressao: .6 + (c.gap < 1 ? .2 : 0),
    tecnico: .55 + (c.blockRate > .2 ? .15 : 0),
    castigo: c.recovering ? 1.1 : .2,
    quebra: c.blocking ? 1.2 : c.blockRate > .3 ? .6 : .15,
    furia: c.low ? .95 : .1,
    curto: c.fleeing ? 1 : .2
  };
  const recent = new Set(history.slice(-2)); // nada de repetição óbvia: as duas últimas cadeias ficam de fora
  let best = null, bs = -9;
  for (const [k, s] of Object.entries(score)) { const v = s + (rand() - .5) * .2; if (!recent.has(k) && v > bs) { bs = v; best = k; } }
  return best || 'pressao';
}
/**
 * Opções táticas de deslocamento (o diretor da esquadra pesa junto com golpes/aproximação).
 * c = { gap, closing (m/s, <0 = alvo se afastando), blocking, see, reach, cds, onDash }.
 */
export function demon3Tactics(c, T = DEMON3_TACTICS) {
  const out = [];
  const P = T.pursue;
  // perseguição: só quando o alvo está FUGINDO (afastamento real) ou fora do alcance a média distância — nunca aleatório
  if (c.see && !c.cds.pursue && c.gap >= P.min && c.gap <= P.max && (c.closing < -P.fleeV || c.gap > 5.5)) out.push(['dashPursue', .95 + Math.min(.4, -c.closing * .08)]);
  // flanco: alvo de guarda/encarando de perto → reposiciona para o lado e emenda o golpe
  if (c.see && !c.cds.flank && c.gap < 2.6 && c.blocking) out.push(['dashFlank', 1.05]);
  return out;
}
