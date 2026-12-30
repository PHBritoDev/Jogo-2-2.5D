/**
 * Mod 508 — Ato V · O COLISEU (BIBLIA.md v3). Dados e cenas puras; o diretor (cutscenes3d.js) toca as cenas.
 *
 * Os quatro selos caíram. As asas do herói estão no Coliseu, e sem elas ninguém atravessa o deserto da Ganância. Ela o chama
 * para jantar, oferece as asas e a vida de volta se ele parar, ele recusa. São cinco lutas, cada uma com uma armadilha
 * (regras em arena5.js), e no fim ela pergunta de novo. Ele recusa outra vez e arranca as asas das correntes.
 *
 * Etapa 25 (sub-etapas salvas em act1Sub):
 *  0 a estrada · 1 o jantar · 2 de manhã, o portão do Coliseu · 3 a 7 as cinco lutas · depois, o Ato VI (passo 27).
 */
export const ACT5N = { step: 25, via: 0, feast: 1, arena: 2, firstRound: 3, next: 27, celestialCost: 220 };

/** As cinco lutas. especies = chaves de ESPECIES (demonios-estrada.js); dono = quem carrega o fragmento de luz (evolucao.js). */
export const ROUNDS = Object.freeze([
  { n: 1, id: 'jaulas', nome: 'AS JAULAS', especies: ['common', 'common', 'common'], xp: 160 },
  { n: 2, id: 'fogo', nome: 'O CHÃO DE FOGO', especies: ['e2', 'e2', 'e2'], xp: 160 },
  { n: 3, id: 'frio', nome: 'O FRIO', especies: ['e3', 'e3', 'e3'], xp: 160 },
  { n: 4, id: 'escudo', nome: 'O ESCUDO DE OURO', especies: ['common', 'e2', 'e3', 'e4'], xp: 160 },
  { n: 5, id: 'eco', nome: 'A SUA SOMBRA', sombra: true, aura: 0xffd36a, xp: 0 }
].map(r => Object.freeze(r)));
export function roundForSub(sub) { const i = sub - ACT5N.firstRound; return i >= 0 && i < ROUNDS.length ? ROUNDS[i] : null; }
export function subForRound(n) { return ACT5N.firstRound + n - 1; }
/** Save de antes do Mod 508 (eram sete lutas): quem estava depois da quinta fica na quinta. */
export const limitaSub5 = sub => Math.max(0, Math.min(subForRound(ROUNDS.length), sub | 0));
const FAZ = { jaulas: 'Quebre os três cadeados antes que as jaulas desçam', fogo: 'Vença os demônios e saia da tampa que brilhar', frio: 'Vença os demônios sem se afastar dos braseiros', escudo: 'Ataque só o demônio marcado de vermelho', eco: 'Vença a sua sombra. Ela devolve cada poder seu' };
export function act5Presentation(sub = 0) {
  if (sub <= ACT5N.via) return { title: 'ATO V · A ESTRADA DO COLISEU', objective: 'As suas asas estão no Coliseu. Sem elas não dá para atravessar o deserto da Ganância. Siga a estrada' };
  if (sub === ACT5N.feast) return { title: 'ATO V · O JANTAR', objective: 'A Ganância está na ponta da mesa. Vá até ela' };
  if (sub === ACT5N.arena) return { title: 'ATO V · O COLISEU', objective: 'São cinco lutas até as suas asas. Entre na arena' };
  const r = roundForSub(sub);
  return r ? { title: 'ATO V · LUTA ' + r.n + ' DE ' + ROUNDS.length, objective: FAZ[r.id] } : null;
}

/** Inventário: a melhor espada que o jogador tem (maior dano). */
export function bestSword(swords, owned) {
  let best = 'prota';
  for (const id of Object.keys(swords)) if ((id === 'prota' || owned.has(id)) && swords[id].damage > swords[best].damage) best = id;
  return best;
}

export const SPEAKERS5 = { hero: 'heroi', mira: 'Mira', greed: 'Ganância', vero: 'Vero', fausto: 'Fausto', nico: 'Nico', mae: 'Mãe do Nico', preso: 'Preso da jaula', davi: 'Davi', sombra: 'A sua sombra' };
const S = SPEAKERS5;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });
const ask = id => ({ type: 'ask', id });
const G = text => say(S.greed, text, { actor: 'greed' }), H = text => say(S.hero, text), HP = text => say(S.hero, text, { actor: 'plano' });

