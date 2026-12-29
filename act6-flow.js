/**
 * MOD 209 — Marco 7: as etapas do Ato VI (dados e transições puras; as cenas são passos do diretor, cutscenes3d.js).
 * MOD 420 — falas e sentido reescritos pela BIBLIA.md (Ato VI · A Raiz). Do roteiro antigo ficam só a mecânica (estátua,
 * revanche, três formas) e os nomes dos Bispos. A "Pessoa Misteriosa", a "Sandra", a Inveja roubando a alma e o portal dos
 * anjos para o próximo mundo saíram: a Mira se sacrifica para abrir a Raiz, o herói lembra como morreu (e que a Lira viu) e
 * o ouro da Ganância entra na marca dele, o primeiro pecado absorvido.
 *
 * Pesquisa usada:
 *  - Midas (Ovídio, Metamorfoses XI): o rei pede que tudo vire ouro, quase morre de fome e só se livra lavando as mãos na
 *    nascente do Pactolo; o ouro passou para a areia do rio. Daí a Raiz: a nascente do Rio Vendido, guardada pela Ganância,
 *    e a água que volta a descer quando ela cai.
 *  - O pacto de cada Bispo (Atos I–IV): VHAZRAEL comprou as colheitas, VORGAZHEK não deixou a esposa morrer, ZAR'KHAEL
 *    congelou a noite mais feliz, VÉRAXION guardou as cartas ("Eu aceitei. Era só cuidado."). Os quatro encaixes da esfera
 *    são esses pactos. Na revanche eles não perdem o pacto: soltam.
 *
 * MOD 449 — falas naturais (N1) e a volta da Mira (decisão do criador, 17/12/2026). A Ganância recruta a Mira em vez de
 * matá-la: ela aceita porque é o jeito de uma ladra entrar na casa trancada, acha a Lira e a Bia lá embaixo e rasga as duas
 * páginas. O fio de ouro a amarra na Ganância: se uma cai, a outra vai junto. O herói prometeu não segurar ninguém.
 * Pesquisa: apego a objetos por medo de perder (Frost e outros, 1995, sobre acumuladores: a posse acalma o medo da perda) —
 * daí a Ganância não ser maldade, e sim medo de ficar sem.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  27 o deserto: 0 a travessia com a Mira · 1 o Guardador (os pactos) · 2 a página que falta · 3 a boca que a Mira abriu
 *  28 os que não soltaram: sub = quantos Bispos já soltaram o pacto (0 a 4), na dimensão de cada um
 *  29 a Raiz: 0 a esfera de novo e as três formas da Ganância · 1 o que fica (Aethraziel)
 *  30 Galáxia 1 libertada (o planeta da Inveja é desbloqueado)
 */
export const ACT6N = { desert: 27, rematch: 28, greed: 29, done: 30, reward: 10000, revanche: 3000, xp: 800 };
export const REMATCH = [
  { key: 'bishop1', name: 'VHAZRAEL', hp: 480 },
  { key: 'bishop2', name: 'VORGAZHEK', hp: 430 },
  { key: 'bishop3', name: "ZAR'KHAEL", hp: 480 },
  { key: 'bishop4', name: 'VÉRAXION', hp: 540 }
];
export const GREED_FORMS = [
  { rig: 'greed1', profile: 'greed1', name: 'GANÂNCIA · PRIMEIRA FORMA', hp: 700 },
  { rig: 'greed2', profile: 'greed2', name: 'GANÂNCIA · SEGUNDA FORMA', hp: 805 },
  { rig: 'greed3', profile: 'greed3', name: 'GANÂNCIA · FORMA FINAL', hp: 875 }
];
export function act6Presentation(step, sub = 0) {
  if (step === 27) return [{ title: 'ATO VI · A RAIZ', objective: 'Levaram a Lira para o deserto. Desça o rio seco e encontre a Mira no caminho' }, { title: 'ATO VI · O GUARDADOR', objective: 'A Lira está embaixo da estátua. Coloque os quatro pactos na esfera' },
    { title: 'ATO VI · A PÁGINA QUE FALTA', objective: 'A Ganância levou a Mira. Volte à estátua' }, { title: 'ATO VI · A BOCA DA RAIZ', objective: 'Entre pela passagem que a Mira deixou aberta' }][Math.max(0, Math.min(3, sub))];
  if (step === 28) return { title: 'ATO VI · OS QUE NÃO SOLTARAM (' + Math.min(4, sub) + '/4)', objective: sub >= 4 ? 'Volte à estátua com os quatro pactos' : 'Faça os quatro Bispos soltarem o que guardam' };
  if (step === 29) return sub >= 1 ? { title: 'ATO VI · O QUE FICA', objective: 'Siga o Aethraziel até em casa' } : { title: 'ATO VI · A GANÂNCIA', objective: 'Coloque os pactos na esfera e busque a Lira e a Mira' };
  return null;
}
export function isAct6Step(step) { return step >= ACT6N.desert && step <= ACT6N.greed; }
/** Próximo Bispo da revanche (ou null quando os quatro caíram). */
export function nextRematch(defeated) { return defeated >= 0 && defeated < REMATCH.length ? REMATCH[defeated] : null; }
export function greedReward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT6N.reward, xp: ACT6N.xp }; }

