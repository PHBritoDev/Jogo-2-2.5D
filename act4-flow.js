/**
 * MOD 207 — Marco 5: Ato IV. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js).
 * Mod 417 — falas reescritas pela BIBLIA.md v2 (Ato IV · A Carta): VÉRAXION guarda as cartas nunca entregues "para ninguém
 * se magoar" e a torre é feita delas; Mira trai o herói pela carta do irmão; a carta da Lira que nunca chegou. A torre saiu
 * de perto de Eldória e fica no fim da Estrada das Cartas (estrada-cartas3d.js), ~1,7 km ao sul de Invernália.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  21 a estrada: 0 os salteadores no Posto da Muda · 1 Mira no Mirante do Correio · 2 a porta da torre
 *  22 a torre: sub = piso (1 a 7); o 5º é a sala de descanso
 *  23 VÉRAXION (dentro do portal do 7º piso)
 *  24 a torre cai; Mira conta o que fez
 * Depois vem o Ato V (passo 25, act5-flow.js).
 */
export const ACT4N = {
  road: 21, tower: 22, boss: 23, after: 24, next: 25,
  bandits: 3, banditHp: 140, enemy4Hp: 190, minibossHp: 560, leaderHp: 640, bossHp: 760, reward: 100, xp: 400, scrollBonus: .2
};
/** Os sete pisos: quantos Enemy4, se há mini-chefe/líder e se é a sala de descanso. */
export const FLOORS = [
  null,
  { foes: 1 }, { foes: 2 }, { foes: 3 }, { foes: 4 }, { rest: true }, { miniboss: true }, { leader: true, foes: 2 }
];
export const SPEAKERS4 = { hero: 'heroi', rival: 'Mira', bandit: 'Salteador de Malas', demon: 'Demônio', miniboss: 'Guardião do 6º Piso', leader: 'Líder dos Guardiões', boss: 'VÉRAXION', greed: 'Ganância (lembrança)' };
const S = SPEAKERS4;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const ask = id => ({ type: 'ask', id });
const wait = dur => ({ type: 'wait', dur });

