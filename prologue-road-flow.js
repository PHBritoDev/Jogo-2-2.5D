/**
 * MOD 398/407 — Prólogo "O sino do dízimo" (Mod 407: docs/historia/BIBLIA.md). Substitui a viagem de carroça.
 * Regras puras (sem Three.js): etapas da estrada, falas e migração de saves.
 *
 * Etapas (localStorage `seven-sins-3d-road`):
 *   0 — a pé no prado; o sino leva o herói ao Marco do Dízimo, na estrada (luta contra os Cobradores e a escolha com Edrik)
 *   3 — prólogo concluído (a missão da vila começa)
 * As etapas 1 e 2 eram da carroça (Mod 291) e não existem mais: um save parado nelas recomeça o Marco do Dízimo.
 * Saves antigos que já passaram do despertar começam em 3 (ninguém é obrigado a repetir o prólogo).
 */
import { CART_ROUTE, TEREN_STOP, BANDIT_AMBUSH, ELDORIA_DROP, ORIGIN_LIMIT, nearestAlong, polylineLength } from './act1-world-layout.js';
import { SPEAKERS } from './act1-flow.js';

export const ROAD_STORE = 'seven-sins-3d-road';
export const ROAD = {
  meet: 0, boarded: 1, freed: 2, done: 3,
  banditHp: 70, bandits: 5,
  rideSpeed: 5.2, dawnSpeed: 9,
  meetRadius: 9, cartReach: 3.4
};
export const ROAD_SPEAKERS = { chief: 'Cobrador do Dízimo', collector: 'Cobrador', edrik: 'Edrik', nyra: 'Nyra' };
/** O Marco do Dízimo fica no trecho da estrada onde a carroça antiga era emboscada. */
export const TITHE_SPOT = BANDIT_AMBUSH;

/** Distâncias (metros ao longo da rota da carroça) dos marcos da viagem. */
export const RIDE = (() => {
  const total = polylineLength(CART_ROUTE);
  const start = nearestAlong(CART_ROUTE, TEREN_STOP.x, TEREN_STOP.z).s;
  const ambush = nearestAlong(CART_ROUTE, BANDIT_AMBUSH.x, BANDIT_AMBUSH.z).s - 3.5;
  const end = nearestAlong(CART_ROUTE, ELDORIA_DROP.x, ELDORIA_DROP.z).s;
  // Mod 317: a carroça espera fora de vista na garganta de origem (curva) até ser ouvida
  // a carroça espera ALÉM do limite a pé da garganta (o jogador a ouve antes de poder vê-la)
  const limit = nearestAlong(CART_ROUTE, ORIGIN_LIMIT.x, ORIGIN_LIMIT.z).s;
  return { total, start, ambush, end, dozeAt: start + 26, revealAt: end - 46, origin: Math.max(0, limit - 16), limit };
})();
/** Onde a carroça fica quando a cena carrega: na garganta (ainda não chegou), no prado, ou parada após a emboscada. */
export function cartRestS(stage, arrived) {
  if (stage >= ROAD.freed) return RIDE.ambush;
  if (stage === ROAD.meet && !arrived) return RIDE.origin;
  return RIDE.start;
}

export function initialRoadStage(questStep, stored, sub = 0) {
  if (!(questStep >= 1)) return ROAD.meet;            // jogo novo (ou reiniciado): o prólogo começa do prado
  if (questStep >= 2 || sub >= 1) return ROAD.done;   // já passou da chegada à vila
  const v = Number.parseInt(stored, 10);
  // Sem registro = save anterior ao Mod 291: não obriga a repetir o prólogo. Recarregar no meio da viagem
  // retoma do último ponto seguro (Teren espera de novo / estrada já livre).
  return Number.isFinite(v) && v >= 0 && v <= 3 ? (v === ROAD.done ? ROAD.done : ROAD.meet) : ROAD.done;
}

export function roadPresentation(stage, fighting = false) {
  if (stage !== ROAD.done && fighting) return { title: 'PRÓLOGO · O SINO DO DÍZIMO', objective: 'Derrube os Cobradores antes que o ouro tome o Edrik' };
  if (stage !== ROAD.done) return { title: 'PRÓLOGO · O SINO DO DÍZIMO', objective: 'Siga o sino até a estrada: quem cobra ali levou a Lira' };
  return null;
}

const S = { ...SPEAKERS, guide: 'Vaelthar' }, T = ROAD_SPEAKERS; // diante de humanos o guia usa o nome público
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });

/** O Marco do Dízimo (Mod 407, "O Pão"): a dívida do pão lida em voz alta, o selo de ouro no peito de Edrik, o grito de Nyra.
 *  Os Cobradores reconhecem o herói: viram ele morrer três dias antes. */
