/**
 * Eldória — conversas jogáveis com os moradores (Mod 319+; falas da história nova no Mod 498, BIBLIA.md v3).
 * Ninguém conhece o herói, só a Lira. Regra das falas: português de hoje, uma ideia por linha, sempre útil para o jogador.
 *
 * Não é IA conversacional ilimitada nem LLM: é diálogo ramificado curto, escrito por personagem, que muda com o
 * momento do Ato I (fase da missão), a hora (noite), e uma memória leve por NPC (quantas conversas, tópicos já
 * perguntados, desconfiança de Téo). Nada aqui avança missão, dá moedas ou altera recompensas: a sequência canônica
 * do vendedor (PERGUNTAR · TÉO, saco de ouro, vendorScene) continua no act1-flow e tem prioridade no jogo.
 *
 * Mod 446: uma resposta pode ser uma conversa (lista dentro da lista); a linha que começa com ">" é do herói.
 *
 * Fases (a partir de questStep): chegada (0–1, antes de Téo falar), floresta (2–5: gaiola, mina, prisioneiros),
 * portal (6–7), depois (8+: VHAZRAEL caiu). Bento fica preso no ouro da etapa 4 à 7 (o jogo mostra a estátua) e volta quando VHAZRAEL morre.
 */
export const TALK_STORE = 'seven-sins-3d-village-talk';

export function talkPhase(questStep = 0) {
  return questStep <= 1 ? 'chegada' : questStep <= 5 ? 'floresta' : questStep <= 7 ? 'portal' : questStep < 15 ? 'depois' : questStep < 35 ? 'longe' : 'fim';
}
/** Mod 558: 'longe' (do terceiro Bispo em diante) e 'fim' (o dragão e a Ganância caíram) usam a fala de 'depois' quando não têm uma própria. */
const daFase = (o, f) => o[f] || (f === 'fim' ? o.longe : null) || (f === 'longe' || f === 'fim' ? o.depois : null);
const caiu = f => f === 'depois' || f === 'longe' || f === 'fim';
const isNight = h => h >= 19 || h < 5.5;
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];

