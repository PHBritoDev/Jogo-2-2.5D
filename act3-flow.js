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
  enemy3Hp: 170, minibossHp: 520, angelHp: 360, bossHp: 1600, reward: 80, xp: 320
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
    15: [['ATO III · O CAMINHO DAS PÉTALAS', 'O terceiro selo está em Invernália. Contorne o vulcão pelo norte e peça o caminho à Mestra do dojo'], ['ATO III · O GELO', 'Atravesse o pinhal e o lago. A Lira foi levada para a cidadela, no alto da Escada do Sol'],
      ['ATO III · A ESCADA DO SOL', 'A Mira viu uma coisa no salão do trono que você precisa ver. Suba até lá'], ['ATO III · ' + C + ' BAIXA', 'A Lira já saiu daqui. Só o vigia sabe para onde: procure notícia dele na vila']][Math.max(0, Math.min(3, sub))],
    16: [['ATO III · ' + C + ' BAIXA', 'A velha que tricota na porta conhece a torre do vigia. Fale com ela'], ['ATO III · ' + C + ' BAIXA', 'O Anjo foi procurar a gruta que sobe até o vigia. Pergunte dele ao pescador'],
      ['ATO III · O SINO DAS NOVE', 'Ninguém sobe a gruta cansado. Passe a noite na estalagem'], ['ATO III · A ESTALAGEM', 'Fale com o estalajadeiro'], ['ATO III · A ESTALAGEM', 'Suba para o quarto e descanse: amanhã é a gruta']][Math.max(0, Math.min(4, sub))],
    17: [['ATO III · O PORÃO', 'Você foi entregue aos Cobradores. Solte-se e lute'], ['ATO III · O PORÃO', 'Suba a escada e ajude o povo lá fora'],
      ['ATO III · A VILA', 'Não deixe levarem o povo da Baixa para a escada'], ['ATO III · O ANJO VOLTOU', 'Vá até a gruta onde o Anjo espera: é por dentro dela que se chega ao vigia']][Math.max(0, Math.min(3, sub))],
    18: [['ATO III · A GRUTA DO MORRO', 'Entre na gruta e suba até o vigia'], ['ATO III · A GRUTA DO MORRO', 'Vá até o fundo: a passagem para a torre está lá'],
      ['ATO III · A NOITE DOBRADA', 'Entre no portal. Lá dentro, tudo responde ao contrário'], ["ATO III · ZAR'KHAEL", "Atravesse o portal e descubra para onde ZAR'KHAEL mandou a Lira"]][Math.max(0, Math.min(3, sub))],
    19: sub >= 1 ? ['ATO III · O AMANHECER', 'O sol volta à Escada'] : ["ATO III · ZAR'KHAEL", "Derrote ZAR'KHAEL e deixe o dia voltar"]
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
    say(S.seller, 'Opa, amigo, você vai subir pra Invernália com essa roupa? Lá em cima faz cem anos que é noite. Não é jeito de falar, é noite mesmo.', { actor: 'seller' }),
    say(S.hero, 'Vou subir até a cidadela. Tô atrás de uma menina de doze anos. Levaram ela por essa estrada.'),
    say(S.seller, 'De trança? Então eu vi. Semana passada passaram uns Cobradores e compraram um casaco pequeno pra ela. Ela não abriu a boca.', { actor: 'seller' }),
    say(S.seller, 'Só ficou olhando pro sul enquanto eu fechava os botões. Eu tenho filha. Fiquei com aquilo na cabeça a semana toda.', { actor: 'seller' }),
    say(S.hero, 'Ela tava machucada?'),
    say(S.seller, 'Não. Tava com frio e com raiva. Subiram com ela pra escada. O casaco é lã da minha avó, a Sunniva, então frio ela não passou.', { actor: 'seller' })
  ];
}
export function coatAcceptScene() {
  return [
    act('dar-casaco'),
    say(S.seller, 'Pronto. A vó vai gostar de saber que esse foi pra alguém que sobe pra buscar, e não pra levar.', { actor: 'seller' }),
    say(S.seller, 'Abre a mochila, na parte dos equipamentos, e veste agora. Lá em cima os dedos congelam antes de você achar o botão.', { actor: 'seller' })
  ];
}
export function coatRefuseScene() { return [say(S.seller, 'Você que sabe. Se mudar de ideia eu tô aqui, eu não saio dessa barraca nem com nevasca.', { actor: 'seller' })]; }
export function coatNoMoneyScene() { return [say(S.seller, 'São vinte e cinco. Eu queria te fazer mais barato, mas é a lã da vó, e ela vive disso. Junta e volta, eu guardo um do seu tamanho.', { actor: 'seller' })]; }
export const COLD_LINE = 'Não tô sentindo os dedos. Desse jeito eu não aguento uma luta… Melhor voltar e comprar o casaco do Eskil.';

