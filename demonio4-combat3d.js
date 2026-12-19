/**
 * Mod 391 — Demônio 4: esgrima de garras sobre os clipes sintetizados em demonio4-rig3d.js (lógica pura, sem Three.js).
 * Contato = u_pico · duração_do_clipe / speed (u_pico é o quadro de contato de cada pose). Cada passo de uma cadeia é um
 * golpe nativo completo (janela, alcance, arco); a cadeia compartilha a chave de sequência da esquadra (o 2º, 3º… golpe
 * atravessa a graça pós-acerto em ORDEM, mas esquiva/dash continuam protegendo).
 */
import { D4_CLIPS } from './demonio4-rig3d.js';
const H = (t, hand, dmg, extra = {}) => ({ t, hand, dmg, arc: .3, ...extra });
const at = (role, u, speed) => +(u * D4_CLIPS[role] / speed).toFixed(3);
const mv = (id, label, role, speed, o) => ({ id, label, role, from: 0, speed, dur: +(D4_CLIPS[role] / speed).toFixed(3), ...o });
export const DEMON4_MOVES = Object.freeze({
  gancho: mv('gancho', 'Rasgo Direito', 'rakeR', 1.15, { lunge: 1.3, reach: 2.45, hits: [H(at('rakeR', .46, 1.15), 'R', 8)] }),
  reves: mv('reves', 'Revés Esquerdo', 'rakeL', 1.15, { lunge: 1.1, reach: 2.45, hits: [H(at('rakeL', .46, 1.15), 'L', 8)] }),
  cruz: mv('cruz', 'Cruz Abissal', 'cross', 1.05, { lunge: 1.4, reach: 2.55, hits: [H(at('cross', .5, 1.05), 'B', 11, { arc: .2 })] }),
  ascensao: mv('ascensao', 'Ceifa Ascendente', 'upper', 1, { lunge: 1.5, reach: 2.5, finisher: true, hits: [H(at('upper', .45, 1), 'R', 12, { arc: .25, launch: true })] }),
  // Mod 444 (C3): golpes que só ele tem — o corpo inteiro luta, não só as mãos
  rabada: mv('rabada', 'Chicote da Cauda', 'whip', 1.1, { lunge: .9, reach: 2.9, spin: { turns: 1, from: .16, to: .62, wind: .22 }, hits: [H(.4, 'T', 11, { arc: -1 })] }),
  ferrao: mv('ferrao', 'Ferroada', 'tail', 1.65, { lunge: 1.2, reach: 3.1, finisher: true, hits: [H(at('tail', .53, 1.65), 'T', 13, { arc: .6, heavy: true })] }),
  mordida: mv('mordida', 'Abocanhada', 'snap', 1.1, { lunge: 1.9, reach: 2.3, hits: [H(at('snap', .5, 1.1), 'M', 12, { arc: .45 })] }),
  frenesi: mv('frenesi', 'Frenesi de Garras', 'frenzy', 1.1, { lunge: 1.6, reach: 2.45, finisher: true,
    hits: [H(at('frenzy', .17, 1.1), 'R', 6), H(at('frenzy', .37, 1.1), 'L', 6), H(at('frenzy', .57, 1.1), 'R', 7), H(at('frenzy', .78, 1.1), 'B', 10, { arc: .15 })] }),
  bote: mv('bote', 'Bote Predador', 'pounce', 1, { lunge: 2.6, reach: 2.7, finisher: true,
    hits: [H(at('pounce', .55, 1), 'B', 14, { arc: .1, heavy: true, wave: { kind: 'wave', roll: 0, radius: 1.4, speed: 14, range: 5, band: .8, life: .42, dmg: 8 } })] })
});
/** Versão do mini-chefe: mais alcance e dano, mesmos tempos (a leitura do golpe não muda). */
export const DEMON4_BOSS_MOVES = Object.freeze(Object.fromEntries(Object.entries(DEMON4_MOVES).map(([k, m]) => [k, Object.freeze({ ...m, reach: m.reach + .45, lunge: m.lunge * 1.15, hits: m.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * 1.4), wave: h.wave && { ...h.wave, radius: h.wave.radius * 1.2, dmg: Math.round(h.wave.dmg * 1.4) } })) })])));
/** Cadeias com função tática; a IA escolhe pela situação e não repete as duas últimas. */
export const DEMON4_COMBOS = Object.freeze({
  pressao: ['gancho', 'reves', 'cruz'], // abre rápido (D, E) e fecha com o X
  castigo: ['gancho', 'reves', 'ascensao'], // pune quem errou: termina lançando
  quebra: ['bote', 'reves'], // contra guarda: salto pesado de cima, depois revés
  cauda: ['reves', 'rabada', 'ferrao'], // gira, varre e crava o ferrão por cima do ombro
  devora: ['gancho', 'mordida', 'ascensao'], // prende, morde e lança
  cerco: ['rabada', 'cruz'], // cercado ou colado: varre tudo em volta
  frenesi: ['reves', 'frenesi'], // vida baixa / fúria: sequência longa
  curto: ['gancho', 'reves'], // janela curta
  salto: ['bote'] // alvo se afastando: fecha a distância com o bote
});
export const DEMON4_TACTICS = Object.freeze({
  chainGap: .08, comboGap: .55,
  pursue: { min: 3.4, max: 11, cd: 3, lead: .35, speed: 11.5, time: .3, fleeV: 1.2 },
  flank: { cd: 4.6, angle: 1.0, speed: 10, time: .26 }
});
export function pickDemon4Combo(c, history = [], rand = Math.random) {
  const score = {
    pressao: .62 + (c.gap < 1 ? .2 : 0),
    castigo: c.recovering ? 1.1 : .25,
    quebra: c.blocking ? 1.2 : c.blockRate > .3 ? .6 : .15,
    frenesi: c.low ? 1 : .18,
    cauda: .58 + (c.gap > .9 ? .16 : 0),
    devora: .5 + (c.gap < .9 ? .22 : 0) + (c.recovering ? .2 : 0),
    cerco: .34 + (c.gap < .6 ? .3 : 0),
    curto: .3,
    salto: c.fleeing || c.gap > 1.6 ? 1.05 : .1
  };
  const recent = new Set(history.slice(-2));
  let best = null, bs = -9;
  for (const [k, s] of Object.entries(score)) { const v = s + (rand() - .5) * .2; if (!recent.has(k) && v > bs) { bs = v; best = k; } }
  return best || 'pressao';
}
