import { DEPARTURE_NOTE } from './sakura-route3d.js';
import { CITY2, GATE2, GUARDS2, VOLCANO2, CAVE2, cinzariaLayout } from './jornada3d.js';
/**
 * Ato II · A BRASA. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js). Passos continuam a
 * numeração do Ato I (8 = Ato I concluído). Segundo Bispo: VORGAZHEK, o Arauto. Interior do vulcão em volcano3d.js.
 * Mod 421: falas e cenas refeitas pela BIBLIA.md (seção 4). O que acontece na estrada e na cidade (cruzes, família,
 * Mira, forja, Anselmo, Socorro, Tito) está em brasa3d.js, com a pesquisa usada.
 *
 * Etapas (questStep) e sub-etapas (act2Sub, salvas em act1Sub):
 *  9  viagem até a cidade do vulcão
 *  10 Cinzária (saves antigos: segue direto para a boca do vulcão)
 *  11 a boca do vulcão: 2 Cobradores da Vela
 *  12 dentro do vulcão: 0 a sala das velas · 1 a chave · 2 as moedas e o livro · 3 a galeria (5 Cobradores) · 4 o Fundidor
 *  13 o portal de VORGAZHEK · 14 vencido: tocar o sino da torre (depois disso, passo 15: Ato III)
 */
export const ACT2 = {
  start: 8, talkGuide: 8, travel: 9, city: 10, gate: 11, volcano: 12, boss: 13, done: 14,
  gateEnemies: 2, labEnemies: 3, deepEnemies: 5,
  enemy2Hp: 150, minibossHp: 480, bossHp: 1300, reward: 60, xp: 260
};

