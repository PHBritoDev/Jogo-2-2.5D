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
  { id: 'ivo', name: 'Ivo', title: 'IVO · O DOURADO', from: 'Eldória', wants: 'voltar a ser carne', rig: 'enemy1', profile: 'evo1', hp: 230, scale: 1.05, aura: 0xffc23a, look: { outfit: 1 }, sex: 'man',
    feast: [['Ivo', 'Não aperta a minha mão. O ouro já passou do cotovelo.'], ['Ivo', 'Eu carregava trigo pro Bispo. Comi um punhado num dia de fome. O selo subiu.'], ['heroi', 'O Bispo caiu.'], ['Ivo', 'O ouro não desceu. A Nina tem quatro anos e eu nunca senti a mão dela.']],
    intro: [['Ivo', 'Nada pessoal. A Nina tem quatro anos.'], ['heroi', 'Eu sei.']],
    outro: [['Ivo', 'Eu ergui o dedo… Você viu? Eu ergui.'], ['Editor', 'O contrato não conhece dedo.']] },
  { id: 'marta', name: 'Marta', title: 'MARTA DO VAU', from: 'Eldória', wants: 'o filho afogado', rig: 'demonio2', profile: 'evo2', hp: 250, scale: 1, aura: 0x4a9ad8, look: { outfit: 2 }, sex: 'woman',
    feast: [['Marta', 'Caio. Sete anos. A cheia levou ele no Vau das Pedras.'], ['Marta', 'Disseram que o Coliseu devolve. Eu não perguntei como.'], ['heroi', 'E se ele voltar diferente?'], ['Marta', 'Volta. É o que importa.']],
    intro: [['Marta', 'O Caio ia gostar de você. Desculpa.']],
    outro: [['Marta', 'Fala pra ele que a mãe tentou.']] },
  { id: 'anselmo', name: 'Anselmo', title: 'ANSELMO DE CINZÁRIA', from: 'Cinzária', wants: 'poder morrer', rig: 'demonio3', profile: 'evo3', hp: 270, scale: 1, aura: 0x9a948c, look: { outfit: 0 }, sex: 'man',
    feast: [['Anselmo', 'Sou de Cinzária. Lá ninguém morria.'], ['Anselmo', 'Saí antes de o vulcão abrir. Os outros descansaram. Eu fiquei do lado de fora.'], ['Anselmo', 'Cento e quarenta anos. Quero deitar e não acordar. É pedir muito?']],
    intro: [['Anselmo', 'Bate com vontade, menino. Por favor.']],
    outro: [['Anselmo', 'Ah… Agora sim.'], ['heroi', 'Ele queria perder.']] },
  { id: 'gero', name: 'Gero', title: 'GERO DE INVERNÁLIA', from: 'Invernália', wants: 'os cem anos de volta', rig: 'demonio2', profile: 'elite2', hp: 400, scale: 1.3, aura: 0xbfe8ff, look: { outfit: 3 }, sex: 'man',
    feast: [['Gero', 'Cem anos ajoelhado no gelo de Invernália. Quando derreteu, a minha filha era uma velha.'], ['Gero', 'Ela morreu no inverno passado. Me chamava de "senhor".'], ['Gero', 'Eu quero os cem anos. Nem que seja um.']],
    intro: [['Gero', 'Um ano. Me dá só um.']],
    outro: [['Gero', '"Senhor." Ela dizia "senhor"…']] },
  { id: 'dalva', name: 'Dalva', title: 'DALVA DA FIGUEIRA', from: 'Eldória', wants: 'a casa penhorada', rig: 'enemy1', profile: 'elite1', hp: 420, scale: 1.35, aura: 0x9a6a3a, look: { outfit: 1 }, sex: 'woman',
    feast: [['Dalva', 'A casa da figueira, na saída de Eldória. Era da minha mãe.'], ['Dalva', 'Penhorei pra pagar o pão. O Téo leu o papel e trancou a porta.'], ['Dalva', 'Não quero ouro. Quero a chave. E a figueira dando fruta.']],
    intro: [['Dalva', 'Eu tenho a chave na cabeça. Só falta a porta.']],
    outro: [['Dalva', 'Planta uma figueira pra mim. Qualquer uma.']] },
  { id: 'caetano', name: 'Caetano', title: 'CAETANO, IRMÃO DE BIA', from: 'Eldória', wants: 'a irmã levada como garantia', rig: 'enemy4', profile: 'elite4', hp: 480, scale: 1.4, aura: 0xd0102a, look: { outfit: 0 }, sex: 'man',
    feast: [['Caetano', 'Levaram a minha irmã como garantia. A Bia. Dez anos.'], ['heroi', 'A minha também.'], ['Caetano', 'Então você entende. Eu assinei na hora.'], ['Caetano', 'Você não assinaria?']],
    intro: [['Caetano', 'Se eu ganhar, a Bia volta. Se você ganhar, a sua volta?'], ['heroi', 'Ninguém aqui devolve nada.'], ['Caetano', 'Então por que você assinou?']],
    outro: [['Caetano', 'Fala pra Bia que eu vim. Que eu assinei.'], ['heroi', 'Eu falo.']] }
]);
export const SHADOW = Object.freeze({ id: 'sombra', title: 'A SUA SOMBRA', rig: 'sombra', profile: 'sombra', hp: 'hero', scale: 1, aura: 0xffd36a });
/** As sete lutas: uma por contratado e a sombra por último. */
export const ROUNDS = Object.freeze([...CONTRATADOS, SHADOW].map((c, i) => Object.freeze({ n: i + 1, id: c.id, aura: c.aura, foes: [{ rig: c.rig, name: c.title, profile: c.profile, hp: c.hp, scale: c.scale }] })));
export function roundForSub(sub) { const i = sub - ACT5N.firstRound; return i >= 0 && i < ROUNDS.length ? ROUNDS[i] : null; }
export function subForRound(n) { return ACT5N.firstRound + n - 1; }
export function act5Presentation(sub = 0) {
  if (sub <= ACT5N.via) return { title: 'ATO V · A VIA DOS CONTRATADOS', objective: 'Siga a estrada da praça da torre até o Coliseu' };
  if (sub === ACT5N.feast) return { title: 'ATO V · A FESTA DA VÉSPERA', objective: 'Converse com os contratados e vá à mesa do Editor' };
  if (sub === ACT5N.arena) return { title: 'ATO V · O PRÊMIO', objective: 'Entre na arena pelo portão oeste' };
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

/* ---------- A Via (falas curtas no caminho; cenas de até ~2 min no ato inteiro) ---------- */
/** Fala de saída na praça da torre (o herói sozinho; Mira já foi). */
export function viaStartLines() { return [{ who: 'heroi', text: 'Ela disse pra não aceitar. Não disse que eu ia querer.' }]; }
/** Memória da Lira no Muro das Crianças. */
export function liraWallLines() {
  return [
    { who: S.lira, text: 'Desenhei você. Com espada. Ganhando de todo mundo.' },
    { who: 'heroi', text: 'Ficou bonito.' },
    { who: S.lira, text: 'Depois eu risquei. O Téo disse que você ia lutar nos jogos pra pagar o pão.' },
    { who: S.lira, text: 'Eu não quero um herói. Quero meu irmão.' },
    { who: 'heroi', text: 'Ela riscou com tanta força que rasgou o papel. Eu não fui.' }
  ];
}
/** A criança dourada da carroça das fichas (Nico) e a mãe. */
export const NICO_LINES = Object.freeze({
  ask: [{ who: S.nico, text: 'Moço, pega aquela ficha pra mim? A mãe não abaixa mais.' }],
  thanks: [{ who: S.nico, text: 'Um pão por luta assistida. Hoje a gente come.' }, { who: 'Mãe do Nico', text: 'Ele acha os jogos bonitos. Eu deixo ele achar.' }],
  done: [{ who: S.nico, text: 'Amanhã eu vou ver você lutar. Da arquibancada de cima.' }]
});
/** O desertor que os Cobradores arrastam de volta (luta na Via dos Túmulos) e o que ele diz depois. */
export function desertorBarkLines() { return [{ who: S.fausto, text: 'Me larga! Eu desisto! Eu desisto!' }, { who: 'Cobrador', text: 'Contrato não tem desistência. Volta pra fila.' }]; }
export function desertorLines() {
  return [
    { who: S.fausto, text: 'Os Cobradores do Bispo. Agora cobram pro Coliseu.' },
    { who: S.fausto, text: 'Assinei pela minha mulher. Febre. Eu queria ela de volta.' },
    { who: S.fausto, text: 'Lá dentro eu entendi. Eles não querem que você ganhe. Querem que você queira.' },
    { who: 'heroi', text: 'E agora?' },
    { who: S.fausto, text: 'Agora eu vou pra casa. Se a casa ainda for minha.' }
  ];
}
/** Vero, o veterano que virou juiz (o "summa rudis"): ensina a regra que decide o ato. */
export function veteranLines() {
  return [
    { who: S.vero, text: 'Você tem cara de quem vai assinar.' },
    { who: S.vero, text: 'Eu lutei aqui com o Prisco. Nove horas. Nenhum dos dois caiu. Ergui o dedo, ele ergueu o dele.' },
    { who: S.vero, text: 'O juiz deu a espada de pau pros dois. Os dois saem de pé. Sem vencedor, o contrato não tem a quem pagar.' },
    { who: S.vero, text: 'O Prisco não aguentou ser livre. Assinou de novo. Está ali atrás, na pedra.' },
    { who: 'heroi', text: 'Por que alguém largaria a espada lá dentro?' },
    { who: S.vero, text: 'Porque o prêmio é a última luta. Ninguém te conta isso. Hoje o juiz sou eu.' }
  ];
}
/** Fala do herói quando já conversou com os seis: a pergunta do ato. */
export function questionLines() { return [{ who: 'heroi', text: 'Ivo, Marta, Anselmo, Gero, Dalva, Caetano. Cada um quer uma coisa só.' }, { who: 'heroi', text: 'Eu faria o mesmo que eles?' }]; }
/** A mesa do Editor: o contrato. O Editor é o enviado da Ganância que paga os jogos. */
export function signScene() {
  return [
    say(S.editor, 'Mais um com cara de perda. Sente. Todo mundo aqui perdeu alguma coisa.', { actor: 'editor' }),
    say(S.hero, 'Eu só quero passar. A Ganância está do outro lado.'),
    say(S.editor, 'A porta do leste só abre pra quem luta. Sete lutas. Vencendo as sete, o Coliseu devolve o que você perdeu.', { actor: 'editor' }),
    say(S.hero, 'E quem perde?'),
    say(S.editor, 'Fica. Olhe a arquibancada. Ninguém nunca foi embora.', { actor: 'editor' }),
    say(S.editor, 'Repita: eu aceito ser queimado, amarrado, ferido e morto pelo ferro.', { actor: 'editor' }),
    say(S.hero, '…Eu aceito.'),
    act('assinar'), wait(1.4),
    say(S.editor, 'Amanhã cedo. Durma, se conseguir.', { actor: 'editor' }),
    act('escuro5'), wait(1.1), act('manha'), wait(2.8), act('fecha-cartao')
  ];
}
/** De manhã, no portão. */
export function gateScene() {
  return [
    shot('coliseu', 5, { cam: 'crane', anchor: 'colosseum', from: [-86, 10, -14], to: [-80, 28, -11], lookFrom: [0, 12, 0], lookTo: [0, 4, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO V', title: 'O Prêmio' }), act('som-descoberta'), act('torcida', { level: .5 })] }),
    say(S.hero, 'A arquibancada está cheia. Ninguém fala.'),
    say(S.vero, 'São os que perderam. O Coliseu guarda tudo. Entra, menino. Eu estou lá dentro.', { actor: 'vero' })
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
    say(S.editor, 'A sétima luta é contra quem mais quer o prêmio.'),
    act('sombra-sobe'), wait(1.6),
    say(S.sombra, 'Sem marca. Sem cova. A Lira em casa, dormindo. Você sabe que quer.', { actor: 'enemy' }),
    say(S.hero, 'Quero.'),
    say(S.sombra, 'Então me deixa ganhar.', { actor: 'enemy' })
  ];
}
/** A sombra cai: o prêmio sobe. O jogador escolhe (cartão): LARGAR A ESPADA ou PEGAR O PRÊMIO. */
export function prizeScene() {
  return [
    act('premio-sobe'), wait(1.8),
    say(S.editor, 'Acabou. Pegue o prêmio: a sua vida de antes. Sem marca. Sem morte. A Lira em casa.'),
    say(S.sombra, 'Pega. Ninguém precisa saber.', { actor: 'enemy' }),
    ask('premio')
  ];
}
/** Se pegar: o ouro sobe pela mão e a sombra fica com o rosto dele. Volta à escolha (não há fim por aqui). */
export function takePrizeScene() {
  return [
    act('premio-ouro'), wait(1.6),
    say(S.sombra, 'Obrigado. Agora eu volto pra casa. Você fica na arquibancada.', { actor: 'enemy' }),
    say(S.hero, 'Não… Ainda não.'),
    act('premio-volta'), wait(1)
  ];
}
/** Larga a espada: stans missus. O contrato se desfaz, Mira joga a página, o Coliseu cai. */
export function dropSwordScene() {
  return [
    act('largar-espada'), wait(1.4),
    say(S.vero, 'Os dois de pé! Stans missus! Os dois saem de pé!', { actor: 'vero' }),
    say(S.editor, 'Não! Tem que ter um vencedor! O contrato paga o vencedor!'),
    act('contratos-caem'), wait(1.6),
    act('mira-desce'), wait(1),
    say(S.mira, 'Procurando isto?', { actor: 'mira' }),
    act('pagina'), wait(1.2),
    say(S.hero, 'É a minha página. Com o meu nome.'),
    say(S.mira, 'Tirei do livro antes de ele fechar. Sem página, ninguém te cobra.', { actor: 'mira' }),
    say(S.hero, 'Você disse pra eu não aceitar.'),
    say(S.mira, 'Você aceitou. E depois largou. É diferente.', { actor: 'mira' }),
    say(S.mira, 'Ela vai saber que fui eu. Tudo bem.', { actor: 'mira' }),
    act('tremor'),
    say(S.mira, 'Corre. Isto aqui era feito de contrato.', { actor: 'mira' }),
    act('correr-saida'), wait(2.6),
    shot('coliseu-cai', 5.5, { cam: 'crane', anchor: 'colosseum', from: [-86, 14, -14], to: [-84, 18, -12], lookFrom: [0, 14, 0], lookTo: [0, 2, 0] }, { with: [act('coliseu-cai')] }),
    say(S.hero, 'E os contratados?'),
    say(S.mira, 'Saíram andando. Todos. Sem prêmio e sem dívida.', { actor: 'mira' }),
    say(S.mira, 'A porta do leste abriu. Depois dela é o deserto. É lá que a Ganância guarda o resto.', { actor: 'mira' }),
    act('escuro5'), wait(1.2), act('ato-6'), wait(3.4), act('fecha-cartao')
  ];
}
