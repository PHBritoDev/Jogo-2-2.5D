import { registerKind, E1 } from './enemy1-squad3d.js';
import { startAerial, aerialReady } from './demon-aerial3d.js';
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
/** Mod 517: ritmo dos golpes. O criador achou os Cobradores lentos ("demora muito pra fazer um único ataque"). Acelera o clipe e o
 *  instante do dano juntos, então a lâmina continua chegando com o dano. O primeiro corte de cada um nunca fica abaixo de .28 s. */
const RITMO = Object.freeze({ bandit: 1.28, banditR: 1.12, banditP: 1.24, mestra: 1.22, campeao: 1.15 });
const apressa = (kind, G) => Object.freeze(Object.fromEntries(Object.entries(G).map(([k, m]) => { const r = Math.min(RITMO[kind], k === 'gancho' ? m.hits[0].t / .28 : 9); return [k, Object.freeze({ ...m, speed: +(m.speed * r).toFixed(3), dur: +(m.dur / r).toFixed(3), hits: m.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * 1.6), t: +(h.t / r).toFixed(3) })) })]; })));
const CRUS = Object.freeze({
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
  }),
  /* Mod 549 (E1): a Mestra Chiyo. Os mesmos clipes de espada, com cortes de nodachi: alcance maior e o Saque, que atravessa a sala. */
  mestra: Object.freeze({
    gancho: M('gancho', 'Dois Ventos', 'combo1', .12, 1.12, .84, 1.5, 3.0, [H(.33, 13), H(.60, 13)]),
    cruz: M('cruz', 'Chuva Cruzada', 'triplo', 1.10, 1.25, .64, 1.3, 3.0, [H(.35, 15)]),
    baixa: M('baixa', 'Corte do Orvalho', 'triplo', 1.80, 1.25, .69, 1.3, 3.0, [H(.35, 15)]),
    giro: M('giro', 'Roda de Pétalas', 'combo1', 1.15, 1.3, .69, 1.3, 3.1, [H(.36, 15, { arc: -.4 })]),
    saque: M('saque', 'Saque da Florada', 'combo2', .75, .82, 1.25, 5.2, 3.3, [H(.89, 28, { heavy: true, arc: .1 })], { finisher: true }),
    revira: M('revira', 'Inverno Curto', 'combo2', 1.50, 1.05, 1.05, 1.8, 3.2, [H(.50, 25, { heavy: true })], { finisher: true }),
    salto: M('salto', 'Galho que Cai', 'combo1', 1.90, 1.15, 1.15, 3.2, 3.2, [H(.48, 27, { heavy: true })], { finisher: true })
  }),
  /* Mod 558: o campeão de ouro. Espadão: cortes largos e lentos de ler, mas com muito alcance, e um bote que atravessa a arena. */
  campeao: Object.freeze({
    gancho: M('gancho', 'Corte do Campeão', 'triplo', .15, .95, .95, 1.6, 3.2, [H(.60, 15)]),
    varre: M('varre', 'Varrida de Ouro', 'combo2', .75, 1.05, 1.0, 1.6, 3.3, [H(.70, 16, { arc: -.1 })]),
    ergue: M('ergue', 'Espadão que Sobe', 'combo', 1.55, 1.05, .95, 1.6, 3.2, [H(.52, 16)]),
    cruz: M('cruz', 'Corte de Volta', 'triplo', 1.10, 1.2, .66, 1.5, 3.2, [H(.36, 14)]),
    giro: M('giro', 'Giro do Campeão', 'combo1', 1.15, 1.3, .69, 1.5, 3.3, [H(.36, 15, { arc: -.4 })]),
    esmaga: M('esmaga', 'Queda do Ouro', 'triplo', 1.00, .9, 1.25, 2.4, 3.4, [H(.58, 27, { heavy: true, arc: .1 })], { finisher: true, chao: true }),
    salto: M('salto', 'Bote do Campeão', 'combo1', 1.90, 1.1, 1.2, 4.2, 3.4, [H(.50, 28, { heavy: true })], { finisher: true })
  })
});
export const GOLPES = Object.freeze(Object.fromEntries(Object.entries(CRUS).map(([k, G]) => [k, apressa(k, G)])));
/** Mod 517: combo aéreo de cada um, com recortes dos próprios golpes: sobe cortando, corta no ar e desce com o golpe final.
 *  crouch = aviso no chão; recover = tempo parado depois do pouso, a hora de revidar. */
