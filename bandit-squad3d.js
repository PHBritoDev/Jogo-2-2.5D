import { registerKind, E1 } from './enemy1-squad3d.js';
/**
 * Cobradores do Bispo — a tropa humana das estradas (Mod 317), refeita na Mod 481.
 *
 * Antes havia um ataque só, igual para todos: dois cortes, recuo, espera. Agora são três lutadores com golpes de espada próprios:
 *  - bandit  (Cobrador): sequência de três cortes; apara e devolve o golpe na hora.
 *  - banditR (Cortador): fecha a distância correndo, corta rápido, contorna quem está de guarda e fecha com um salto.
 *  - banditP (Cobrador-Mor): lento e pesado; o golpe é anunciado, não para com pancada leve e o último esmaga o chão.
 * Regras de luta justa: o primeiro corte de cada sequência é lento e legível, os seguintes podem ser rápidos porque o jogador já
 * viu a sequência começar; depois do último há uma janela para revidar; no máximo dois atacam ao mesmo tempo e quem espera a vez
 * abre a roda em vez de ficar colado. Só espada: nenhuma magia.
 *
 * t = tempo de jogo desde o começo do golpe; o instante no clipe é from + t·speed. Os instantes vêm do pico de velocidade da
 * PONTA da espada, medido em cada corpo (work/cobr.cjs), por isso o dano cai junto com a lâmina.
 */
const B = E1.common, H = (t, dmg, extra = {}) => ({ t, hand: 'R', dmg, arc: .3, ...extra });
const M = (id, label, role, from, speed, dur, lunge, reach, hits, extra = {}) => Object.freeze({ id, label, role, from, speed, dur, lunge, reach, hits, ...extra });
/* 'gancho' é a chave que a esquadra usa para o contra-golpe */
export const GOLPES = Object.freeze({
  bandit: Object.freeze({
    gancho: M('gancho', 'Corte Baixo', 'triplo', .20, 1.15, .80, 1.2, 2.4, [H(.50, 6)]),
    cruz: M('cruz', 'Corte Cruzado', 'triplo', 1.10, 1.2, .66, 1.1, 2.4, [H(.36, 5)]),
    baixa: M('baixa', 'Talho', 'triplo', 1.80, 1.2, .72, 1.1, 2.4, [H(.36, 6)]),
    revira: M('revira', 'Reviravolta', 'combo2', 1.50, 1.05, 1.05, 1.4, 2.5, [H(.50, 9, { heavy: true })], { finisher: true }),
    salto: M('salto', 'Queda do Cobrador', 'combo1', 1.90, 1.15, 1.15, 2.2, 2.5, [H(.48, 9, { heavy: true })], { finisher: true })
  }),
  banditR: Object.freeze({
    gancho: M('gancho', 'Dois Cortes', 'combo1', .12, 1.3, .76, 1.5, 2.3, [H(.28, 4), H(.52, 4)]),
    giro: M('giro', 'Giro', 'combo1', 1.15, 1.45, .62, 1.2, 2.3, [H(.32, 4, { arc: 0 })]),
    corta: M('corta', 'Ida e Volta', 'combo', .90, 1.35, .70, 1.2, 2.3, [H(.28, 4), H(.45, 4)]),
    salto: M('salto', 'Bote', 'combo1', 1.85, 1.25, 1.05, 2.8, 2.4, [H(.48, 8, { heavy: true })], { finisher: true })
  }),
  banditP: Object.freeze({
    gancho: M('gancho', 'Golpe de Ombro', 'triplo', .15, .85, 1.0, 1.2, 2.8, [H(.67, 11)]),
    varre: M('varre', 'Varrida', 'combo2', .75, .95, 1.1, 1.2, 2.9, [H(.77, 11, { arc: .1 })]),
    ergue: M('ergue', 'Arrasto', 'combo', 1.55, .95, 1.05, 1.3, 2.8, [H(.58, 12)]),
    esmaga: M('esmaga', 'Esmaga-Chão', 'triplo', 1.00, .8, 1.35, 1.6, 2.9, [H(.65, 16, { heavy: true, arc: .1 })], { finisher: true, chao: true })
  })
});
export const SEQUENCIAS = Object.freeze({
  bandit: Object.freeze({ pressao: ['gancho', 'cruz', 'baixa'], fecho: ['gancho', 'cruz', 'revira'], castigo: ['cruz', 'revira'], quebra: ['baixa', 'salto'], curta: ['gancho', 'baixa'] }),
  banditR: Object.freeze({ pressao: ['gancho', 'corta'], fecho: ['gancho', 'giro', 'salto'], castigo: ['corta', 'giro', 'corta'], quebra: ['giro', 'salto'], curta: ['corta'] }),
  banditP: Object.freeze({ pressao: ['gancho', 'varre'], fecho: ['gancho', 'esmaga'], castigo: ['ergue', 'esmaga'], quebra: ['esmaga'], curta: ['varre'] })
});
/** Escolhe a sequência pela situação e não repete a última. c = { gap, recuperando, defendendo, fugindo, fraco } */
export function escolheSequencia(kind, c, ultima = null, rand = Math.random) {
  const nota = { pressao: .7, fecho: .62 + (c.fraco ? .3 : 0), castigo: c.recuperando ? 1.1 : .25, quebra: c.defendendo ? 1.2 : .2, curta: c.fugindo ? 1 : .15 };
  let melhor = 'pressao', v = -9; for (const k in SEQUENCIAS[kind]) { if (k === ultima) continue; const n = nota[k] + (rand() - .5) * .3; if (n > v) { v = n; melhor = k; } }
  return melhor;
}
const taticas = D => c => { const o = [];
  if (c.see && c.canAtk && !c.cds.pursue && c.gap >= D.pursue.min && c.gap <= D.pursue.max) o.push(['dashPursue', .6 + (c.closing < -1 ? .35 : 0)]);
  if (c.see && c.canAtk && !c.cds.flank && c.gap < 2.8 && (c.blocking || D.flank.solto)) o.push(['dashFlank', c.blocking ? 1.25 : .3]);
  return o; };