export const SPEAKERS6 = { hero: 'heroi', guide: 'Aethraziel', rival: 'Mira', voice: 'A Voz', greed: 'Ganância', greedSky: 'Ganância (voz)',
  b1: 'VHAZRAEL', b2: 'VORGAZHEK', b3: "ZAR'KHAEL", b4: 'VÉRAXION' };
const S = SPEAKERS6;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/* ---------- Falas (Mod 449 sobre a base do Mod 420, BIBLIA.md · Ato VI · A Raiz) ---------- */
const M = (text, extra) => say(S.rival, text, Object.assign({ actor: 'rival' }, extra || {}));
const G = text => say(S.guide, text, { actor: 'guide' });
export function desertArrivalScene() {
  return [
    shot('deserto', 6, { cam: 'crane', anchor: 'statue', from: [-26, 5, -18], to: [-14, 13, -26], lookFrom: [0, 14, 0], lookTo: [0, 22, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VI', title: 'A Raiz' }), act('som-descoberta')] }),
    M('Chegamos. O povo daqui chama ele de O Guardador. Ninguém sabe quem fez. Já tava aí quando o rio ainda tinha água.'),
    M('Todo papel assinado neste mundo desce pra baixo dele. O celeiro, a torre, o Coliseu. No fim, ficava tudo aqui.'),
    say(S.hero, 'E a Lira?'),
    M('Lá embaixo também. Quem é garantia fica guardado junto com o papel. Viva, inteira, e guardada. Ela acha que isso é cuidar.'),
    say(S.hero, 'Aquela esfera na mão dele tem quatro encaixes.'),
    M('Um pra cada Bispo. Quando eles caíram, o pacto de cada um ficou com você. Encaixa os quatro e a porta abre.'),
    say(S.hero, 'E a minha página? Ela vai dar falta.'),
    M('Tá comigo, costurada na capa. Deixa que disso eu cuido.'),
    M('Só me promete uma coisa. Se um dia for eu que tiver que ir embora, você não me segura.'),
    say(S.hero, 'Que conversa é essa, Mira?'),
    M('Promete.'),
    say(S.hero, 'Tá bom. Eu prometo.')
  ];
}
/** Os pactos voltam ao dono, a Ganância cobra a página que falta e a Mira vai no lugar do herói (a perda do ato). */
export function statueScene() {
  return [
    shot('fragmentos', 3.2, { cam: 'crane', anchor: 'statue', from: [-10, 6, -30], to: [-6, 12, -27], lookFrom: [0, 12, -4], lookTo: [0, 17, -7] }, { with: [act('fragmentos')] }),
    act('portal-toma-tela'), wait(2.5), act('caos'), wait(1.2),
    shot('caos', 4.5, { cam: 'crane', anchor: 'statue', from: [-26, 8, -48], to: [-20, 18, -40], lookFrom: [0, 16, 0], lookTo: [0, 10, -8] }, { with: [act('caos-forte')] }),
    shot('ganancia-surge', 2.8, { cam: 'look', on: 'greed', off: [5, 4, 13], at: [0, 3.4, 0] }, { with: [act('ganancia-aparece')] }),
    say(S.greed, 'Quatro pactos. Obrigada por trazer, eu tava com saudade deles. Mas o meu livro tá com um buraco. Falta uma página.', { actor: 'plano' }),
    say(S.greed, 'Alguém arrancou o nome de um morto. Eu não brigo por isso. Quem tirou devolve, ou fica no lugar.', { actor: 'plano' }),
    M('Fui eu.'),
    say(S.hero, 'Mira, não. Devolve isso pra ela.'),
    M('Se eu devolver, você é dela. Aí quem é que vai buscar a menina?'),
    M('Escuta. Eu sou ladra faz cem anos. O melhor jeito de entrar numa casa trancada é o dono te levar pra dentro.'),
    say(S.hero, 'E pra sair? Você sabe sair?'),
    M('Essa parte eu ainda não sei. Você me prometeu uma coisa, lembra?'),
    shot('ganancia-aceita', 1.2, { cam: 'look', on: 'greed', off: [-2.6, 2.6, 7], at: [0, 2.2, 0] }),
    say(S.greed, 'Aceito. Faz tempo que eu procuro alguém com as mãos boas assim. Vem. Comigo você não vai ficar sozinha nunca mais.', { actor: 'plano' }),
    shot('puxar', 2.2, { cam: 'crane', anchor: 'statue', from: [-26, 9, -46], to: [-21, 10, -42], lookFrom: [0, 5, -14], lookTo: [0, 6, -11] }, { with: [act('puxar-misteriosa')] }),
    act('ganancia-some'), wait(1.2), act('calma')
  ];
}
/** A voz sai da estátua: a câmera olha para ela, com o herói pequeno lá embaixo. */
const vozDaEstatua = id => shot(id, 1.2, { cam: 'crane', anchor: 'statue', from: [-15, 3.4, -46], to: [-13, 4, -44], lookFrom: [0, 13, 0], lookTo: [0, 15, 0] });
export function closedPortalScene() {
  return [
    act('aviso-fragmentos'), wait(2.8),
    say(S.hero, 'Mira? …Mira!'),
    vozDaEstatua('voz-da-estatua'),
    say(S.greedSky, 'Ela pagou a entrada dela. A sua, não. Vai pra casa, rapaz. Elas tão bem comigo.', { actor: 'plano' }),
    say(S.hero, 'Abre essa porta! Eu já venci os seus quatro Bispos!'),
    vozDaEstatua('voz-da-estatua-2'),
    say(S.greedSky, 'Caíram. Não soltaram. É diferente. Cada um deles ainda tá lá dentro, abraçado no que guardou.', { actor: 'plano' }),
    say(S.greedSky, 'Se você conseguir fazer eles soltarem, aí a gente conversa. Ninguém nunca conseguiu.', { actor: 'plano' }),
    act('encontre-portal')
  ];
}
export function mysteryPortalScene() {
  return [
    say(S.hero, 'Um fiapo vermelho, preso na pedra. É da capa dela. E um risco de faca, apontando pra dentro.'),
    say(S.hero, 'Foi ela que abriu isso. Foi levada e ainda deixou a porta encostada pra mim.'),
    say(S.hero, 'Tá bom, Mira. Eu tô indo.')
  ];
}
/* Na revanche, cada Bispo está de pé de novo dentro do que ele não soltou. Ele não perde o pacto: ele solta. */
const RM = {
  bishop1: { intro: [say(S.b1, 'Olha que beleza. Os celeiros cheios outra vez, até o teto. Aqui dentro ninguém passa fome.'), say(S.hero, 'Aqui dentro não tem ninguém, VHAZRAEL. Pra quem é esse trigo todo?'),
    say(S.b1, 'Pra quando precisar.'), say(S.hero, 'E quando é que precisa?'), say(S.b1, 'Nunca é agora. Nunca. Sai do meu celeiro!')],
    outro: [say(S.b1, 'Na grande fome eu era menino. Escondi um pão debaixo da cama. A minha mãe morreu no quarto do lado, e o pão estragou.'),
      say(S.hero, 'Você nunca contou isso pra ninguém.'), say(S.b1, 'Trezentos anos guardando trigo pra não ter que contar. Leva o pacto. Abre os celeiros. Dessa vez de verdade.')] },
  bishop2: { intro: [say(S.b2, 'Fala baixo. A Isaura voltou, olha. Tá sentada ali na janela. Dessa vez ninguém leva ela de mim.'), say(S.hero, 'Ela não se mexe, VORGAZHEK. Chega perto e olha.'),
      say(S.b2, 'Eu sei o que eu tô vendo! Você não chega perto da janela!')],
    outro: [say(S.b2, 'Ela me pediu pra ir embora três vezes. Três. Eu respondi que ela tava cansada, que de manhã melhorava.'),
      say(S.hero, 'Você ficou com medo.'), say(S.b2, 'Fiquei. Leva o pacto. Eu deixo ela ir. …Vai, meu bem. Pode ir. Eu apago a luz.')] },
  bishop3: { intro: [say(S.b3, 'Você chegou bem na hora. A festa vai começar de novo, e desta vez ninguém precisa ir embora.'), say(S.hero, 'Eles já foram, ZAR\'KHAEL. Eu vi o sol bater na cara deles.'),
      say(S.b3, 'Então eu faço outra noite. Faço quantas precisar.')],
    outro: [say(S.b3, 'Tá clareando… Eu tive cem anos de medo desta hora. E é só luz. É quentinho.'),
      say(S.b3, 'Deixa amanhecer. Leva o pacto, eu não quero mais. Só me deixa olhar mais um pouco.')] },
  bishop4: { intro: [say(S.b4, 'Bom dia. Ela me devolveu a torre e eu recomecei a fila. As más notícias estão todas aqui, bem guardadas.'), say(S.hero, 'A carta da Lira chegou. Eu li.'),
      say(S.b4, 'E doeu?'), say(S.hero, 'Doeu. E eu leria de novo.')],
    outro: [say(S.b4, 'Então era só isso que a dona Firmina queria. Ler. Mesmo que doesse.'),
      say(S.b4, 'Leve o meu pacto, menino. E cuidado: ela vai falar com você com carinho. Com todos nós foi assim.')] }
};
export function rematchIntroScene(key) { return RM[key].intro.slice(); }
export function rematchOutroScene(key) { return RM[key].outro.concat([act('fragmento-cai')]); }
export function returnStatueScene() {
  return [shot('fragmentos', 3.0, { cam: 'crane', anchor: 'statue', from: [-10, 6, -30], to: [-6, 12, -27], lookFrom: [0, 12, -4], lookTo: [0, 17, -7] }, { with: [act('fragmentos')] }), act('portal-toma-tela'), wait(2.5), act('caos'), wait(1.9), act('puxar-heroi'), wait(1.8)];
}
/** A Ganância recrutou a Mira: ela está de pé, inteira, amarrada por um fio de ouro. */
export function greedIntroScene() {
  return [
    say(S.hero, 'Cadê a Lira? Cadê a Mira?'),
    say(S.greed, 'Comeram bem, dormiram bem. Por que todo mundo chega aqui gritando?'),
    shot('mira-presa', 3, { cam: 'look', on: 'rival', off: [.9, 1.6, 2.8], at: [0, 1.1, 0] }, { with: [act('mira-presa')] }),
    say(S.greed, 'A Mira trabalha pra mim agora. Não envelhece, não adoece, não fica sozinha. Eu cuido muito bem de quem é meu.'),
    M('Não faz essa cara. Eu assinei. Era isso ou a tua página.'),
    say(S.hero, 'O que é esse fio no seu braço?'),
    M('Depois eu explico. Agora olha pra ela, não pra mim.'),
    say(S.greed, 'Mira, desce e fica com as meninas. Isto aqui vai ficar feio.'),
    M('Sim, senhora. …Já era lá mesmo que eu queria ir.'),
    act('mira-vai-as-meninas'),
    say(S.greed, 'Eu não quero brigar com você, rapaz. Mas o que entra aqui não sai. Eu não sei fazer diferente.')
  ];
}
export function greedPhase2Scene() {
  return [
    act('transformar', { rig: 'greed2' }), wait(1.6),
    say(S.greed, 'Sabe quando eu nasci? Quando a primeira pessoa escondeu um pão com medo do dia seguinte. Eu sou esse medo. Só isso.'),
    say(S.hero, 'Por causa desse medo tem gente que virou ouro num celeiro.'),
    say(S.greed, 'Virou, e nunca mais passou fome. Me deixa guardar a Lira. Nunca mais ninguém arrasta ela pela rua. Não é isso que você quer?')
  ];
}
/** A memória do ato: a Ganância mostra a noite da cobrança. Depois chegam o anjo e a Mira, que conta o preço do fio. */
export function greedPhase3Scene() {
  return [
    act('transformar', { rig: 'greed3' }), wait(1.8),
    say(S.greed, 'Deixa eu te mostrar uma coisa que eu guardei de você.'),
    act('memoria'), wait(1.4),
    say(S.hero, 'É a rua da minha casa. É aquela noite. O golpe veio pelas costas.'),
    say(S.hero, 'E ela gritou "atrás de você". Ela tava olhando. A Lira me viu morrer.'),
    say(S.greed, 'Viu. E você quer devolver a menina pra um mundo que faz isso? Me dá a mão. Comigo ninguém mais morre na frente de ninguém.'),
    say(S.hero, 'Foi assim que todos eles começaram. Com medo de perder alguém.'),
    say(S.hero, 'Eu também tenho medo. Todo dia. Mas eu quero a minha irmã solta.'),
    act('aliados-chegam'), wait(1.4),
    G('Ele não está sozinho.'),
    say(S.hero, 'Você tem muita coisa pra me explicar.'),
    G('Eu sei. Depois.'),
    act('mira-vem'), wait(1),
    M('Nem só com você ele veio, anjo. Eu achei as meninas lá embaixo, no escuro. A Lira e a Bia. Rasguei as duas páginas.'),
    say(S.greed, 'O que foi que você fez?'),
    M('O meu serviço. Eu avisei que era ladra.'),
    M('Agora escuta, que é rápido. Este fio me amarra nela. Quando ela cair, eu vou junto.'),
    say(S.hero, 'Então a gente acha outro jeito.'),
    M('Não tem. E você prometeu. Já me guardaram cem anos numa escada. Não me guarda você também.'),
    say(S.hero, '…Tá. Eu prometi.')
  ];
}
export function greedFallScene() {
  return [
    act('tudo-branco'), wait(1.6), act('ganancia-caida'), wait(.8),
    say(S.greed, 'Se eu soltar… o que é que fica?'),
    act('memoria'),
    say(S.hero, 'O resto. A água descendo, o pão na mesa, as pessoas indo e voltando. Você nunca viu, porque nunca deixou nada andar.'),
    say(S.greed, 'Deve ser bonito.'),
    act('absorver'), wait(2.4),
    say(S.hero, 'A minha mão… O ouro dela entrou na minha mão.'),
    say(S.voice, 'Um de sete.', { actor: 'plano' }),
    act('anjo-ouve'), wait(1.2),
    act('mira-brilha'),
    M('Ei. Deu certo. Olha, o fio sumiu.'),
    say(S.hero, 'Mira, a sua mão tá ficando clara.'),
    M('Eu sei. Não dói. É quente, engraçado. Fazia cem anos que eu tava com frio.'),
    say(S.hero, 'Aethraziel, faz alguma coisa!'),
    G('Não há nada que eu possa fazer. Perdoe-me.'),
    M('Deixa ele. …A Lira me contou que erra a conta do sino de propósito, sabia? Só pra você corrigir. Não para de corrigir.'),
    M('A carta do Leif ficou no bolso da capa. Solta ela no vento pra mim.'),
    M('E não fica me esperando, tá? Vai fazer as tuas coisas.'),
    act('mira-luz'), wait(3),
    say(S.hero, 'Vai, Mira. Sem bilhete.')
  ];
}
export function epilogueScene() {
  return [
    say(S.hero, 'A carta do Leif. Foi a única coisa que ficou dela.'),
    shot('carta-voa', 4.4, { cam: 'look', on: 'hero', off: [1.3, 1.7, -2.3], at: [-.1, 2, 4] }, { with: [act('carta-ao-vento')] }),
    say(S.hero, 'Pronto. Tá solta.'),
    act('agua-volta'), wait(1.6),
    say(S.hero, 'Tá ouvindo? É água. O rio voltou a descer.'),
    G('A Raiz soltou tudo o que prendia. A água, o ouro, as pessoas.'),
    say(S.hero, 'E a Lira?'),
    G('Quem estava guardado voltou para o lugar de onde foi tirado. Ela está em Eldória. A outra menina foi com ela.'),
    say(S.hero, 'Na torre tinha uma carta do céu pra você. "Traga-o de volta." Quem mandou?'),
    G('Eu não posso responder.'),
    say(S.hero, 'Não pode ou não quer?'),
    G('Não posso. Ainda não. Eu sinto muito.'),
    say(S.hero, 'E agora há pouco, quando ela caiu? Teve uma voz. Eu ouvi, e você também.'),
    G('Foi o vento.'),
    say(S.hero, 'Você mente mal, sabia?'),
    G('Venha. Eu levo você para casa.'),
    shot('portal-anjos', 5, { cam: 'crane', anchor: 'angels', from: [56, 7, 8], to: [48, 10, 7], lookFrom: [0, 12, 0], lookTo: [0, 16, 0] }, { with: [act('portal-anjos')] }),
    act('entrar-portal'), wait(3.2), act('escuro6'), wait(1.2)
  ];
}