const corte = (kind, k, id, label, i, extra = {}) => { const m = GOLPES[kind][k]; return { id, label, role: m.role, from: m.from, speed: m.speed, dur: m.dur, reach: m.reach + .15, hits: [{ ...m.hits[i], ...extra }] }; };
export const AEREO = Object.freeze({
  bandit: Object.freeze({ min: .4, max: 3.4, cd: 7, crouch: .2, v: 6.2, alto: .9, home: 6.5, recover: .55, chance: .4,
    up: corte('bandit', 'gancho', 'aereoSobe', 'Corte Subindo', 0), air: corte('bandit', 'cruz', 'aereoCruz', 'Cruz no Ar', 0), dive: { ...corte('bandit', 'salto', 'aereoQueda', 'Queda do Cobrador', 0, { dmg: 17, heavy: true }), finisher: true } }),
  banditR: Object.freeze({ min: .4, max: 4.2, cd: 6.5, crouch: .14, v: 7, alto: 1.1, home: 8.5, recover: .5, chance: .45,
    up: corte('banditR', 'giro', 'aereoSobe', 'Giro Subindo', 0, { arc: -1 }), air: { ...corte('banditR', 'corta', 'aereoIda', 'Ida e Volta no Ar', 0), hits: GOLPES.banditR.corta.hits }, dive: { ...corte('banditR', 'salto', 'aereoBote', 'Bote do Alto', 0, { dmg: 15, heavy: true }), finisher: true } }),
  banditP: Object.freeze({ min: 1, max: 3.6, cd: 9, crouch: .34, v: 5.6, alto: .7, home: 5, recover: .85, chance: .4,
    up: corte('banditP', 'ergue', 'aereoErgue', 'Arranque', 0), air: corte('banditP', 'varre', 'aereoVarre', 'Varrida no Ar', 0), dive: { ...corte('banditP', 'esmaga', 'aereoEsmaga', 'Esmaga-Chão do Alto', 0, { dmg: 26, heavy: true }), finisher: true } }),
  mestra: Object.freeze({ min: .4, max: 4.6, cd: 7.5, crouch: .22, v: 6.6, alto: .7, home: 9, recover: .75, chance: .3,
    up: corte('mestra', 'giro', 'aereoSobe', 'Vento que Sobe', 0, { arc: -1 }), air: corte('mestra', 'cruz', 'aereoCruz', 'Chuva no Ar', 0), dive: { ...corte('mestra', 'salto', 'aereoGalho', 'Galho que Cai do Alto', 0, { dmg: 40, heavy: true }), finisher: true } }),
  campeao: Object.freeze({ min: .8, max: 5, cd: 8, crouch: .3, v: 6.4, alto: .8, home: 8, recover: .95, chance: .3,
    up: corte('campeao', 'ergue', 'aereoErgue', 'Subida do Campeão', 0, { arc: -1 }), air: corte('campeao', 'giro', 'aereoGiro', 'Giro no Ar', 0), dive: { ...corte('campeao', 'esmaga', 'aereoQueda', 'Queda do Alto', 0, { dmg: 42, heavy: true }), finisher: true, chao: true } })
});
/** Pula quando está livre, tem a vez e o jogador está na distância certa. Herói no ar chama o salto sempre. */
function pula(sq, a, dt, t) {
  if (!t || a.act || a.react || (a.puloT = (a.puloT ?? .6) - dt) > 0) return; a.puloT = .35;
  const gap = Math.hypot(t.x - a.x, t.z - a.z) - t.radius - a.T.radius, alto = (t.y || 0) - a.y > .9;
  if (!aerialReady(a, gap) || !sq.canAttack(a, 'melee', t.id) || !sq.los(a.x, a.z, t.x, t.z) || !(alto || sq.rand() < a.T.aerial.chance)) return;
  startAerial(sq, a, t);
}
export const SEQUENCIAS = Object.freeze({
  bandit: Object.freeze({ pressao: ['gancho', 'cruz', 'baixa'], fecho: ['gancho', 'cruz', 'revira'], castigo: ['cruz', 'revira'], quebra: ['baixa', 'salto'], curta: ['gancho', 'baixa'] }),
  banditR: Object.freeze({ pressao: ['gancho', 'corta'], fecho: ['gancho', 'giro', 'salto'], castigo: ['corta', 'giro', 'corta'], quebra: ['giro', 'salto'], curta: ['corta'] }),
  banditP: Object.freeze({ pressao: ['gancho', 'varre'], fecho: ['gancho', 'esmaga'], castigo: ['ergue', 'esmaga'], quebra: ['esmaga'], curta: ['varre'] }),
  mestra: Object.freeze({ pressao: ['gancho', 'cruz', 'giro'], fecho: ['gancho', 'baixa', 'cruz', 'revira'], castigo: ['cruz', 'giro', 'salto'], quebra: ['baixa', 'giro', 'saque'], curta: ['saque'] }),
  campeao: Object.freeze({ pressao: ['gancho', 'cruz', 'varre'], fecho: ['gancho', 'ergue', 'esmaga'], castigo: ['cruz', 'giro', 'salto'], quebra: ['varre', 'esmaga'], curta: ['salto'] })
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
    native: GOLPES[kind], aerial: AEREO[kind], brain: pula, combos: SEQUENCIAS[kind], seqCombo: true, chainGap: .04, riposte: 'gancho',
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
  hp: 70, poise: 14, flinch: 8, speed: { walk: 2.0, run: 4.6, strafe: 1.6, back: 1.8, turn: 7.5 },
  melee: { max: 2.4, reach: 2.4, arc: .3, windup: GOLPES.bandit.gancho.hits[0].t, hits: [GOLPES.bandit.gancho.hits[0].t], dur: GOLPES.bandit.gancho.dur, dmg: 6, cd: 1.2, knock: .5 }, comboGap: .75,
  dash: { speed: 7.5, time: .3, cd: 3.4 }, block: { chance: .3, dur: .75, cd: 2.6, cost: 26, reduce: .65 }, dodge: { chance: .18, cd: 3.6 },
  dashTactics: Object.freeze({ pursue: { min: 2.8, max: 7.5, cd: 4.2, lead: .2, speed: 8.5, time: .34 }, flank: { cd: 5, angle: 1.0, speed: 8, time: .26 } })
});
export const BANDIT_R = lutador('banditR', {
  hp: 60, poise: 9, flinch: 6, speed: { walk: 2.3, run: 5.6, strafe: 2.1, back: 2.2, turn: 9 },
  melee: { max: 2.3, reach: 2.3, arc: .3, windup: .28, hits: [.28], dur: .7, dmg: 4, cd: 1, knock: .35 }, comboGap: .65,
  dash: { speed: 9.5, time: .28, cd: 2.4 }, block: { chance: .06, dur: .5, cd: 4, cost: 34, reduce: .5 }, dodge: { chance: .38, cd: 2.4 },
  dashTactics: Object.freeze({ pursue: { min: 2.4, max: 9, cd: 2.9, lead: .3, speed: 11.5, time: .3 }, flank: { cd: 3.4, angle: 1.15, speed: 10, time: .24, solto: true } })
});
/** Chefe de verdade, só na lâmina: apara e devolve, esquiva para o lado, fecha a distância num passo e, na metade da vida, não para mais. */
export const MESTRA = lutador('mestra', {
  boss: true, phase2: .5, furyCd: .55, rende: true, staggerArmor: 2.2, hp: 1150, poise: 95, flinch: 99, stamina: 150, radius: .4, height: 1.7, leash: 40, sight: 40,
  speed: { walk: 2.3, run: 5.8, strafe: 2.2, back: 2.2, turn: 10 },
  melee: { max: 3.0, reach: 3.0, arc: .25, windup: GOLPES.mestra.gancho.hits[0].t, hits: [GOLPES.mestra.gancho.hits[0].t], dur: GOLPES.mestra.gancho.dur, dmg: 9, cd: .95, knock: .6 }, comboGap: .5, chainGap: .03, gap: .35, decide: [.12, .22],
  dash: { speed: 12, time: .26, cd: 1.7 }, block: { chance: .5, dur: .7, cd: 1.7, cost: 13, reduce: .82 }, dodge: { chance: .42, cd: 1.7 },
  dashTactics: Object.freeze({ pursue: { min: 2.6, max: 14, cd: 1.9, lead: .3, speed: 14.5, time: .3 }, flank: { cd: 2.6, angle: 1.2, speed: 12, time: .24, solto: true } })
});
/** Mod 558: o campeão de ouro do Coliseu. Mais pesado e mais lento que a Mestra; não para com pancada e fecha a distância de longe. */
export const CAMPEAO = lutador('campeao', {
  boss: true, phase2: .5, furyCd: .6, staggerArmor: 2.6, hp: 1300, poise: 120, flinch: 99, stamina: 170, radius: .48, height: 2.05, leash: 40, sight: 40,
  speed: { walk: 2.1, run: 5.6, strafe: 1.8, back: 1.8, turn: 8 },
  melee: { max: 3.2, reach: 3.2, arc: .2, windup: GOLPES.campeao.gancho.hits[0].t, hits: [GOLPES.campeao.gancho.hits[0].t], dur: GOLPES.campeao.gancho.dur, dmg: 11, cd: 1.05, knock: .9 }, comboGap: .6, chainGap: .03, gap: .4, decide: [.14, .26],
  dash: { speed: 11, time: .3, cd: 2.2 }, block: { chance: .38, dur: .8, cd: 2.2, cost: 13, reduce: .8 }, dodge: { chance: .25, cd: 2.6 },
  dashTactics: Object.freeze({ pursue: { min: 3, max: 15, cd: 2.4, lead: .25, speed: 13.5, time: .36 }, flank: { cd: 3.4, angle: 1.1, speed: 10, time: .26, solto: true } })
});
export const BANDIT_P = lutador('banditP', {
  hp: 98, poise: 38, flinch: 26, radius: .46, height: 2, speed: { walk: 1.6, run: 3.7, strafe: 1.2, back: 1.4, turn: 5.5 },
  melee: { max: 2.8, reach: 2.8, arc: .2, windup: GOLPES.banditP.gancho.hits[0].t, hits: [GOLPES.banditP.gancho.hits[0].t], dur: GOLPES.banditP.gancho.dur, dmg: 11, cd: 1.6, knock: .9 }, comboGap: 1.05,
  dash: { speed: 6.5, time: .34, cd: 5 }, block: { chance: .34, dur: .95, cd: 2.4, cost: 16, reduce: .75 }, dodge: { chance: 0, cd: 9 },
  dashTactics: Object.freeze({ pursue: { min: 3, max: 7, cd: 6, lead: .1, speed: 8, time: .4 }, flank: { cd: 99, angle: .8, speed: 6, time: .2 } })
});
