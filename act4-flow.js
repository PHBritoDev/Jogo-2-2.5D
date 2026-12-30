/**
 * Ato IV · A TORRE (Mod 507, BIBLIA.md v3). Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js).
 *
 * VÉRAXION era o juiz que escrevia as leis e vendia sentença. Ninguém mais acreditava nele, e ele pediu à Ganância que toda
 * palavra dele valesse. O preço: guardar na torre o contrato de cada pessoa vendida. Dentro da torre, o que ele fala vira lei.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  21 a estrada: 0 o Posto da Muda · 1 a Mira no mirante · 2 a porta da torre
 *  22 a torre: sub = piso (1 a 7). Cada piso é uma prova diferente (provas-torre.js); o 5º é o arquivo, de descanso
 *  23 VÉRAXION (dentro do portal do 7º piso)
 *  24 a torre cai; o anjo responde pelo que escondeu
 * Depois vem o Ato V (passo 25, act5-flow.js).
 */
export const ACT4N = {
  road: 21, tower: 22, boss: 23, after: 24, next: 25,
  bandits: 3, banditHp: 140, enemy4Hp: 190, leaderHp: 640, bossHp: 1900, reward: 3200, xp: 400, scrollBonus: .2
};
/** Os sete pisos: a prova de cada um (provas-torre.js), quantos demônios e se é o descanso. */
export const FLOORS = [
  null,
  { prova: 'balanca' }, { prova: 'caminho' }, { foes: 3, prova: 'leis' }, { prova: 'depoimento' }, { rest: true }, { prova: 'martelo' }, { leader: true, foes: 2 }
];
export const SPEAKERS4 = { hero: 'heroi', rival: 'Mira', bandit: 'Cobrador da Torre', leader: 'Líder dos Guardiões', boss: 'VÉRAXION', greed: 'Ganância (lembrança)', clerk: 'Joaquim', guide: 'Aethraziel' };
const S = SPEAKERS4;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const ask = id => ({ type: 'ask', id });
const wait = dur => ({ type: 'wait', dur });
const voz = text => say(S.boss, text, { actor: 'plano' });
/** A voz do juiz fala sobre a peça da prova: quem joga vê o que vai enfrentar antes de começar. */
const peca = (from, to, lookFrom, lookTo = lookFrom) => shot('prova', 3, { cam: 'crane', anchor: 'prova', from, to, lookFrom, lookTo });
const rosto = () => shot('rosto', 1, { cam: 'look', on: 'hero', off: [1.3, 1.6, 2.4], at: [0, 1.45, 0] });

const PISOS = [null,
  ['A BALANÇA', 'Ponha três pesos na balança até os pratos ficarem iguais'],
  ['O CHÃO QUE CONDENA', 'Decore as lajes que acendem e pise só nelas'],
  ['AS LEIS DO JUIZ', 'Vença os três demônios e obedeça à lei que aparecer'],
  ['O DEPOIMENTO', 'Suba no banco dos réus e responda a verdade'],
  ['O ARQUIVO', 'Descanse e fale com o escrivão antes de subir'],
  ['O MARTELO', 'Faça o martelo acertar as quatro trancas'],
  ['A ÚLTIMA PORTA', 'Vença o Líder dos Guardiões. A sala do VÉRAXION é depois dele']];
