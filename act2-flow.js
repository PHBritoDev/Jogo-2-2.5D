import { DEPARTURE_NOTE } from './sakura-route3d.js';
import { CITY2, GATE2, GUARDS2, VOLCANO2, CAVE2, cinzariaLayout } from './jornada3d.js';
/**
 * Ato II · O COMBOIO. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js). Passos continuam a
 * numeração do Ato I (8 = Ato I concluído). Segundo Bispo: VORGAZHEK. Interior do vulcão em volcano3d.js.
 * Mod 499: história nova (BIBLIA.md, Ato II). O exército de VORGAZHEK leva moradores para o vulcão; o herói para as
 * três carroças a cavalo, solta os presos lá dentro, mata o Bispo e foge da erupção. As duas corridas: comboio2.js.
 *
 * Etapas (questStep) e sub-etapas (act2Sub, salvas em act1Sub):
 *  9  a estrada: 0 a Bela pede ajuda · 1, 2 e 3 as carroças · 4 entrar em Cinzária
 *  10 Cinzária (saves antigos: segue direto para a boca do vulcão)
 *  11 a boca do vulcão: 2 soldados
 *  12 dentro do vulcão: 0 os presos na beira do fogo · 1 a chave · 2 a galeria (3 acorrentados) · 3 o Carcereiro
 *  13 o portal de VORGAZHEK · 14 vencido: fugir da nuvem do vulcão (depois disso, passo 15: Ato III)
 */
export const ACT2 = {
  start: 8, talkGuide: 8, travel: 9, city: 10, gate: 11, volcano: 12, boss: 13, done: 14,
  gateEnemies: 2, labEnemies: 3, deepEnemies: 5,
  enemy2Hp: 150, minibossHp: 480, bossHp: 1300, reward: 1000, xp: 260
};

/* Mod 321 — a cidade antiga foi SUBSTITUÍDA pela jornada longa até a nova Cinzária (jornada3d.js). As coordenadas abaixo
   mantêm os nomes usados pelo mundo e apontam para a nova cidade e para a boca do novo vulcão. */
export const DISTRICT = { cx: CITY2.x, cz: CITY2.z, hx: CITY2.r, hz: CITY2.r };
export const PASS_RADIUS = 13;
export const DISTRICT_PASS = [[-72, -60], [-90, -57], [-104, -62], [-114, -62]];
export const DISTRICT_SPOTS = {
  gate: { x: -1206, z: -64 },
  plaza: { x: CITY2.x, z: CITY2.z },
  volcanoGate: { x: GATE2.x, z: GATE2.z },
  volcanoExit: { x: GATE2.out.x, z: GATE2.out.z }, // Mod 327: saída do interior / abortos voltam para FORA da boca (flanco sul)
  volcanoGuardFuture: { x: CAVE2.futureGuard.x, z: CAVE2.futureGuard.z }, // reservado (sem NPC)
  volcanoGuards: GUARDS2.map(p => ({ x: p.x, z: p.z })),
  volcano: { x: VOLCANO2.x, z: VOLCANO2.z },
  note: DEPARTURE_NOTE
};
/** Casas da nova Cinzária (formato da jornada: [x, z, largura, fundo, andares, rotação, bairro]). */
export function cityLayout() { return cinzariaLayout(); }
export const CITY_NAME = 'Cinzária';
/** Mod 321 — saves antigos parados no beco/desconhecido (passo 10) seguem direto para a entrada do vulcão. */
export function migrateAct2Step(step, sub = 0) { return step === ACT2.city ? { step: ACT2.gate, sub: 0, migrated: true } : { step, sub, migrated: false }; }

