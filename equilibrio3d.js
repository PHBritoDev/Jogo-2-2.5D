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
  mestra: { mult: 1.7, grupo: 1, ficha: 2900 },
  campeao: { mult: 1.4, grupo: 1, ficha: 2300 }, // Mod 558: última luta do Coliseu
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
/** Mod 544: um número por etapa da história (0 a 35), feito com o nível em que o herói chega nela (tools/balanco/jornada.mjs). Com 60 níveis a
 *  conta por ato deixava o começo do ato impossível e o fim dele fácil. */
export const FORCA_VIDA = Object.freeze([1, 1, 1.05, 1.1, 1.26, 1.27, 1.34, 1.34, 1.48, 1.63, 1.66, 1.7, 1.79, 1.88, 2.08, 2.28, 2.41, 2.55, 2.77, 2.96, 3.26, 3.56, 3.79, 4.67, 6.47, 8.62, 10.45, 12.28, 13.4, 14.61, 15.86, 17.11, 18.36, 19.61, 19.61, 19.61]);
export const FORCA_GOLPE = Object.freeze([1, 1, 1.02, 1.07, 1.22, 1.22, 1.22, 1.22, 1.31, 1.39, 1.42, 1.46, 1.54, 1.61, 1.74, 1.87, 1.97, 2.07, 2.25, 2.44, 2.63, 2.82, 3.04, 3.79, 4.7, 5.61, 6.85, 8.08, 8.9, 9.83, 10.66, 11.5, 12.33, 13.17, 13.17, 13.17]);
export function forcaDoAto(step) { const s = Number(step), i = Number.isFinite(s) ? Math.max(0, Math.min(35, Math.floor(s))) : 0; return { vida: FORCA_VIDA[i], golpe: FORCA_GOLPE[i] }; }
/** Mod 544 (B1): "mato todo mundo com um único hit". Tropa aguenta o dobro; mini-chefe e Bispo, metade a mais. */
/** Mod 559 (B1), medido no jogo com o herói no teto de nível: no Coliseu o bando caía em 11 s e tirava 9% da vida. No Castelo de Gelo três elites caíam em 19 s.
 *  Do Ato III em diante a tropa aguenta e bate mais. */
export const DURO = Object.freeze({ tropa: 2.1, tropaMeio: 2.4, tropaTorre: 3.3, tropaFim: 2.75 /* Mod 561: no Ato IV o bando vem menor e o herói já tem dois poderes grandes: caía em 14 s */, mini: 1.6, chefe: 1.55 });
/** Mod 560: a primeira luta do jogo (cinco bandidos, herói no nível 1 com um poder só) matou o piloto quatro vezes e durou 275 s. Ela ensina: metade da
 *  vida e golpe mais leve. O aperto de verdade começa na etapa seguinte. */
export const PRIMEIRA_LUTA = Object.freeze({ step: 1, vida: .5, golpe: .62 });
const naPrimeira = step => Math.floor(Number(step)) === PRIMEIRA_LUTA.step;
export function vidaDoInimigo(kind, ficha, n = 1, step = 0) {
  const F = forcaDoAto(step).vida;
  if (isMini(kind)) return Math.round(miniHp(kind, ficha || 480) * DURO.mini * F);
  const V = VIDA[kind] || VIDA.common;
  return Math.round((ficha || V.ficha) * V.mult * (n >= 3 ? V.grupo : 1) * (/^(common|bandit|e[234])$/.test(VIDA[kind] ? kind : 'common') ? (Number(step) >= 25 ? DURO.tropaFim : Number(step) >= 21 ? DURO.tropaTorre : Number(step) >= 15 ? DURO.tropaMeio : DURO.tropa) : DURO.chefe) * F * (kind === 'bandit' && naPrimeira(step) ? PRIMEIRA_LUTA.vida : 1));
}

/** Peso dos golpes inimigos por etapa da campanha (questStep). `solo` = mini-chefe, luta de um contra um e bicho grande.
 *  Mod 495 (H1): na partida do zero ao fim o bando dos Atos III a V tirava só 1 a 8% da vida por luta; mini-chefes e Bispos estavam
 *  certos. Só a tropa subiu. O golpe dela é pequeno (8 a 10), então mesmo com peso maior dói menos que o do chefe. */
