/**
 * Mod 510 — Ato VII · A Volta (docs/historia/BIBLIA.md §4). Dados e cenas puras (passos do diretor, cutscenes3d.js).
 *
 * Mod 556 (pedido do criador): o dragão é o penúltimo e a Ganância é a última luta. Quando o portão dela abre, ela manda o
 * Gaspar, chefe dos bandidos do Ato I, cheio de ouro e virado em dragão, atacar Eldória. O herói salva a vila e volta ao portão.
 * A defesa é feita com quem o herói salvou antes: Vero (Coliseu), Zaira (Kasria), Socorro (Cinzária) e Leif (Invernália).
 * O Leif pede a irmã de volta. Ela morre na luta final e o herói conta para ele no dia seguinte. No fim aparece a Inveja.
 *
 * Regras das três partes: cerco7.js. Desenho: cerco7-3d.js. Luta do dragão: dragao-boss3d.js.
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  31 o ataque: 0 a chegada · 1 o resgate das quatro casas (sem luta)
 *  32 a defesa: 0 quem veio ajudar · 1 a 3 as três ondas · 4 o plano dos guinchos
 *  33 o prado: 0 a luta com o Gaspar
 *  34 a Ganância: 0 e 1 em act6-flow.js · 2 o dia seguinte: falar com a Lira (a Inveja aparece)
 *  35 Galáxia 1 libertada
 */
export const ACT7N = { volta: 31, defesa: 32, prado: 33, dia: 34, done: 35, reward: 7000, xp: 900 };
export const GASPAR = { name: 'GASPAR · O DRAGÃO', hp: 7000 };
export const SPEAKERS7 = { hero: 'heroi', guide: 'Aethraziel', lira: 'Lira', leif: 'Leif', vero: 'Vero', zaira: 'Zaira', socorro: 'Socorro', gaspar: 'Gaspar', inveja: 'Voz no céu' };

export function isAct7Step(step) { return step >= ACT7N.volta && step <= ACT7N.dia; }
export function act7Presentation(step, sub = 0, info = {}) {
  if (step === 31) return { title: 'ATO VII · A VOLTA', objective: sub >= 1 ? info.leva ? 'Leve a família para a ferraria. Saia da faixa de fogo!' : `Tire as famílias das casas em chamas (${info.salvas || 0} de 4)` : 'Entre em Eldória' };
  if (step === 32) return sub <= 0 ? { title: 'ATO VII · A VOLTA', objective: 'Volte para a porta da ferraria' }
    : sub >= 4 ? { title: 'ATO VII · OS GUINCHOS', objective: 'Fale com o Vero na porta da ferraria' }
    : { title: 'ATO VII · A DEFESA', objective: `Proteja a ferraria (onda ${sub} de 3)${info.porta >= 0 ? ` · porta ${info.porta}%` : ''}. O fogo do Gaspar queima os demônios também` };
  if (step === 33) return { title: 'ATO VII · O PRADO', objective: 'Derrube o Gaspar com os guinchos e acabe com ele' };
  if (step === 34) return sub < 2 ? null : { title: 'ATO VII · O DIA SEGUINTE', objective: 'Fale com a Lira na porta da ferraria' };
  if (step === ACT7N.done) return { title: 'GALÁXIA 1 LIBERTADA', objective: 'Eldória está salva. Termine os pedidos da vila ou abra as Sete Galáxias no menu de pausa' };
  return null;
}
export function act7Reward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT7N.reward, xp: ACT7N.xp }; }

const S = SPEAKERS7;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });
const H = text => say(S.hero, text), A = text => say(S.guide, text, { actor: 'guide' }), Gs = text => say(S.gaspar, text, { actor: 'plano' });
const quem = k => text => say(S[k], text, { actor: k });
const L = quem('lira'), Lf = quem('leif'), V = quem('vero'), Z = quem('zaira'), So = quem('socorro');
const rosto = (on, dur = .6, alto = 1.5) => shot('rosto-' + on, dur, { cam: 'look', on, off: [.5, alto, 1.9], at: [0, alto - .15, 0] });

const plano = (who, text) => say(who, text, { actor: 'plano' });