export function act2Presentation(step, sub = 0) {
  const n = v => Number.isFinite(Number(v)) ? Math.max(0, Math.min(4, Math.trunc(Number(v)))) : 0;
  const viagem = [['ATO II · O COMBOIO', 'Siga pela estrada, para o oeste. Tem alguém pedindo ajuda'], ['ATO II · CARROÇA 1 DE 3', 'Alcance a carroça a cavalo e pare ela'],
    ['ATO II · CARROÇA 2 DE 3', 'Ninguém segura os cavalos! Fique ao lado da carroça até ela parar'], ['ATO II · CARROÇA 3 DE 3', 'Atravesse a ponte e pare a última carroça antes de ' + CITY_NAME], ['ATO II · ' + CITY_NAME.toUpperCase(), 'Entre em ' + CITY_NAME + ', a cidade do vulcão']];
  const vol = [['ATO II · OS PRESOS', 'Desça pelo vulcão e solte quem está preso'], ['ATO II · A CHAVE', 'Use a chave na porta de ferro: tem mais gente presa ali'],
    ['ATO II · A GALERIA', 'Siga pela passarela e solte os acorrentados'], ['ATO II · O CARCEREIRO', 'Derrote o Carcereiro: ele guarda a sala de VORGAZHEK'], ['ATO II · O CARCEREIRO', 'Derrote o Carcereiro: ele guarda a sala de VORGAZHEK']];
  const pages = {
    8: ['ATO I · CONCLUÍDO', 'O segundo selo está em Cinzária, a oeste. Siga pela estrada'],
    9: viagem[n(sub)],
    10: ['ATO II · ' + CITY_NAME.toUpperCase(), 'Saia da cidade pelo sudoeste e siga a trilha até a caverna do vulcão'],
    11: ['ATO II · A BOCA DO VULCÃO', 'Siga a trilha pelo sudoeste da cidade até a caverna, atrás do vulcão'],
    12: vol[n(sub)],
    13: ['ATO II · VORGAZHEK', 'Entre no portal, mate VORGAZHEK e quebre o segundo selo'],
    14: ['ATO II · A FUGA', 'O vulcão explodiu! Corra para a estrada do leste']
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}

export function act2Started(step) { return step >= ACT2.travel; }
export function isAct2BossStep(step) { return step === ACT2.boss; }

/** Vitória sobre Vorgazhek: recompensa única. */
export function afterVorgazhek(progress) {
  const p = progress || {};
  const first = !p.vorgazhekRewardClaimed;
  const rawCount = Number(p.bishopsDefeated);
  // Avoid Infinity, negatives and overflow in saves; the second Bishop is defeated now.
  const count = Number.isSafeInteger(rawCount) ? Math.max(0, rawCount) : 0;
  return { questStep: ACT2.done, bishopsDefeated: Math.max(2, Math.min(4, count)), vorgazhekRewardClaimed: true, coinsGained: first ? ACT2.reward : 0, xpGained: first ? ACT2.xp : 0 };
}

/** Fase de fúria: anunciada uma vez, ao cruzar metade da vida. */
export function bossPhase(hp, max) { return hp <= max * .5 ? 2 : 1; }
export function vorgazhekRageLine() { return 'Eu não perco de novo!'; }


/* ---------- Falas (Mod 499, história nova: BIBLIA.md) ---------- */
export const SPEAKERS2 = {
  victim: 'Damião', hero: 'heroi', guide: 'Aethraziel', demon: 'Soldado', miniboss: 'O Carcereiro', boss: 'VORGAZHEK', rival: 'Mira',
  socorro: 'Socorro', tito: 'Tito', preso: 'Bertoldo', benta: 'Benta'
};
const S = SPEAKERS2;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });

