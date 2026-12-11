/**
 * MOD 206 — Marco 4: Ato III. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js).
 * Mod 422 — reescrito pela BIBLIA.md v2 (Ato III · O Gelo). ZAR'KHAEL, a Foice, era Halvard, o vigia do sol de Invernália:
 * na festa da volta do sol viu a peste subindo a estrada do sul e não deixou o dia chegar. O povo está ajoelhado na
 * Escada do Sol há cem anos. Pergunta: "Quem me trouxe de volta?" (o Aethraziel: "Fui eu.") · Perda: Leif, o irmão da
 * Mira, descongela e envelhece cem anos em segundos · Memória: "Você sempre volta." (o molde da Lira no gelo do trono).
 * Lugares, props e falas da estrada estão em gelo3d.js; a vila, a estalagem e as áreas internas em snow3d.js.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  15 o caminho: 0 até a Mestra do dojo · 1 até a Escada do Sol · 2 o trono (o molde da Lira) · 3 descer à Invernália Baixa
 *  16 a Baixa: 0 a Sunniva · 1 o pescador (o sino das nove) · 2 a estalagem · 3 o estalajadeiro · 4 o quarto
 *  17 a armadilha: 0 o porão (3 Demônios da Foice) · 1 subir a escada · 2 levam o povo pra escada (4) · 3 seguir o Anjo
 *  18 a gruta: 0 entrar · 1 o fundo (o portal) · 2 a noite dobrada (o Capataz + 2) · 3 o portal de ZAR'KHAEL
 *  19 ZAR'KHAEL: 0 a luta · 1 o amanhecer na Escada do Sol
 * Depois vem o Ato IV (passo 21): a Mira desce para o sul atrás da carta do irmão.
 */
export const ACT3N = {
  road: 15, city: 16, trap: 17, cave: 18, boss: 19, next: 21,
  cellarFoes: 3, raidFoes: 4, dimFoes: 2,
  enemy3Hp: 170, minibossHp: 520, angelHp: 360, bossHp: 640, reward: 80, xp: 320
};
export const SPEAKERS3 = {
  hero: 'heroi', guide: 'Aethraziel', seller: 'Eskil', fisher: 'Haldor', villager: 'Sunniva', keeper: 'Bjørn',
  demon: 'Demônio da Foice', miniboss: 'Capataz do Gelo', boss: "ZAR'KHAEL", greed: 'Ganância', rival: 'Mira', leif: 'Leif', arne: 'Arne', crowd: 'Homem da escada'
};
import { SNOW_CITY } from './snow3d.js';
const S = SPEAKERS3;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const ask = id => ({ type: 'ask', id });
const wait = dur => ({ type: 'wait', dur });

