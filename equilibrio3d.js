/**
 * Mod 472 (N7) — a régua do combate num lugar só.
 * O jogo lê daqui a vida de cada inimigo e o peso de cada golpe; docs/galaxia1/BALANCEAMENTO.md e
 * tests/equilibrio-mod472.test.mjs conferem a jornada inteira com estes mesmos números.
 *
 * Por que existe um peso por ato: o herói vai de 500 a mais de 1.000 de vida, e os golpes dos inimigos tinham o mesmo
 * dano do começo ao fim. O jogo ficava mais fácil quanto mais perto do final.
 */
import { miniHp, isMini, isMiniProfile } from './miniboss-info3d.js';

/** Vida em luta = vida da ficha do ato × mult; `grupo` baixa um pouco quando são três ou mais. */
export const VIDA = Object.freeze({
  common: { mult: 1.8, grupo: .88, ficha: 100 },
  bandit: { mult: 1.25, grupo: 1, ficha: 70 },
  e2: { mult: 1.6, grupo: .85, ficha: 150 },
  e3: { mult: 1.48, grupo: .9, ficha: 170 },
  e4: { mult: 1.4, grupo: .9, ficha: 190 },
  vhazrael: { mult: 2.5, grupo: 1, ficha: 1680 },
  vorgazhek: { mult: 3.6, grupo: 1, ficha: 1300 },
  zarkhael: { mult: 3.6, grupo: 1, ficha: 1600 },
  veraxion: { mult: 3.6, grupo: 1, ficha: 1650 },
  greedA: { mult: 3.4, grupo: 1, ficha: 700 }
});
export function vidaDoInimigo(kind, ficha, n = 1) {
  if (isMini(kind)) return miniHp(kind, ficha || 480);
  const V = VIDA[kind] || VIDA.common;
  return Math.round((ficha || V.ficha) * V.mult * (n >= 3 ? V.grupo : 1));
}

/** Peso dos golpes inimigos por etapa da campanha (questStep). `solo` = mini-chefe, luta de um contra um e bicho grande.
 *  Mod 495 (H1): na partida do zero ao fim o bando dos Atos III a V tirava só 1 a 8% da vida por luta; mini-chefes e Bispos estavam
 *  certos. Só a tropa subiu. O golpe dela é pequeno (8 a 10), então mesmo com peso maior dói menos que o do chefe. */
export const PESO = Object.freeze([
  { ate: 8, ato: 'I', tropa: 1, solo: 1, chefe: 1.3 },
  { ate: 14, ato: 'II', tropa: 1, solo: 1, chefe: 1.35 },
  { ate: 20, ato: 'III', tropa: 1.8, solo: 1.2, chefe: 1.75 },
  { ate: 24, ato: 'IV', tropa: 1.9, solo: 1.35, chefe: 1.6 },
  { ate: 26, ato: 'V', tropa: 1.9, solo: 1.5, chefe: 1.6 },
  { ate: 30, ato: 'VI', tropa: 1.9, solo: 1.6, chefe: 1.6 },
  { ate: Infinity, ato: 'VII', tropa: 1.9, solo: 1.6, chefe: 1.6 }
].map(Object.freeze));
/** Dano do ambiente (lava, queimadura contínua) e golpe roteirizado não mudam com o ato. */
const FIXO = new Set(['lava', 'burn', 'dot', 'atomic']);
/** Perfis de luta que não são bando: mini-chefes, rivais da arena, a sombra e o verme. */
export const lutaSolo = perfil => isMiniProfile(perfil) || /^(evo|elite)\d$|^(sombra|verme)$/.test(String(perfil));
export function pesoDoGolpe(step, chefe = false, solo = false) {
  const s = Number(step);
  if (!Number.isFinite(s)) return 1;
  const p = PESO.find(q => s <= q.ate);
  return chefe ? p.chefe : solo ? p.solo : p.tropa;
}
/** Mod 495: quando o herói cai, o Bispo recupera parte da vida (antes só o VHAZRAEL recuperava, e voltar era quase de graça). */
export const RECUPERA = Object.freeze({ bishop1: .35, bishop2: .12, bishop3: .12, bishop4: .12 });
/** Quem cai para o mesmo chefe recebe 10% menos dano por queda, até 30%. O jogo não avisa: só deixa de ser muro. */
export const alivio = quedas => 1 - .1 * Math.min(3, Math.max(0, Math.floor(Number(quedas) || 0)));
export function golpeNoHeroi(dano, { step = 0, chefe = false, solo = false, kind = '', noite = false, quedas = 0 } = {}) {
  if (noite || FIXO.has(kind)) return dano;
  return Math.max(1, Math.round(dano * pesoDoGolpe(step, chefe, solo) * (chefe ? alivio(quedas) : 1)));
}