/** Quem é quem: nome mostrado, abertura por fase/memória e tópicos (rótulo, falas por fase, gesto). */
export const VILLAGE_TALK = Object.freeze({
  lira: {
    name: 'Lira', gesture: 'none',
    open: {
      first: ['Você tá vivo?! Eu vi o VHAZRAEL te matar!'],
      again: ['Oi! Achou o Bispo?', 'Toma cuidado, tá? Eu já te vi morrer uma vez.'],
      night: ['Não consigo dormir. Fico olhando pro céu, esperando ele descer de novo.'],
      depois: ['Você conseguiu! O ouro caiu de todo mundo!'],
      longe: ['Oi! Hoje fui eu que fiz o pão. Ficou meio duro.'],
      fim: ['Só falta um telhado. Quer ajudar?', 'O Leif tá dormindo aqui com a gente. Ele ronca.'],
    },
    topics: [
      { id: 'vivo', label: 'Como você escapou?', gesture: 'none', say: {
        chegada: [['Eu corri. O Bento me escondeu embaixo da banca.', 'E você? Você tava morto!', '>Deus me mandou de volta. Ainda tenho que matar VHAZRAEL.', 'Então dessa vez ganha dele.'], ['O Bento me escondeu. Ele é a única família que eu tenho.']],
        floresta: ['Eu tô bem. Mas o Bento sumiu ontem à noite. Ele foi levar pão pras crianças da gaiola.'],
        portal: ['As crianças voltaram! A Nyra me contou tudo. Só falta o Bento.'],
        depois: ['O Bento acordou e a primeira coisa que ele fez foi pão!'] } },
      { id: 'onde', label: 'Pra onde eu vou agora?', gesture: 'none', say: {
        chegada: ['Fala com o Téo, na banca do lado. Ele conhece os bandidos. Se alguém sabe do Bispo, é ele.'],
        floresta: ['A gaiola fica na mata, depois da ponte. A mina fica mais longe, subindo a trilha.'],
        portal: ['A Nyra disse que tem um portal no fundo da caverna. É lá que ele fica.'],
        depois: ['O anjo falou que o próximo Bispo tá em Cinzária. É pela garganta, a oeste.'],
        longe: ['O anjo sabe o caminho. Vai com ele, e volta inteiro.'],
        fim: ['Descansa um pouco. A Inveja vai ter que esperar.'] } },
    ],
  },
  bento: {
    name: 'Bento · Padeiro', gesture: 'inspect',
    open: {
      first: ['Então é você que a Lira achou no mato. Ela falou de você sem parar. Entra na sombra, os bandidos vigiam a praça.'],
      again: ['Come alguma coisa antes de ir. Por conta da casa.', 'Que bom que você passou aqui.'],
      night: ['Já apaguei o forno. De noite, luz acesa chama demônio.'],
      depois: ['Eu lembro de tudo ficar escuro e frio. Depois acordei aqui, com a Lira me abraçando. Obrigado.'],
      longe: ['Entra, acabou de sair pão do forno.'],
      fim: ['O forno aguentou o fogo do dragão. É um bom forno.'],
    },
    topics: [
      { id: 'lira', label: 'Você cuida da Lira?', gesture: 'none', say: {
        chegada: [['Desde que os demônios levaram os pais dela. Ela dorme aqui em cima da padaria.', '>Ela me salvou.', 'Ela é assim. Traz pra casa tudo que acha machucado.']],
        floresta: ['Ela tá bem. Pode ir tranquilo.'],
        portal: ['…'],
        depois: ['Ela já fez uma lista de tudo que quer comer. É uma lista grande.'] } },
      { id: 'bispo', label: 'O que VHAZRAEL quer?', gesture: 'inspect', say: {
        chegada: [['Tudo. Ele leva ouro, comida e gente. Quem não tem nada pra dar vira estátua de ouro.', '>E pra onde vão as pessoas?', 'Pra debaixo da terra. Ninguém voltou pra contar.']],
        floresta: ['Ele leva as crianças primeiro. Eu vou deixar pão na gaiola hoje. Elas devem estar com fome.'],
        portal: ['…'],
        depois: ['Acabou. Hoje eu assei cem pães, e ninguém veio tomar nenhum.'] } },
      { id: 'conselho', label: 'Algum conselho?', gesture: 'none', hint: true },
    ],
  },
  teo: {
    name: 'Téo · Comerciante', gesture: 'alert',
    open: {
      first: ['Compro, vendo e troco. E não faço pergunta. É melhor você também não fazer.'],
      again: ['De novo você? Fala baixo.', 'Se não vai comprar, não fica parado aqui.'],
      suspicious: ['Você pergunta demais. Quem pergunta demais vira ouro.'],
      night: ['Tá fechado. De noite eu não abro pra ninguém.'],
      depois: ['Você salvou a vila, e eu quase estraguei tudo. Desculpa.'],
      longe: ['Agora eu vendo de tudo, menos coisa roubada.'],
      fim: ['Dei prego de graça pra vila inteira. Não espalha.'],
    },
    topics: [
      { id: 'mercadoria', label: 'De onde vêm essas coisas?', gesture: 'inspect', say: {
        chegada: [['Os bandidos trazem, eu vendo. Não olha assim. Se eu recusar, viro estátua.']],
        floresta: ['Hoje eu não vendo nada.'],
        portal: ['Parei de comprar dos bandidos. Eu devia ter parado antes.'],
        depois: ['Tô devolvendo tudo pros donos. Vai demorar.'] } },
      { id: 'gaspar', label: 'Quem é o Gaspar?', gesture: 'alert', suspicion: 1, say: {
        chegada: [['O chefe dos bandidos. Ele pega gente e entrega pro Bispo.', '>Eu já conheci. Ele fugiu.', 'Ele sempre foge. E sempre volta.']],
        floresta: ['Ninguém viu o Gaspar desde aquela noite. Deve ter ido embora.'],
        portal: ['Dizem que o Gaspar fugiu pro oeste, com o ouro que conseguiu carregar.'],
        depois: ['Se encontrar o Gaspar por aí, não confia nele.'],
        fim: ['O dragão era ele. Ouro demais acaba com qualquer um.'] } },
      { id: 'demonios', label: 'O que são esses demônios?', gesture: 'alert', suspicion: 1, say: {
        chegada: [['Gente que fez trato com a Ganância. Ela dá o que a pessoa quer e tira o resto.', '>Tira o quê?', 'Tudo. O nome, a memória, a família. No fim só sobra o bicho.']],
        floresta: ['Eu conheci um deles. Era meu vizinho. Ele não me reconheceu mais.'],
        portal: ['Hoje de manhã não passou nenhum. Eles estão com medo de você.'],
        depois: ['Sumiram todos. Dormi a noite inteira pela primeira vez em anos.'],
        fim: ['Depois que o dragão caiu, não apareceu mais nenhum.'] } },
    ],
  },
  lia: {
    name: 'Maren · Frutas', gesture: 'inspect',
    open: {
      first: ['Você não é daqui. Cuidado com quem te vê. Toma uma fruta, por minha conta.'],
      again: ['Você de novo! Que bom. Pega uma maçã.', 'Ainda inteiro? Então tá ótimo.'],
      night: ['Ainda acordado? Aqui ninguém dorme direito de noite.'],
      depois: ['As crianças voltaram a brincar na praça. Tá ouvindo?'],
    },
    topics: [
      { id: 'nyra', label: 'Você conhece a Nyra?', gesture: 'none', say: {
        chegada: [['A filha do Edrik? Claro. Ela vem aqui todo dia comer ameixa.', '>O pai dela virou ouro na estrada.', 'Meu Deus. Então eu cuido dela até ele voltar.'], ['Ela come ameixa e guarda o caroço no bolso. Diz que vai plantar um pomar.']],
        floresta: ['Os demônios levaram a Nyra! Entraram aqui e levaram ela na frente de todo mundo!'],
        portal: ['Ela voltou com as outras crianças. Já comeu três ameixas.'],
        depois: ['Ela não larga o pai nem um minuto. E ele nem reclama.'] } },
      { id: 'mata', label: 'E a mata?', gesture: 'alert', say: {
        chegada: ['De dia dá pra andar. De noite os demônios montam uma gaiola na clareira, depois da ponte.'],
        floresta: ['Então você vai mesmo. Leva alguma coisa pra beber. E volta inteiro.'],
        portal: ['A caverna da encosta vai dar na casa do Bispo. Foi o que as crianças contaram.'],
        depois: ['Semana que vem eu vou catar amora lá. Sem medo.'],
        longe: ['Fui catar amora lá ontem. Voltei com o balde cheio.'] } },
    ],
  },
  morador: {
    name: 'Morador da praça', gesture: 'alert',
    open: {
      first: ['Forasteiro? Vai embora enquanto dá. Esta vila é do Bispo.'],
      again: ['Você ainda tá aqui? Tem coragem.'],
      night: ['Vai pra dentro! De noite eles pegam quem tá na rua.'],
      depois: ['Você matou o Bispo! Minha neta já tá brincando de ser você.'],
      longe: ['A praça tá cheia de novo. Bom te ver por aqui.'],
      fim: ['Você derrubou um dragão! Minha neta não fala de outra coisa.'],
    },
    topics: [
      { id: 'praca', label: 'O que aconteceu aqui?', gesture: 'none', say: {
        chegada: [['Tá vendo a comida nas barracas? É tudo do Bispo. Quem pega sem pagar vira ouro.', '>E ninguém luta?', 'Quem lutou virou estátua. Os outros aprenderam a ficar quietos.']],
        floresta: ['A gente ouviu gritos na mata. Ninguém teve coragem de sair.'],
        portal: ['As crianças voltaram! A rua inteira acordou com o choro das mães.'],
        depois: ['Domingo tem almoço na praça, com todo mundo junto. Você tá convidado.'] } },
      { id: 'bispo', label: 'Quem é VHAZRAEL?', gesture: 'alert', say: {
        chegada: [['Era o homem mais rico daqui. Na grande fome, o celeiro dele tava cheio e ele não abriu.', '>Deixou a vila passar fome?', 'Deixou. Depois fez um trato com a Ganância e virou aquilo.']],
        floresta: ['Ele mora embaixo da terra, mas ninguém daqui conhece a entrada.'],
        portal: ['O chão tremeu hoje, bem aqui embaixo. Foi você?'],
        depois: ['Abriram o celeiro dele. Tem comida pra vila inteira.'] } },
      { id: 'fonte', label: 'Por que a fonte secou?', gesture: 'none', say: {
        chegada: ['Foi o Bispo. Ele desviou a água e agora vende o balde.'],
        floresta: ['Hoje de manhã caiu um fio d’água. Só um fio.'],
        portal: ['Continua seca. Mas eu ouvi barulho no cano.'],
        depois: ['A água voltou a pingar! Já tem fila com balde.'] } },
    ],
  },
  moradora: {
    name: 'Moradora com balde', gesture: 'inspect',
    open: {
      first: ['Ai, que susto! Não chega assim por trás!'],
      again: ['Outra volta, outro balde vazio.'],
      night: ['Shh. Vou só até a fonte e já volto. Não conta pra ninguém.'],
      depois: ['Ouvi dizer que a fonte voltou! Vou lá ver.'],
      longe: ['Balde cheio na primeira volta. Eu nem acredito.'],
    },
    topics: [
      { id: 'ajuda', label: 'Precisa de ajuda?', gesture: 'none', say: {
        chegada: ['Preciso de água. Mas a fonte secou, e o Bispo cobra por balde.'],
        floresta: ['Ajuda as crianças primeiro. O meu balde espera.'],
        portal: ['Se vai enfrentar o Bispo, acaba logo com isso. É a melhor ajuda.'],
        depois: ['Você já ajudou. Olha, o balde tá molhado!'] } },
      { id: 'familia', label: 'Mora sozinha?', gesture: 'none', say: {
        chegada: ['Com o meu filho e o meu irmão, que carrega sacos aqui na praça. Fala com ele, ele anda preocupado.'],
        floresta: ['Meu irmão passa a noite na porta do quarto do meu filho, com um pau na mão.'],
        portal: ['Ontem o meu irmão conseguiu dormir. Sentado na mesa, mas dormiu.'],
        depois: ['Meu irmão deu risada ontem. Eu nem lembrava como era.'] } },
    ],
  },
  carregador: {
    name: 'Carregador', gesture: 'none',
    open: {
      first: ['Licença, licença, que tá pesado!'],
      again: ['De novo no meu caminho? Fala, enquanto eu respiro.'],
      night: ['Última viagem do dia. Depois é casa e porta trancada.'],
      depois: ['Hoje eu tô carregando comida pra gente. Pesa igual, mas não parece.'],
    },
    topics: [
      { id: 'saco', label: 'O que você carrega?', gesture: 'none', say: {
        chegada: ['Trigo pro Bispo. Se faltar um saco, quem vira ouro sou eu.'],
        floresta: ['Hoje ninguém veio buscar o trigo. Tem alguma coisa errada.'],
        portal: ['Só palha, pra fazer cama pras crianças que voltaram.'],
        depois: ['Trigo do celeiro do Bispo. Agora é de todo mundo.'] } },
      { id: 'marco', label: 'E a pedra na estrada?', gesture: 'none', say: {
        chegada: ['É onde os bandidos param quem passa. Melhor dar a volta.'],
        floresta: ['Passei lá e o Edrik não tava mais. Levaram ele, de ouro e tudo.'],
        portal: ['Não tem mais bandido na estrada. Passei sem ninguém me parar.'],
        depois: ['O Edrik passou por ela hoje, andando. Ele deu um chute na pedra.'] } },
    ],
  },
});
export const TALK_IDS = Object.freeze(Object.keys(VILLAGE_TALK));

