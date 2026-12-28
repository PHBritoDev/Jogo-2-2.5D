/**
 * Mod 418 — Ato V · O PRÊMIO (BIBLIA.md v2). Dados e cenas puras; o diretor (cutscenes3d.js) toca as cenas.
 *
 * Pergunta do ato: "Eu faria o mesmo que eles?"  · Perda: o prêmio (o herói recusa para vencer a última rodada).
 * Memória da Lira: "Eu não quero um herói. Quero meu irmão." (no Muro das Crianças da Via dos Contratados).
 *
 * O Coliseu promete devolver o que cada um perdeu se ele vencer sete lutas. Os seis contratados são gente com nome e com
 * um pedido pequeno e concreto (regra 7); o contrato os transforma no que precisam ser para ganhar (por isso viram
 * demônios na arena). A sétima luta é contra a sombra do herói, que quer o prêmio mais do que todos. Quando a sombra cai,
 * o prêmio sobe do subterrâneo: a vida de antes, sem marca e sem morte. Pegar = assinar de novo (perde). Largar a espada =
 * "stans missus", os dois saem de pé: o contrato não tem vencedor para pagar e se desfaz. Mira, na arquibancada, tinha
 * roubado a página do herói do livro do Editor e joga para ele: é isso que a Ganância vai cobrar dela no Ato VI.
 *
 * Etapa 25 (sub-etapas salvas em act1Sub):
 *  0 a Via dos Contratados · 1 a festa da véspera (contratados e a mesa do Editor) · 2 de manhã, o portão do Coliseu
 *  3 a 9 as sete lutas (6 contratados + a sombra) · depois, o Ato VI (passo 27).
 */
export const ACT5N = { step: 25, via: 0, feast: 1, arena: 2, firstRound: 3, next: 27, celestialCost: 220 };