/* Mod 321 — a Cidade 2 antiga (distrito a 150 m de Eldória, beco dos bandidos, mina e canal) foi SUBSTITUÍDA pela
   jornada longa até a nova Cinzária (jornada3d.js). As coordenadas abaixo mantêm os nomes usados pelo mundo, mas agora
   apontam para a nova cidade e para o sopé do novo vulcão. A narrativa nova do Ato II será escrita depois: o fluxo
   jogável provisório pula as cenas do beco/desconhecido (dependiam do cenário antigo) e segue para a entrada do vulcão. */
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
  const vol = [['ATO II · A SALA DAS VELAS', 'Desça pelo vulcão: foi por aqui que levaram a Lira'], ['ATO II · A CHAVE', 'Use a chave do Cobrador: o livro do Arauto deve dizer para onde a Lira foi'],
    ['ATO II · MAIS FUNDO', 'A Lira não está no livro dos mortos. Desça e pergunte ao Arauto onde ela está'], ['ATO II · A GALERIA', 'Passe pelos Cobradores da Vela e chegue à sala do trono'], ['ATO II · O FUNDIDOR', 'Derrote o Fundidor: ele guarda o badalo do sino']];
  const pages = {
    8: ['ATO I · CONCLUÍDO', 'O segundo selo está em Cinzária, a oeste. Siga pela estrada'],
    9: ['ATO II · A BRASA', 'Levaram a Lira para o oeste. Siga a estrada pelo vale e pela serra até ' + CITY_NAME],
    10: ['ATO II · ' + CITY_NAME.toUpperCase(), 'Siga as pegadas dos Cobradores na cinza, pelo sudoeste da cidade: elas levam até a Lira'],
    11: ['ATO II · A BOCA DO VULCÃO', 'Passe pelos dois Cobradores que guardam a caverna, no flanco sul do vulcão'],
    12: vol[Number.isFinite(Number(sub)) ? Math.max(0, Math.min(4, Math.trunc(Number(sub)))) : 0],
    13: ['ATO II · VORGAZHEK, O ARAUTO', 'Entre no portal e pergunte ao Arauto o que ele fez com a Lira'],
    14: ['ATO II · O SINO', 'Volte a ' + CITY_NAME + ' e toque o sino da torre, para os de cinza descansarem']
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
export function vorgazhekRageLine() { return 'Ninguém vai embora daqui. Ninguém!'; }


/* ---------- Falas (Mod 421, pela BIBLIA.md: o Arauto, os de cinza, a Lira viva) ---------- */
export const SPEAKERS2 = {
  victim: 'Damião', hero: 'heroi', guide: 'Aethraziel', demon: 'Cobrador da Vela', miniboss: 'O Fundidor', boss: 'VORGAZHEK', rival: 'Mira',
  socorro: 'Socorro', dario: 'Dário', note: 'Página da Mira'
};
const S = SPEAKERS2;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/** Chegada a Cinzária: ninguém foge do vulcão; os velhos de cinza nas portas; o sino calado. */
export function cityArrivalScene() {
  return [
    shot('cidade-panorama', 6, { cam: 'crane', anchor: 'city', from: [40, 26, 30], to: [22, 10, 14], lookFrom: [-60, 18, 0], lookTo: [-30, 4, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO II', title: CITY_NAME }), act('som-descoberta'), act('anjo-aparece')] }),
    say(S.hero, 'O vulcão tá fumegando desse jeito e o povo tá sentado na porta de casa. Ninguém vai embora?'),
    say(S.guide, 'Eles não conseguem. Os avós ficariam para trás, e ninguém aqui aceita deixar os seus.'),
    shot('porta', 3.2, { cam: 'look', on: 'statue', off: [2.2, 1.6, 2.6], at: [0, .8, 0] }),
    say(S.hero, 'Aquela velha ali na porta é uma estátua de cinza, né? …Não. Ela piscou. Ela piscou pra mim!'),
    say(S.guide, 'Ela está viva. Todos estão. O sino daquela torre chamava quem tinha morrido, e faz trinta anos que ele não toca.'),
    say(S.hero, 'Então quem morre aqui fica assim? Sentado, ouvindo tudo, sem poder ir?'),
    say(S.guide, 'Sim. Trinta anos na mesma cadeira.'),
    say(S.hero, 'E você tá olhando pra minha mão de novo. Se tem alguma coisa a ver com isso, fala.'),
    say(S.guide, 'Tem a ver, e eu vou lhe contar. Mas primeiro a sua irmã. As pegadas dos Cobradores saem pelo sudoeste, dando a volta no vulcão.'),
    act('anjo-parte')
  ];
}

/** A boca do vulcão: dois Cobradores da Vela (gente que vendeu a própria morte para cobrar a dos outros). */
export function gateScene() {
  return [
    shot('entrada', 3, { cam: 'look', on: 'hero', off: [1.4, 2.6, -3.4], at: [0, 3, 14] }),
    say(S.demon, 'Parado aí. Veio pagar a vela de alguém ou veio trazer alguém pra acender?'),
    say(S.hero, 'Vim buscar uma menina de doze anos. Passou por aqui com uma fita amarela no cabelo.'),
    say(S.demon, 'Aqui passa gente todo dia, eu não decoro cabelo. Mas você… você não tem vela no livro. E tem terra de cova na roupa.'),
    say(S.demon, 'O Arauto vai querer olhar pra você. Segura esse!')
  ];
}
export function gateDefeatScene() {
  return [
    say(S.demon, 'Espera. Espera. Eu cobrei a vela dos outros por trinta anos, e em troca a minha nunca apagava. Esse era o trato.'),
    say(S.demon, 'Meu filho já é mais velho que eu. Ele passa por mim na rua e vira a cara… Deixa. Pode apagar.'),
    shot('eliminar', 2.6, { cam: 'look', on: 'enemy', off: [2.4, 1.6, 3], at: [0, 1, 0] }, { with: [act('eliminar')] })
  ];
}

/** A cela de costas para o fogo (Sylbaris, Saint-Pierre 1902): a menina da fita passou por aqui. */
export function cellsScene() {
  return [
    shot('cela', 3.2, { cam: 'look', on: 'hero', off: [-2.2, 2.2, 3.4], at: [0, .6, -5] }),
    say(S.hero, 'Uma cela. Fizeram virada de costas pro fogo, com uma fresta só, e a fresta dá pra uma parede.'),
    say(S.hero, 'Tem risco na pedra, alguém contando os dias. E esse grilhão aqui… é pequeno demais pra um adulto.'),
    say(S.hero, 'Um fio amarelo preso no ferro. É da fita dela. Ela ficou aqui, sentindo o calor e sem conseguir ver de onde vinha.')
  ];
}

/** A Sala das Velas: os levados pelo Arauto quando a família não pagou a vela. Cada vela é um deles. O herói apaga. */
export function labScene() {
  return [
    shot('laboratorio', 3.4, { cam: 'look', on: 'lab', off: [6.5, 3.4, 6], at: [0, .8, 0] }),
    shot('vitimas', 3, { cam: 'look', on: 'victim', off: [1.8, 1.4, 2.6], at: [0, .7, 0] }),
    say(S.hero, 'Calma, eu não sou Cobrador. Vocês conseguem andar? Eu tiro vocês daqui.'),
    say(S.victim, 'Não adianta, moço. Eu já devia ter morrido faz onze anos. É a vela que não deixa. Tem uma pra cada um de nós, ali no chão.', { actor: 'victim' }),
    say(S.victim, 'A minha família não conseguiu pagar a vela do mês, e o Arauto mandou me buscar. Quem paga fica em casa. Quem não paga vem pra cá.', { actor: 'victim' }),
    shot('velas', 2.6, { cam: 'look', on: 'lab', off: [0, 5, 7], at: [0, 0, 0] }, { with: [act('velas-acendem')] }),
    say(S.victim, 'Você não tem marca de Cobrador. Então faz um favor pra gente? Apaga. A gente conversou, todo mundo quer.', { actor: 'victim' }),
    say(S.hero, 'Se eu apagar, vocês vão embora de vez. Vocês sabem disso, né?'),
    say(S.victim, 'É o que a gente tá pedindo. Só fala o nome antes. Aqui chamam a gente de "vela doze", "vela treze". Eu sou o Damião, da rua dos oleiros.', { actor: 'victim' }),
    say(S.hero, 'Damião, da rua dos oleiros. Pode ir. Eu lembro.', { auto: 2.4 }),
    shot('apagar', 4.2, { cam: 'look', on: 'lab', off: [5, 3, 5], at: [0, 1.4, 0] }, { with: [act('apagar-velas')] }),
    shot('libertacao', 2.8, { cam: 'look', on: 'lab', off: [2, 1.4, 8.5], at: [0, 3.4, 0] }),
    shot('mais-tres', 2.2, { cam: 'look', on: 'hero', off: [-2, 2.2, -3.6], at: [0, 1, 6] }, { with: [act('surgir-tres')] }),
    say(S.demon, 'As velas! Quem apagou as velas? Isso aí é o mês inteiro da rua dos oleiros!'),
    say(S.hero, 'Eu só falei o nome de cada um. Era o que faltava.'),
    say(S.demon, 'Só o Arauto chama os mortos aqui. Peguem ele antes que ele chame mais alguém!')
  ];
}

export function keyScene() {
  return [
    shot('chave', 1.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Espere. Isto caiu do cinto dele. É uma chave de ferro, pesada, do tipo que se usa em porta de igreja.'),
    say(S.hero, 'Se ele andava com isso no corpo, tranca alguma coisa que eles não querem que ninguém veja.'),
    say(S.guide, 'O Arauto anota tudo. Se a sua irmã passou por aqui, deve estar escrito atrás dessa porta.'),
    act('anjo-parte')
  ];
}

/** As moedas da vela (trinta anos de cada casa) e o livro "Os que não foram chamados". A Lira não está nele. */
export function goldScene({ socorro = false } = {}) {
  return [
    shot('porta', 2.4, { cam: 'look', on: 'door', off: [3.4, 2.4, 2.4], at: [0, 2, 0] }, { with: [act('abrir-porta')] }),
    shot('ouro', 3, { cam: 'look', on: 'gold', off: [5, 3, 3], at: [0, .6, 0] }, { with: [act('anjo-aparece')] }),
    say(S.hero, 'Quanta moeda… Isso aqui é a vela do mês. Trinta anos de cada casa da cidade, jogados num canto.'),
    say(S.guide, 'Ele nem gastou. Cobrava para que ninguém esquecesse que devia.'),
    shot('livro', 2.4, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.7], at: [0, .9, 1] }, { with: [act('livro')] }),
    say(S.hero, 'Achei um livro. "Os que não foram chamados." Aqui tem milhares de nomes. O primeiro é "Isaura, esposa do Arauto".'),
    ...(socorro ? [say(S.hero, '"Joana, da casa da estalagem." É a mãe da Socorro. Ela pediu pra eu olhar, e tá aqui mesmo.')] : []),
    say(S.hero, 'Lira… Lira… deixa eu ver de novo. Não tá. Procurei duas vezes, o nome dela não tá aqui.'),
    say(S.guide, 'Então respire. Neste livro só entra quem já devia ter morrido.'),
    say(S.hero, 'Ela tá viva. …Tá. Tá bom. E esse outro livro, o de garantias, tá com uma página arrancada. O rasgo é de agora há pouco.'),
    say(S.guide, 'A mulher de vermelho chegou antes de nós. Desça e pergunte ao Arauto. Eu fico: cada moeda destas tem dono, e alguém precisa separar.'),
    act('anjo-fica-ouro')
  ];
}

export function hallScene() {
  return [
    shot('galeria', 2.4, { cam: 'look', on: 'hero', off: [-1.6, 2.6, -3.4], at: [0, 1, 8] }, { with: [act('surgir-cinco')] }),
    say(S.demon, 'É ele, é o que anda apagando vela! O Arauto não recebe ninguém. Volta, que ainda dá tempo!'),
    say(S.hero, 'Eu faço uma pergunta pra ele e vou embora. Sai da frente.'),
    say(S.demon, 'Pode bater à vontade. Enquanto a minha vela tiver acesa, eu levanto de novo. Foi isso que eu comprei.'),
    say(S.hero, 'Obrigado por avisar.')
  ];
}
export function hallDefeatScene() {
  return [
    say(S.demon, 'A gente não queria nada demais. Era só mais um ano com a família. Só um. Todo mundo aqui só queria um.'),
    say(S.hero, 'Eu sei. Eu também queria. Mas já foram trinta, e são os outros que pagam.')
  ];
}

/** O Fundidor: derreteu os sinos de Cinzária na forja da estrada. Guardou o badalo do sino grande. */
export function throneScene() {
  return [
    shot('sala-secreta', 3.6, { cam: 'look', on: 'hero', off: [1.4, 3.2, -4], at: [0, 4, 18] }),
    shot('mini-chefe', 2.4, { cam: 'look', on: 'enemy', off: [2.6, 2.4, 5.4], at: [0, 2, 0] }, { with: [act('surgir-mini-chefe')] }),
    say(S.miniboss, 'Ninguém passa daqui. Fui eu que derreti os sinos desta cidade, um por um, na forja da estrada. Sei o nome de todos.'),
    say(S.miniboss, 'Só um eu não derreti. O da torre. Ele me mandou arrancar o badalo e deixar o sino pendurado, mudo.'),
    say(S.hero, 'É o sino que faz os mortos irem embora. Me dá esse badalo e a cidade inteira descansa.'),
    say(S.miniboss, 'E a minha mãe descansa junto. Ela tá de cinza na rua de baixo. Não. Você vai voltar pra sua cova.')
  ];
}
export function minibossDefeatScene() {
  return [
    say(S.miniboss, 'O badalo tá aqui no meu cinto. Trinta anos. Toda noite ele batia na minha perna, e eu fingia que não escutava.'),
    say(S.miniboss, 'Leva. A minha mãe se chama Rosário. Quando você tocar, se lembrar… fala o nome dela também.'),
    act('badalo'),
    shot('portal-surge', 2.6, { cam: 'look', on: 'portal', off: [4, 3, 8], at: [0, 4, 0] }, { with: [act('portal-surge')] })
  ];
}

/** VORGAZHEK sente quem devia ter morrido. A visão: o vulcão também espera o sino. */
export function vorgazhekIntroScene() {
  return [
    say(S.boss, 'Que esquisito. Eu sei o nome de todo mundo que devia ter ido, e o seu tá na lista. Faz poucos dias.'),
    say(S.boss, 'Você devia estar debaixo da terra. Quem te tirou de lá sem eu chamar?'),
    say(S.hero, 'Eu não sei. Juro que eu queria saber. Mas eu vim por causa da minha irmã.'),
    say(S.boss, 'Todo mundo que entra aqui vem por causa de alguém. Eu também. A minha se chama Isaura. Eu não consegui tocar o sino por ela.'),
    say(S.hero, 'Então você calou o sino, e a cidade toda ficou presa junto com ela.'),
    say(S.boss, 'Você acha que é só me derrubar e pronto? Olha o que acontece se eu cair.'),
    shot('visao', 6.5, { cam: 'crane', anchor: 'city', from: [70, 70, 60], to: [40, 46, 36], lookFrom: [-60, 22, 0], lookTo: [-20, 0, 0] }, { with: [act('visao-inicio')] }),
    act('visao-fim'),
    say(S.boss, 'O vulcão também já devia ter explodido. Sou eu que seguro o fogo há trinta anos. Se eu cair, ele acorda.'),
    say(S.hero, 'Tem gente sentada na porta há trinta anos querendo descansar. Eu conversei com eles. Eles querem ir.'),
    say(S.boss, 'Eu sei que querem. Eu ouço todos eles, toda noite. Mas se eles forem, ela vai junto. E isso eu não aguento.')
  ];
}
/** A queda: a Isaura na janela; a Lira está viva; "toca o sino". */
export function vorgazhekDefeatScene() {
  return [
    say(S.boss, 'Ela fica na janela, sabe? Olhando a rua. Todo dia eu chegava e contava como foi o dia. Ela nunca mais respondeu.'),
    act('memoria'),
    say(S.boss, 'Ela não me pediu isso. Ela já tava cansada, e eu fingi que não vi. Fui eu que não consegui.'),
    say(S.hero, 'Eu vi um homem virar ouro na minha frente, e a filha dele vendo tudo. Eu não vou te dizer que é fácil deixar alguém ir.'),
    say(S.hero, 'Mas me ajuda numa coisa. Uma menina de fita amarela. A Lira. Ela passou por aqui?'),
    say(S.boss, 'Passou. Viva. Eu escuto coração, é o meu ofício. O dela batia tão forte, com medo do fogo, que eu mandei tirar ela daqui.'),
    say(S.boss, 'Levaram pro norte, pro frio. Quem cuida da dívida dela agora é outro.'),
    say(S.hero, 'Ela tá viva. Ela tá viva…'),
    say(S.boss, 'Toca o sino, rapaz. E fala o nome dela direito: Isaura. Com carinho. Eu não vou conseguir.'),
    act('arauto-cinza'), wait(2)
  ];
}

/** O sino toca: os de cinza descansam, o vulcão engole Cinzária, Aethraziel cura e vai na frente, a página da Mira. */
export function afterVorgazhekScene({ familia = false, socorro = false } = {}) {
  return [
    shot('torre', 3.4, { cam: 'look', on: 'tower', off: [-5, 5, -11], at: [0, 15, 0] }, { with: [act('badalo-posto')] }),
    shot('sino-1', 2.4, { cam: 'look', on: 'tower', off: [3.5, 17.2, 8.5], at: [0, 18.3, 0] }, { with: [act('sino')] }),
    say(S.hero, 'Isaura. Pode ir. Ele pediu pra eu falar com carinho.'),
    say(S.hero, 'E Rosário. O seu filho lembrou de você.'),
    act('sino'),
    say(S.socorro, 'Uma incelência pra quem vai embora... quem chamou foi o sino, é a hora.', { actor: 'socorro' }),
    shot('descansam', 5.2, { cam: 'look', on: 'statue', off: [1.6, 1.7, 3.8], at: [-.4, .9, 0] }, { with: [act('cinza-descansa')] }),
    say(S.hero, 'Joana. Lurdes. Bertoldo. Cândida. Inácio. Quitéria. Tá todo mundo chamado. Podem descansar.'),
    ...(socorro ? [say(S.socorro, 'Vai, mãe. Eu lembrei o resto da música. Escuta, eu canto até o fim.', { actor: 'socorro' })] : []),
    ...(familia ? [say(S.dario, 'Benta. Vó Benta. Fala alto, que a cinza entope o ouvido dela. Tchau, vó.', { actor: 'familia' })] : []),
    act('sino'),
    shot('vulcao', 3.6, { cam: 'crane', anchor: 'city', from: [70, 30, 50], to: [56, 36, 40], lookFrom: [-120, 40, 0], lookTo: [-200, 70, 0] }, { with: [act('vulcao-acorda')] }),
    say(S.guide, 'O chão está tremendo. O vulcão também estava esperando o sino.'),
    say(S.hero, 'Larga tudo! Todo mundo pra estrada, pro leste! Carrega quem não consegue correr!'),
    shot('fuga', 4, { cam: 'crane', anchor: 'city', from: [46, 30, 30], to: [40, 24, 26], lookFrom: [-10, 8, 0], lookTo: [-34, 4, -2] }, { with: [act('povo-foge')] }),
    act('engolir'), wait(2.6),
    shot('cinza', 4.4, { cam: 'crane', anchor: 'city', from: [30, 18, 26], to: [20, 12, 18], lookFrom: [0, 4, 0], lookTo: [-6, 2, 4] }),
    say(S.hero, 'Ficou alguém lá dentro? Eu contei os da praça, mas não vi todo mundo passar.'),
    say(S.guide, 'Ninguém. Os vivos estão todos na estrada, e os outros já tinham ido. Você tirou a cidade inteira de lá.'),
    shot('cura', 3, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 3.6 }, { with: [act('anjo-cura')] }),
    say(S.hero, 'O Arauto olhou pra mim e disse que eu devia estar na cova. Que alguém me tirou de lá. Quem foi?'),
    say(S.guide, 'Eu lhe devo essa resposta, e ela não cabe aqui, no meio da cinza. Eu vou na frente olhar a estrada. Eu te alcanço no frio.'),
    act('anjo-vai-na-frente'),
    shot('mira', 2.4, { cam: 'two', a: 'hero', b: 'rival', side: -1, dist: 4 }, { with: [act('mira-chega')] }),
    say(S.rival, 'Nem me olha assim, eu ia te entregar. Tirei do livro de garantias antes do fogo chegar. Lê.', { actor: 'rival' }),
    shot('bilhete', 2.4, { cam: 'look', on: 'hero', off: [.7, 1.75, 1.5], at: [0, 1.15, .35] }, { with: [act('bilhete')] }),
    say(S.note, '"Garantia: Lira. Repassada ao norte, a ZAR\'KHAEL. Invernália."', { actor: 'hero' }),
    say(S.rival, 'Eu conheço Invernália. Meu irmão está lá, congelado há cem anos. É por isso que eu roubo essas páginas.', { actor: 'rival' }),
    say(S.hero, 'Ela tá viva, Mira. O Arauto ouviu o coração dela.'),
    say(S.rival, 'Então para de chorar e anda. O frio não espera ninguém.', { actor: 'rival' }),
    act('mira-parte')
  ];
}