/** Memória leve (localStorage): {v, npc:{id:{n, topics:{t:k}, suspicion, lastPhase}}}. Lida/gravada com try/catch. */
export function loadTalkMemory(storage) {
  try { const raw = JSON.parse(storage && storage.getItem(TALK_STORE) || 'null'); if (raw && raw.v === 1 && raw.npc && typeof raw.npc === 'object') return raw; } catch (_) { /* memória corrompida: começa limpa, nunca quebra o jogo */ }
  return { v: 1, npc: {} };
}
export function saveTalkMemory(storage, mem) { try { storage && storage.setItem(TALK_STORE, JSON.stringify(mem)); return true; } catch (_) { return false; } }
const npcMem = (mem, id) => (mem.npc[id] = mem.npc[id] || { n: 0, topics: {}, suspicion: 0, lastPhase: null });

/**
 * Abre a conversa: {who, gesture, opening:[{who,text}], options:[{id,label}]} e atualiza a memória (n++).
 * ctx: {questStep, hour, hint?: string} — hint é a pista canônica existente do vendedor (preservada como tópico).
 */
export function openConversation(id, ctx = {}, mem = { v: 1, npc: {} }) {
  const T = VILLAGE_TALK[id]; if (!T) return null;
  const m = npcMem(mem, id), phase = talkPhase(ctx.questStep), night = isNight(ctx.hour ?? 12);
  let line;
  if (id === 'teo' && m.suspicion >= 3 && phase === 'chegada') line = pick(T.open.suspicious, m.n);
  else if (night && T.open.night && !caiu(phase)) line = pick(T.open.night, m.n);
  else if (id === 'lira' && m.n === 0 && !caiu(phase)) line = pick(T.open.first, 0); // ela viu o herói morrer: a primeira conversa é sempre esta
  else if (caiu(phase) && T.open.depois) line = pick(daFase(T.open, phase), m.n);
  else if (m.n === 0 && phase === 'chegada') line = pick(T.open.first, 0);
  else if (m.n === 0) line = pick(T.open.again, 0); // o herói já passou pela vila nesta fase: não se apresenta de novo
  else line = pick(T.open.again, m.n);
  // reconhece que o herói voltou de uma etapa da missão (memória de fase)
  const back = m.n > 0 && m.lastPhase && m.lastPhase !== phase && phase !== 'chegada' ? [{ who: T.name, text: phase === 'fim' ? 'Você derrubou o dragão!' : phase === 'longe' ? 'Você voltou! Conta, como foi lá fora?' : phase === 'depois' ? 'Você conseguiu mesmo!' : phase === 'portal' ? 'Você voltou! As crianças contaram que você salvou todo mundo.' : 'Ouvi barulho de luta na mata. Era você?' }] : [];
  m.n++; m.lastPhase = phase;
  return { who: T.name, gesture: m.n === 1 ? 'wave' : T.gesture, opening: [...back, { who: T.name, text: line }], options: listOptions(id, ctx, mem) };
}
export function listOptions(id, ctx = {}, mem = { v: 1, npc: {} }) {
  const T = VILLAGE_TALK[id]; if (!T) return [];
  const m = npcMem(mem, id);
  const opts = T.topics.filter(t => !t.hint || ctx.hint).map(t => ({ id: t.id, label: t.label + ((m.topics[t.id] || 0) > 0 && !t.hint ? ' ·' : '') }));
  return [...opts, { id: 'tchau', label: 'Até mais.' }];
}
/** Resposta a um tópico: {pages:[{who,text}], gesture, done:boolean}. Repetições avançam pelas falas (sem repetir igual em seguida). */
export function answerTopic(id, topicId, ctx = {}, mem = { v: 1, npc: {} }) {
  const T = VILLAGE_TALK[id]; if (!T) return { pages: [], gesture: 'none', done: true };
  if (topicId === 'tchau') { const bye = id === 'lira' ? 'Tchau! Volta logo!' : id === 'teo' ? 'Hm.' : id === 'lia' ? 'Se cuida, viu?' : id === 'bento' ? 'Vai com cuidado.' : 'Até.'; return { pages: [{ who: T.name, text: bye }], gesture: 'none', done: true }; }
  const t = T.topics.find(x => x.id === topicId); if (!t) return { pages: [], gesture: 'none', done: true };
  const m = npcMem(mem, id), k = m.topics[topicId] || 0; m.topics[topicId] = k + 1;
  if (t.suspicion) m.suspicion += t.suspicion;
  const phase = talkPhase(ctx.questStep);
  const text = t.hint ? ctx.hint : pick(daFase(t.say, phase) || t.say.chegada, k);
  const pages = (Array.isArray(text) ? text : [text]).map(l => l.startsWith('>') ? { who: ctx.heroName || 'Você', text: l.slice(1).trim() } : { who: T.name, text: l });
  if (id === 'teo' && m.suspicion === 3 && phase === 'chegada') pages.push({ who: T.name, text: 'Se quer saber do Bispo, traz o dinheiro e a gente conversa direito.' });
  return { pages, gesture: t.gesture || 'none', done: false };
}