/** Os seis contratados e a sombra (rig = modelo do inimigo na arena; aura = cor do que cada um quer de volta). */
export const CONTRATADOS = Object.freeze([
  { id: 'ivo', name: 'Ivo', title: 'IVO · O DOURADO', from: 'Eldória', wants: 'voltar a ser carne', rig: 'enemy1', profile: 'evo1', hp: 700, scale: 1.05, aura: 0xffc23a, look: { outfit: 1, variant: 'Homem-Mercador' }, sex: 'man',
    feast: [['Ivo', 'Não aperta a minha mão, não é falta de educação. O ouro já passou do cotovelo. Se eu fechar com força, quebro a tua.'],
      ['heroi', 'Você é de Eldória? O Bispo do ouro caiu. Isso não devia ter saído?'],
      ['Ivo', 'Saiu de quase todo mundo. O meu ficou, porque eu já tinha assinado aqui. Assinei uma semana antes de ele cair. Uma semana.'],
      ['Ivo', 'A minha filha, a Nina, pega no meu dedo pra atravessar a rua. Eu vejo que ela tá pegando. Sentir, eu não sinto.'],
      ['Ivo', 'É só isso que eu quero. Sentir a mão da menina. Não é muita coisa, é?']],
    intro: [['Ivo', 'É você? Ah, não. Eu tava torcendo pra não ser você. A Nina tem quatro anos. Desculpa.'],
      ['heroi', 'Eu sei. Não precisa pedir desculpa.']],
    outro: [['Ivo', 'Eu ergui o dedo! Você viu, seu juiz? Eu ergui o dedo!'],
      ['Editor', 'O público não se manifestou. Contrato é contrato.'],
      ['heroi', 'Para com isso! Ele já perdeu, deixa ele ir embora!']] },
  { id: 'marta', name: 'Marta', title: 'MARTA DO VAU', from: 'Eldória', wants: 'o filho afogado', rig: 'demonio2', profile: 'evo2', hp: 760, scale: 1, aura: 0x4a9ad8, look: { outfit: 2, variant: 'Mulher-Pescadora' }, sex: 'woman',
    feast: [['Marta', 'Senta, come alguma coisa. Você tá magro. O Caio também não comia, eu tinha que inventar história pra cada colherada.'],
      ['heroi', 'O Caio é seu filho?'],
      ['Marta', 'Sete anos. Veio a cheia, a gente tava atravessando o Vau das Pedras, e a mão dele escorregou da minha. Foi isso. Escorregou.'],
      ['Marta', 'Falaram que o Coliseu devolve. Eu não perguntei como, nem em que estado. Eu não quis saber.'],
      ['heroi', 'E se não for ele que voltar?'],
      ['Marta', 'Eu penso nisso toda noite. …Come, vai, que esfria.']],
    intro: [['Marta', 'Eu nem sei lutar, sabia? Eles põem uma coisa dentro da gente e o braço vai sozinho. Se cuida, filho.']],
    outro: [['Marta', 'Tudo bem, filho. Tudo bem. Você segurou firme. É assim que segura.']] },
  { id: 'anselmo', name: 'Anselmo', title: 'ANSELMO DE CINZÁRIA', from: 'Cinzária', wants: 'poder morrer', rig: 'demonio3', profile: 'evo3', hp: 820, scale: 1, aura: 0x9a948c, look: { outfit: 0, variant: 'Homem-Idoso' }, sex: 'man',
    feast: [['Anselmo', 'Opa, é o moço da estrada? Ou não é? Desculpa. Com cento e quarenta anos, todo rosto parece que eu já vi.'],
      ['heroi', 'O sino tocou em Cinzária, seu Anselmo. Os outros descansaram.'],
      ['Anselmo', 'Eu ouvi lá de longe. Parei, tirei o chapéu e esperei a minha vez. Não aconteceu nada. Foi todo mundo, e eu fiquei do lado de fora.'],
      ['Anselmo', 'Aí eu continuei andando. Aqui perguntaram o que eu queria. Eu falei: deitar e não acordar. O homem anotou sem levantar a cabeça.'],
      ['Anselmo', 'Minha mulher tá me esperando faz quarenta e dois anos. Ela nunca gostou de atraso.']],
    intro: [['Anselmo', 'Bate com vontade, moço. Não fica com dó. Faz trinta anos que eu tô pronto.']],
    outro: [['Anselmo', 'Ah… olha só. Deu sono. Faz tanto tempo que não me dá sono.'],
      ['heroi', 'Descansa, seu Anselmo.']] },
  { id: 'gero', name: 'Gero', title: 'GERO DE INVERNÁLIA', from: 'Invernália', wants: 'os cem anos de volta', rig: 'demonio2', profile: 'elite2', hp: 1100, scale: 1.3, aura: 0xbfe8ff, look: { outfit: 3, variant: 'Homem-Ferreiro' }, sex: 'man',
    feast: [['Gero', 'Foi você que derreteu a escada? Falaram que foi um homem de mão acesa.'],
      ['heroi', 'Fui eu.'],
      ['Gero', 'Podia ter vindo dois invernos antes. Me descongelaram sozinho lá em Invernália, só pra mostrar que dava. Eu fui correndo pra casa.'],
      ['Gero', 'Uma velhinha abriu a porta. Me chamou de "senhor" e perguntou se eu queria um copo de água. Era a minha filha.'],
      ['Gero', 'Eu não tive coragem de falar quem eu era. Ela morreu naquele inverno. Eu quero os cem anos. Se não der cem, um já serve.']],
    intro: [['Gero', 'Um ano. Eu só quero um ano com ela pequena. Sai da frente, por favor.']],
    outro: [['Gero', 'Eu devia ter falado. "Sou eu, filha." Ela tava ali, com o copo na mão. Era só falar.']] },
  { id: 'dalva', name: 'Dalva', title: 'DALVA DA FIGUEIRA', from: 'Eldória', wants: 'a casa penhorada', rig: 'enemy1', profile: 'elite1', hp: 1180, scale: 1.35, aura: 0x9a6a3a, look: { outfit: 1, variant: 'Mulher-Padeira' }, sex: 'woman',
    feast: [['Dalva', 'Você é de Eldória? Então conhece a casa da figueira, ali na saída, do telhado torto. Era da minha mãe, e antes da mãe dela.'],
      ['heroi', 'Conheço. Eu roubava figo lá quando era pequeno.'],
      ['Dalva', 'Então era você! Minha mãe jurava que era morcego. …Eu penhorei a casa no Téo, no ano ruim, pra comprar pão.'],
      ['Dalva', 'Três meses de atraso e ele trocou a fechadura. Eu ainda tenho a chave velha. Não abre nada, mas eu durmo com ela na mão.'],
      ['Dalva', 'Não quero ouro nenhum. Eu quero entrar em casa e pôr a panela no fogo.']],
    intro: [['Dalva', 'O ladrão de figo contra a dona da figueira. Que coisa, né? Se eu entrar em casa hoje, deixo você subir na árvore.']],
    outro: [['Dalva', 'Se você passar por lá… pega um figo. Agora eu deixo.']] },
  { id: 'caetano', name: 'Caetano', title: 'CAETANO, IRMÃO DE BIA', from: 'Eldória', wants: 'a irmã levada como garantia', rig: 'enemy4', profile: 'elite4', hp: 1300, scale: 1.4, aura: 0xd0102a, look: { outfit: 0, variant: null }, sex: 'man',
    feast: [['Caetano', 'Eu vi você chegando e pensei: esse aí também veio por causa de alguém. Quem é?'],
      ['heroi', 'A minha irmã, a Lira. Doze anos. Levaram ela como garantia.'],
      ['Caetano', 'A minha é a Bia. Dez. Mesmo papel, mesma palavra. "Garantia". Parece que tão falando de um saco de farinha.'],
      ['Caetano', 'Aqui me disseram: ganha as sete e ela volta. Eu assinei antes de o homem terminar a frase. Você não assinaria?'],
      ['heroi', 'Assinaria.'],
      ['Caetano', 'Então um de nós dois vai ter que explicar pra uma menina por que não voltou. Tomara que a gente não se cruze.']],
    intro: [['Caetano', 'A gente se cruzou. Se eu ganhar, a Bia volta. E se você ganhar, quem busca ela?'],
      ['heroi', 'Eu. Eu vou atrás das duas.'],
      ['Caetano', 'Não promete isso. Ninguém aqui pode prometer nada.']],
    outro: [['Caetano', 'Ela tem dez anos e uma pinta aqui, no queixo. Só dorme com a porta aberta. Não esquece da porta.'],
      ['heroi', 'Não esqueço. Uma pinta no queixo e a porta aberta.']] }
]);
export const SHADOW = Object.freeze({ id: 'sombra', title: 'A SUA SOMBRA', rig: 'sombra', profile: 'sombra', hp: 'hero', scale: 1, aura: 0xffd36a });
/** As sete lutas: uma por contratado e a sombra por último. */
export const ROUNDS = Object.freeze([...CONTRATADOS, SHADOW].map((c, i) => Object.freeze({ n: i + 1, id: c.id, aura: c.aura, foes: [{ rig: c.rig, name: c.title, profile: c.profile, hp: c.hp, scale: c.scale }] })));
export function roundForSub(sub) { const i = sub - ACT5N.firstRound; return i >= 0 && i < ROUNDS.length ? ROUNDS[i] : null; }
export function subForRound(n) { return ACT5N.firstRound + n - 1; }
export function act5Presentation(sub = 0) {
  if (sub <= ACT5N.via) return { title: 'ATO V · A VIA DOS CONTRATADOS', objective: 'Levaram a Lira pela porta do leste do Coliseu. Siga a Via dos Contratados até lá' };
  if (sub === ACT5N.feast) return { title: 'ATO V · A FESTA DA VÉSPERA', objective: 'Converse com quem vai lutar e procure o Editor: é ele quem cuida da porta do leste' };
  if (sub === ACT5N.arena) return { title: 'ATO V · O PRÊMIO', objective: 'A porta do leste só abre depois de sete lutas. Entre na arena' };
  const r = roundForSub(sub);
  return r ? { title: 'ATO V · LUTA ' + r.n + ' DE ' + ROUNDS.length, objective: r.id === 'sombra' ? 'Vença a sua sombra' : 'Vença ' + CONTRATADOS[r.n - 1].name } : null;
}