export function act3Presentation(step, sub = 0, city = 'Invernália') {
  const C = city.toUpperCase();
  const pages = {
    15: [['ATO III · O CAMINHO DAS PÉTALAS', 'Contorne o vulcão pelo norte e procure a Mestra no dojo das cerejeiras'], ['ATO III · O GELO', 'Atravesse o pinhal e o lago. Suba até a Escada do Sol de ' + city],
      ['ATO III · A ESCADA DO SOL', 'Suba ao salão do trono, onde a Lira esteve'], ['ATO III · ' + C + ' BAIXA', 'Desça à vila ao pé da cidadela']][Math.max(0, Math.min(3, sub))],
    16: [['ATO III · ' + C + ' BAIXA', 'Fale com a velha que tricota na porta de casa'], ['ATO III · ' + C + ' BAIXA', 'O pescador do lago viu o Anjo'],
      ['ATO III · O SINO DAS NOVE', 'Durma na estalagem antes de subir o morro'], ['ATO III · A ESTALAGEM', 'Fale com o estalajadeiro'], ['ATO III · A ESTALAGEM', 'Suba para o quarto e descanse']][Math.max(0, Math.min(4, sub))],
    17: [['ATO III · O PORÃO', 'Liberte-se'], ['ATO III · O PORÃO', 'Suba a escada e saia da estalagem'],
      ['ATO III · A VILA', 'Estão levando o povo da Baixa para a escada'], ['ATO III · O ANJO VOLTOU', 'Siga o Anjo até a gruta do morro']][Math.max(0, Math.min(3, sub))],
    18: [['ATO III · A GRUTA DO MORRO', 'Entre na gruta'], ['ATO III · A GRUTA DO MORRO', 'Vá até o fundo da gruta'],
      ['ATO III · A NOITE DOBRADA', 'Entre no portal'], ["ATO III · ZAR'KHAEL", "Atravesse o portal de ZAR'KHAEL"]][Math.max(0, Math.min(3, sub))],
    19: sub >= 1 ? ['ATO III · O AMANHECER', 'O sol volta à Escada'] : ["ATO III · ZAR'KHAEL", "Enfrente ZAR'KHAEL, a Foice"]
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}
export function isAct3Step(step) { return step >= ACT3N.road && step <= ACT3N.boss; }

/** Compra do casaco: só com moedas suficientes e uma vez. */
export function buyCoat(coins, owned, price) {
  if (owned) return { ok: false, coins, owned, reason: 'owned' };
  if (coins < price) return { ok: false, coins, owned, reason: 'coins' };
  return { ok: true, coins: coins - price, owned: true };
}
/** Vitória sobre ZAR'KHAEL: recompensa única. */
export function afterZarkhael(progress) {
  const p = progress || {}, first = !p.claimed;
  return { coinsGained: first ? ACT3N.reward : 0, xpGained: first ? ACT3N.xp : 0, bishopsDefeated: Math.max(3, Math.floor(Number(p.bishopsDefeated) || 0)) };
}

/* ---------- O casaco (Eskil vende a lã da avó, a Sunniva) ---------- */
export function coatOfferScene() {
  return [
    shot('vendedor', 2, { cam: 'two', a: 'hero', b: 'seller', side: 1, dist: 3.6 }),
    say(S.seller, 'Ei! Pra Invernália com essa roupa? Lá em cima é noite e inverno ao mesmo tempo.', { actor: 'seller' }),
    say(S.hero, 'Vou subir até a cidadela.'),
    say(S.seller, 'Sem casaco? Já vi gente morrer de frio de casaco e tudo.', { actor: 'seller' }),
    say(S.seller, 'Semana passada desceram uns Cobradores e compraram um casaco pequeno. Pra uma menina de trança. Ela não disse nada. Só olhou pro sul.', { actor: 'seller' }),
    say(S.hero, 'Pra que lado eles foram?'),
    say(S.seller, 'Pra cima. Pra escada. A lã é da minha avó, a Sunniva. Ela tricota desde a noite da festa. Vinte e cinco moedas.', { actor: 'seller' }),
    ask('casaco')
  ];
}
export function coatAcceptScene() {
  return [
    act('dar-casaco'),
    say(S.seller, 'A vó vai gostar de saber que foi pra alguém que sobe.', { actor: 'seller' }),
    say(S.seller, 'Abre a mochila, nos equipamentos, e veste. Lá em cima não dá tempo.', { actor: 'seller' })
  ];
}
export function coatRefuseScene() { return [say(S.seller, 'Lá em cima o frio não pergunta se você tem moeda.', { actor: 'seller' })]; }
export function coatNoMoneyScene() { return [say(S.seller, 'Vinte e cinco. A lã é da vó, eu não faço desconto.', { actor: 'seller' })]; }
export const COLD_LINE = 'Esse frio corta… recebi vários efeitos ruins. Será que volto e compro o casaco do Eskil?';

/* ---------- A Escada do Sol ---------- */
export function stairsScene() {
  return [
    shot('escada-do-sol', 6.5, { cam: 'crane', anchor: 'stairs', from: [-26, 10, -34], to: [-12, 22, -16], lookFrom: [0, 4, 10], lookTo: [0, 8, 26] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO III', title: 'A Escada do Sol' }), act('som-descoberta')] }),
    act('heroi-escada'),
    say(S.hero, 'Estão todos de joelhos. Virados escada abaixo.'),
    say(S.rival, 'Pro vale. Depois de dois meses de escuro, o sol volta por ali.', { actor: 'rival' }),
    shot('leif', 3.2, { cam: 'look', on: 'leif', off: [-1.2, 1.05, 2.1], at: [0, .8, 0] }),
    say(S.rival, 'Esse é o Leif. Ele ia tocar a trompa quando o raio batesse no primeiro degrau.', { actor: 'rival' }),
    say(S.rival, 'Olha a boca dele. Ainda está pegando ar.', { actor: 'rival' }),
    say(S.hero, 'Eles estão vivos?'),
    say(S.rival, 'Estão na noite mais feliz da vida deles. Faz cem anos.', { actor: 'rival' }),
    say(S.rival, 'Sobe. No trono tem uma coisa que você precisa ver. Eu fico com ele.', { actor: 'rival' })
  ];
}

/* ---------- A Invernália Baixa ---------- */
export function snowArrivalScene() {
  return [
    shot('cidade-neve', 6.5, { cam: 'crane', anchor: 'snowcity', from: [-40, 34, 46], to: [-22, 15, 26], lookFrom: [12, 0, -12], lookTo: [4, 2, -4] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO III', title: SNOW_CITY.name + ' Baixa' }), act('som-descoberta'), act('neve-forte')] })
  ];
}
/** O pescador Haldor: viu o Anjo; o sino das nove manda todo mundo entrar. */
export function fisherScene() {
  return [
    say(S.fisher, 'Peixe não sabe que é noite. Morde igual.', { actor: 'fisher' }),
    say(S.hero, 'Você viu um homem de asas por aqui?'),
    say(S.fisher, 'Vi. Desceu da cidadela feito coruja, sem barulho. Foi pro morro leste, pra boca da gruta. Não voltou.', { actor: 'fisher' }),
    say(S.fisher, 'Aqui a gente conta o dia pelo sino das horas. Quando bate nove, todo mundo entra.', { actor: 'fisher' }),
    shot('todos-entram', 4.2, { cam: 'crane', anchor: 'snowcity', from: [-14, 12, 22], to: [-10, 9, 16], lookFrom: [0, 1, -4], lookTo: [0, 1, -4] }, { with: [act('todos-entram'), act('ato3-anoitecer')] }),
    say(S.fisher, 'Nove. Vai dormir, forasteiro. No Bjørn, na estalagem. E fecha a porta por dentro.', { actor: 'fisher' })
  ];
}
/** Compatibilidade: o antigo "villagerScene" agora é o sino das nove sem o pescador (usado só se o save pular a Sunniva). */
export function villagerScene() {
  return [
    shot('todos-entram', 4.2, { cam: 'crane', anchor: 'snowcity', from: [-14, 12, 22], to: [-10, 9, 16], lookFrom: [0, 1, -4], lookTo: [0, 1, -4] }, { with: [act('todos-entram'), act('ato3-anoitecer')] }),
    say(S.hero, 'O sino das nove. Todo mundo entrou ao mesmo tempo.')
  ];
}
export function innScene() {
  return [
    say(S.hero, 'Quanto pela noite?'),
    say(S.keeper, 'Aqui é tudo noite. Duas moedas o quarto.', { actor: 'keeper' }),
    say(S.keeper, 'Essa mão aí… queimou no frio?', { actor: 'keeper' }),
    say(S.hero, 'Algo assim.'),
    say(S.keeper, 'Sobe. Segunda porta. A cama é boa.', { actor: 'keeper' })
  ];
}
export function bedScene() {
  return [
    say(S.hero, 'Oito quilômetros de neve.'),
    say(S.hero, 'Só um pouco.'),
    act('dormir'), wait(1.6)
  ];
}
export function cellarScene() {
  return [
    act('acordar-preso'), wait(1.4),
    say(S.hero, 'Correntes. No porão.'),
    shot('porao', 2.4, { cam: 'look', on: 'keeper', off: [2.6, 1.8, 3.4], at: [0, 1.2, 0] }, { with: [act('olhar-correntes')] }),
    say(S.keeper, 'Desculpa. Desculpa. A minha Elin está no degrau de baixo da escada. Desde os doze anos.', { actor: 'keeper' }),
    say(S.keeper, 'Eles prometeram derreter o degrau dela se eu entregasse o homem da mão acesa.', { actor: 'keeper' }),
    say(S.demon, 'Prometemos. E vamos. Igual ao Gero: ela acorda, você está velho, ela te chama de "senhor".'),
    say(S.keeper, 'Não… não foi isso que…', { actor: 'keeper' }),
    act('derrubar-estalajadeiro'), wait(1.1),
    say(S.demon, 'O vigia quer essa mão na escada, ajoelhada com o resto. Lá em cima ninguém sofre. Ninguém vai embora.'),
    say(S.hero, 'Ninguém vive também.'),
    act('romper-correntes')
  ];
}
export function cellarDefeatScene() {
  return [
    say(S.demon, 'Para… para. O vigia não é ruim. Ele só não quer que amanheça.'),
    say(S.hero, 'Por quê?'),
    say(S.demon, 'Porque com o dia vinha a peste. Ele viu da torre: as carroças de bandeira preta, subindo a estrada do sul.'),
    say(S.demon, 'Ele preferiu a noite. Com todo mundo feliz nela.'),
    say(S.hero, 'E a menina do trono?'),
    say(S.demon, 'Repassada. Desceu pro sul, pela estrada do correio. Mais que isso eu não—'),
    shot('eliminar3', 2.6, { cam: 'look', on: 'enemy', off: [2.4, 1.6, 3], at: [0, 1, 0] }, { with: [act('eliminar3')] }),
    say(S.keeper, 'Vai. Eu fico. Se a Elin acordar, eu quero estar perto.', { actor: 'keeper' })
  ];
}
export function raidScene() {
  return [
    shot('cidade-em-chamas', 3.4, { cam: 'crane', anchor: 'snowcity', from: [-16, 14, 20], to: [-9, 7, 13], lookFrom: [0, 1, -2], lookTo: [0, 1, -2] }, { with: [act('cidade-em-chamas')] }),
    say(S.hero, 'Estão arrastando o povo da Baixa pra escada.'),
    say(S.demon, 'Quem esconde a mão acesa, ajoelha. Ordem do vigia.'),
    act('surgir-quatro')
  ];
}
/** Depois da luta na vila: o Aethraziel volta da gruta. */
export function angelReturnScene() {
  return [
    shot('anjo-volta', 2.6, { cam: 'look', on: 'hero', off: [3.6, 2.4, 4.4], at: [0, 1.2, 0] }, { with: [act('anjo-chega')] }),
    say(S.guide, 'Desculpa a demora. A gruta é funda.'),
    act('anjo-cura'),
    say(S.hero, 'Lá na muralha você disse "fui eu". Só isso.'),
    say(S.guide, 'É o que eu posso dizer agora.'),
    say(S.guide, 'A gruta desce por dentro da montanha até a torre do vigia. Ele está lá em cima, olhando pro sul. Vem.')
  ];
}
/** Compatibilidade com testes e saves antigos: a cena da guilhotina saiu; o nome aponta para a volta do Anjo. */
export const guillotineScene = angelReturnScene;
export function caveArrivalScene() {
  return [
    say(S.guide, 'É aqui. O caminho do ajudante do vigia.'),
    say(S.hero, 'Como você achou?'),
    say(S.guide, 'Segui o frio. O gelo de Invernália sai daqui de dentro, como água de uma fonte.'),
    say(S.hero, 'Ele está aí?'),
    say(S.guide, 'Ele está na noite inteira. Aqui dentro ela fica mais fina.')
  ];
}
export function caveEndScene() {
  return [
    say(S.hero, 'Acabou o túnel. Não tem escada nenhuma.'),
    say(S.guide, 'Olha pra trás.'),
    shot('portal-atras', 2.6, { cam: 'look', on: 'portal', off: [3, 2.6, 7], at: [0, 2.5, 0] }, { with: [act('portal-atras')] }),
    say(S.hero, 'Um portal? A gente veio por aí.'),
    say(S.guide, 'É a noite dobrada. O que era em cima vira embaixo. Lá dentro, faz o contrário do que o corpo pede.'),
    say(S.hero, 'Você vem?'),
    say(S.guide, 'Ele me conhece. Se eu entrar, ele fecha. Vai. Eu te espero na escada.'),
    act('anjo-some')
  ];
}
export function distortedScene() {
  return [
    act('ato3-piscar'), wait(1.2),
    say(S.hero, 'Tudo ao contrário. A frente puxa pra trás.'),
    shot('guardiao', 2.2, { cam: 'look', on: 'enemy', off: [2, 2.2, 4.6], at: [0, 2, 0] }, { with: [act('ato3-surgir-guardiao')] }),
    say(S.miniboss, 'Cem anos subindo bloco de gelo. Cem anos. E agora vem um de mão acesa derreter tudo.'),
    say(S.miniboss, 'Se a noite acabar, eu volto a ser só um homem com frio. Não.'),
    say(S.hero, 'Você já é.')
  ];
}
export function distortedDefeatScene() {
  return [
    say(S.miniboss, 'Ele vai me congelar por ter perdido.'),
    say(S.hero, 'Quem é ele de verdade?'),
    say(S.miniboss, 'Halvard. O vigia. Ele chorava quando o sol voltava. Todo ano, na frente de todo mundo, lá do alto da torre.'),
    say(S.boss, 'Falou demais.', { actor: 'sky' }),
    act('queimar'), wait(1.8),
    say(S.hero, 'Era um dos teus.'),
    say(S.boss, 'Agora ele não sente mais frio. É o que eu dou a todos. Sobe, menino.', { actor: 'sky' }),
    act('portal-zarkhael')
  ];
}
export function zarkhaelIntroScene() {
  return [
    say(S.boss, 'Você subiu a minha escada. Viu os rostos.'),
    say(S.boss, 'Ninguém lá chorou em cem anos. Ninguém enterrou um filho. A peste ficou na estrada, esperando um dia que eu não deixei chegar.'),
    say(S.hero, 'Você não deixou nada chegar.'),
    say(S.boss, 'E você? Alguém também não te deixou ir. Quem te trouxe de volta sabia o que estava guardando?')
  ];
}
export function zarkhaelDefeatScene() {
  return [
    say(S.boss, 'Era a noite mais feliz… O sol ia voltar. A minha Ragnhild segurava a minha mão. O garoto da trompa enchia o peito de ar.'),
    say(S.boss, 'E eu vi as carroças. As bandeiras pretas. Na estrada do sul.'),
    say(S.hero, 'O dia era deles. Mesmo com a peste.'),
    say(S.boss, 'A menina de trança… eu repassei ao sul. Pelo correio. Para o Guardião das Promessas.'),
    say(S.boss, 'Vira o espelho, menino. Eu nunca tive coragem.'),
    act('dimensao-desaba'), wait(1.2)
  ];
}
/** O fim do ato: o primeiro raio em cem anos. luvas = a Sunniva mandou as luvas e o herói pôs nas mãos do Arne. */
export function dawnScene(luvas = false) {
  return [
    act('amanhecer'),
    shot('espelho', 4.2, { cam: 'look', on: 'mirror', off: [12, 6, -24], at: [0, 0, 0] }, { with: [act('virar-espelho')] }),
    shot('primeiro-raio', 5, { cam: 'crane', anchor: 'stairs', from: [-24, 14, -30], to: [-10, 9, -14], lookFrom: [0, 4, 12], lookTo: [0, 3, 6] }, { with: [act('degelo')] }),
    say(S.crowd, 'O sol! O sol voltou!'),
    shot('arne', 3, { cam: 'look', on: 'arne', off: [1.4, 1.5, 2.8], at: [0, 1.1, 0] }, { with: [act('arne-levanta')] }),
    ...(luvas ? [say(S.arne, 'Luvas… quem tricotou isso? Isso é ponto da minha mulher.', { actor: 'arne' }),
      say(S.hero, 'É ponto da tua filha. A Sunniva. Ela tem cento e três anos. Está lá embaixo, na Baixa, esperando.'),
      say(S.arne, 'A Sunniva tem três anos…', { actor: 'arne' }), say(S.arne, '…Ela fez luva pra mim.', { actor: 'arne' })]
      : [say(S.arne, 'Que frio nas mãos… Cadê a minha mulher? Cadê a Sunniva?', { actor: 'arne' }),
        say(S.hero, 'Lá embaixo. Na Baixa. A tua filha tem cento e três anos. Ela te espera.')]),
    act('arne-desce'),
    shot('leif', 3.4, { cam: 'look', on: 'leif', off: [-1.2, 1.1, 2.1], at: [0, .8, 0] }, { with: [act('heroi-escada'), act('leif-envelhece')] }),
    say(S.rival, 'Leif!', { actor: 'rival' }),
    say(S.leif, 'Mira…? Você está igual.', { actor: 'leif' }),
    say(S.rival, 'Eu fiz um contrato com a Ganância. Pra não envelhecer enquanto esperava. Eu achei que os anos iam ficar guardados.', { actor: 'rival' }),
    say(S.leif, 'Ficaram. Comigo.', { actor: 'leif' }),
    say(S.leif, 'Tudo bem. Eu ia ficar velho de qualquer jeito.', { actor: 'leif' }),
    say(S.leif, 'Você recebeu a minha carta?', { actor: 'leif' }),
    say(S.rival, 'Que carta?', { actor: 'rival' }),
    shot('leif-parte', 3.2, { cam: 'look', on: 'leif', off: [-1.6, 1.5, 2.6], at: [0, .9, 0] }, { with: [act('leif-parte')] }),
    say(S.rival, 'Ele escreveu na noite da festa. Eu nunca recebi.', { actor: 'rival' }),
    say(S.rival, 'Ela está em algum lugar do sul. Eu vou achar.', { actor: 'rival' }),
    act('mira-parte'),
    shot('petala', 3, { cam: 'look', on: 'hero', off: [.8, 1.7, 1.6], at: [0, 1.2, .2] }, { with: [act('petala-cai')] }),
    say(S.hero, '(O galho da Mestra. A primeira coisa que caiu em Invernália em cem anos.)'),
    act('anjo-escada'),
    say(S.guide, 'Eu disse que te esperava na escada.'),
    say(S.hero, 'A Lira foi pro sul. Pelo correio. Pra um tal Guardião das Promessas.'),
    say(S.guide, 'Então a gente desce a estrada das cartas.'),
    act('ato3-escuro'), wait(1.4),
    act('ato-4'), wait(3.4), act('fecha-cartao')
  ];
}
