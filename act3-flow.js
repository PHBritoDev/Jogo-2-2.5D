/**
 * Ato III · A Noite Longa. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js).
 * Mod 500 — história nova (docs/historia/BIBLIA.md, seções 1 a 5). ZAR'KHAEL era o carrasco do rei de Invernália: matou tanta
 * gente que passou a ter medo de morrer e pediu à Ganância para viver para sempre. O preço são os anos dos outros. Há três
 * invernos ele mandou a cidade se ajoelhar na escadaria do castelo e tocou um por um. Quem ele toca congela.
 * Missão do ato: defender a estalagem uma noite inteira (cerco3.js) e invadir o castelo de manhã.
 * Lugares, objetos e falas da estrada estão em gelo3d.js; a vila, a estalagem e as áreas internas em snow3d.js.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  15 o caminho: 0 até a Mestra do dojo · 1 até a escadaria do castelo · 3 descer à vila (2 = jogo salvo antigo, vira 3)
 *  16 a vila: 0 falar com o Bjørn na estalagem · 1 acender os três braseiros · 2 trancar a porta
 *  17 a noite: 0 a 3 = a onda (cada uma é um ponto salvo)
 *  18 a invasão: 0 entrar na gruta · 1 subir por dentro · 2 o salão do trono · 3 o Cofre dos Anos · 4 o portal
 *  19 ZAR'KHAEL: 0 a luta · 1 o degelo
 * Depois vem o Ato IV (passo 21).
 */
export const ACT3N = {
  road: 15, city: 16, trap: 17, cave: 18, boss: 19, next: 21,
  hallFoes: 3, vaultFoes: 3,
  enemy3Hp: 170, minibossHp: 520, bossHp: 1600, reward: 1700, xp: 320
};
export const SPEAKERS3 = {
  hero: 'heroi', guide: 'Aethraziel', seller: 'Eskil', fisher: 'Haldor', villager: 'Sunniva', keeper: 'Bjørn',
  demon: 'Demônio', miniboss: 'Capataz do Gelo', boss: "ZAR'KHAEL", rival: 'Mira', leif: 'Leif', arne: 'Arne', elin: 'Elin'
};
import { SNOW_CITY } from './snow3d.js';
const S = SPEAKERS3;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

