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
  enemy2Hp: 150, minibossHp: 480, bossHp: 520, reward: 60, xp: 260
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
  const vol = [['ATO II · A SALA DAS VELAS', 'Desça pelo vulcão'], ['ATO II · A CHAVE', 'Procure a porta que a chave do Cobrador abre'],
    ['ATO II · MAIS FUNDO', 'Aethraziel ficou com as moedas. Siga mais fundo'], ['ATO II · A GALERIA', 'Siga o corredor até a sala do trono'], ['ATO II · O FUNDIDOR', 'Enfrente o Fundidor na sala do trono']];
  const pages = {
    8: ['ATO I · CONCLUÍDO', 'O rastro da Lira leva a oeste'],
    9: ['ATO II · A BRASA', 'Siga a estrada a oeste: o vale, a serra e a ponte do abismo levam a ' + CITY_NAME],
    10: ['ATO II · ' + CITY_NAME.toUpperCase(), 'Saia pelo sudoeste da cidade e siga as pegadas na cinza que contornam o vulcão'],
    11: ['ATO II · A BOCA DO VULCÃO', 'Os Cobradores da Vela guardam a caverna escondida no flanco sul do vulcão'],
    12: vol[Number.isFinite(Number(sub)) ? Math.max(0, Math.min(4, Math.trunc(Number(sub)))) : 0],
    13: ['ATO II · VORGAZHEK, O ARAUTO', 'Entre no portal do Segundo Bispo'],
    14: ['ATO II · O SINO', 'Volte a ' + CITY_NAME + ' e toque o sino da torre']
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
export function vorgazhekRageLine() { return 'Ninguém vai embora. Ninguém!'; }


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
    say(S.hero, 'O vulcão está fumegando. E ninguém está fugindo.'),
    say(S.guide, 'Ninguém aqui foge de nada.'),
    shot('porta', 3.2, { cam: 'look', on: 'statue', off: [2.2, 1.6, 2.6], at: [0, .8, 0] }),
    say(S.hero, 'Aquela velha na porta. Ela é de cinza. E piscou.'),
    say(S.guide, 'Estão vivos. Todos. Faz trinta anos que o sino daquela torre não toca.'),
    say(S.hero, 'E os que deviam morrer?'),
    say(S.guide, 'Ficam.'),
    say(S.hero, 'Você está olhando pra minha mão de novo.'),
    say(S.guide, 'As pegadas dos Cobradores saem pelo sudoeste. Contornam o vulcão.'),
    act('anjo-parte')
  ];
}

/** A boca do vulcão: dois Cobradores da Vela (gente que vendeu a própria morte para cobrar a dos outros). */
export function gateScene() {
  return [
    shot('entrada', 3, { cam: 'look', on: 'hero', off: [1.4, 2.6, -3.4], at: [0, 3, 14] }),
    say(S.demon, 'Vela acesa ou vela paga?'),
    say(S.demon, 'Você não tem vela. Você tem cheiro de cova.'),
    say(S.hero, 'Sai da frente.')
  ];
}
export function gateDefeatScene() {
  return [
    say(S.demon, 'Trinta anos cobrando a vela dos outros. A minha... nunca apagou.'),
    say(S.demon, 'Apaga, vai.'),
    shot('eliminar', 2.6, { cam: 'look', on: 'enemy', off: [2.4, 1.6, 3], at: [0, 1, 0] }, { with: [act('eliminar')] })
  ];
}

/** A cela de costas para o fogo (Sylbaris, Saint-Pierre 1902): a menina da fita passou por aqui. */
export function cellsScene() {
  return [
    shot('cela', 3.2, { cam: 'look', on: 'hero', off: [-2.2, 2.2, 3.4], at: [0, .6, -5] }),
    say(S.hero, 'Uma cela virada de costas pro fogo. A única fresta dá pra pedra.'),
    say(S.hero, 'Riscos na parede. Dias contados. E um grilhão pequeno, de criança.'),
    say(S.hero, 'Um fio amarelo preso no ferro.')
  ];
}

