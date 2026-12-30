/**
 * Prólogo na estrada de Eldória (Mod 498, história nova: docs/historia/BIBLIA.md, v3). O herói vê o que acontece com quem
 * não entrega o que VHAZRAEL quer: Edrik vira ouro na frente da filha. O herói leva a Nyra para a vila.
 * Regras puras (sem Three.js): etapas da estrada, falas e migração de saves.
 *
 * Etapas (localStorage `seven-sins-3d-road`):
 *   0 — a pé no prado; os gritos levam o herói até a estrada (luta contra os bandidos e a escolha com Edrik)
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
export const ROAD_SPEAKERS = { chief: 'Bandido', collector: 'Bandido', edrik: 'Edrik', nyra: 'Nyra' };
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
  if (stage !== ROAD.done && fighting) return { title: 'PRÓLOGO · GRITOS NA ESTRADA', objective: 'Derrube os bandidos e salve as pessoas' };
  if (stage !== ROAD.done) return { title: 'PRÓLOGO · GRITOS NA ESTRADA', objective: 'Siga os gritos até a estrada' };
  return null;
}

const S = SPEAKERS, T = ROAD_SPEAKERS;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });

/** Os bandidos cobram a parte do Bispo. Edrik se nega a entregar a filha e recebe a maldição do ouro. */
export function titheScene() {
  return [
    shot('marco-de-longe', 3.4, { cam: 'look', on: 'bandit', off: [7, 3.4, 8], at: [0, 1.2, 0] }, { with: [act('grito-perto')] }),
    say(T.chief, 'Acabou o prazo, Edrik. Cadê o ouro do Bispo?', { actor: 'bandit' }),
    say(T.edrik, 'Eu não tenho mais nada! Vocês já levaram tudo!', { actor: 'debtor' }),
    say(T.chief, 'Sobrou a sua filha. O Bispo aceita criança.', { actor: 'bandit' }),
    say(T.edrik, 'Nela você não toca!', { actor: 'debtor' }),
    say(T.chief, 'Então você vira ouro. É a ordem dele.', { actor: 'bandit' }),
    shot('selo', 2.6, { cam: 'look', on: 'debtor', off: [2.2, 1.5, 2.6], at: [0, 1.1, 0] }, { with: [act('ouro-no-peito')] }),
    say(T.nyra, 'PAI! Tira isso dele! Tira!', { actor: 'menina' }),
    say(S.hero, 'Solta ele!'),
    say(T.chief, 'Você? O Bispo te matou na minha frente!', { actor: 'bandit' }),
    say(S.hero, 'Matou. Onde ele se esconde?'),
    say(T.chief, 'Acabem com ele! De novo!', { actor: 'bandit' }),
    act('bandidos-cercam')
  ];
}

/** Depois da luta: o ouro sobe pelo corpo de Edrik. A escolha decide quem o herói segura nos últimos instantes. */
export function titheAftermathScene() {
  return [
    shot('edrik-caido', 2.8, { cam: 'two', a: 'hero', b: 'debtor', side: 1, dist: 3.6 }, { with: [act('edrik-cai')] }),
    say(T.edrik, 'Minha mão não fecha mais. Tá subindo pelo braço.', { actor: 'debtor' }),
    say(S.hero, 'Aethraziel, tira isso dele!'),
    say(S.guide, 'Eu não consigo. A maldição é de VHAZRAEL. Só a morte dele quebra.'),
    say(T.edrik, 'Então mata ele. E leva a Nyra pra Eldória. Não deixa ela ver isso.', { actor: 'debtor' }),
    { type: 'ask', id: 'bandidos-escolha' }
  ];
}

export function titheChoiceScene(takeNyra) {
  const lines = takeNyra
    ? [say(S.hero, 'Nyra, vem comigo. Olha pra mim, não pra lá.'), say(T.nyra, 'Mas ele vai ficar sozinho!', { actor: 'menina' }), say(S.hero, 'Eu vou trazer ele de volta. Me dá a mão.'), act('nyra-afastada')]
    : [say(S.hero, 'Eu tô aqui, Edrik. Segura a minha mão.'), say(T.edrik, 'Cuida da minha filha.', { actor: 'debtor' }), say(S.hero, 'Eu cuido. E volto pra te tirar daí.'), act('mao-segura')];
  return lines.concat([
    act('edrik-se-vai'),
    shot('marca-na-mao', 2.6, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.1], at: [0, 1.05, 0] }, { with: [act('marca-acende')] }),
    say(S.guide, 'Ele não morreu. Está preso no ouro. Se VHAZRAEL morrer, ele volta.'),
    say(S.hero, 'E a marca? Ela acendeu.'),
    say(S.guide, 'Ela sente o poder dos Bispos. Quanto mais perto de um, mais queima.'),
    say(S.hero, 'Então vamos achar ele. Nyra, quem na vila conhece o Bispo?'),
    say(T.nyra, 'O Téo. Ele compra as coisas que os bandidos roubam.', { actor: 'menina' }),
    say(T.nyra, 'Mas eu torci o pé. O cavalo do Bento tá ali, o meu pai pegou emprestado.', { actor: 'menina' }),
    say(S.hero, 'Então a gente vai nele. Segura firme em mim.')
  ]);
}

/** Interpolação suave de hora (mantida para o céu do amanhecer; antes servia ao time-lapse da carroça). */
export function dawnHourAt(k) {
  const t = Math.max(0, Math.min(1, k)), e = t * t * (3 - 2 * t);
  return 2.2 + (6.75 - 2.2) * e;
}