export function act3Presentation(step, sub = 0, city = 'Invernália') {
  const C = city.toUpperCase(), pega = (L, max) => L[Math.max(0, Math.min(max, sub))];
  const pages = {
    15: pega([['ATO III · A CAMINHO DE ' + C, "O terceiro selo está com ZAR'KHAEL, em Invernália. Pergunte à Mestra do dojo como ele luta"],
      ['ATO III · A CAMINHO DE ' + C, 'Atravesse o pinhal e o lago até o castelo. A Mira espera na escadaria'],
      ['ATO III · ' + C, 'O castelo está fechado. Desça até a vila e procure o Bjørn, na estalagem'],
      ['ATO III · ' + C, 'O castelo está fechado. Desça até a vila e procure o Bjørn, na estalagem']], 3),
    16: pega([['ATO III · A ESTALAGEM', 'Entre na estalagem e fale com o Bjørn'],
      ['ATO III · ANTES DA NOITE', 'Acenda os três braseiros da praça: passe galopando por eles. O cavalo em brasa acende'],
      ['ATO III · ANTES DA NOITE', 'Quando estiver pronto, tranque a porta da estalagem. A noite começa']], 2),
    17: pega([1, 2, 3, 4].map(n => ['A NOITE · ONDA ' + n + ' DE 4', 'Não deixe os demônios quebrarem a porta da estalagem']), 3),
    18: pega([['ATO III · A INVASÃO', 'Os demônios saíram da gruta do morro. Entre por ela'],
      ['ATO III · A INVASÃO', 'Suba pela gruta até o castelo'],
      ['ATO III · O SALÃO DO TRONO', 'Derrote a guarda e chegue à passagem atrás do trono'],
      ['ATO III · O COFRE DOS ANOS', "Quebre os três cristais. Sem os anos roubados, ZAR'KHAEL pode morrer"],
      ["ATO III · ZAR'KHAEL", "Entre no portal e derrote ZAR'KHAEL"]], 4),
    19: sub >= 1 ? ['ATO III · O DEGELO', 'O gelo está derretendo na escadaria'] : ["ATO III · ZAR'KHAEL", "Derrote ZAR'KHAEL e quebre o terceiro selo"]
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}
export function isAct3Step(step) { return step >= ACT3N.road && step <= ACT3N.boss; }

/** Vitória sobre ZAR'KHAEL: recompensa única. */
export function afterZarkhael(progress) {
  const p = progress || {}, first = !p.claimed;
  return { coinsGained: first ? ACT3N.reward : 0, xpGained: first ? ACT3N.xp : 0, bishopsDefeated: Math.max(3, Math.floor(Number(p.bishopsDefeated) || 0)) };
}

/* ---------- A escadaria do castelo: a cidade congelada ---------- */
export function stairsScene(achouCavalo = false) {
  return [
    shot('escadaria', 6, { cam: 'crane', anchor: 'stairs', from: [-26, 10, -34], to: [-12, 22, -16], lookFrom: [0, 4, 10], lookTo: [0, 8, 26] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO III', title: 'Invernália' }), act('som-descoberta')] }),
    act('heroi-escada'),
    say(S.hero, 'Mira… é gente. É uma cidade inteira de joelhos.'),
    say(S.rival, "ZAR'KHAEL mandou todo mundo subir aqui e se ajoelhar. Depois tocou um por um.", { actor: 'rival' }),
    say(S.hero, 'E quem ele toca congela.'),
    say(S.rival, 'Ele rouba os anos que a pessoa ainda ia viver. Por isso ele não morre.', { actor: 'rival' }),
    shot('leif', 3, { cam: 'look', on: 'leif', off: [-1.2, 1.05, 2.1], at: [0, .8, 0] }),
    say(S.rival, 'Este é o Leif, meu irmão. Ele me empurrou para fora da fila e ficou no meu lugar.', { actor: 'rival' }),
    ...(achouCavalo ? [say(S.hero, 'Leif? Eu achei um cavalo na nevasca com esse nome no arreio.'), say(S.rival, 'É dele. Então cuida bem dele até o meu irmão acordar.', { actor: 'rival' })] : []),
    say(S.rival, 'Eu aceitei um trato com a Ganância para salvar ele. Ganhei este poder de sangue. Ele continuou no gelo.', { actor: 'rival' }),
    say(S.hero, "Se o ZAR'KHAEL cair, eles acordam?"),
    say(S.rival, 'Acordam. Mas o castelo está fechado com gelo, e de noite os demônios descem para pegar mais gente.', { actor: 'rival' }),
    say(S.rival, 'Desce até a vila e procura o Bjørn, na estalagem. Eu fico vigiando a porta do castelo.', { actor: 'rival' })
  ];
}

/* ---------- A vila ---------- */
export function snowArrivalScene() {
  return [
    shot('cidade-neve', 5, { cam: 'crane', anchor: 'snowcity', from: [-40, 34, 46], to: [-22, 15, 26], lookFrom: [12, 0, -12], lookTo: [4, 2, -4] },
      { with: [act('titulo', { kicker: 'A VILA AO PÉ DO CASTELO', title: SNOW_CITY.name + ' Baixa' }), act('som-descoberta')] })
  ];
}
/** O Bjørn, no balcão. ragna = o herói encontrou a mulher e o filho dele na estrada. */
export function innScene({ ragna = true, oleo = 3 } = {}) {
  return [
    say(S.keeper, 'Fecha a porta! Já está escurecendo. Quem é você?', { actor: 'keeper' }),
    say(S.hero, "Vim matar o ZAR'KHAEL. Mas o castelo está fechado."),
    ...(ragna ? [say(S.hero, 'E encontrei a Ragna e o Bo na estrada. Os dois passaram. Estão bem.'),
      say(S.keeper, 'Passaram? …Obrigado. Eu não dormia sem saber disso.', { actor: 'keeper' })] : []),
    say(S.keeper, 'Todo mundo que sobrou está aqui dentro. Os demônios vêm hoje à noite, e a porta não aguenta sozinha.', { actor: 'keeper' }),
    say(S.hero, 'Por que você não foi embora com eles?'),
    say(S.keeper, 'Minha filha, a Elin, está congelada na escadaria. Eu não saio daqui sem ela.', { actor: 'keeper' }),
    say(S.hero, 'Então eu seguro a porta. Do que esses demônios têm medo?'),
    say(S.keeper, oleo > 3 ? 'Fogo. Tem três braseiros na praça. O óleo do Eskil vai ajudar muito. Junta com o meu.'
      : 'Fogo. Tem três braseiros na praça. Toma o óleo que eu tenho. Acende os três.', { actor: 'keeper' }),
    say(S.keeper, 'Quando estiver pronto, volta aqui e tranca a porta. Depois disso ninguém mais entra.', { actor: 'keeper' })
  ];
}
/** A porta é trancada: a noite começa. */
export function nightStartScene() {
  return [
    act('tranca-porta'),
    shot('todos-entram', 3.4, { cam: 'crane', anchor: 'snowcity', from: [-14, 12, 22], to: [-10, 9, 16], lookFrom: [0, 1, -4], lookTo: [0, 1, -4] }, { with: [act('todos-entram')] }),
    say(S.keeper, 'Todo mundo para dentro! Se a porta cair, eles levam a gente!', { actor: 'keeper' }),
    say(S.hero, 'Ela não vai cair.'),
    shot('gruta-abre', 3, { cam: 'look', on: 'cave', off: [-12, 4, -3], at: [0, 2, 0] }, { with: [act('rugido')] }),
    say(S.hero, 'Eles estão saindo da gruta do morro.', { actor: 'plano' })
  ];
}
/** Amanhece e a porta ficou de pé: o plano da invasão. */
export function morningScene() {
  return [
    act('ato3-manha'),
    shot('manha', 4.4, { cam: 'crane', anchor: 'snowcity', from: [-20, 9, 24], to: [-12, 15, 18], lookFrom: [6, 2, -2], lookTo: [10, 4, -4] }, { with: [act('bjorn-sai')] }),
    say(S.keeper, 'Amanheceu. Ninguém foi levado. É a primeira vez em três invernos.', { actor: 'keeper' }),
    say(S.hero, 'Todos eles saíram da gruta do morro. Aonde ela vai dar?'),
    say(S.keeper, 'Era a passagem do carrasco. Sobe por dentro do morro e sai no salão do castelo.', { actor: 'keeper' }),
    say(S.keeper, 'Só que agora está trancada. O ajudante dele fugiu com a chave e congelou ali na frente.', { actor: 'keeper' }),
    say(S.keeper, 'Tem quatro congelados lá. O ajudante usava bengala, era canhoto e levou bagagem.', { actor: 'keeper' }),
    shot('mira-chega', 2.2, { cam: 'two', a: 'hero', b: 'rival', side: -1, dist: 4 }, { with: [act('mira-vila')] }),
    say(S.rival, "Então é por lá. O ZAR'KHAEL perdeu metade dos demônios esta noite. É agora.", { actor: 'rival' }),
    say(S.rival, 'Eu faço barulho na porta da frente para a guarda olhar para mim. Você entra por trás.', { actor: 'rival' }),
    say(S.hero, 'Cuidado. Se ele te tocar…'),
    say(S.rival, 'Eu sei. Vai.', { actor: 'rival' }),
    act('mira-sai')
  ];
}

/* ---------- O castelo ---------- */
/** Sai da passagem, no salão do trono. */
export function hallScene() {
  return [
    shot('salao', 4, { cam: 'look', on: 'hero', off: [3.2, 3.4, -7.5], at: [0, 1.6, 10] }, { with: [act('batida-porta')] }),
    say(S.hero, 'Isso é a Mira na porta da frente. Está funcionando.'),
    say(S.demon, 'Invasor!')
  ];
}
/** A guarda caiu: a voz do Bispo conta o que é o cofre. */
export function hallClearedScene() {
  return [
    say(S.boss, 'Um anjo sem asas no meu salão. Você sabe quantos já tentaram me matar?', { actor: 'sky' }),
    say(S.hero, 'Não. Mas eu sei por que você não morre.'),
    say(S.hero, '(A marca queima quando eu olho para trás do trono. Os anos roubados estão lá.)')
  ];
}
export function vaultScene() {
  return [
    shot('cofre', 2.6, { cam: 'look', on: 'hero', off: [2.4, 4.6, 7.5], at: [0, 1, -12] }, { with: [act('ato3-piscar')] }),
    say(S.hero, 'Meus pés vão para o lado errado… Aqui o tempo anda para trás.'),
    say(S.hero, 'Os três cristais. São os anos da cidade inteira. Se eu quebrar, ele volta a ser mortal.')
  ];
}
export function vaultDoneScene() {
  return [
    say(S.boss, 'O que você fez?! Esses anos são MEUS!', { actor: 'sky' }),
    say(S.hero, 'Agora você pode morrer. Como todo mundo.'),
    act('portal-zarkhael')
  ];
}

/* ---------- ZAR'KHAEL ---------- */
export function zarkhaelIntroScene() {
  return [
    say(S.boss, 'Ajoelha. É mais rápido quando a pessoa ajoelha.'),
    say(S.hero, 'Foi isso que você falou para a cidade?'),
    say(S.boss, 'Eu era o carrasco do rei. Cortei tanta cabeça que aprendi uma coisa: do outro lado não tem nada.'),
    say(S.boss, 'Então pedi à Ganância para nunca morrer. Ela só cobrou os anos dos outros.'),
    say(S.hero, 'Um machado para o rei, uma cidade inteira para você.'),
    say(S.boss, 'E faria com mais dez cidades. Vem. Um anjo deve ter muitos anos para me dar.')
  ];
}
export function zarkhaelDefeatScene() {
  return [
    say(S.boss, 'Está frio… Por que está frio? Eu não sinto frio há três invernos!'),
    act('memoria'),
    say(S.boss, 'Eu ajoelharia todos de novo. Cada um deles. Só para ter mais um dia.'),
    say(S.hero, 'Acabaram os dias. O terceiro selo também.'),
    say(S.boss, 'Não! Não me deixa ir para lá! Eu mandei gente demais para aquele lugar!'),
    act('dimensao-desaba'), wait(1.6)
  ];
}
/** O fim do ato: o gelo derrete de baixo para cima. luvas = a Sunniva mandou as luvas e o herói pôs nas mãos do Arne. */
export function thawScene(luvas = false) {
  return [
    act('ato3-degelo-comeca'),
    shot('degelo', 5, { cam: 'crane', anchor: 'stairs', from: [-24, 14, -30], to: [-5, 3.4, -9], lookFrom: [0, 4, 12], lookTo: [0, 4, 14] }, { with: [act('degelo')] }),
    shot('arne', 3, { cam: 'look', on: 'arne', off: [1.4, 1.5, 2.8], at: [0, 1.1, 0] }, { with: [act('arne-levanta')] }),
    ...(luvas ? [say(S.arne, 'Essas luvas… é o ponto da minha mãe. Ela está viva?', { actor: 'arne' }),
      say(S.hero, 'Está. Na porta de casa, esperando você.')]
      : [say(S.arne, 'Minha mãe… A Sunniva. Ela está viva?', { actor: 'arne' }), say(S.hero, 'Está. Na porta de casa, esperando você.')]),
    act('arne-desce'),
    shot('elin', 3, { cam: 'look', on: 'elin', off: [1.3, 1.3, 2.4], at: [0, .9, 0] }, { with: [act('elin-levanta')] }),
    say(S.elin, 'Pai? Cadê o meu pai?', { actor: 'elin' }),
    say(S.hero, 'Está na estalagem, te esperando. Ele não foi embora sem você.'),
    shot('leif', 3, { cam: 'look', on: 'leif', off: [-1.2, 1.1, 2.1], at: [0, .8, 0] }, { with: [act('heroi-escada'), act('leif-acorda')] }),
    say(S.leif, 'Mira? Você saiu da fila? Corre, ele está vindo!', { actor: 'leif' }),
    say(S.rival, 'Ele não vem mais, Leif. Acabou. Faz três invernos.', { actor: 'rival' }),
    say(S.leif, 'Três…? E esses seus olhos? O que você fez?', { actor: 'leif' }),
    say(S.rival, 'Um trato com a Ganância, para te salvar. Ela mentiu. Quem te salvou foi ele.', { actor: 'rival' }),
    say(S.hero, 'E esse trato ainda vale?'),
    shot('trato', 1.2, { cam: 'look', on: 'leif', off: [-2, 1.9, -5.4], at: [0, 1.1, 0] }),
    say(S.rival, 'Vale enquanto existir o papel. Quem guarda todos é o VÉRAXION, numa torre ao sul daqui.', { actor: 'plano' }),
    act('anjo-escada'),
    say(S.guide, 'O terceiro selo quebrou. O último está com o VÉRAXION.'),
    say(S.hero, 'A marca doeu mais dessa vez. Muito mais.'),
    say(S.guide, '…Descanse um pouco antes de ir.'),
    say(S.hero, 'Não. Falta um. Vamos para a torre.'),
    say(S.rival, 'Vai na frente. Eu levo o Leif para casa e te encontro na estrada.', { actor: 'rival' }),
    act('ato3-escuro'), wait(1.2),
    act('ato-4'), wait(3), act('fecha-cartao')
  ];
}