function lutador(kind, D) {
  return registerKind(kind, {
    ...B, radius: .4, height: 1.8, leash: 30, sight: 24, stamina: 90,
    counter: { ...B.counter, chance: 0 }, kit: [], leap: null, shield: null,
    native: GOLPES[kind], combos: SEQUENCIAS[kind], seqCombo: true, chainGap: .04, riposte: 'gancho',
    pickCombo(sq, a, t) {
      const st = sq.study(t.id), d = Math.hypot(t.x - a.x, t.z - a.z), sai = d > .01 ? ((t.x - a.x) * (t.vx || 0) + (t.z - a.z) * (t.vz || 0)) / d : 0;
      const k = escolheSequencia(kind, { gap: d - t.radius - a.T.radius, recuperando: sq.time - st.lastAttack < .9 && !t.attacking, defendendo: !!t.blocking || st.rates.block > .35, fugindo: sai > 2, fraco: a.hp < a.maxHp * .4 }, a.ultimaSeq, () => sq.rand());
      a.ultimaSeq = k; return { list: SEQUENCIAS[kind][k], i: 0, nome: k };
    },
    tactics: taticas(D.dashTactics),
    decide: [.2, .34], gap: .45, meleeTokens: 2, cdMul: 1, pref: [1.0, 2.2],
    espera: [2.7, 4.2], // quem não tem a vez abre a roda nesta distância
    sword: true, ...D
  });
}
export const BANDIT = lutador('bandit', {
  hp: 70, poise: 14, flinch: 8, speed: { walk: 2.0, run: 3.9, strafe: 1.35, back: 1.8, turn: 7.5 },
  melee: { max: 2.4, reach: 2.4, arc: .3, windup: .5, hits: [.5], dur: .8, dmg: 6, cd: 1.6, knock: .5 }, comboGap: 1.0,
  dash: { speed: 7.5, time: .3, cd: 3.4 }, block: { chance: .3, dur: .75, cd: 2.6, cost: 26, reduce: .65 }, dodge: { chance: .18, cd: 3.6 },
  dashTactics: Object.freeze({ pursue: { min: 2.8, max: 7.5, cd: 4.2, lead: .2, speed: 8.5, time: .34 }, flank: { cd: 5, angle: 1.0, speed: 8, time: .26 } })
});
export const BANDIT_R = lutador('banditR', {
  hp: 60, poise: 9, flinch: 6, speed: { walk: 2.3, run: 4.7, strafe: 1.8, back: 2.2, turn: 9 },
  melee: { max: 2.3, reach: 2.3, arc: .3, windup: .28, hits: [.28], dur: .7, dmg: 4, cd: 1.3, knock: .35 }, comboGap: .85,
  dash: { speed: 9.5, time: .28, cd: 2.4 }, block: { chance: .06, dur: .5, cd: 4, cost: 34, reduce: .5 }, dodge: { chance: .38, cd: 2.4 },
  dashTactics: Object.freeze({ pursue: { min: 2.4, max: 9, cd: 2.9, lead: .3, speed: 11.5, time: .3 }, flank: { cd: 3.4, angle: 1.15, speed: 10, time: .24, solto: true } })
});
export const BANDIT_P = lutador('banditP', {
  hp: 98, poise: 38, flinch: 26, radius: .46, height: 2, speed: { walk: 1.6, run: 3.0, strafe: 1.0, back: 1.4, turn: 5.5 },
  melee: { max: 2.8, reach: 2.8, arc: .2, windup: .67, hits: [.67], dur: 1, dmg: 11, cd: 2, knock: .9 }, comboGap: 1.4,
  dash: { speed: 6.5, time: .34, cd: 5 }, block: { chance: .34, dur: .95, cd: 2.4, cost: 16, reduce: .75 }, dodge: { chance: 0, cd: 9 },
  dashTactics: Object.freeze({ pursue: { min: 3, max: 7, cd: 6, lead: .1, speed: 8, time: .4 }, flank: { cd: 99, angle: .8, speed: 6, time: .2 } })
});