/** Chegada a Cinzária: a Socorro pede o filho de volta. */
export function cityArrivalScene() {
  return [
    shot('cidade-panorama', 6, { cam: 'crane', anchor: 'city', from: [40, 26, 30], to: [22, 10, 14], lookFrom: [-60, 18, 0], lookTo: [-30, 4, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO II', title: CITY_NAME }), act('som-descoberta'), act('anjo-aparece')] }),
    say(S.guide, 'Cinzária. VORGAZHEK está dentro daquele vulcão, com o segundo selo.'),
    shot('socorro', 2.4, { cam: 'look', on: 'socorro', off: [2.2, 1.6, 2.6], at: [0, 1.2, 0] }),
    say(S.socorro, 'Cuidado, moço! Os soldados passam todo dia e levam um de cada casa!', { actor: 'socorro' }),
    say(S.hero, 'Eu parei as carroças. Hoje eles não levam mais ninguém.'),
    say(S.socorro, 'Então traz o meu filho. O Tito tem nove anos. Levaram ele ontem.', { actor: 'socorro' }),
    say(S.hero, 'Eu trago. Por onde se entra no vulcão?'),
    say(S.socorro, 'Pela caverna, atrás dele. Sai pelo sudoeste e segue a trilha.', { actor: 'socorro' }),
    act('anjo-parte')
  ];
}

/** A boca do vulcão: dois soldados. Demônio comum não conversa. */
export function gateScene() {
  return [
    shot('entrada', 3, { cam: 'look', on: 'hero', off: [1.4, 2.6, -3.4], at: [0, 3, 14] }),
    say(S.demon, 'Mais um pro fogo.'),
    say(S.hero, 'Hoje não.')
  ];
}

/** Os presos na beira do fogo. */
export function labScene() {
  return [
    shot('presos', 3.4, { cam: 'look', on: 'lab', off: [6.5, 3.4, 6], at: [0, .8, 0] }),
    shot('vitimas', 2.4, { cam: 'look', on: 'victim', off: [1.8, 1.4, 2.6], at: [0, .7, 0] }, { with: [act('surgir-tres')] }),
    say(S.demon, 'Joga o próximo!'),
    say(S.victim, 'Não! Por favor, não!', { actor: 'victim' }),
    say(S.hero, 'Soltem eles. Agora.'),
    say(S.demon, 'Esse também vai pro fogo!')
  ];
}
export function keyScene() {
  return [
    shot('livres', 2.4, { cam: 'look', on: 'victim', off: [1.9, 1.5, 2.8], at: [0, .8, 0] }),
    say(S.victim, 'A gente era o próximo da fila. Obrigado, moço.', { actor: 'victim' }),
    say(S.hero, 'Tem mais gente presa?'),
    say(S.victim, 'As crianças, atrás da porta de ferro. O guarda deixou cair a chave. Toma.', { actor: 'victim' }),
    say(S.victim, 'E mais para o fundo estão os que ele ia queimar hoje.', { actor: 'victim' }),
    say(S.hero, 'O caminho até a saída está limpo. Vão, rápido.'),
    act('presos-saem')
  ];
}

/** Atrás da porta de ferro: o Tito e o ouro que a Ganância paga ao exército. */
export function goldScene() {
  return [
    shot('porta', 2.4, { cam: 'look', on: 'door', off: [3.4, 2.4, 2.4], at: [0, 2, 0] }, { with: [act('abrir-porta')] }),
    shot('ouro', 2.6, { cam: 'look', on: 'gold', off: [5, 3, 3], at: [0, .6, 0] }),
    say(S.hero, 'Tito? A sua mãe me mandou te buscar.', { actor: 'hero' }),
    say(S.tito, 'A minha mãe?! Ela está bem?', { actor: 'tito' }),
    say(S.hero, 'Está te esperando. E esse ouro todo, de quem é?'),
    say(S.tito, 'É da Ganância. Ela paga os soldados. Quem pegou virou demônio.', { actor: 'tito' }),
    say(S.tito, 'Eu vi o VORGAZHEK, moço. Ele joga a pessoa no fogo e fica maior.', { actor: 'tito' }),
    say(S.hero, 'Você viu alguma coisa brilhando nele?'),
    say(S.tito, 'No peito. Uma luz vermelha.', { actor: 'tito' }),
    say(S.hero, 'É o selo. Corre para a saída, Tito. E não encosta nesse ouro.'),
    act('tito-sai')
  ];
}

/** A galeria: três acorrentados no meio de cinco soldados. */
export function hallScene() {
  return [
    shot('galeria', 2.6, { cam: 'look', on: 'hero', off: [-1.6, 2.6, -3.4], at: [0, 1, 8] }, { with: [act('surgir-cinco')] }),
    say(S.preso, 'Socorro! Tira a gente daqui!', { actor: 'hero' }),
    say(S.hero, 'Aguenta! Eu quebro as correntes!'),
    say(S.demon, 'Ninguém sai vivo!')
  ];
}
export function hallDefeatScene() {
  return [
    say(S.preso, 'Só falta o Carcereiro. Ele tranca a porta do VORGAZHEK.', { actor: 'hero' }),
    say(S.hero, 'Saiam do vulcão e avisem todo mundo: fiquem longe daqui.')
  ];
}

/** O Carcereiro: guarda a porta do Bispo. */
export function throneScene() {
  return [
    shot('sala-do-trono', 3.4, { cam: 'look', on: 'hero', off: [1.4, 3.2, -4], at: [0, 4, 18] }),
    shot('mini-chefe', 2.4, { cam: 'look', on: 'enemy', off: [2.6, 2.4, 5.4], at: [0, 2, 0] }, { with: [act('surgir-mini-chefe')] }),
    say(S.miniboss, 'Eu tranco. Ele queima.'),
    say(S.hero, 'As celas estão vazias. Só sobrou você.')
  ];
}
export function minibossDefeatScene() {
  return [
    shot('portal-surge', 2.8, { cam: 'look', on: 'portal', off: [4, 3, 8], at: [0, 4, 0] }, { with: [act('portal-surge')] }),
    say(S.hero, 'Todos os presos estão livres. Agora é ele.')
  ];
}

/** VORGAZHEK provoca. Era o comandante que perdeu a guerra. */
export function vorgazhekIntroScene() {
  return [
    say(S.boss, 'Então foi você. Soltou os meus prisioneiros.'),
    say(S.hero, 'Todos. Você não vai ficar mais forte hoje.'),
    say(S.boss, 'Eu já perdi uma guerra. Uma só. Riram de mim na minha própria cidade.'),
    say(S.boss, 'Aí a Ganância me deu uma força que ninguém vence. Só preciso alimentar o fogo.'),
    say(S.hero, 'Com o povo que você devia proteger.'),
    say(S.boss, 'Os fracos servem para isso. Você vai servir também.')
  ];
}
/** A queda: sem arrependimento; o vulcão era preso a ele. */
export function vorgazhekDefeatScene() {
  return [
    say(S.boss, 'Não… Eu não perco. Eu não perco de novo!'),
    act('memoria'),
    say(S.boss, 'Eu queimaria todos outra vez. Melhor isso do que ser lembrado como fraco.'),
    say(S.hero, 'O segundo selo acabou. E você também.'),
    say(S.boss, 'Este vulcão só obedece a mim. Se eu morrer, ele leva a cidade inteira!'),
    act('bispo-cinza')
  ];
}

/** O selo quebra e o vulcão explode: a fuga começa aqui. */
export function eruptionScene() {
  return [
    shot('vulcao', 2.4, { cam: 'crane', anchor: 'city', from: [66, 12, 40], to: [62, 13, 38], lookFrom: [-230, 150, 0], lookTo: [-240, 170, 0] }, { with: [act('vulcao-acorda'), act('anjo-aparece')] }),
    shot('vulcao-explode', 4.4, { cam: 'crane', anchor: 'city', from: [62, 13, 38], to: [84, 20, 48], lookFrom: [-240, 170, 0], lookTo: [-250, 215, 0] }, { with: [act('vulcao-explode')] }),
    shot('cidade-bate', 3.4, { cam: 'crane', anchor: 'city', from: [46, 22, 34], to: [38, 17, 27], lookFrom: [-20, 14, 0], lookTo: [-16, 8, 0] }, { with: [act('bombas-cidade')] }),
    say(S.guide, 'O selo quebrou, mas o vulcão vai engolir tudo!'),
    say(S.hero, 'E o povo?'),
    say(S.guide, 'A Mira tirou todos pela estrada do leste. Só falta você.'),
    shot('nuvem', 3, { cam: 'look', on: 'hero', off: [1.6, 1.5, 10.5], at: [0, 6.5, -14] }, { with: [act('nuvem-desce')] }),
    say(S.guide, 'Corra!'),
    act('anjo-parte')
  ];
}
/** Na estrada do leste: a cidade caiu, o povo está vivo; o próximo Bispo. */
export function afterVorgazhekScene() {
  return [
    shot('cinza', 4.4, { cam: 'crane', anchor: 'city', from: [58, 26, 34], to: [46, 18, 24], lookFrom: [0, 6, 0], lookTo: [-20, 6, 2] }, { with: [act('vulcao-dorme')] }),
    shot('povo', 2.6, { cam: 'look', on: 'socorro', off: [2.6, 1.7, 3], at: [0, 1.1, 0] }),
    say(S.tito, 'Mãe! O moço me achou!', { actor: 'tito' }),
    say(S.socorro, 'Você trouxe ele… Obrigada. Casa a gente faz outra.', { actor: 'socorro' }),
    say(S.hero, 'Ficou alguém para trás?'),
    say(S.benta, 'Ninguém, menino. Eu contei a minha rua inteira.', { actor: 'benta' }),
    shot('mira', 2.2, { cam: 'two', a: 'hero', b: 'rival', side: -1, dist: 4 }, { with: [act('mira-chega')] }),
    say(S.rival, "Dois selos quebrados. O terceiro está com o ZAR'KHAEL, em Invernália.", { actor: 'rival' }),
    say(S.hero, 'A cidade onde está o seu irmão.'),
    say(S.rival, 'Uma cidade inteira congelada. Ele está no meio dela.', { actor: 'rival' }),
    say(S.rival, 'A trilha passa por trás do vulcão, para o norte. Eu vou na frente.', { actor: 'rival' }),
    act('mira-parte')
  ];
}