/** A Sala das Velas: os levados pelo Arauto quando a família não pagou a vela. Cada vela é um deles. O herói apaga. */
export function labScene() {
  return [
    shot('laboratorio', 3.4, { cam: 'look', on: 'lab', off: [6.5, 3.4, 6], at: [0, .8, 0] }),
    shot('vitimas', 3, { cam: 'look', on: 'victim', off: [1.8, 1.4, 2.6], at: [0, .7, 0] }),
    say(S.hero, 'Ainda estão vivos.'),
    say(S.victim, 'Vivos não. Acesos.', { actor: 'victim' }),
    say(S.victim, 'Nossas casas não pagaram a vela do mês. O Arauto mandou buscar a gente. Cada vela no chão é um de nós.', { actor: 'victim' }),
    shot('velas', 2.6, { cam: 'look', on: 'lab', off: [0, 5, 7], at: [0, 0, 0] }, { with: [act('velas-acendem')] }),
    say(S.victim, 'Apaga. Deixa a gente ir.', { actor: 'victim' }),
    say(S.hero, 'Fala o teu nome.'),
    say(S.victim, 'Damião. Da rua dos oleiros.', { actor: 'victim' }),
    say(S.hero, 'Damião, da rua dos oleiros.', { auto: 1.8 }),
    shot('apagar', 4.2, { cam: 'look', on: 'lab', off: [5, 3, 5], at: [0, 1.4, 0] }, { with: [act('apagar-velas')] }),
    shot('libertacao', 2.8, { cam: 'look', on: 'lab', off: [2, 1.4, 8.5], at: [0, 3.4, 0] }),
    shot('mais-tres', 2.2, { cam: 'look', on: 'hero', off: [-2, 2.2, -3.6], at: [0, 1, 6] }, { with: [act('surgir-tres')] }),
    say(S.demon, 'Quem apagou as velas?!'),
    say(S.hero, 'Eu disse os nomes.'),
    say(S.demon, 'Isso é trabalho do Arauto!')
  ];
}

export function keyScene() {
  return [
    shot('chave', 1.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Uma chave de ferro, grande. De porta de igreja.'),
    say(S.guide, 'Estava no cinto do Cobrador. Abre alguma coisa mais pra dentro.'),
    act('anjo-parte')
  ];
}

/** As moedas da vela (trinta anos de cada casa) e o livro "Os que não foram chamados". A Lira não está nele. */
export function goldScene({ socorro = false } = {}) {
  return [
    shot('porta', 2.4, { cam: 'look', on: 'door', off: [3.4, 2.4, 2.4], at: [0, 2, 0] }, { with: [act('abrir-porta')] }),
    shot('ouro', 3, { cam: 'look', on: 'gold', off: [5, 3, 3], at: [0, .6, 0] }, { with: [act('anjo-aparece')] }),
    say(S.hero, 'A vela de cada mês. Trinta anos, de cada casa.'),
    shot('livro', 2.4, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.7], at: [0, .9, 1] }, { with: [act('livro')] }),
    say(S.hero, 'Um livro. "Os que não foram chamados." Nomes. Milhares.'),
    say(S.hero, 'O primeiro: "Isaura, esposa do Arauto."'),
    ...(socorro ? [say(S.hero, '"Joana, da casa da estalagem." A mãe da Socorro está aqui.')] : []),
    say(S.hero, 'Lira... Lira...'),
    say(S.hero, 'Não está.'),
    say(S.guide, 'Esse livro só tem quem devia ter morrido.'),
    say(S.hero, 'Uma página foi arrancada. Do outro livro, o de garantias. O rasgo é novo.'),
    say(S.guide, 'Vai. Eu fico aqui. Cada moeda dessas tem um nome.'),
    act('anjo-fica-ouro')
  ];
}

export function hallScene() {
  return [
    shot('galeria', 2.4, { cam: 'look', on: 'hero', off: [-1.6, 2.6, -3.4], at: [0, 1, 8] }, { with: [act('surgir-cinco')] }),
    say(S.demon, 'O Arauto não recebe ninguém!')
  ];
}
export function hallDefeatScene() {
  return [
    say(S.demon, 'A gente só queria... mais um ano.'),
    say(S.hero, 'Trinta.')
  ];
}

/** O Fundidor: derreteu os sinos de Cinzária na forja da estrada. Guardou o badalo do sino grande. */
export function throneScene() {
  return [
    shot('sala-secreta', 3.6, { cam: 'look', on: 'hero', off: [1.4, 3.2, -4], at: [0, 4, 18] }),
    shot('mini-chefe', 2.4, { cam: 'look', on: 'enemy', off: [2.6, 2.4, 5.4], at: [0, 2, 0] }, { with: [act('surgir-mini-chefe')] }),
    say(S.miniboss, 'Eu derreti os sinos de Cinzária. São Brás. Bendita. A Pequena. Um por um, na forja da estrada.'),
    say(S.miniboss, 'O dela, não. O dela ele mandou calar.'),
    say(S.miniboss, 'Volta pra cova, morto.')
  ];
}
export function minibossDefeatScene() {
  return [
    say(S.miniboss, 'O badalo do sino grande... ficou comigo. Trinta anos pendurado no meu cinto.'),
    say(S.miniboss, 'Pega. Eu também tinha mãe.'),
    act('badalo'),
    shot('portal-surge', 2.6, { cam: 'look', on: 'portal', off: [4, 3, 8], at: [0, 4, 0] }, { with: [act('portal-surge')] })
  ];
}