/* ---------- A estrada ---------- */
/** Na praça da torre: a pena que o VÉRAXION guardava puxa para o lugar onde estão as asas. */
export function viaStartScene() {
  return [
    shot('envelope', 1.6, { cam: 'look', on: 'hero', off: [-.9, 1.5, 2], at: [0, 1.3, .1] }, { with: [act('envelope')] }),
    H('Os quatro selos caíram. Agora a Ganância pode morrer.'),
    shot('pena', 2.4, { cam: 'look', on: 'hero', off: [-.7, 1.35, 2.5], at: [0, 1.75, .2] }, { with: [act('pena-sai')] }),
    H('A pena do lacre está quente. É uma pena das minhas asas.'),
    H('Ela puxa para o sul, para o Coliseu. As minhas asas estão lá.'),
    H('Ninguém atravessa o deserto da Ganância a pé. Primeiro eu pego as asas, depois eu vou atrás dela.')
  ];
}
/** Um homem de ouro na beira da estrada fala com a voz dela. */
export function chamadoScene() {
  return [
    say(S.greed, 'Não se assuste. Este homem não usa mais a voz, então eu uso.', { actor: 'arauto' }),
    H('Ganância.'),
    say(S.greed, 'Você matou os meus quatro Bispos. Eu não estou com raiva. Estou curiosa.', { actor: 'arauto' }),
    say(S.greed, 'Jante comigo hoje, na porta do Coliseu. Eu tenho uma coisa que é sua.', { actor: 'arauto' }),
    H('Eu vou. Mas não é para jantar.')
  ];
}
/** As asas de volta para quem já passou do Coliseu em um save antigo (a cena do ato mostra isso na arena). */
export function asasVoltamScene() {
  return [
    shot('envelope', 1.6, { cam: 'look', on: 'hero', off: [-.9, 1.5, 2], at: [0, 1.3, .1] }, { with: [act('envelope')] }),
    H('A pena do lacre está quente. É uma pena das minhas asas.'),
    shot('pena', 2.6, { cam: 'look', on: 'hero', off: [-.7, 1.35, 2.5], at: [0, 1.75, .2] }, { with: [act('pena-sai')] }),
    H('Eu lembro do peso delas.'),
    shot('asas-voltam', 4.4, { cam: 'orbit', on: 'hero', from: 2.5, to: 5.5, r: 4.8, h: 1.5 }, { with: [act('asas-voltam')] }),
    H('Elas voltaram.'),
    H('Agora eu posso voar de novo.')
  ];
}
/** O muro onde as crianças desenham: o pai do Nico venceu, aceitou o prêmio e virou ouro. */
export function muroLines() {
  return [
    { who: S.hero, text: 'Uma criança desenhou o pai lutando. Escreveu "venci" embaixo dele.' },
    { who: S.hero, text: 'No outro canto, o mesmo pai está sentado na arquibancada, pintado de amarelo.' },
    { who: S.hero, text: 'Amarelo é ouro. Quem vence e aceita o prêmio também não volta para casa.' }
  ];
}
/** O menino da carroça das fichas (Nico) e a mãe. */
export const NICO_LINES = Object.freeze({
  ask: [{ who: S.nico, text: 'Moço, a minha ficha caiu ali na estrada! Pega pra mim? Se eu sair da fila, perco a vez.' }],
  thanks: [{ who: S.nico, text: 'Valeu! Cada ficha vale um pão. Dão uma para quem assiste a uma luta inteira.' }, { who: S.mae, text: 'O meu marido, o Davi, ganhou as cinco lutas. Era para ele ter voltado para casa.' },
    { who: S.nico, text: 'Ele não voltou. Se você entrar lá, procura o meu pai? A barba dele é enorme.' }],
  volta: [{ who: S.nico, text: 'Moço! Meu pai voltou! A barba ficou meio dourada, mas é ele!' }],
  done: [{ who: S.nico, text: 'O nome do meu pai é Davi, e a barba é enorme. Não esquece.' }]
});
/** O homem que fugiu da arena (luta na estrada) e o que ele conta depois. */
export function desertorBarkLines() { return [{ who: S.fausto, text: 'Me solta! Eu desisti! Não quero mais prêmio nenhum!' }, { who: 'Cobrador', text: 'Ela já pagou por você. Você volta para a arena.' }]; }
export function desertorLines() {
  return [
    { who: S.fausto, text: 'Obrigado. Eu fugi depois da segunda luta.' },
    { who: S.hero, text: 'Como é lá dentro?' },
    { who: S.fausto, text: 'Cada luta tem uma armadilha: jaula, fogo no chão, frio. Olha a arena antes de olhar o inimigo.' },
    { who: S.fausto, text: 'Na última, ela põe você para lutar contra você mesmo.' },
    { who: S.hero, text: 'Tem gente presa lá?' },
    { who: S.fausto, text: 'Muita, embaixo da arena. Eu ouvia eles batendo no chão. Eu não tive coragem de descer.' }
  ];
}
/** Vero ganhou as cinco lutas e disse não. É ele quem ensina o que olhar na oferta. */
export function veteranLines() {
  return [
    { who: S.vero, text: 'Eu ganhei as cinco lutas, faz dez anos. Fui o único que saiu de lá andando.' },
    { who: S.hero, text: 'Qual era o prêmio?' },
    { who: S.vero, text: 'O meu filho, que tinha morrido. Ele veio andando até mim, com a roupa de que mais gostava.' },
    { who: S.hero, text: 'E você disse não?' },
    { who: S.vero, text: 'Ele não sabia o meu nome. Ela mostra o que você ganha e esconde o que você perde.' },
    { who: S.vero, text: 'Quem disse sim está na arquibancada até hoje, feito de ouro. Quando ela te oferecer algo, olha o que falta.' }
  ];
}