export function act4Presentation(step, sub = 0, feito = false) {
  const n = Math.max(1, Math.min(7, sub)), pages = {
    21: [['ATO IV · A ESTRADA DO TRIBUNAL', 'O último selo está na torre do VÉRAXION. Siga a estrada até o Posto da Muda'], ['ATO IV · O MIRANTE', 'A Mira vai te encontrar no Mirante da Serra'], ['ATO IV · A TORRE', 'Desça a estrada até a torre do VÉRAXION']][Math.max(0, Math.min(2, sub))],
    22: ['ATO IV · ' + n + 'º PISO · ' + PISOS[n][0], feito && n < 7 ? 'Entre no portal e suba para o ' + (n + 1) + 'º piso' : PISOS[n][1]],
    23: ['ATO IV · VÉRAXION', 'Entre no portal e quebre o último selo'],
    24: ['ATO IV · O QUE O ANJO ESCONDEU', 'Fale com o Aethraziel']
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}
export function isAct4Step(step) { return step >= ACT4N.road && step <= ACT4N.after; }
/** Inimigos de um piso: lista de {kind}. Piso de prova sem luta devolve lista vazia. */
export function floorFoes(n) {
  const f = FLOORS[n], list = [];
  if (!f || f.rest) return list;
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

/* ---------- Falas ----------
 * Pesquisa (docs/galaxia1/evolucao/pesquisa-ato4.md): a traição do guia só funciona com pista antes. Aqui elas são cinco: a
 * marca que doeu mais no fim do Ato III, o papel queimado da estrada, a pergunta do 4º piso, o escrivão do 5º e a porta do
 * VÉRAXION. O anjo tem um motivo que se entende, e o herói não perdoa na hora. */
export function banditScene4() {
  return [
    say(S.bandit, 'Parado aí. O juiz perdoa a minha dívida se eu levar três pessoas para a torre.'),
    say(S.hero, 'E quantas você já levou?'),
    say(S.bandit, 'Duas, hoje cedo. Um casal. Falta só você.'),
    say(S.hero, 'Eu vou para a torre. Mas você não vai levar mais ninguém.'),
    say(S.bandit, 'Isso quem decide é a minha faca. Peguem ele!')
  ];
}
export function rivalReturnScene() {
  return [
    shot('reencontro', 2.2, { cam: 'look', on: 'rival', off: [1.6, 1.7, 3.2], at: [0, 1.3, 0] }),
    say(S.rival, 'Demorou. Achei que tinha parado para ver a vista.', { actor: 'rival' }),
    say(S.hero, 'E o Leif?'),
    say(S.rival, 'Em casa, comendo por três. Ficou três invernos sem comer, né?', { actor: 'rival' }),
    say(S.rival, 'Ele queria vir comigo. Eu falei que volto. Então eu preciso voltar.', { actor: 'rival' }),
    say(S.hero, 'O seu contrato está na torre.'),
    say(S.rival, 'O meu e o de todo mundo. Vem até a beirada, de lá dá para ver.', { actor: 'rival' })
  ];
}
export function towerViewScene() {
  return [
    shot('torre', 5.5, { cam: 'crane', anchor: 'tower', from: [-18, 6, 46], to: [-10, 26, 34], lookFrom: [0, 10, 0], lookTo: [0, 50, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO IV', title: 'A Torre de VÉRAXION' }), act('som-descoberta')] }),
    say(S.rival, 'O VÉRAXION era juiz. Escrevia as leis e vendia sentença. Quem pagava saía livre.', { actor: 'rival' }),
    say(S.rival, 'Ele pediu para a Ganância que toda palavra dele valesse. Lá dentro, o que ele fala vira lei.', { actor: 'rival' }),
    say(S.hero, 'Então eu não deixo ele falar muito.'),
    say(S.rival, 'Eu não posso entrar. Quem tem contrato obedece a ele. Se ele mandar, eu te ataco.', { actor: 'rival' }),
    say(S.rival, 'Tem gente presa no porão. Enquanto ele olha para você, eu abro as celas por fora.', { actor: 'rival' }),
    say(S.rival, 'Toma. É um selo feito com o meu sangue. Passa na espada, ela corta mais fundo.', { actor: 'rival' }),
    ask('pergaminho'),
    say(S.hero, 'E o seu papel? Se eu achar, eu rasgo?'),
    say(S.rival, 'Rasgar não adianta com ele vivo. Mata o juiz. Aí é só papel.', { actor: 'rival' }),
    act('misteriosa-parte4')
  ];
}
/** A voz do VÉRAXION dá a lei do piso; o herói responde. As explicações do que fazer ficam no objetivo. */
export function floorIntroScene(n) {
  const L = {
    1: [peca([5.4, 2.4, 3.2], [3.4, 3.2, 1.6], [0, 2.4, -3.2]), voz('Um réu novo. Aqui dentro a minha palavra é a lei.'), voz('No prato está a sua culpa. Ela pesa dezesseis.'),
      say(S.hero, 'E o que eu faço?'), voz('Iguale com três pesos. Nem dois, nem quatro. Três.')],
    2: [peca([0, 8, 11], [0, 5.6, 9.4], [0, 0, -1]), voz('Só um caminho é permitido neste chão. Eu mostro uma vez.'), say(S.hero, 'E se eu pisar fora dele?'), voz('O chão condena.')],
    3: [peca([6.4, 3, 6], [4.4, 2.4, 4.6], [0, 1.6, -4]), voz('Os meus guardas vão cuidar de você. E eu vou mudando a lei.'), say(S.hero, 'Mudando no meio da luta?'), voz('É para isso que serve ser juiz.')],
    4: [peca([4.8, 2.4, 3.2], [3.2, 1.9, 1.8], [0, .9, -1.2]), voz('Suba no banco dos réus. Quatro perguntas.'), voz('Aqui dentro, mentira queima.'), say(S.hero, 'Eu não tenho nada para esconder.'), voz('Você, não.')],
    6: [peca([6.2, 1.8, 6.4], [4.6, 1.6, 5.2], [0, 9.6, 0], [0, 7.6, -1]), voz('Chega. Ninguém sobe sem a minha sentença.'), say(S.hero, 'A porta está presa em quatro trancas. A espada não quebra isso.'), voz('Nada quebra. Só o meu martelo.'), say(S.hero, 'Só o seu martelo. Entendi.')],
    7: [peca([6.8, 2, 7.4], [5.2, 2.4, 6.4], [0, 2, -1.4]), say(S.leader, 'Daqui… ninguém… passa.', { actor: 'plano' }), voz('Ele guarda esta porta há vinte anos. Já esqueceu por quê.'), say(S.hero, 'Você também vendeu a vida dele?', { actor: 'plano' }), voz('Ele que assinou.')]
  };
  return (L[n] || []).slice();
}
/** 5º piso: o escrivão. sabeDaCeleste = o herói falou com a Celeste na estrada. */
export function archiveScene(sabeDaCeleste = false) {
  return [
    say(S.clerk, 'Não me bate! Eu só copio os contratos. Joaquim, escrivão. Faz três anos que eu não saio daqui.', { actor: 'escrivao' }),
    ...(sabeDaCeleste ? [say(S.hero, 'Joaquim? A Celeste está te esperando na estrada. Eu sei que você assinou pelo Tomé.'), say(S.clerk, 'Ela vem todo dia? Ainda? E o menino… sarou?', { actor: 'escrivao' }), say(S.hero, 'Sarou. Hoje você conta para ela o resto.')]
      : [say(S.hero, 'Você assinou também?'), say(S.clerk, 'Pelo meu filho, o Tomé. Ele estava doente e eu não tinha dinheiro para o remédio.', { actor: 'escrivao' })]),
    say(S.clerk, 'Se o juiz morrer, todos estes contratos perdem a força. É só tinta.', { actor: 'escrivao' }),
    say(S.clerk, 'Só um ele nunca me deixou copiar. Tem um selo de asa. E a sua marca desenhada.', { actor: 'escrivao' }),
    say(S.hero, 'A minha marca?'),
    say(S.clerk, 'Ele guarda na mesa dele. Descansa um pouco aqui. O próximo piso é o pior.', { actor: 'escrivao' })
  ];
}
export function floorClearScene(n) {
  const L = {
    1: [rosto(), voz('Igual. Que pena. Quase todo mundo erra e vira meu.'), act('escada')],
    2: [say(S.hero, 'Passei. Qual é a próxima lei?'), voz('Suba e descubra.'), act('escada')],
    3: [say(S.hero, 'A sua lei também bate nos seus guardas.'), voz('A lei é igual para todos. Menos para mim.'), act('escada')],
    4: [rosto(), voz('Não sabe. Foi a primeira resposta inteligente que eu ouvi hoje.'), say(S.hero, 'O que você sabe do Aethraziel?'), voz('Mais do que você. Suba.'), act('escada')],
    6: [say(S.hero, 'O seu martelo abriu a sua porta.'), voz('Suba. Vamos acabar com isso.'), act('escada')]
  };
  return (L[n] || []).slice();
}
export function restScene() {
  return [act('descansar'), wait(1.8), act('piscar4'), wait(1.2),
    say(S.clerk, 'Dormiu uma hora. Ninguém subiu. Eu fiquei olhando a escada.', { actor: 'escrivao' }),
    say(S.hero, 'Desce assim que a torre tremer. A Mira está abrindo as celas lá embaixo.'), act('escada')];
}
export function leaderDefeatScene() {
  return [
    say(S.leader, 'A porta… eu já posso… ir?'),
    say(S.hero, 'Pode. Acabou o seu turno.', { actor: 'plano' }),
    act('queimar4'), wait(1.4),
    shot('voz-da-torre', 2, { cam: 'look', on: 'portal', off: [5.5, .9, 8], at: [0, 3.6, 0] }),
    voz('Entre. Tenho na mesa um documento sobre você.'),
    say(S.hero, 'Eu não assinei nada.'),
    voz('Não. Assinaram por você.'),
    shot('portal-torre', 2.6, { cam: 'look', on: 'portal', off: [3, 2.4, 6], at: [0, 2.2, 0] }, { with: [act('portal-torre')] })
  ];
}
export function veraxionIntroScene() {
  return [
    say(S.boss, 'Três dos meus irmãos mortos. A sentença para isso é a morte.'),
    say(S.hero, 'Você vendia sentença. Quanto custa a minha?'),
    say(S.boss, 'Eu vendia porque podia. Depois a Ganância me deu coisa melhor: tudo o que eu falo acontece.'),
    say(S.hero, 'Tem gente no seu porão que só queria um remédio.'),
    say(S.boss, 'Leram e assinaram. Ninguém segurou a mão deles.'),
    say(S.hero, 'Então fala alguma coisa agora. Fala que eu perco.'),
    say(S.boss, 'Você perde.')
  ];
}
export function veraxionDefeatScene() {
  return [
    say(S.boss, 'Levanta… Eu mandei levantar! Por que as minhas pernas não obedecem?'),
    say(S.hero, 'Porque a sua palavra não vale mais nada.'),
    act('memoria'),
    say(S.boss, 'Eu venderia todos outra vez. Uma palavra minha valia mais do que a vida deles.'),
    say(S.boss, 'Mas eu não minto, menino. Nunca precisei. Então leia isto antes de sair.'),
    act('ordem-na-mao'), wait(1),
    say(S.hero, '"Cada Pecado que ele matar fica preso dentro dele. No sétimo, ele morre com todos."'),
    say(S.boss, 'Leia o fim. É a melhor parte.'),
    say(S.hero, '"O guia sabe. O guia não deve contar." E o selo é… uma asa.'),
    say(S.boss, 'A pena presa no lacre é sua. Guardaram como prova. Você não é o herói. Você é a próxima prisão.'),
    act('dimensao-desaba4'), act('correr-mao'), wait(2.4)
  ];
}
/** celeste = a Celeste sabe do contrato e está esperando. */
export function towerFallScene(celeste = false) {
  return [
    shot('torre-cai', 5.5, { cam: 'crane', anchor: 'tower', from: [-30, 10, 60], to: [-26, 14, 56], lookFrom: [0, 30, 0], lookTo: [0, 6, 0] }, { with: [act('torre-cai')] }),
    shot('contratos-voam', 3.6, { cam: 'crane', anchor: 'tower', from: [-26, 12, 58], to: [-18, 7, 50], lookFrom: [0, 10, 0], lookTo: [4, 30, 0] }),
    act('misteriosa-volta'),
    say(S.rival, 'Todo mundo saiu do porão. Eu contei duas vezes: cento e doze.', { actor: 'rival' }),
    ...(celeste ? [say(S.rival, 'Teve um que nem esperou. Saiu correndo pela estrada gritando "Celeste".', { actor: 'rival' })] : []),
    say(S.rival, 'E este caiu no meu pé. Olha o nome. É o meu.', { actor: 'rival' }),
    act('mira-rasga'), wait(1.2),
    say(S.rival, 'O poder ficou. Mas ninguém mais manda em mim. …Que cara é essa? A gente ganhou.', { actor: 'rival' }),
    say(S.hero, 'Lê isto.'),
    say(S.rival, '"No sétimo, ele morre com todos"? Quem escreveu essa porcaria?', { actor: 'rival' }),
    say(S.hero, 'Vem do céu. E ele sabia.')
  ];
}
/** O anjo desce e responde. Não há perdão na hora, e o objetivo continua o mesmo: agora é o herói quem escolhe. */
export function angelTruthScene() {
  return [
    act('anjo-torre'),
    shot('anjo-desce', 2.4, { cam: 'look', on: 'anjo', off: [1.8, 1.4, 3.4], at: [0, 1.5, 0] }),
    say(S.guide, 'Você leu.', { actor: 'anjo' }),
    say(S.hero, 'Desde quando você sabe?'),
    say(S.guide, 'Desde o dia em que eu fui te buscar.', { actor: 'anjo' }),
    say(S.hero, 'Eu falei que a marca doía mais. Você me mandou descansar.'),
    say(S.guide, 'Eu tive medo. Se eu contasse, você podia parar. E o mundo inteiro acabava.', { actor: 'anjo' }),
    say(S.hero, 'Eu podia parar. Era isso que você tinha que me contar.'),
    say(S.guide, 'Me perdoa.', { actor: 'anjo' }),
    say(S.hero, 'Hoje não. Sai da minha frente.'),
    act('anjo-vai'), wait(1.6),
    say(S.rival, 'E agora? Você vai parar?', { actor: 'rival' }),
    say(S.hero, 'Caíram os quatro selos. Agora a Ganância pode morrer. Se eu parar, ela compra todo mundo de novo.'),
    say(S.hero, 'Eu vou até ela. Mas porque eu quero, e não porque mandaram.'),
    say(S.rival, 'Ela tem uma arena ao sul, o Coliseu. É por lá que se chega nela. Não assina nada lá dentro.', { actor: 'rival' }),
    say(S.hero, 'Você vem?'),
    say(S.rival, 'Levo esse povo para casa e te alcanço. Agora eu vou aonde eu quiser.', { actor: 'rival' }),
    act('escuro4'), wait(1.2), act('ato-5'), wait(5.4), act('fecha-cartao'), wait(.7)
  ];
}