/** Inventário: a melhor espada que o jogador tem (maior dano). */
export function bestSword(swords, owned) {
  let best = 'prota';
  for (const id of Object.keys(swords)) if ((id === 'prota' || owned.has(id)) && swords[id].damage > swords[best].damage) best = id;
  return best;
}

export const SPEAKERS5 = { hero: 'heroi', mira: 'Mira', editor: 'Editor', vero: 'Vero', fausto: 'Fausto', nico: 'Nico', lira: 'Lira (memória)', sombra: 'A sua sombra' };
const S = SPEAKERS5;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });
const ask = id => ({ type: 'ask', id });
const lines = (L, actor, name) => L.map(([who, text]) => say(who === 'heroi' ? S.hero : who, text, who === name && actor ? { actor } : undefined));

/* ---------- A Via (Mod 448, N1: conversa de gente) ----------
 * Pesquisa: em NieR: Automata e Undertale o inimigo com nome e pedido pesa mais do que o inimigo forte. Por isso cada
 * contratado conta uma coisa pequena e concreta na festa, e a luta dele volta nela. */
/** Fala de saída na praça da torre (o herói sozinho; a Mira já foi). */
export function viaStartLines() {
  return [
    { who: 'heroi', text: 'O VÉRAXION disse que alguém mandou o Aethraziel me buscar. E ele não aparece desde a escada. Deve saber que eu vou perguntar.' },
    { who: 'heroi', text: 'Uma coisa de cada vez. A Lira passou pela porta do leste do Coliseu. Então é pra lá que eu vou.' }
  ];
}
/**
 * Mod 469 — o envelope que o VÉRAXION guardou. O que tiraram do herói no céu volta pelo correio, sem remetente: é a primeira
 * pista de que quem mandou o Aethraziel e quem devolveu as asas podem não ser a mesma pessoa. A partir daqui ele voa.
 */