export function titheScene() {
  return [
    shot('marco-de-longe', 3.4, { cam: 'look', on: 'bandit', off: [7, 3.4, 8], at: [0, 1.2, 0] }, { with: [act('sino-perto')] }),
    say(T.chief, 'Edrik. Três sacas de trigo no inverno. Aqui consta que você pagou uma.', { actor: 'bandit' }),
    say(T.edrik, 'A geada levou metade da roça. Me dá até a lua cheia que eu junto o resto.', { actor: 'debtor' }),
    say(T.chief, 'Todo mundo me pede até a lua cheia. A sua casa já tá no nome do Bispo. O que mais você tem?', { actor: 'bandit' }),
    say(T.edrik, 'Eu trabalho de graça. Faço o que vocês quiserem. Deixa a minha filha fora disso.', { actor: 'debtor' }),
    say(T.chief, 'Então vai no seu nome mesmo. Segura ele.', { actor: 'bandit' }),
    shot('selo', 2.6, { cam: 'look', on: 'debtor', off: [2.2, 1.5, 2.6], at: [0, 1.1, 0] }, { with: [act('selo-no-peito')] }),
    say(T.nyra, 'PAI! O que é isso no peito dele? Tira! Tira dele!', { actor: 'menina' }),
    say(S.hero, 'Solta ele!'),
    say(T.chief, 'Espera. Eu te conheço. Eu vi você cair, três noites atrás.', { actor: 'bandit' }),
    say(S.hero, 'A menina que vocês levaram naquela noite. Pra onde ela foi?'),
    say(T.chief, 'Eu não ganho pra conversar com defunto. Vocês aí, resolvam isso.', { actor: 'bandit' }),
    act('cobradores-cercam')
  ];
}

/** Depois da luta: o ouro sobe pelo corpo de Edrik. A escolha decide quem o herói segura nos últimos instantes. */
export function titheAftermathScene() {
  return [
    shot('edrik-caido', 2.8, { cam: 'two', a: 'hero', b: 'debtor', side: 1, dist: 3.6 }, { with: [act('edrik-cai')] }),
    say(T.edrik, 'Minha mão não fecha mais. Tá subindo pelo braço… é gelado.', { actor: 'debtor' }),
    say(S.hero, 'Vaelthar, tira isso dele! Você me trouxe de volta, faz alguma coisa!'),
    say(S.guide, 'Eu não consigo. O selo já foi posto. Queria poder dizer outra coisa.'),
    say(T.edrik, 'Eu sei quem você é. O irmão da Lira. Eu levei flor no seu enterro.', { actor: 'debtor' }),
    say(T.edrik, 'A Nyra tá logo ali. Não deixa ela ver isso. Por favor.', { actor: 'debtor' }),
    { type: 'ask', id: 'bandidos-escolha' }
  ];
}

export function titheChoiceScene(takeNyra) {
  const lines = takeNyra
    ? [say(S.hero, 'Nyra, vem comigo. Olha pra mim, não pra lá.'), say(T.nyra, 'Mas ele vai ficar sozinho. Ele não gosta de ficar sozinho.', { actor: 'menina' }), say(S.hero, 'Ele sabe que você tá aqui. Me dá a mão.'), act('nyra-afastada')]
    : [say(S.hero, 'Eu tô aqui, Edrik. Segura a minha mão.'), say(T.edrik, 'Ela só come o pão sem a casca. Eu reclamo, mas tiro.', { actor: 'debtor' }), say(T.edrik, 'Olha ela por mim, tá?', { actor: 'debtor' }), act('mao-segura')];
  return lines.concat([
    act('edrik-se-vai'),
    say(S.guide, 'Acabou. No fim ele não sentiu mais nada.'),
    shot('marca-na-mao', 2.6, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.1], at: [0, 1.05, 0] }, { with: [act('marca-acende')] }),
    say(S.hero, 'Vaelthar, olha a minha mão. Isso é o selo deles?'),
    say(S.guide, 'Não. O selo deles sobe pelo corpo. O seu está parado.'),
    say(S.hero, 'Então o que é?'),
    say(S.guide, 'Agora não, com a menina ouvindo. Vamos levá-la para Eldória. Alguém lá deve ter o livro com o nome da sua irmã.'),
    say(S.hero, 'O Téo. O penhorista. Ele anota tudo.')
  ]);
}

/** Interpolação suave de hora (mantida para o céu do amanhecer; antes servia ao time-lapse da carroça). */
export function dawnHourAt(k) {
  const t = Math.max(0, Math.min(1, k)), e = t * t * (3 - 2 * t);
  return 2.2 + (6.75 - 2.2) * e;
}