export function act4Presentation(step, sub = 0) {
  const pages = {
    21: [['ATO IV · A ESTRADA DAS CARTAS', 'Levaram a Lira pela estrada do correio. Pergunte por ela no Posto da Muda'], ['ATO IV · O MIRANTE', 'A Lira foi levada para a torre. Siga a estrada até o Mirante do Correio'], ['ATO IV · A TORRE', 'Desça a estrada até a torre e procure a Lira']][Math.max(0, Math.min(2, sub))],
    22: sub === 5 ? ['ATO IV · 5º PISO', 'Descanse antes dos dois últimos guardiões'] : ['ATO IV · ' + Math.max(1, Math.min(7, sub)) + 'º PISO', sub >= 7 ? 'Vença o líder e os dois guardiões: a sala do VÉRAXION é depois deles' : sub === 6 ? 'Vença o guardião do 6º piso e suba' : 'A Lira passou por aqui. Vença os guardiões e suba'],
    23: ['ATO IV · VÉRAXION', 'Entre no portal e pergunte ao carteiro onde está a Lira'],
    24: ['ATO IV · A TORRE CAIU', 'Fale com a Mira']
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}
export function isAct4Step(step) { return step >= ACT4N.road && step <= ACT4N.after; }
/** Inimigos de um piso: lista de {kind, scale} (o motor luta um por vez). */
export function floorFoes(n) {
  const f = FLOORS[n];
  if (!f || f.rest) return [];
  if (f.miniboss) return [{ kind: 'miniboss' }];
  const list = [];
  for (let i = 0; i < (f.foes || 0); i++) list.push({ kind: 'enemy4' });
  if (f.leader) list.push({ kind: 'leader' });
  return list;
}
export function nextFloor(n) { return n >= 7 ? 7 : n + 1; }
export function scrollMultiplier(owned) { return owned ? 1 + ACT4N.scrollBonus : 1; }
export function afterVeraxion(progress) {
  const p = progress || {}, first = !p.claimed;
  return { coinsGained: first ? ACT4N.reward : 0, xpGained: first ? ACT4N.xp : 0, bishopsDefeated: Math.max(4, Math.floor(Number(p.bishopsDefeated) || 0)) };
}

/* ---------- Falas (Mod 448: N1, conversa de gente) ----------
 * Pesquisa: mentira "para o seu bem" (Lupoli, Levine e Greenberg, 2018): quem recebe se sente sem escolha e não perdoa só
 * porque a intenção era boa. Daí a dona Firmina ("o senhor sabia, não sabia?"). Traição de amigo: pistas antes (o bilhete
 * escondido, "ele presta atenção em tudo", "já faz dias"), um motivo que se entende, e ninguém desculpa na hora.
 * Os guardiões da torre são gente na fila do correio: cada andar deixa isso um pouco mais claro. */
export function banditScene4() {
  return [
    say(S.bandit, 'Olha só, mais uma carta de amor. Já abri quarenta e não tem uma moeda. Esse povo só manda saudade.'),
    say(S.hero, 'Essas malas são dos outros. Vocês viram uma menina de trança passar por aqui com uns Cobradores?'),
    say(S.bandit, 'Vi. Foi pra torre, igual tudo que passa nessa estrada. Lá entra carta, entra gente, e não sai nem uma nem outra.'),
    say(S.hero, 'Então larga a mala dos outros e sai da frente.'),
    say(S.bandit, 'Calma, valente. Essa tua mão acesa deve valer mais que o correio inteiro. Pega ele!')
  ];
}
export function rivalReturnScene() {
  return [
    shot('reencontro', 2.2, { cam: 'look', on: 'rival', off: [1.6, 1.7, 3.2], at: [0, 1.3, 0] }),
    say(S.rival, 'Oi. Você desceu rápido.', { actor: 'rival' }),
    say(S.hero, 'Você saiu da escada chorando, Mira. Eu fiquei preocupado.'),
    say(S.rival, 'Eu sei. Desculpa. Eu precisava andar um pouco. Quando eu paro, eu escuto ele puxando o ar.', { actor: 'rival' }),
    say(S.hero, 'E esse papel que você acabou de guardar?'),
    say(S.rival, 'Isto? Nada. Um bilhete. Coisa de trabalho. Não olha assim, eu sou ladra, eu tô sempre escondendo alguma coisa.', { actor: 'rival' }),
    say(S.hero, 'É a carta do Leif? Você achou?'),
    say(S.rival, 'Ainda não. Mas sei onde ela tá. É no mesmo lugar pra onde levaram a tua irmã. Vem até a beirada, de lá dá pra ver.', { actor: 'rival' })
  ];
}
export function towerViewScene() {
  return [
    shot('torre', 5.5, { cam: 'crane', anchor: 'tower', from: [-18, 6, 46], to: [-10, 26, 34], lookFrom: [0, 10, 0], lookTo: [0, 50, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO IV', title: 'A Torre de VÉRAXION' }), act('som-descoberta')] }),
    say(S.hero, 'Aquilo não é pedra. Aquela torre é de papel?', { actor: 'plano' }),
    say(S.rival, 'É carta. Maço em cima de maço. Cada uma é de alguém que ficou olhando a estrada e achou que tinha sido esquecido.', { actor: 'rival' }),
    say(S.hero, 'E quem juntou tudo isso? É o tal Guardião das Promessas, que o vigia falou?'),
    say(S.rival, 'O VÉRAXION. Ele era o carteiro daqui, o chefe dos carteiros. Faz trinta anos que não sai uma carta dessa serra.', { actor: 'rival' }),
    say(S.rival, 'Muita gente subiu lá pra reclamar a sua. Eu fico nesse mirante faz dois dias e não vi ninguém descer.', { actor: 'rival' }),
    say(S.rival, 'Toma, leva isto. É um pergaminho que eu raspei de um contrato da Ganância. Passa na espada, ela corta melhor.', { actor: 'rival' }),
    ask('pergaminho'),
    say(S.hero, 'Obrigado. Você não vem?'),
    say(S.rival, 'Eu… não. Eu fico por perto. Lá em cima, fala pouco, tá? Ele presta atenção em tudo. E se achar a carta do Leif, traz pra mim?', { actor: 'rival' }),
    say(S.hero, 'Trago. Claro que eu trago.'),
    say(S.rival, 'Não fala assim comigo. …Vai, antes que escureça.', { actor: 'rival' }),
    act('misteriosa-parte4')
  ];
}
export function floorIntroScene(n) {
  const L = {
    1: [say(S.demon, 'A fila é lá atrás.'), say(S.hero, 'Que fila? Não tem ninguém aqui.'),
      say(S.demon, 'Tem, sim. Trinta anos de fila. Eu tô esperando desde o começo, e ninguém vai passar na minha frente.')],
    2: [say(S.demon, 'A mala 1.204 é minha! Eu assinei por ela. Eu não posso voltar pra casa sem entregar a mala.'),
      say(S.hero, 'Calma. Eu não peguei mala nenhuma.'), say(S.demon, 'É o que todo mundo fala.')],
    3: [say(S.demon, 'Dez mil novecentos e cinquenta e dois. Dez mil novecentos e… Você falou comigo? Você me fez perder a conta!'),
      say(S.hero, 'Conta de quê?'), say(S.demon, 'Dos dias! Agora eu vou ter que começar do um!')],
    4: [say(S.demon, 'Fica com a gente. Lá fora você ia abrir a carta, ia ler, e ia doer. Aqui ninguém lê nada. É mais fácil.'),
      say(S.hero, 'Eu prefiro ler.'), say(S.demon, 'No começo todo mundo preferia.')],
    5: [say(S.hero, 'Cama arrumada, água morna, um copo do lado. Quem arruma um quarto assim pra gente que ele mesmo prendeu?'),
      say(S.hero, 'Só cinco minutos. Da última vez que eu dormi na casa dos outros, acordei acorrentado.')],
    6: [say(S.miniboss, 'Eu tomava conta do Posto da Muda. Trocava os cavalos, fazia café pros estafetas. Aí ele falou: sobe, que eu te deixo ler a tua carta.'),
      say(S.hero, 'E deixou?'),
      say(S.miniboss, 'Faz trinta anos que ele fala "amanhã". Mas se eu cuidar direitinho da porta, amanhã ele deixa. Então você não passa.')],
    7: [say(S.leader, 'Daqui pra dentro só tem carta que machuca. Eu já fiz esse favor pra muita gente: mandei todo mundo de volta pra casa.'),
      say(S.hero, 'Não mandou. Eu vim pela estrada inteira e não cruzei com ninguém voltando.'),
      say(S.leader, 'Não? Ninguém mesmo? Então pra onde é que eles… Não. Não. Volta pra fila, moço. Por favor, volta pra fila.')]
  };
  return (L[n] || []).slice();
}
export function floorClearScene(n) {
  const L = {
    1: [act('escada'), say(S.hero, 'Esse aí nem queria me machucar. Ele só tava guardando o lugar dele. Que lugar é esse?')],
    2: [say(S.demon, 'Moço… na légua nove tem um banco. Fala pra ela que o Joaquim escreveu. Eu escrevi. Só não me deixaram voltar.'),
      say(S.hero, 'Joaquim? É o nome que tá no livro da muda. O que um estafeta tá fazendo dentro de um bicho desses?'), act('escada')],
    3: [say(S.hero, 'A parede tá toda riscada. São dias. Vão ficando tortos, param ali no canto, e depois começam de novo, do um.'), act('escada')],
    4: [say(S.hero, 'Minha perna não me obedece mais. E eu não paro de pensar no Joaquim. Se ele era gente, os outros também são.'), act('escada')],
    6: [say(S.miniboss, 'Moço… a minha carta tá na gaveta de baixo. Tem uma fita azul. Se um dia abrirem, alguém lê pra mim? Em voz alta?'),
      say(S.hero, 'Eu leio. Eu prometo. Como é o seu nome?'), say(S.miniboss, 'O meu… Que coisa. Tava aqui agora mesmo.'), act('queimar4'), wait(1.8),
      say(S.hero, 'Trinta anos cuidando da porta dele, e nem o nome deixaram com esse homem. Chega. Falta um andar.'), act('escada')]
  };
  return (L[n] || []).slice();
}
export function restScene() {
  return [act('descansar'), wait(2.2), act('piscar4'), wait(1.4),
    say(S.hero, 'Sonhei com o sino de Eldória. A Lira contava as badaladas e errava de propósito, só pra eu corrigir.'),
    say(S.hero, 'Levanta. Ela passou por essa escada com doze anos e sem espada nenhuma.'), act('escada')];
}
export function leaderDefeatScene() {
  return [
    say(S.leader, 'Eu também vim buscar uma carta. Era do meu… era da minha… Eu não lembro mais quem me escrevia. Que vergonha.'),
    say(S.hero, 'Não é vergonha. Fizeram isso com você.'),
    act('queimar4'), wait(1.4),
    say(S.hero, 'A torre inteira era gente que só queria uma carta. O que você fez com eles?'),
    shot('voz-da-torre', 2, { cam: 'look', on: 'portal', off: [5.5, .9, 8], at: [0, 3.6, 0] }),
    say(S.boss, 'O mesmo que fiz com as cartas. Eles iam ler e iam sofrer, então eu guardei. Aqui ninguém chora, menino. Repare no silêncio.', { actor: 'plano' }),
    say(S.hero, 'Isso não é gente em paz. É gente que esqueceu o próprio nome.'),
    say(S.boss, 'Você fala igual à sua irmã. Entre. Faz dias que eu te espero. Tem uma carta aqui que fala de você, e não é dela.', { actor: 'plano' }),
    shot('portal-torre', 2.6, { cam: 'look', on: 'portal', off: [3, 2.4, 6], at: [0, 2.2, 0] }, { with: [act('portal-torre')] }),
    say(S.hero, 'Faz dias? Quem avisou ele? Eu só falei disso com… Não. Não pode ser.')
  ];
}
export function veraxionIntroScene() {
  return [
    say(S.boss, 'Entre, e desculpe a bagunça. Chega correspondência todo dia. Você é o irmão da menina de trança, não é?'),
    say(S.hero, 'Cadê ela?'),
    say(S.boss, 'Já seguiu viagem. Ficou quatro dias sentada naquela cadeira, escrevendo. Pediu que eu te mandasse uma carta. Eu disse que mandava.'),
    say(S.hero, 'E mandou?'),
    say(S.boss, 'Não. A letra dela tremia. Eu conheço carta que machuca, nem preciso abrir. Pus lacre de ouro, para nunca te machucar.'),
    say(S.hero, 'Essa carta era minha! Quem é você pra escolher o que eu aguento?'),
    say(S.boss, 'Alguém que já viu muita mãe ler carta em pé, no portão. Eu sei como termina. Por isso você fica aqui comigo.')
  ];
}
export function veraxionDefeatScene() {
  return [
    say(S.boss, 'Pronto. Agora vai sair tudo. Amanhã essa serra inteira vai chorar, menino.'),
    say(S.hero, 'Vai. Mas vai saber também. Por que o senhor começou com isso?'),
    say(S.boss, 'Foi na peste. Eu era o carteiro-mor do sul. A dona Firmina me esperava no portão todo dia. E um dia veio a carta do filho dela.'),
    say(S.boss, 'Quem tinha escrito era o coveiro. Ela sorriu para mim, e eu disse: hoje não veio nada. Ela disse: então amanhã.'),
    say(S.boss, 'Depois eu guardei a do vizinho. Depois a da rua. Depois todas, porque carta boa também dá saudade.'),
    shot('lembranca', 2.2, { cam: 'look', on: 'enemy', off: [0, 2.6, 5], at: [0, 2, 0] }, { with: [act('lembranca')] }),
    say(S.greed, 'Quer que ninguém mais chore? Me dá tudo o que você carrega. E você guarda pra sempre.'),
    say(S.boss, 'E eu aceitei. Eu jurava que era carinho.'),
    act('fim-lembranca'),
    say(S.hero, 'E a dona Firmina?'),
    say(S.boss, 'Esperou dezenove anos. No último dia segurou a minha mão e perguntou: "o senhor sabia, não sabia?" Ela tinha passado a vida naquele portão.'),
    say(S.hero, 'A minha irmã. Pra onde levaram ela?'),
    say(S.boss, 'Para o deserto, onde a Ganância guarda o que não devolve. Só se chega lá pela porta do leste, dentro do Coliseu.'),
    say(S.boss, 'E já que você prefere saber, saiba de tudo. Um dia chegou uma carta que não era de gente. Veio do céu, para o seu anjo.'),
    say(S.boss, 'Uma linha só: "traga-o de volta". Ele não te salvou, menino. Ele te buscou.'),
    say(S.hero, 'Me buscou pra quê? Quem mandou?'),
    say(S.boss, 'Não tinha assinatura. Em toda a minha vida de correio, foi a única carta que me deu medo.'),
    say(S.boss, 'Vá. Abra as janelas lá em cima por mim. E deixa as cartas chegarem.'),
    act('dimensao-desaba4'), act('correr-mao'), wait(2.4)
  ];
}
export function towerFallScene() {
  return [
    shot('torre-cai', 5.5, { cam: 'crane', anchor: 'tower', from: [-30, 10, 60], to: [-26, 14, 56], lookFrom: [0, 30, 0], lookTo: [0, 6, 0] }, { with: [act('torre-cai')] }),
    shot('cartas-voltam', 3.6, { cam: 'crane', anchor: 'tower', from: [-26, 12, 58], to: [-18, 7, 50], lookFrom: [0, 10, 0], lookTo: [4, 30, 0] }),
    say(S.hero, 'Olha isso. Tão indo embora, milhares delas. Parece que cada uma sabe o caminho de casa.', { actor: 'plano' }),
    say(S.hero, 'E esta aqui é minha. A letra redonda da Lira. O lacre de ouro abriu sozinho.'),
    say(S.hero, '"Irmão. Aqui me deram papel. Eles falam que você morreu. Eu vi uma coisa ruim naquela noite, mas não vou escrever, porque escrito vira verdade."'),
    say(S.hero, '"Eu tô comendo direito, não fica bravo. Ganhei um casaco. E guardei a metade maior do pão. Já tá dura, mas é sua."'),
    say(S.hero, '"Você falou que já voltava. Eu tô esperando. Lira."'),
    say(S.hero, 'Eu tô indo, Lira. Eu demorei, mas eu tô indo.')
  ];
}
export function rivalRevealScene() {
  return [
    act('misteriosa-volta'),
    say(S.rival, 'Achei a dele. No meio de todas essas, ela caiu quase no meu pé. Acredita?', { actor: 'rival' }),
    say(S.hero, 'Ele tava me esperando, Mira. Sabia da Lira, sabia o dia em que eu chegava. Só uma pessoa sabia disso tudo.'),
    say(S.rival, 'Fui eu. Eu mandei um bilhete pra ele contando quem você era e quando vinha. Em troca, ele me dava a carta do Leif.', { actor: 'rival' }),
    say(S.hero, 'Eu quase morri lá em cima.'),
    say(S.rival, 'Eu sei. Eu fiquei aqui embaixo contando os andares pela luz das janelas. Ele disse que ia só conversar com você. Eu quis acreditar.', { actor: 'rival' }),
    say(S.hero, 'E o que o Leif escreveu?'),
    say(S.rival, 'Que ele ia embora depois da festa, com os músicos. Ficou sem jeito de me contar. Aí inventou que faltava mel, pra eu sair de casa e ele pôr a carta no correio.', { actor: 'rival' }),
    say(S.rival, 'Cem anos achando que eu perdi ele por causa de um pote de mel. E foi o mel que me tirou daquela escada.', { actor: 'rival' }),
    say(S.rival, 'No fim ele fala: "não fica me esperando, Mira, vai fazer as tuas coisas". Eu esperei a vida inteira, né?', { actor: 'rival' }),
    say(S.hero, 'Eu sinto muito pelo Leif. De verdade. Mas eu não consigo fingir que você não fez isso.'),
    say(S.rival, 'Nem eu quero que você finja. Só escuta: no Coliseu eles prometem devolver o que a pessoa perdeu. Não assina nada lá.', { actor: 'rival' }),
    say(S.hero, 'A porta do leste fica lá dentro. Foi por ela que levaram a Lira. Você conhece outro jeito de passar?'),
    say(S.rival, 'Não. Mas eu conheço o livro deles, e sou boa em tirar página. Deixa eu consertar isso. Não precisa confiar em mim.', { actor: 'rival' }),
    act('escuro4'), wait(1.2), act('ato-5'), wait(3.4), act('fecha-cartao')
  ];
}