export function asasVoltamScene() {
  return [
    { type: 'shot', id: 'envelope', dur: 1.6, args: { cam: 'look', on: 'hero', off: [-.9, 1.5, 2], at: [0, 1.3, .1] }, with: [{ id: 'envelope' }] },
    { type: 'say', who: 'heroi', text: '"Traga-o de volta." Só isso. Nem um nome embaixo.' },
    { type: 'shot', id: 'pena', dur: 2.6, args: { cam: 'look', on: 'hero', off: [-.7, 1.35, 2.5], at: [0, 1.75, .2] }, with: [{ id: 'pena-sai' }] },
    { type: 'say', who: 'heroi', text: 'Uma pena. Tá queimada na ponta.' },
    { type: 'shot', id: 'asas-voltam', dur: 4.4, args: { cam: 'orbit', on: 'hero', from: 2.5, to: 5.5, r: 4.8, h: 1.5 }, with: [{ id: 'asas-voltam' }] },
    { type: 'say', who: 'heroi', text: 'São minhas. Eu lembro do peso delas.' },
    { type: 'say', who: 'heroi', text: 'Alguém tirou isso de mim. E alguém pôs no correio pra eu ter de volta.' },
    { type: 'say', who: 'heroi', text: 'Depois eu descubro quem. Agora eu chego na Lira mais rápido.' }
  ];
}
/** Memória da Lira no Muro das Crianças; no canto, um desenho novo que só ela faria. */
export function liraWallLines() {
  return [
    { who: S.lira, text: 'Olha, eu desenhei você. Com espada e tudo. Esse caído aqui é o gigante.' },
    { who: 'heroi', text: 'Ficou bonito. Mas o meu braço é desse tamanho?' },
    { who: S.lira, text: 'É pra dar medo. Eu ia te dar, mas aí eu risquei. O Téo falou que você queria lutar nos jogos pra pagar o pão.' },
    { who: 'heroi', text: 'Eu só perguntei quanto pagavam.' },
    { who: S.lira, text: 'E se você não voltar, quem é que me corrige quando eu conto errado? Eu não quero um herói. Quero meu irmão.' },
    { who: 'heroi', text: 'Naquele ano eu não fui. …Espera. Esse desenho no canto é novo. Um pão partido, com uma metade maior que a outra.' },
    { who: 'heroi', text: 'Foi ela. Ela passou por aqui, e deixou isso pra eu ver.' }
  ];
}
/** O menino da carroça das fichas (Nico) e a mãe. */
export const NICO_LINES = Object.freeze({
  ask: [{ who: S.nico, text: 'Moço, uma ficha caiu ali na estrada! Pega pra mim? A mãe não consegue mais abaixar, e eu não posso soltar a mão dela.' }],
  thanks: [{ who: S.nico, text: 'Valeu! Cada ficha é um pão. Quem assiste à luta inteira ganha uma. Hoje a gente janta!' }, { who: 'Mãe do Nico', text: 'Ele acha que os lutadores brincam de brigar. Eu deixo. Já basta ele me ver ficando dourada.' }],
  done: [{ who: S.nico, text: 'Amanhã eu vou te ver lutar. Eu sempre torço pra quem tá perdendo. Alguém tem que torcer, né?' }]
});
/** O desertor que os Cobradores arrastam de volta (luta na Via dos Túmulos) e o que ele diz depois. */
export function desertorBarkLines() { return [{ who: S.fausto, text: 'Me solta! Eu já falei que desisto! Eu não quero mais nada!' }, { who: 'Cobrador', text: 'Não existe desistir, seu Fausto. Tá na cláusula nove. Colabora, que eu também quero ir pra casa.' }]; }
export function desertorLines() {
  return [
    { who: S.fausto, text: 'Obrigado. São os mesmos Cobradores do Bispo, sabia? O patrão caiu e eles arrumaram outro na mesma semana.' },
    { who: 'heroi', text: 'Por que você fugiu?' },
    { who: S.fausto, text: 'Eu assinei pela Teresa, minha mulher. Febre, três dias. Disseram que devolviam ela. Eu cheguei a ganhar duas lutas.' },
    { who: S.fausto, text: 'Na segunda, o outro me pediu desculpa antes de cair. Ele só queria o pai de volta. A Teresa ia ter vergonha de mim.' },
    { who: 'heroi', text: 'Alguém já ganhou as sete?' },
    { who: S.fausto, text: 'Eu vi um. Pegou o prêmio, sorriu, e foi sentar na arquibancada. Tá sentado lá até hoje. Eu vou pra casa, moço.' }
  ];
}
/** Vero, o veterano que virou juiz (o "summa rudis"): ensina a regra que decide o ato. */
export function veteranLines() {
  return [
    { who: S.vero, text: 'Você tem cara de quem vai assinar. Senta aí. Não vou tentar te convencer, já desisti disso. Só escuta a história de um velho.' },
    { who: S.vero, text: 'Eu lutei lá dentro com o Prisco. Nove horas. Ninguém levantava mais o braço. Eu olhei pra ele e ergui o dedo, assim.' },
    { who: 'heroi', text: 'O que quer dizer?' },
    { who: S.vero, text: 'Quer dizer "pra mim chega". E ele ergueu o dele também. O juiz nunca tinha visto aquilo. Mandou os dois embora, vivos.' },
    { who: 'heroi', text: 'E o contrato?' },
    { who: S.vero, text: 'Contrato só paga quem vence. Sem vencedor, não tem a quem pagar nem de quem cobrar. Chama stans missus: os dois saem de pé.' },
    { who: 'heroi', text: 'E por que ninguém mais faz isso?' },
    { who: S.vero, text: 'Porque na hora a gente quer o prêmio. O Prisco quis tanto que voltou e assinou de novo. Tá enterrado ali atrás. Hoje o juiz sou eu.' }
  ];
}
/** Fala do herói quando já conversou com os seis: a pergunta do ato. */
export function questionLines() { return [{ who: 'heroi', text: 'O Ivo quer sentir a mão da filha. A Marta quer o menino dela. O Anselmo só quer dormir. Não tem ninguém ruim nessa mesa.' }, { who: 'heroi', text: 'Se me oferecessem a Lira em casa agora, eu assinava sem ler. Eu faria o mesmo que eles?' }]; }
/** A mesa do Editor: o contrato. O Editor é o enviado da Ganância que paga os jogos. */
export function signScene() {
  return [
    say(S.editor, 'Sente, sente. Prove o cordeiro, hoje é por conta da casa. Você é o rapaz da mão acesa, certo? Já me falaram de você.', { actor: 'editor' }),
    say(S.hero, 'Eu não quero prêmio nenhum. Só quero passar. Levaram a minha irmã pela porta do leste.'),
    say(S.editor, 'A menina de trança. Passou, sim, muito bem educada. Mas aquela porta só abre depois de sete lutas. Não sou eu que quero, é a porta.', { actor: 'editor' }),
    say(S.editor, 'E quem vence as sete recebe de volta o que perdeu. No seu caso, a vida de antes, imagino. Três dias debaixo da terra devem pesar.', { actor: 'editor' }),
    say(S.hero, 'E quem perde?'),
    say(S.editor, 'Assiste. Amanhã, olhe a arquibancada. Casa cheia toda noite, e ninguém nunca pediu para ir embora.', { actor: 'editor' }),
    say(S.hero, '"Não assina nada", ela falou. …Não tem outra porta, tem?'),
    say(S.editor, 'Não tem. Repita comigo, é a tradição: eu aceito ser queimado, amarrado, ferido e morto pelo ferro.', { actor: 'editor' }),
    say(S.hero, 'Eu aceito. Tudo isso aí. Me dá a pena.'),
    act('assinar'), wait(1.4),
    say(S.editor, 'Que letra bonita. Amanhã cedo, no portão. Tente dormir. Os outros nunca conseguem.', { actor: 'editor' }),
    act('escuro5'), wait(1.1), act('manha'), wait(2.8), act('fecha-cartao')
  ];
}
/** De manhã, no portão. O Vero repete a regra para quem passou direto por ele na estrada. */
export function gateScene() {
  return [
    shot('coliseu', 5, { cam: 'crane', anchor: 'colosseum', from: [-86, 10, -14], to: [-80, 28, -11], lookFrom: [0, 12, 0], lookTo: [0, 4, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO V', title: 'O Prêmio' }), act('som-descoberta'), act('torcida', { level: .5 })] }),
    say(S.hero, 'A arquibancada tá lotada e eu não escuto nem uma tosse. São todos de ouro.', { actor: 'plano' }),
    say(S.vero, 'São os que perderam. E uns que ganharam, também. Espera, menino. Escuta uma coisa antes de entrar.', { actor: 'vero' }),
    say(S.vero, 'Os seis são gente boa, você já viu. Guarda a tua raiva pra sétima luta. É nela que o contrato paga.', { actor: 'vero' }),
    say(S.hero, 'E quem é o sétimo?'),
    say(S.vero, 'Quem mais quer o prêmio. Quando chegar a hora, lembra: contrato só paga vencedor. Eu sou o juiz. Eu vou estar olhando.', { actor: 'vero' })
  ];
}
/** Lutas: entrada e queda de cada contratado. */
export function roundIntroScene(n) {
  const c = CONTRATADOS[n - 1]; if (!c) return [act('round', { n }), wait(1.2)].concat(shadowIntro());
  return [act('round', { n, name: c.title }), wait(1.4)].concat(lines(c.intro, 'enemy', c.name));
}
export function roundOutroScene(n) { const c = CONTRATADOS[n - 1]; return c ? lines(c.outro, 'enemy', c.name).concat([act('cobrar')]) : []; }
function shadowIntro() {
  return [
    say(S.editor, 'Seis! Meus parabéns. A sétima luta é contra quem mais quer o prêmio. Olhe para o chão, rapaz.'),
    act('sombra-sobe'), wait(1.6),
    say(S.sombra, 'Oi. Sou eu. Você, com fome, com sono, e com essa mão que queima de noite. Isso você não contou pra ninguém.', { actor: 'enemy' }),
    say(S.hero, 'Sai da minha frente.'),
    say(S.sombra, 'Sem marca. Sem cova. A Lira dormindo no quarto do lado e você reclamando do preço do pão. Fala que você não quer.', { actor: 'enemy' }),
    say(S.hero, 'Quero. É claro que eu quero.'),
    say(S.sombra, 'Então me deixa ganhar. Eu pego pra nós dois.', { actor: 'enemy' })
  ];
}
/** A sombra cai: o prêmio sobe. O jogador escolhe (cartão): LARGAR A ESPADA ou PEGAR O PRÊMIO. */
export function prizeScene() {
  return [
    act('premio-sobe'), wait(1.8),
    say(S.editor, 'Sete! É seu, venha buscar. A vida de antes. Nenhuma marca, nenhuma cova, e a menina em casa fazendo barulho na cozinha.'),
    say(S.sombra, 'Pega. Você já fez o bastante. Ninguém vai te culpar.', { actor: 'enemy' }),
    say(S.vero, 'Menino! Lembra o que eu te falei no portão!', { actor: 'vero' }),
    ask('premio')
  ];
}
/** Se pegar: o ouro sobe pela mão e a sombra fica com o rosto dele. Volta à escolha (não há fim por aqui). */
export function takePrizeScene() {
  return [
    act('premio-ouro'), wait(1.6),
    say(S.sombra, 'Obrigado. Eu tava com tanta saudade dela. Pode ir sentar na arquibancada. Eu digo pra Lira que você mandou um beijo.', { actor: 'enemy' }),
    say(S.hero, 'Não… Não! Larga isso! Ela ia perceber que não sou eu!'),
    act('premio-volta'), wait(1)
  ];
}
/** Larga a espada: stans missus. O contrato se desfaz, Mira joga a página, o Coliseu cai. */
export function dropSwordScene() {
  return [
    shot('os-dois-de-pe', 2.2, { cam: 'two', a: 'hero', b: 'enemy', dist: 4.6 }, { with: [act('largar-espada')] }),
    say(S.hero, 'Eu não venci ninguém. Olha aí: ele tá de pé, e eu também.', { actor: 'plano' }),
    say(S.vero, 'Stans missus! Os dois de pé! Eu sou o juiz, e eu tô dizendo: esta luta não tem vencedor!', { actor: 'vero' }),
    say(S.editor, 'Não pode! Tem que ter vencedor! Se o contrato não tem a quem pagar, ele… Não, não, não. Fecha o livro! Fecha!'),
    act('contratos-caem'), wait(1.6),
    act('mira-desce'), wait(1),
    say(S.mira, 'Procurando isto?', { actor: 'mira' }),
    act('pagina'), wait(1.2),
    say(S.hero, 'É o meu nome. É a minha página.'),
    say(S.mira, 'Tirei ontem na festa, enquanto ele te empurrava cordeiro. Sem página, ninguém te cobra.', { actor: 'mira' }),
    say(S.hero, 'Isso não apaga a torre, Mira.'),
    say(S.mira, 'Não apaga mesmo. Mas hoje você dorme sem dono. Ela vai saber que fui eu. Tudo bem, eu corro bem.', { actor: 'mira' }),
    act('tremor'),
    say(S.mira, 'Falando em correr: isto aqui era feito de contrato. Vai, vai, vai!', { actor: 'mira' }),
    act('correr-saida'), wait(2.6),
    shot('coliseu-cai', 5.5, { cam: 'crane', anchor: 'colosseum', from: [-86, 14, -14], to: [-84, 18, -12], lookFrom: [0, 14, 0], lookTo: [0, 2, 0] }, { with: [act('coliseu-cai')] }),
    say(S.hero, 'E os outros? A Marta, o Caetano?'),
    say(S.mira, 'Saíram andando, com a arquibancada inteira atrás. O velhinho de Cinzária deitou na sombra do portão e dormiu. Tava sorrindo.', { actor: 'mira' }),
    say(S.mira, 'A porta do leste abriu. Depois dela é o deserto, e a tua irmã tá lá. Eu conheço o caminho, se você ainda quiser andar comigo.', { actor: 'mira' }),
    say(S.hero, 'Vem. Mas sem bilhete.'),
    say(S.mira, 'Sem bilhete.', { actor: 'mira' }),
    act('escuro5'), wait(1.2), act('ato-6'), wait(3.4), act('fecha-cartao')
  ];
}
