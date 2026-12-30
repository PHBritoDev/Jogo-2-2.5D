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
  common: { mult: 2.4, grupo: .88, ficha: 100 },
  bandit: { mult: 2, grupo: 1, ficha: 70 },
  e2: { mult: 1.85, grupo: .85, ficha: 150 },
  e3: { mult: 1.9, grupo: .9, ficha: 170 },
  e4: { mult: 1.8, grupo: .9, ficha: 190 },
  vhazrael: { mult: 2.5, grupo: 1, ficha: 1680 },
  vorgazhek: { mult: 3.6, grupo: 1, ficha: 1300 },
  zarkhael: { mult: 3.6, grupo: 1, ficha: 1600 },
  veraxion: { mult: 3.6, grupo: 1, ficha: 1900 },
  greedA: { mult: 3.9, grupo: 1, ficha: 700 }
});
/** Mod 501 (E2): os inimigos de cada ato crescem junto com o herói que chega nele. A força é fixa por lugar: nunca segue o nível
 *  do jogador. Assim o Despertar, que vem no fim do ato, deixa a luta com o Bispo e os inimigos antigos mais fáceis de verdade.
 *  `vida` = dano esperado do herói na chegada ÷ o que ele tinha antes da evolução; `golpe` = o mesmo para a vida dele. */
export const FORCA_DO_ATO = Object.freeze([
  { ate: 8, vida: 1, golpe: 1 }, { ate: 14, vida: 1.15, golpe: 1.1 }, { ate: 20, vida: 1.32, golpe: 1.21 }, { ate: 24, vida: 1.56, golpe: 1.4 },
  { ate: 26, vida: 1.89, golpe: 1.66 }, { ate: 30, vida: 2.33, golpe: 2.03 }, { ate: Infinity, vida: 2.8, golpe: 2.39 }
].map(Object.freeze));
export function forcaDoAto(step) { const s = Number(step); return Number.isFinite(s) ? FORCA_DO_ATO.find(q => s <= q.ate) : FORCA_DO_ATO[0]; }
export function vidaDoInimigo(kind, ficha, n = 1, step = 0) {
  const F = forcaDoAto(step).vida;
  if (isMini(kind)) return Math.round(miniHp(kind, ficha || 480) * F);
  const V = VIDA[kind] || VIDA.common;
  return Math.round((ficha || V.ficha) * V.mult * (n >= 3 ? V.grupo : 1) * F);
}

/** Peso dos golpes inimigos por etapa da campanha (questStep). `solo` = mini-chefe, luta de um contra um e bicho grande.
 *  Mod 495 (H1): na partida do zero ao fim o bando dos Atos III a V tirava só 1 a 8% da vida por luta; mini-chefes e Bispos estavam
 *  certos. Só a tropa subiu. O golpe dela é pequeno (8 a 10), então mesmo com peso maior dói menos que o do chefe. */
export const PESO = Object.freeze([
  { ate: 8, ato: 'I', tropa: 1.3, solo: 1, chefe: 1.12 },
  { ate: 14, ato: 'II', tropa: 1.45, solo: 1, chefe: 1.35 },
  { ate: 20, ato: 'III', tropa: 1.8, solo: 1.2, chefe: 1.75 },
  { ate: 24, ato: 'IV', tropa: 1.9, solo: 1.35, chefe: 1.6 },
  { ate: 26, ato: 'V', tropa: 1.9, solo: 1.5, chefe: 1.6 },
  { ate: 30, ato: 'VI', tropa: 1.9, solo: 1.6, chefe: 1.6 },
  { ate: Infinity, ato: 'VII', tropa: 1.9, solo: 1.6, chefe: 1.6 }
].map(Object.freeze));
/** Dano do ambiente (lava, queimadura contínua) e golpe roteirizado não mudam com o ato. `medido` (Mod 542) já vem como parte da vida:
 *  com o peso do ato por cima, a faixa de fogo do Ato VII tirava 54% em vez de 12% e matava em dois toques. */
const FIXO = new Set(['lava', 'burn', 'dot', 'atomic', 'medido']);
/** Perfis de luta que não são bando: mini-chefes, rivais da arena, a sombra e o verme. */
export const lutaSolo = perfil => isMiniProfile(perfil) || /^(evo|elite)\d$|^(sombra|verme)$/.test(String(perfil));
export function pesoDoGolpe(step, chefe = false, solo = false) {
  const s = Number(step);
  if (!Number.isFinite(s)) return 1;
  const p = PESO.find(q => s <= q.ate);
  return Math.round((chefe ? p.chefe : solo ? p.solo : p.tropa) * forcaDoAto(s).golpe * 100) / 100;
}
/** Mod 541: desde o Mod 513 o Bispo recupera a vida toda quando o herói cai; na partida inteira o piloto caiu cinco vezes para VHAZRAEL, o primeiro.
 *  Quem cai para o mesmo chefe recebe 15% menos dano por queda, até 45%. O jogo não avisa: só deixa de ser muro. */
export const alivio = quedas => 1 - .15 * Math.min(3, Math.max(0, Math.floor(Number(quedas) || 0)));
export function golpeNoHeroi(dano, { step = 0, chefe = false, solo = false, kind = '', noite = false, quedas = 0 } = {}) {
  if (noite || FIXO.has(kind)) return dano;
  return Math.max(1, Math.round(dano * pesoDoGolpe(step, chefe, solo) * (chefe ? alivio(quedas) : 1)));
}