/** VORGAZHEK sente quem devia ter morrido. A visão: o vulcão também espera o sino. */
export function vorgazhekIntroScene() {
  return [
    say(S.boss, 'Você não tem vela.'),
    say(S.boss, 'Tem cheiro de cova recente. Três dias de terra, no máximo. Quem te tirou de lá sem eu chamar?'),
    say(S.hero, 'Não sei.'),
    say(S.boss, 'Eu sei o nome de todo mundo que devia ter ido. Você devia.'),
    say(S.boss, 'Quer ver o que acontece se eu cair?'),
    shot('visao', 6.5, { cam: 'crane', anchor: 'city', from: [70, 70, 60], to: [40, 46, 36], lookFrom: [-60, 22, 0], lookTo: [-20, 0, 0] }, { with: [act('visao-inicio')] }),
    act('visao-fim'),
    say(S.boss, 'O vulcão também está esperando o sino. Trinta anos eu seguro o fogo. Se eu cair, tudo que eu segurei cai junto.'),
    say(S.hero, 'Eles querem ir.'),
    say(S.boss, 'Ela não.')
  ];
}
/** A queda: a Isaura na janela; a Lira está viva; "toca o sino". */
export function vorgazhekDefeatScene() {
  return [
    say(S.boss, 'Trinta anos ela está na janela. De cinza. Olhando a rua.'),
    say(S.boss, 'Ela nunca me pediu isso. Eu é que não consegui tocar.'),
    say(S.hero, 'Uma menina de fita amarela passou por aqui.'),
    say(S.boss, 'Viva. Eu ouvi o coração dela, batendo de medo da forja.'),
    say(S.boss, 'Repassaram ela pro norte. Pro frio.'),
    say(S.hero, 'Viva.'),
    say(S.boss, 'Toca o sino. E fala o nome dela direito: Isaura.')
  ];
}

/** O sino toca: os de cinza descansam, o vulcão engole Cinzária, Aethraziel cura e vai na frente, a página da Mira. */
export function afterVorgazhekScene({ familia = false, socorro = false } = {}) {
  return [
    shot('torre', 3.4, { cam: 'look', on: 'tower', off: [-5, 5, -11], at: [0, 15, 0] }, { with: [act('badalo-posto')] }),
    shot('sino-1', 2.4, { cam: 'look', on: 'tower', off: [3.5, 17.2, 8.5], at: [0, 18.3, 0] }, { with: [act('sino')] }),
    say(S.hero, 'Isaura.'),
    act('sino'),
    say(S.socorro, 'Uma incelência pra quem vai embora... quem chamou foi o sino, é a hora.', { actor: 'socorro' }),
    shot('descansam', 5.2, { cam: 'look', on: 'statue', off: [1.6, 1.7, 3.8], at: [-.4, .9, 0] }, { with: [act('cinza-descansa')] }),
    say(S.hero, 'Joana. Lurdes. Bertoldo. Cândida. Inácio. Quitéria.'),
    ...(socorro ? [say(S.socorro, 'Vai, mãe. Eu lembrei o resto.', { actor: 'socorro' })] : []),
    ...(familia ? [say(S.dario, 'Benta. Vó Benta.', { actor: 'familia' })] : []),
    act('sino'),
    shot('vulcao', 3.6, { cam: 'crane', anchor: 'city', from: [70, 30, 50], to: [56, 36, 40], lookFrom: [-120, 40, 0], lookTo: [-200, 70, 0] }, { with: [act('vulcao-acorda')] }),
    say(S.guide, 'O vulcão. Ele também estava esperando.'),
    say(S.hero, 'Todo mundo pra estrada! Pro leste!'),
    shot('fuga', 4, { cam: 'crane', anchor: 'city', from: [46, 30, 30], to: [40, 24, 26], lookFrom: [-10, 8, 0], lookTo: [-34, 4, -2] }, { with: [act('povo-foge')] }),
    act('engolir'), wait(2.6),
    shot('cinza', 4.4, { cam: 'crane', anchor: 'city', from: [30, 18, 26], to: [20, 12, 18], lookFrom: [0, 4, 0], lookTo: [-6, 2, 4] }),
    say(S.hero, 'Ficou alguém?'),
    say(S.guide, 'Os vivos estão na estrada. Os outros foram chamados.'),
    shot('cura', 3, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 3.6 }, { with: [act('anjo-cura')] }),
    say(S.hero, 'O Arauto disse que eu devia estar na cova.'),
    say(S.guide, 'Vai na frente. Pro norte. Eu te alcanço no frio.'),
    act('anjo-vai-na-frente'),
    shot('mira', 2.4, { cam: 'two', a: 'hero', b: 'rival', side: -1, dist: 4 }, { with: [act('mira-chega')] }),
    say(S.rival, 'Tirei do livro de garantias, lá embaixo, antes do fogo.', { actor: 'rival' }),
    shot('bilhete', 2.4, { cam: 'look', on: 'hero', off: [.7, 1.75, 1.5], at: [0, 1.15, .35] }, { with: [act('bilhete')] }),
    say(S.note, '"Garantia: Lira. Repassada ao norte, a ZAR\'KHAEL. Invernália."', { actor: 'hero' }),
    say(S.rival, 'Meu irmão está lá. Congelado há cem anos. Eu também vou.', { actor: 'rival' }),
    say(S.hero, 'Ela está viva.'),
    say(S.rival, 'Então anda.', { actor: 'rival' }),
    act('mira-parte')
  ];
}