/* ---------- O jantar ---------- */
export function jantarScene() {
  return [
    shot('mesa', 3.2, { cam: 'look', on: 'greed', off: [2.2, 1.9, 4.6], at: [0, 1.7, 0] }, { with: [act('ganancia-mesa')] }),
    G('Sente. Não ligue para os convidados, eles não comem mais.'),
    H('Você é a Ganância.'),
    G('E você é o anjo que guardava a minha cela. Eu fugi por cima de você.'),
    H('Eu vim te matar.'),
    G('Quem me mata me carrega por dentro. São sete Pecados. Com sete aí dentro, você morre.'),
    H('Eu já sei.'),
    G('Então faça a conta comigo. Eu não quero morrer. Você também não.'),
    G('Pare aqui. Eu devolvo as suas asas e a sua vida, e nunca mais te procuro.'),
    H('E as pessoas deste mundo?'),
    G('Ficam comigo. Quase todas já são minhas.'),
    H('Então a resposta é não.'),
    shot('estatua', 2.4, { cam: 'look', on: 'greed', off: [2.2, 1.9, 4.4], at: [0, 1.7, 0] }, { with: [act('golpe-na-mesa')] }),
    HP('Ouro. Era só uma estátua com a voz dela.'),
    say(S.greed, 'Amanhã, cinco lutas. As suas asas vão estar penduradas em cima da arena.', { actor: 'plano' }),
    say(S.greed, 'Quem luta cinco vezes fica cansado. Aí eu pergunto de novo.', { actor: 'plano' }),
    act('escuro5'), wait(1.1), act('manha'), wait(2.8), act('fecha-cartao')
  ];
}
/** De manhã, no portão: a Mira entra por baixo enquanto a Ganância olha para o herói. */
export function gateScene() {
  return [
    shot('coliseu', 5, { cam: 'crane', anchor: 'colosseum', from: [-86, 10, -14], to: [-80, 28, -11], lookFrom: [0, 12, 0], lookTo: [0, 4, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO V', title: 'O Coliseu' }), act('som-descoberta'), act('torcida', { level: .5 })] }),
    HP('A arquibancada está lotada e ninguém faz barulho. São todos de ouro.'),
    say(S.mira, 'Tem gente presa embaixo da arena. Eu contei trinta.', { actor: 'mira' }),
    H('Eu entro pela frente. Ela só vai olhar para mim.'),
    say(S.mira, 'E eu desço pelo esgoto. Me dá cinco lutas de tempo.', { actor: 'mira' }),
    say(S.vero, 'Lá dentro, a armadilha vem antes do inimigo. Olha a arena primeiro.', { actor: 'vero' })
  ];
}

/* ---------- As cinco lutas ---------- */
const ENTRA = {
  jaulas: () => [G('Três pessoas, três jaulas, e um poço embaixo. Elas descem enquanto você luta.'), say(S.preso, 'Moço! O cadeado! Quebra o cadeado!', { actor: 'jaula' }), H('Segura firme. Eu já vou.')],
  fogo: () => [G('O chão desta luta queima. Ele brilha antes, para não dizerem que eu trapaceio.'), H('Se queima o meu pé, queima o deles também.')],
  frio: () => [G('Você está suando. Eu abaixo a temperatura.'), H('Três braseiros. Se um apagar, eu acendo de novo com a espada.')],
  escudo: () => [G('Um demônio de cada Bispo que você matou. E um escudo de ouro para eles dividirem.'), H('O escudo cobre três. Sempre sobra um.')],
  eco: () => [G('A última luta é contra quem mais quer o prêmio. Olhe para o chão.'), act('sombra-sobe'), wait(1.6),
    say(S.sombra, 'Eu sou você, cansado. Aceita a oferta e a gente para de lutar.', { actor: 'enemy' }), H('Sai da frente.'),
    say(S.sombra, 'Todo poder que você usar, eu uso também. Um instante depois, no mesmo lugar.', { actor: 'enemy' })]
};
const SAI = {
  jaulas: () => [say(S.preso, 'Obrigado, moço! Tem mais gente lá embaixo!', { actor: 'plano' }), G('Você se cansou por três desconhecidos. Eu não faria isso.'), H('Eu sei que não.')],
  fogo: () => [G('Esses três me custaram caro.'), H('Manda os próximos.')],
  frio: () => [G('Três lutas. Já pensou na minha oferta?'), H('Já. Continua sendo não.')],
  escudo: () => [G('Falta uma. Olhe para cima. Elas estão bem ali.'), H('Eu estou vendo.')]
};
export function roundIntroScene(n) { const r = ROUNDS[n - 1]; return r ? [shot('arena5', 2.6, { cam: 'crane', anchor: 'colosseum', from: [-13, 7, 7], to: [-13, 4.6, 5], lookFrom: [0, 5, 0], lookTo: [2, 1, 0] }, { with: [act('round', { n, name: r.nome })] })].concat(ENTRA[r.id]()) : []; }
export function roundOutroScene(n) { const r = ROUNDS[n - 1]; return r && SAI[r.id] ? SAI[r.id]() : []; }

/* ---------- A oferta e as asas ---------- */
/** A sombra cai: as asas descem presas nas correntes e ela pergunta de novo (cartão RECUSAR / ACEITAR). */
export function prizeScene() {
  return [
    shot('asas-descem', 3.4, { cam: 'look', on: 'asas', off: [-6.5, .4, 3.4], at: [0, 1.6, 0] }, { with: [act('asas-descem')] }),
    G('Cinco lutas. São as suas asas, pode olhar de perto. Eu não menti.'),
    G('Fique com elas e com a sua vida. É só ir embora.'),
    say(S.sombra, 'Aceita. A gente não aguenta mais seis Pecados.', { actor: 'enemy' }),
    say(S.vero, 'Olha o que falta, rapaz! Olha o que ela não falou!', { actor: 'vero' }),
    ask('premio')
  ];
}
/** Se aceitar: o ouro sobe pela mão. Ele larga a tempo e a escolha volta. */
export function takePrizeScene() {
  return [
    act('premio-ouro'), wait(1.6),
    H('A minha mão está virando ouro!'),
    say(S.sombra, 'Fica parado. Já vai passar.', { actor: 'enemy' }),
    H('Ela não devolve as asas. Ela guarda as asas e guarda quem veio buscar.'),
    act('premio-volta'), wait(1)
  ];
}
/** Ele recusa e arranca as asas das correntes. Sem o ouro dela, a arquibancada acorda e o Coliseu cai. */
export function recusaScene() {
  return [
    H('Falta você dizer quantas pessoas ficam aqui quando eu for embora.'),
    G('Todas. E você sai de mãos vazias.'),
    H('Não. As asas são minhas. Eu não preciso que você me dê.'),
    act('quebra-correntes'), wait(1.5),
    shot('asas-voltam', 4.4, { cam: 'orbit', on: 'hero', from: 2.5, to: 5.5, r: 4.8, h: 1.5 }, { with: [act('asas-voltam')] }),
    G('Isso não estava à venda!'),
    act('ouro-solta'), wait(1.8),
    say(S.vero, 'A arquibancada! Eles estão se mexendo!', { actor: 'vero' }),
    act('davi'), wait(.4),
    say(S.davi, 'Onde eu estou? Cadê o meu filho?', { actor: 'davi' }),
    H('Davi? O Nico está na carroça do pão. Ele contou da sua barba.'),
    act('mira-desce'), wait(1),
    say(S.mira, 'Trinta e dois presos, todos na rua. Eu tinha contado errado.', { actor: 'mira' }),
    act('tremor'),
    say(S.mira, 'E este lugar só ficava de pé por causa do ouro dela. Corre!', { actor: 'mira' }),
    act('correr-saida'), wait(2.6),
    shot('coliseu-cai', 5.5, { cam: 'crane', anchor: 'colosseum', from: [-86, 14, -14], to: [-84, 18, -12], lookFrom: [0, 14, 0], lookTo: [0, 2, 0] }, { with: [act('coliseu-cai')] }),
    HP('Saiu todo mundo?'),
    say(S.mira, 'Todo mundo. O Vero está levando eles pela estrada.', { actor: 'mira' }),
    say(S.mira, 'Do outro lado começa o deserto. Ela correu para lá.', { actor: 'mira' }),
    H('Agora eu tenho como atravessar.'),
    act('escuro5'), wait(1.2), act('ato-6'), wait(5.4), act('fecha-cartao'), wait(.7)
  ];
}