/* ---------- A Escada do Sol ---------- */
export function stairsScene() {
  return [
    shot('escada-do-sol', 6.5, { cam: 'crane', anchor: 'stairs', from: [-26, 10, -34], to: [-12, 22, -16], lookFrom: [0, 4, 10], lookTo: [0, 8, 26] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO III', title: 'A Escada do Sol' }), act('som-descoberta')] }),
    act('heroi-escada'),
    say(S.hero, 'Mira… é gente. É uma cidade inteira de joelhos. Por que eles tão todos olhando escada abaixo?'),
    say(S.rival, 'Porque é por ali que o sol volta. Aqui ele some dois meses no inverno. Quando aparece, todo mundo sobe pra ver o primeiro raio.', { actor: 'rival' }),
    say(S.rival, 'Tinha pão, tinha música, as crianças ficavam acordadas até tarde. Era a melhor noite do ano. Foi nessa noite que tudo parou.', { actor: 'rival' }),
    shot('leif', 3.2, { cam: 'look', on: 'leif', off: [-1.2, 1.05, 2.1], at: [0, .8, 0] }),
    say(S.rival, 'Esse é o meu irmão. O Leif. Ele treinou o outono inteiro pra tocar a trompa quando o raio batesse no primeiro degrau.', { actor: 'rival' }),
    say(S.rival, 'Olha a boca dele. Ele tava puxando o ar. Faz cem anos que ele tá puxando esse ar.', { actor: 'rival' }),
    say(S.hero, 'Eles tão vivos aí dentro?'),
    say(S.rival, 'Tão. Presos na noite mais feliz da vida deles. Quem fez isso achou que tava sendo bom.', { actor: 'rival' }),
    say(S.rival, 'Sobe até o trono. Eu achei uma coisa lá, e é da tua irmã, não é minha pra contar. Eu fico aqui com ele.', { actor: 'rival' })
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
    say(S.fisher, 'Chega mais, não espanta o peixe. Ele não sabe que é noite, então morde igual. É o único aqui que não reclama.', { actor: 'fisher' }),
    say(S.hero, 'Eu tô procurando um homem alto, de asas. Ele veio na minha frente. O senhor viu?'),
    say(S.fisher, 'Vi, e derrubei a vara na água. Desceu da cidadela sem fazer barulho, feito coruja, e foi pro morro leste. Entrou na gruta.', { actor: 'fisher' }),
    say(S.hero, 'E não saiu mais?'),
    say(S.fisher, 'Até agora, não. Mas hoje você não vai atrás. Aqui a gente conta o dia pelo sino, e quando bate nove todo mundo entra e tranca.', { actor: 'fisher' }),
    shot('todos-entram', 4.2, { cam: 'crane', anchor: 'snowcity', from: [-14, 12, 22], to: [-10, 9, 16], lookFrom: [0, 1, -4], lookTo: [0, 1, -4] }, { with: [act('todos-entram'), act('ato3-anoitecer')] }),
    say(S.fisher, 'Olha ele aí, nove horas. É quando os Cobradores passam. Vai pra estalagem do Bjørn, moço. E fecha a porta por dentro.', { actor: 'fisher' })
  ];
}
/** Compatibilidade: o antigo "villagerScene" agora é o sino das nove sem o pescador (usado só se o save pular a Sunniva). */
export function villagerScene() {
  return [
    shot('todos-entram', 4.2, { cam: 'crane', anchor: 'snowcity', from: [-14, 12, 22], to: [-10, 9, 16], lookFrom: [0, 1, -4], lookTo: [0, 1, -4] }, { with: [act('todos-entram'), act('ato3-anoitecer')] }),
    say(S.hero, 'O sino bateu nove e todo mundo entrou ao mesmo tempo. Não ficou nem cachorro na rua.')
  ];
}
export function innScene() {
  return [
    say(S.hero, 'Boa noite. Tem quarto? Quanto que é?'),
    say(S.keeper, 'Boa noite é o que não falta aqui. São duas moedas, com sopa. Senta, você tá branco de frio.', { actor: 'keeper' }),
    say(S.keeper, 'E essa mão aí? Ela tá… ela tá acesa?', { actor: 'keeper' }),
    say(S.hero, 'É uma história comprida. Não machuca ninguém, pode ficar tranquilo.'),
    say(S.keeper, 'Não, não, eu não falei nada. É que… nada. Sobe, segunda porta. A cama é boa. Descansa, moço. De verdade.', { actor: 'keeper' })
  ];
}
export function bedScene() {
  return [
    say(S.hero, 'Minhas pernas não são mais minhas. Andei oito quilômetros na neve.'),
    say(S.hero, 'O estalajadeiro não me olhou no olho nenhuma vez. Amanhã eu pergunto. Só vou fechar o olho um pouco…'),
    act('dormir'), wait(1.6)
  ];
}
export function cellarScene() {
  return [
    act('acordar-preso'), wait(1.4),
    say(S.hero, 'Minha cabeça… Isso é corrente. Eu tô no porão. A sopa. Ele botou alguma coisa na sopa.'),
    shot('porao', 2.4, { cam: 'look', on: 'keeper', off: [2.6, 1.8, 3.4], at: [0, 1.2, 0] }, { with: [act('olhar-correntes')] }),
    say(S.keeper, 'Me desculpa. Pelo amor de Deus, me desculpa. A Elin tá no degrau de baixo da escada. É da minha família. Ela tem doze anos.', { actor: 'keeper' }),
    say(S.keeper, 'Era irmã do meu avô. A gente promete ir buscar ela desde então. Eles juraram derreter o degrau se eu entregasse a mão acesa.', { actor: 'keeper' }),
    say(S.demon, 'E a gente derrete, ué. Igual fez com o Gero. Só que ela vai acordar, não vai te conhecer e vai te chamar de "senhor".'),
    say(S.keeper, 'Não. Vocês disseram que ela ia voltar pra casa. Vocês disseram!', { actor: 'keeper' }),
    act('derrubar-estalajadeiro'), wait(1.1),
    say(S.demon, 'Cansei dele. E você, o vigia quer de joelhos na escada, com os outros. Não dói. Lá ninguém sofre e ninguém vai embora.'),
    say(S.hero, 'Eu olhei pra eles de perto. Ninguém sofre, e ninguém vive também. Eu tenho uma irmã pra buscar.'),
    act('romper-correntes')
  ];
}
export function cellarDefeatScene() {
  return [
    say(S.demon, 'Para, para! Eu só obedeço! O vigia não é ruim, ele só não quer que amanheça!'),
    say(S.hero, 'Que homem não quer que amanheça? Explica isso direito.'),
    say(S.demon, 'Ele viu da torre, na noite da festa. Vinha carroça com bandeira preta pela estrada do sul. Era a peste. Ia chegar junto com o sol.'),
    say(S.demon, 'Então ele segurou a noite. Todo mundo feliz, ninguém doente. A gente acha que ele fez certo.'),
    say(S.hero, 'E a menina que tava no trono? Doze anos, cabelo trançado. Pra onde mandaram ela?'),
    say(S.demon, 'Não deu certo com ela, o gelo não pegava. Mandaram pro sul, pela estrada do correio. Mais que isso só o vigia sabe, eu juro—'),
    shot('eliminar3', 2.6, { cam: 'look', on: 'enemy', off: [2.4, 1.6, 3], at: [0, 1, 0] }, { with: [act('eliminar3')] }),
    say(S.keeper, 'Vai, moço. Eu não mereço que você me perdoe. Mas se a Elin acordar hoje, eu quero estar lá embaixo com um cobertor.', { actor: 'keeper' })
  ];
}
export function raidScene() {
  return [
    shot('cidade-em-chamas', 3.4, { cam: 'crane', anchor: 'snowcity', from: [-16, 14, 20], to: [-9, 7, 13], lookFrom: [0, 1, -2], lookTo: [0, 1, -2] }, { with: [act('cidade-em-chamas')] }),
    say(S.hero, 'Tão puxando o povo pra fora de casa. Vão levar todo mundo pra escada por minha causa.'),
    say(S.demon, 'Vocês esconderam o homem da mão acesa! Quem esconde, ajoelha! É ordem do vigia!'),
    say(S.hero, 'Ninguém me escondeu! Eu tô aqui. Larga eles e vem falar comigo!'),
    say(S.demon, 'Esses três já tão na corrente. Se quer tanto, vem soltar.'),
    act('surgir-quatro')
  ];
}
/** Depois da luta na vila: o Aethraziel volta da gruta. */
export function angelReturnScene() {
  return [
    shot('anjo-volta', 2.6, { cam: 'look', on: 'hero', off: [3.6, 2.4, 4.4], at: [0, 1.2, 0] }, { with: [act('ato3-anjo-chega')] }),
    say(S.guide, 'Perdoe-me. A gruta é funda, e eu não ouvi o sino. Deixe-me ver esse corte.'),
    act('ato3-anjo-cura'),
    say(S.hero, 'Na muralha você falou "fui eu" e me mandou subir a escada. Você acha que dá pra soltar isso e sair andando?'),
    say(S.guide, 'Não. Você tem razão em estar zangado. Há uma parte que eu ainda não sei como lhe dizer.'),
    say(S.hero, 'Então aprende. Porque eu vou perguntar de novo.'),
    say(S.guide, 'Eu sei que vai. Achei o caminho: a gruta sobe por dentro da montanha até a torre do vigia. Venha.')
  ];
}
/** Compatibilidade com testes e saves antigos: a cena da guilhotina saiu; o nome aponta para a volta do Anjo. */
export const guillotineScene = angelReturnScene;
export function caveArrivalScene() {
  return [
    say(S.guide, 'É aqui. O homem que cuidava do espelho da torre subia por dentro, para não enfrentar o vento.'),
    say(S.hero, 'O pai da Sunniva. O Arne. Ela me falou dele.'),
    say(S.guide, 'Os degraus ainda estão lá. Mas o gelo nasce aqui dentro, como água de uma fonte, e o frio aumenta a cada passo.'),
    say(S.hero, 'Se a Lira passou por esse frio, eu também passo. Vamos.')
  ];
}
export function caveEndScene() {
  return [
    say(S.hero, 'Acabou? Não tem escada, não tem porta, não tem nada. É só parede.'),
    say(S.guide, 'Olhe para trás.'),
    shot('portal-atras', 2.6, { cam: 'look', on: 'portal', off: [.7, -.3, -7], at: [0, -.2, 0] }, { with: [act('portal-atras')] }),
    say(S.hero, 'Isso não tava aí. A gente acabou de passar por esse lugar!', { actor: 'plano' }),
    say(S.guide, 'É a noite dobrada. Lá dentro o que era frente vira costas. Se o corpo pedir para ir à direita, vá à esquerda.'),
    say(S.hero, 'E você vem comigo, né?'),
    say(S.guide, 'Ele me conhece. Se eu entrar, ele fecha a passagem com você dentro. Vá. Eu te espero na escada, e dessa vez eu respondo.'),
    act('anjo-some')
  ];
}
export function distortedScene() {
  return [
    act('ato3-piscar'), wait(1.2),
    say(S.hero, 'Que enjoo. Eu vou pra frente e ando pra trás. Calma… é só fazer ao contrário.'),
    shot('guardiao', 2.2, { cam: 'look', on: 'enemy', off: [2, 2.2, 4.6], at: [0, 2, 0] }, { with: [act('ato3-surgir-guardiao')] }),
    say(S.miniboss, 'Então é você. Cem anos eu carrego bloco de gelo morro acima, toda noite, pra nenhum degrau pingar. E você vem derreter tudo.'),
    say(S.hero, 'Você tá cansado. Dá pra ver daqui. Larga isso e vai pra casa.'),
    say(S.miniboss, 'Que casa? Se amanhecer, eu viro só um homem velho com frio, e todo mundo que eu conheci já foi. Aqui eu ainda sirvo pra alguma coisa.')
  ];
}
export function distortedDefeatScene() {
  return [
    say(S.miniboss, 'Ele vai me congelar por isso. Eu vi o que ele faz com quem falha.'),
    say(S.hero, 'Ele quem? Como era o nome dele antes?'),
    say(S.miniboss, 'Halvard. Era o vigia do sol. Homem bom. Todo ano, quando o raio batia, ele chorava lá da torre, e a gente ria dele com carinho.'),
    say(S.boss, 'Você falou demais, amigo.', { actor: 'sky' }),
    act('queimar'), wait(1.8),
    say(S.hero, 'Ele carregou gelo pra você por cem anos! Ele era teu amigo!'),
    say(S.boss, 'Por isso mesmo. Agora ele não sente mais frio. É a única coisa boa que eu ainda sei dar. Sobe, rapaz. Vem conversar.', { actor: 'sky' }),
    act('portal-zarkhael')
  ];
}
export function zarkhaelIntroScene() {
  return [
    say(S.boss, 'Você subiu pela minha escada. Então viu o rosto deles. Me diz com sinceridade: algum tava triste?'),
    say(S.hero, 'Não. E o menino da trompa tá há cem anos sem conseguir soltar o ar.'),
    say(S.boss, 'Daqui de cima eu vi a peste chegando. Contei as carroças. Dezessete. Eu conhecia cada criança que tava naquela escada.'),
    say(S.boss, 'Em cem anos, ninguém lá enterrou um filho. O que você teria feito no meu lugar?'),
    say(S.hero, 'Não sei. Talvez a mesma coisa. Mas eu teria perguntado pra eles.'),
    say(S.boss, 'Alguém também não deixou você ir, rapaz. Quem te trouxe de volta perguntou se você queria?')
  ];
}
export function zarkhaelDefeatScene() {
  return [
    say(S.boss, 'Foi a noite mais feliz da minha vida. A Ragnhild segurando a minha mão, com farinha nos dedos. O menino enchendo o peito pra tocar.'),
    say(S.boss, 'Aí eu olhei pra estrada do sul. E pensei: só mais um pouco. Deixa eles terem só mais um pouco.'),
    act('memoria'),
    say(S.hero, 'Eu entendo. Mas o dia era deles, Halvard. Mesmo com a peste vindo. Você não podia escolher por todo mundo.'),
    say(S.boss, 'A sua menina me falou igualzinho. Doze anos, batendo o queixo, e me dando bronca. O gelo não segurava ela.'),
    say(S.hero, 'Isso é bem a Lira. Pra onde você mandou ela?'),
    say(S.boss, 'Pro sul, pelo correio. Quem guarda ela agora é o Guardião das Promessas. Ele não é de bater. Ele esconde. Toma cuidado.'),
    say(S.boss, 'Vira o espelho por mim, rapaz. Eu fiquei cem anos do lado dele e nunca tive coragem.'),
    act('dimensao-desaba'), wait(2)
  ];
}
/** O fim do ato: o primeiro raio em cem anos. luvas = a Sunniva mandou as luvas e o herói pôs nas mãos do Arne. */
export function dawnScene(luvas = false) {
  return [
    act('ato3-amanhecer'),
    shot('espelho', 4.2, { cam: 'look', on: 'mirror', off: [12, 6, -24], at: [0, 0, 0] }, { with: [act('virar-espelho')] }),
    shot('primeiro-raio', 5, { cam: 'crane', anchor: 'stairs', from: [-24, 14, -30], to: [-5, 3.4, -9], lookFrom: [0, 4, 12], lookTo: [0, 4, 14] }, { with: [act('degelo')] }),
    say(S.crowd, 'O sol! O sol voltou! Olha, gente, olha ele ali!', { actor: 'plano' }),
    shot('arne', 3, { cam: 'look', on: 'arne', off: [1.4, 1.5, 2.8], at: [0, 1.1, 0] }, { with: [act('arne-levanta')] }),
    ...(luvas ? [say(S.arne, 'De quem são essas luvas? Espera… esse é o ponto da minha mulher. Foi ela que fez?', { actor: 'arne' }),
      say(S.hero, 'Foi a tua filha. A Sunniva. Seu Arne, escuta com calma: ela tem cento e três anos. Tá lá embaixo, na porta de casa.'),
      say(S.arne, 'Não, moço. A Sunniva tem três anos. Ela tá com febre, eu prometi levar pão de sol pra ela…', { actor: 'arne' }), say(S.arne, '…Cento e três. E ela lembrou que eu tinha frio nas mãos. Me dá licença. Eu tô muito atrasado.', { actor: 'arne' })]
      : [say(S.arne, 'Que frio nas mãos… Cadê todo mundo? Cadê a minha menina? A Sunniva tava com febre, eu preciso descer.', { actor: 'arne' }),
        say(S.hero, 'Ela tá lá embaixo, na porta de casa. Passou muito tempo, seu Arne. Ela tem cento e três anos. Ela te espera.')]),
    act('arne-desce'),
    shot('leif', 3.4, { cam: 'look', on: 'leif', off: [-1.2, 1.1, 2.1], at: [0, .8, 0] }, { with: [act('heroi-escada'), act('leif-envelhece')] }),
    say(S.rival, 'Leif! Leif, olha pra mim. Sou eu.', { actor: 'rival' }),
    say(S.leif, 'Mira…? Ué. Você está igual. Por que a minha mão tá assim?', { actor: 'leif' }),
    say(S.rival, 'Eu fiz um contrato com a Ganância, pra não envelhecer enquanto te esperava. Ela disse que os anos iam ficar guardados. Eu não perguntei onde.', { actor: 'rival' }),
    say(S.leif, 'Ah. Ficaram. Comigo.', { actor: 'leif' }),
    say(S.leif, 'Não chora, vai. Eu ia ficar velho de qualquer jeito. Pelo menos foi rápido, e foi com você aqui. Ficou bonito, o sol.', { actor: 'leif' }),
    say(S.leif, 'Você recebeu a minha carta? Eu deixei no correio antes de subir. Era importante.', { actor: 'leif' }),
    say(S.rival, 'Que carta? Leif, que carta? Espera, fica comigo mais um pouco, me conta!', { actor: 'rival' }),
    shot('leif-parte', 3.2, { cam: 'look', on: 'leif', off: [-1.6, 1.5, 2.6], at: [0, .9, 0] }, { with: [act('leif-parte')] }),
    say(S.rival, 'Cem anos eu esperei aqui do lado. E ele tinha me escrito. Eu nunca recebi nada.', { actor: 'rival' }),
    say(S.rival, 'O correio ia pro sul. Alguém guardou essa carta, e eu vou achar. Não vem atrás de mim agora. Por favor.', { actor: 'rival' }),
    act('ato3-mira-parte'),
    shot('petala', 3, { cam: 'look', on: 'hero', off: [.8, 1.7, 1.6], at: [0, 1.2, .2] }, { with: [act('petala-cai')] }),
    say(S.hero, '(A flor do galho da Mestra soltou uma pétala. É a primeira coisa que caiu em Invernália em cem anos. Ela disse que seria assim.)'),
    act('anjo-escada'),
    say(S.guide, 'Eu disse que te esperava na escada. E disse que ia responder.'),
    say(S.hero, 'Então responde. O vigia perguntou se quem me trouxe de volta me perguntou alguma coisa. Perguntou?'),
    say(S.guide, 'Não. Não houve tempo, e eu tive medo da sua resposta. Você teria dito não, se soubesse o preço.'),
    say(S.hero, 'Que preço?'),
    say(S.guide, 'Eu ainda não consigo dizer. É a verdade, e hoje é tudo o que eu consigo lhe dar.'),
    say(S.hero, '…Tá. A Lira foi mandada pro sul, pelo correio, pra um tal de Guardião das Promessas. Primeiro ela. Depois a gente termina essa conversa.'),
    say(S.guide, 'É justo. Desça pela estrada das cartas. Eu vou pelo alto, ver se a levaram por outro caminho. O dia está claro, pela primeira vez.'),
    act('ato3-escuro'), wait(1.4),
    act('ato-4'), wait(3.4), act('fecha-cartao')
  ];
}