/** 31·0 — a vila em chamas: quem é o dragão, quem está preso, para onde levar e como o fogo avisa. */
export function ataqueScene() {
  return [
    shot('eldoria-em-chamas', 5.2, { cam: 'crane', anchor: 'village', from: [16, 15, 30], to: [6, 19, 24], lookFrom: [0, 5, 0], lookTo: [0, 8, -4] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VII', title: 'A Volta' }), act('gaspar-voa')] }),
    H('Eldória está pegando fogo!'),
    act('gaspar-ruge'),
    shot('gaspar-no-ceu', 3.2, { cam: 'look', on: 'gaspar', off: [7, 2.2, 15], at: [0, 6, 0] }),
    Gs('LEMBRA DE MIM, ANJO? É O GASPAR! OLHA O QUE A GANÂNCIA ME DEU!'),
    A('O chefe dos bandidos. Ela encheu ele de ouro até ele virar isso.'),
    act('lira-corre'), shot('lira-vem', 1.7, { cam: 'look', on: 'hero', off: [1.3, 1.9, -2.6], at: [-.5, 1, 4] }),
    shot('lira-chega', .5, { cam: 'two', a: 'hero', b: 'lira', side: 1, dist: 3.4 }),
    say(S.lira, 'Você voltou! Tem gente presa nas casas. O fogo fechou as portas!', { actor: 'plano' }),
    H('Quantas casas?'),
    L('Quatro. A ferraria é de pedra, ela não queima. Traz todo mundo para cá!'),
    H('Fica na porta e não sai daí.'),
    A('Quando o chão acender na sua frente, ele vai cuspir fogo ali. Saia da faixa.')
  ];
}

/** O que cada família diz quando a porta abre, e quando chega na ferraria. */
export const FAMILIAS7 = Object.freeze({
  B1: { saiu: ['Mãe da Lia', 'A porta emperrou! A gente vai com você!'], salvou: ['Mãe da Lia', 'A Lia está inteira. Obrigada!'] },
  B2: { saiu: ['Conselheiro', 'O telhado vai cair! Para onde a gente corre?'], salvou: ['Conselheiro', 'Pedra. Isso aqui aguenta.'] },
  B3: { saiu: ['Curandeira', 'Vai na frente, a gente segue você!'], salvou: ['Curandeira', 'Quem se queimou vem comigo, eu cuido.'] },
  W2: { saiu: ['Pastor', 'As cabras já fugiram. Agora é a gente!'], salvou: ['Pastor', 'Cheguei. Conta aí se veio todo mundo.'] }
});

/** 32·0 — os que vieram. O Leif pergunta da irmã e o herói promete buscar. */
export function reforcosScene() {
  return [
    L('São todos! Você tirou todo mundo!'),
    H('Por que ele parou de atacar?'),
    A('Ele foi buscar os demônios da Ganância. Vão vir a pé. E você não vai defender sozinho.'),
    act('chegam-aliados'), wait(1.4),
    shot('os-que-vieram', 4.2, { cam: 'crane', anchor: 'aliados', from: [2.6, 1.9, 7.4], to: [-1.6, 2, 6.6], lookFrom: [0, 1.2, 0], lookTo: [0, 1.25, 0] }),
    rosto('socorro'), plano(S.socorro, 'Você tirou o meu Tito do vulcão. Agora sou eu que tiro gente do fogo.'),
    rosto('zaira'), plano(S.zaira, 'O fogo dá para ver lá de Kasria. O meu avô mandou eu vir ajudar.'),
    rosto('vero'), plano(S.vero, 'E eu trouxe as correntes do Coliseu. Agora elas vão servir para alguma coisa boa.'),
    rosto('leif'), plano(S.leif, 'Cadê a minha irmã? Ela falou que voltava para jantar.'),
    rosto('hero'), plano(S.hero, 'A Ganância pegou ela, Leif. Eu parei na porta para vir salvar vocês.'),
    rosto('leif'), plano(S.leif, 'Então a gente acaba logo com isso e você vai buscar ela.'),
    rosto('hero'), plano(S.hero, 'É o que eu vou fazer. Fica com a Lira.'),
    Lf('Eu fico. Ninguém entra nessa porta.'),
    act('gaspar-ruge'),
    shot('gaspar-volta', 2.8, { cam: 'look', on: 'gaspar', off: [7, 2.2, 15], at: [0, 6, 0] }),
    Gs('JÁ CHORARAM? ELA ME EMPRESTOU OS DEMÔNIOS DELA!'),
    rosto('vero'), plano(S.vero, 'Eles querem quem está lá dentro. A gente segura a porta e você corta o caminho.'),
    A('O fogo dele não escolhe quem queima. Leve os demônios para a faixa.')
  ];
}

/** 32·4 — o plano: levar a luta para longe da vila e como funciona o guincho. */
export function planoScene() {
  return [
    V('Acabaram os demônios. Só falta o grande.'),
    L('Ele pousou no prado das flores. Está juntando mais ouro.'),
    H('Então a luta é lá. Se for aqui, não sobra casa.'),
    rosto('vero'), plano(S.vero, 'São três guinchos com corrente. Quando ele passar perto de um, você puxa a alavanca e ele cai.'),
    rosto('zaira'), plano(S.zaira, 'Depois demora para enrolar de novo. Aí você corre para outro.'),
    rosto('socorro'), plano(S.socorro, 'Cada um de nós cuida de um. Vai, antes que ele volte!'),
    Lf('A gente guarda a vila.'),
    A('Eu abro o caminho até o prado.'),
    act('entrar-caminho'), wait(1.6)
  ];
}

/** 33·0 — o dragão em cima do ouro. */
export function gasparScene() {
  return [
    shot('prado-ouro', 4.4, { cam: 'crane', anchor: 'gaspar', from: [15, 6, 19], to: [9, 4, 15], lookFrom: [0, 3.4, 0], lookTo: [0, 4.4, 0] }, { with: [act('ouro-no-prado')] }),
    Gs('VOCÊ TROUXE ESSE POVO PARA ME PAGAR?'),
    H('Naquela noite você fugiu e largou os seus homens. Hoje não dá para fugir.'),
    Gs('EU TIVE MEDO DO VHAZRAEL. EU TIVE MEDO DE VOCÊ. AGORA TODO MUNDO TEM MEDO DE MIM!'),
    V('Os guinchos estão prontos! Traz ele para perto!'),
    act('gaspar-levanta'), shot('gaspar-ruge', 2.4, { cam: 'look', on: 'gaspar', off: [3, 2.4, 17], at: [0, 6, 0] })
  ];
}

/** 33·1 — o dragão cai. */
export function gasparFallScene() {
  return [
    shot('dragao-caido', 4, { cam: 'look', on: 'gaspar', off: [9, 5, 13], at: [0, 1.8, 0] }, { with: [act('ouro-afunda')] }),
    Gs('Espera! Eu divido com você! Metade… metade do ouro!'),
    say(S.hero, 'Eu não quero o seu ouro, Gaspar.', { actor: 'plano' }),
    Gs('Todo mundo quer…'),
    act('gaspar-some'), wait(2),
    H('O ouro está voltando para a terra.'),
    act('ato7-anjo-chega'),
    A('A vila está salva. A Lira e o Leif estão bem.'),
    H('Então falta uma. A Mira ainda está lá dentro.'),
    A('O portão continua aberto. Eu te levo até ele. É a última luta.'),
    act('entrar-caminho'), wait(1.6)
  ];
}

/** 34·2 — o dia seguinte. O herói conta ao Leif. O céu abre, a Inveja copia a Lira na frente de todo mundo e o herói sabe para onde ir. */
export function diaScene() {
  return [
    shot('vila-de-manha', 3, { cam: 'look', on: 'lira', off: [1.8, 1.9, 6.2], at: [-.3, 1.2, 0] }),
    L('Acordou! Todo mundo está consertando os telhados. O Téo até deu prego de graça.'),
    rosto('leif'), plano(S.leif, 'Cadê a Mira? Eu guardei o prato dela.'),
    rosto('hero'), plano(S.hero, 'Leif… a Mira morreu. Ela deu a vida para a gente vencer a Ganância.'),
    rosto('leif'), plano(S.leif, 'Não. Ela prometeu.'),
    rosto('hero'), plano(S.hero, 'Ela pediu para eu mesmo te contar. E para dizer que não teve medo.'),
    rosto('leif'), plano(S.leif, 'É mentira. A Mira tinha medo de tudo. Ela só ia assim mesmo.'),
    rosto('hero'), plano(S.hero, 'Ela falou que era mentira.'),
    rosto('leif', 1), plano(S.leif, '…É a cara dela.'),
    L('Fica aqui com a gente, Leif. O tempo que você quiser.'),
    Lf('Eu fico. Não quero comer sozinho.'),
    H('Que bom. Aí ninguém fica sozinho quando eu for.'),
    L('Você já vai?'),
    act('ceu-abre'), wait(.8),
    shot('o-ceu-abre', 4, { cam: 'look', on: 'lira', off: [1.5, 1.35, -1.6], at: [0, 13.5, 40] }),
    say(S.inveja, 'Que vida boa você tem aqui.', { actor: 'plano' }),
    say(S.inveja, 'Eu quero uma igual.', { actor: 'plano' }),
    act('copia-lira'),
    shot('duas-liras', 3.2, { cam: 'look', on: 'lira', off: [1.2, 1.35, 3.7], at: [.75, .95, 0] }),
    say(S.lira, 'Por que tem outra de mim?', { actor: 'plano' }),
    H('Lira, vem para trás de mim. Agora.'),
    act('copia-some'), wait(.8),
    A('É a Inveja. Ela copia as pessoas. No mundo dela ninguém sabe mais quem é quem.'),
    H('E agora ela sabe onde a Lira mora.'),
    A('Então ela é a próxima.'),
    L('Você volta para jantar?'),
    H('Volto. Essa promessa eu vou cumprir.'),
    act('galaxia-libertada')
  ];
}

/* ---------------- lugares ---------------- */
export const ARENA7 = Object.freeze({ x: 60, z: 152, r: 30 }); // o prado das flores
export const CHEGADA7 = Object.freeze({ x: 52, z: 126 });      // onde o caminho do anjo deixa o herói no prado