export const PESO = Object.freeze([
  { ate: 8, ato: 'I', tropa: 2.7, solo: 2.2, chefe: 1.15 },
  { ate: 14, ato: 'II', tropa: 3.4, solo: 2.3, chefe: 1.4 },
  { ate: 20, ato: 'III', tropa: 4, solo: 2.6, chefe: 1.75 },
  { ate: 24, ato: 'IV', tropa: 4.6, solo: 2.7, chefe: 1.75 },
  { ate: 26, ato: 'V', tropa: 4.6, solo: 2.7, chefe: 1.75 },
  { ate: 30, ato: 'VI', tropa: 4.7, solo: 2.8, chefe: 1.75 },
  { ate: Infinity, ato: 'VII', tropa: 4.7, solo: 2.8, chefe: 1.75 }
].map(Object.freeze));
/** Dano do ambiente (lava, queimadura contínua) e golpe roteirizado não mudam com o ato. `medido` (Mod 542) já vem como parte da vida:
 *  com o peso do ato por cima, a faixa de fogo do Ato VII tirava 54% em vez de 12% e matava em dois toques. */
const FIXO = new Set(['lava', 'burn', 'dot', 'atomic', 'medido']);
/** Perfis de luta que não são bando: mini-chefes, rivais da arena, o campeão de ouro e o verme. */
export const lutaSolo = perfil => isMiniProfile(perfil) || /^(evo|elite)\d$|^(campeao|verme|mestra)$/.test(String(perfil));
export function pesoDoGolpe(step, chefe = false, solo = false) {
  const s = Number(step);
  if (!Number.isFinite(s)) return 1;
  const p = PESO.find(q => s <= q.ate);
  return Math.round((chefe ? p.chefe : solo ? p.solo : p.tropa) * forcaDoAto(s).golpe * (naPrimeira(s) ? PRIMEIRA_LUTA.golpe : 1) * 100) / 100;
}
/** Mod 541: desde o Mod 513 o Bispo recupera a vida toda quando o herói cai; na partida inteira o piloto caiu cinco vezes para VHAZRAEL, o primeiro.
 *  Quem cai para o mesmo chefe recebe 15% menos dano por queda, até 45%. O jogo não avisa: só deixa de ser muro. */
export const alivio = quedas => 1 - .15 * Math.min(3, Math.max(0, Math.floor(Number(quedas) || 0)));
/** Mod 562: medido no jogo, o Campeão de Ouro tirava 188 a 239% da vida e derrubava duas vezes; os Bispos ficam em 85 a 95%. */
export const SUAVE = Object.freeze({ campeao: .5 });
/** Mod 562: na revanche o herói tem 175% de vida para quatro Bispos; com o golpe cheio cada um tirava de 50 a 80%. */
export const REVANCHE_GOLPE = Object.freeze({ step: 28, golpe: .8 });
export function golpeNoHeroi(dano, { step = 0, chefe = false, solo = false, kind = '', noite = false, quedas = 0, perfil = '' } = {}) {
  if (noite || FIXO.has(kind)) return dano;
  return Math.max(1, Math.round(dano * pesoDoGolpe(step, chefe, solo) * (chefe ? alivio(quedas) : 1) * (SUAVE[perfil] || 1) * (chefe && Math.floor(Number(step)) === REVANCHE_GOLPE.step ? REVANCHE_GOLPE.golpe : 1)));
}

/**
 * Mod 561 — fôlego fora da luta. O herói nunca recuperava vida andando: chegava a uma luta de cinco com 88 de 1.600 e caía em
 * cinco segundos. Em luta nada muda (Ninja Gaiden Sigma 2: só recupera quando a luta acaba); apanhar zera a espera.
 */
export const FOLEGO = Object.freeze({ espera: 5, porSegundo: .04 });
/** Quanto de vida volta neste quadro. `paz` = segundos sem luta e sem levar dano. */
export function folegoFora(hp, max, paz, dt) {
  if (!(hp > 0) || hp >= max || paz < FOLEGO.espera) return 0;
  return Math.min(max - hp, max * FOLEGO.porSegundo * Math.min(dt, .25));
}
