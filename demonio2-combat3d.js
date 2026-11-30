/**
 * Demonio2 ("Trindade do Caos") — estilo próprio: DANÇA DE REDEMOINHO. Lógica pura, sem Three.js.
 *
 * O Demonio2 tem poucos clipes (Attack, Skill_03, Triple_Combo_Attack, um avanço em fúria, andar/correr, idle, Dead).
 * O moveset novo nasce de RECORTES desses clipes (trecho + velocidade medidos no pico da mão, Blender, 24 amostras/s)
 * com uma camada procedural de GIRO DO CORPO (spin) aplicada no runtime sobre o clipe: a lógica decide o golpe, o
 * tempo e o alcance; o corpo gira em volta do próprio eixo com antecipação (contra-giro curto), aceleração no meio e
 * freio no fim (curva suave), e o dano vem do arco inteiro (arc −1) só durante as janelas do giro.
 *   Skill_03 1,63 s — mão dir. 11,1 m/s em 0,60 s; esq. 13,4 em 1,02 s; dir. 21,1 em 1,19 s
 *   Attack 2,79 s — as duas mãos 13,9/17,3 m/s em 1,06 s (golpe de cima, duas mãos)
 *   Triple_Combo_Attack 4,29 s — mão dir. 11,0/11,7/9,3 m/s em 0,73/1,48/2,27 s
 *   avanço em fúria (_01a15ab0…) 1,96 s — mãos 14,9–20,0 m/s entre 0,44 e 1,19 s (corrida desferindo golpes)
 * Identidade diferente do Demonio3 (pressão linear de garras): aqui o ritmo é ondulado — giro largo, pausa curta de
 * leitura, corte pesado — e a arena é controlada pelos poderes de tempestade (vórtice, trindade, colapso).
 */
const H = (t, hand, dmg, extra = {}) => ({ t, hand, dmg, arc: .3, ...extra });
export const DEMON2_MOVES = Object.freeze({
  // giro de 1¼ volta: contra-giro de preparação, três cortes no arco inteiro
  redemoinho: { id: 'redemoinho', label: 'Redemoinho Trino', role: 'redemoinho', from: .3, speed: 1.4, dur: .98, lunge: 1, reach: 2.55, spin: { turns: 1.25, from: .08, to: .7, wind: .12 },
    hits: [H(.21, 'R', 6, { arc: -1 }), H(.51, 'L', 7, { arc: -1 }), H(.64, 'R', 8, { arc: -1 })] },
  // pesado de cima com as duas mãos: abre uma fenda curta à frente (onda baixa)
  ceifa: { id: 'ceifa', label: 'Ceifa do Caos', role: 'ceifa', from: .55, speed: 1.5, dur: .98, lunge: 1.2, reach: 2.6, finisher: true,
    hits: [H(.34, 'B', 13, { arc: .15, heavy: true, wave: { kind: 'wave', roll: 0, radius: 1.2, speed: 13, range: 5, band: .75, life: .45, dmg: 7 } })] },
  // três cortes em sequência com meio giro no último
  tripla: { id: 'tripla', label: 'Ciclo Tríplice', role: 'tripla', from: .45, speed: 1.6, dur: 1.45, lunge: 1.3, reach: 2.5, spin: { turns: .5, from: .95, to: 1.25, wind: 0 },
    hits: [H(.18, 'R', 6), H(.64, 'R', 7), H(1.14, 'R', 9, { arc: -.2 })] },
  // avanço em fúria: fecha a distância girando meia volta e golpeia na chegada
  turbilhao: { id: 'turbilhao', label: 'Turbilhão', role: 'turbilhao', from: .3, speed: 1.3, dur: .9, lunge: 3.6, reach: 2.4, spin: { turns: .5, from: .05, to: .45, wind: 0 },
    hits: [H(.33, 'R', 7), H(.53, 'L', 8)] },
  // contra curto (pune a aproximação): só o fim do Skill_03
  contra: { id: 'contra', label: 'Corte de Retorno', role: 'contra', from: .88, speed: 1.6, dur: .5, lunge: .7, reach: 2.4, hits: [H(.19, 'R', 7)] }
});
/** Cadeias com ritmo ondulado: giro → leitura → pesado. */
export const DEMON2_COMBOS = Object.freeze({
  danca: ['redemoinho', 'tripla'],
  tempestade: ['turbilhao', 'redemoinho'],
  castigo: ['tripla', 'ceifa'],
  quebra: ['contra', 'ceifa'],
  curto: ['contra', 'redemoinho']
});
export const DEMON2_TACTICS = Object.freeze({ chainGap: .14, comboGap: .55 });

/** Cadeia pela situação, sem repetir as duas últimas. c = { gap, recovering, blocking, blockRate, far } */
export function pickDemon2Combo(c, history = [], rand = Math.random) {
  const score = { danca: .6, tempestade: c.far ? 1.05 : .25, castigo: c.recovering ? 1.1 : .3, quebra: c.blocking ? 1.15 : c.blockRate > .3 ? .55 : .2, curto: c.gap < .6 ? .7 : .3 };
  const recent = new Set(history.slice(-2)); let best = null, bs = -9;
  for (const [k, s] of Object.entries(score)) { const v = s + (rand() - .5) * .2; if (!recent.has(k) && v > bs) { bs = v; best = k; } }
  return best || 'danca';
}
/** Ângulo procedural do giro no tempo t do golpe (radianos): contra-giro curto, aceleração e freio suaves. */
export function spinAngle(m, t) {
  const s = m && m.spin; if (!s) return 0;
  const sm = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const wind = s.wind ? -s.wind * Math.sin(Math.PI * Math.max(0, Math.min(1, t / Math.max(.01, s.from)))) : 0;
  return wind + sm((t - s.from) / (s.to - s.from)) * s.turns * Math.PI * 2;
}
