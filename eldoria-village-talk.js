/**
 * Eldória — conversas jogáveis com os moradores (Mod 319+; falas reescritas no Mod 407 para a história "O Pão", BIBLIA.md).
 * O herói nasceu aqui e foi enterrado três dias antes: todo mundo o conhece. Puro, sem Three: testável em Node.
 *
 * Não é IA conversacional ilimitada nem LLM: é diálogo ramificado curto, escrito por personagem, que muda com o
 * momento do Ato I (fase da missão), a hora (noite), e uma memória leve por NPC (quantas conversas, tópicos já
 * perguntados, desconfiança de Téo). Nada aqui avança missão, dá moedas ou altera recompensas: a sequência canônica
 * do vendedor (PERGUNTAR · TÉO, saco de ouro, vendorScene) continua no act1-flow e tem prioridade no jogo.
 *
 * Mod 446: uma resposta pode ser uma conversa (lista dentro da lista); a linha que começa com ">" é do herói.
 *
 * Fases (a partir de questStep): chegada (0–1, antes de Téo falar), floresta (2–5: crianças, gaiola, esgoto),
 * portal (6–7), depois (8+: VHAZRAEL caiu). Bento vira ouro a partir da etapa 4 (o jogo mostra a estátua e não abre conversa).
 */
export const TALK_STORE = 'seven-sins-3d-village-talk';

export function talkPhase(questStep = 0) {
  return questStep <= 1 ? 'chegada' : questStep <= 5 ? 'floresta' : questStep <= 7 ? 'portal' : 'depois';
}
const isNight = h => h >= 19 || h < 5.5;
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];

/** Quem é quem: nome mostrado, abertura por fase/memória e tópicos (rótulo, falas por fase, gesto). */
export const VILLAGE_TALK = Object.freeze({
  bento: {
    name: 'Bento · Padeiro', gesture: 'inspect',
    open: {
      first: ['Meu Deus do céu. Eu te enterrei, menino. Senta aqui, senta. Você comeu? Come primeiro, depois você me explica.'],
      again: ['Comeu? Então come mais um pedaço. Ninguém viu.', 'Que bom que você passou aqui. Fico mais tranquilo quando eu te vejo.'],
      night: ['Já apaguei o forno. Em noite de cobrança, cheiro de pão chama visita ruim.'],
      depois: ['…'],
    },
    topics: [
      { id: 'lira', label: 'Você viu a Lira?', gesture: 'none', say: {
        chegada: [['Eu vi quando levaram. Ela não gritou mais depois que você caiu. Ficou só olhando pra você.', '>E ninguém fez nada?', 'Ninguém. Nem eu. Eu fiquei atrás da porta, com a mão na tranca. Penso nisso toda hora.'], ['Ela vinha buscar o pão toda manhã. Eu dizia que amanhã ia guardar dois, e nunca consegui guardar dois.']],
        floresta: ['Se ela passou pela gaiola, foi há três noites. Vai logo, rapaz. E leva esse pedaço no bolso.'],
        portal: ['…'],
        depois: ['…'] } },
      { id: 'pao', label: 'Como você ainda tem pão?', gesture: 'inspect', say: {
        chegada: [['O trigo é do Bispo e o forno também. Eu asso e entrego tudo contado.', 'Mas farinha cai no chão, né? Eu ando bem desastrado. No fim do dia dá quase um pão inteiro.', '>E se contarem?', 'Aí eu virei um velho desastrado que mentiu. Já tô velho mesmo.'], ['Não conta pra ninguém do pão. Se perguntarem, você trouxe de casa.']],
        floresta: ['Ontem de noite eu levei pão pras crianças da gaiola. Acho que um Cobrador me viu. Paciência, elas tavam com fome.'],
        portal: ['…'],
        depois: ['…'] } },
      { id: 'conselho', label: 'Algum conselho?', gesture: 'none', hint: true },
    ],
  },
  teo: {
    name: 'Téo · Penhorista', gesture: 'alert',
    open: {
      first: ['Não. Não, não, não. Você tá morto. Eu vi. Eu ajudei.'],
      again: ['De novo você? Fala baixo, pelo amor de Deus.', 'Você não pode ficar parado na minha porta. O que foi agora?'],
      suspicious: ['Você pergunta demais. Eu tô falando sério, tem gente que conta pra eles quem conversa com quem.'],
      night: ['Tá fechado. Em noite de cobrança eu não abro e não vi ninguém.'],
      depois: ['Você voltou. Eu não sei o que falar pra você. Entra, se quiser. Hoje é de graça.'],
    },
    topics: [
      { id: 'penhor', label: 'O que se empenha aqui?', gesture: 'inspect', say: {
        chegada: [['Ferramenta, anel, colcha de casamento. O povo deixa aqui pra comprar pão.', '>E depois vem buscar?', 'Em vinte anos? Duas pessoas. Eu guardo tudo assim mesmo, não tenho coragem de vender.']],
        floresta: ['Hoje eu não anoto nada. E não me olha desse jeito.'],
        portal: ['Rasguei a minha cópia do livro. Não adianta nada, eles têm o original. Mas eu dormi melhor.'],
        depois: ['Tô devolvendo tudo que ficou na prateleira. Uma senhora chorou por causa de uma tesoura. Uma tesoura!'] } },
      { id: 'livro', label: 'Que livro é esse?', gesture: 'alert', suspicion: 1, say: {
        chegada: [['É o livro do Bispo. Cada grão que sai do celeiro tá anotado, e o nome de quem comeu também.', '>E se alguém rasgar a página?', 'Aqui só tem cópia. O original fica lá embaixo, com ele. Se perder o original… não, esquece. Ninguém nunca conseguiu.'], ['Já falei demais. Vai andando, vai.']],
        floresta: ['Eu já te falei o que eu sabia. Você não devia estar na mata, não?'],
        portal: ['Dizem que se o original queimar, as cópias queimam junto. Eu ia gostar de ver isso.'],
        depois: ['Eu tava olhando pra prateleira e o livro virou cinza sozinho. Quase caí da cadeira.'] } },
      { id: 'cobradores', label: 'Quem são os Cobradores?', gesture: 'alert', suspicion: 1, say: {
        chegada: [['É gente daqui. Deviam tanto que o Bispo ofereceu trabalho: cada cobrança abate um pouco da dívida deles.', '>E algum deles já terminou de pagar?', 'Que eu saiba, não.']],
        floresta: ['Eles prometem a mesma coisa pra todo mundo: apagar a sua dívida. Quando você tem filho pra criar, você quer acreditar.'],
        portal: ['Faz dois dias que não aparece nenhum. Deve ter acontecido alguma coisa lá embaixo.'],
        depois: ['Um deles veio me pedir emprego hoje. Eu dei uma vassoura pra ele. Não sabia o que mais fazer.'] } },
    ],
  },
  lia: {
    name: 'Maren · Frutas', gesture: 'inspect',
    open: {
      first: ['É você mesmo? Deixa eu ver o seu rosto. A vila inteira foi no seu enterro! Toma, pega uma fruta. Você tá gelado.'],
      again: ['Você de novo! Que bom. Pega uma maçã, vai.', 'Ainda inteiro? Então tá ótimo.'],
      night: ['Ainda acordado? Aqui em casa também ninguém consegue dormir.'],
      depois: ['As crianças voltaram a brincar perto da fonte. A Nyra também. Ouviu?'],
    },
    topics: [
      { id: 'nyra', label: 'Você conhece a Nyra?', gesture: 'none', say: {
        chegada: [['Ela pega ameixa da minha banca e devolve o caroço, toda séria, "pra pagar". Nove anos, e já aprendeu a dever.', '>O pai dela…', 'Eu soube. Se a dívida dele passar pra ela hoje de noite, eu nem quero pensar.']],
        floresta: ['Fiquei na janela a noite toda. Teve uma luz dourada na mata, bem forte, e depois mais nada. Cadê a menina?'],
        portal: ['Ela voltou com as outras crianças, enrolada numa capa clara. Comeu três ameixas e guardou os caroços.'],
        depois: ['Ela me pediu semente de cevada, pra plantar na roça do pai. Dei o saco inteiro.'] } },
      { id: 'lira', label: 'Você lembra da Lira?', gesture: 'none', say: {
        chegada: [['Claro que eu lembro. Ela vivia aqui, com o bolso cheio de caroço de ameixa.', '>Era pro pomar.', 'Ela me contou do pomar umas cem vezes. Ia me dar emprego e tudo.'], ['Ela trançava o cabelo da Nyra aqui do lado da banca, todo dia. A Nyra reclamava e voltava no dia seguinte.']],
        floresta: ['Quando achar a Lira, avisa que eu guardei uns caroços pra ela.'],
        portal: ['A Nyra voltou e a Lira não. Eu sinto muito. Mas você vai atrás, né? Claro que vai.'],
        depois: ['Plantei um caroço da Lira do lado da fonte. Se pegar, é o primeiro pé do pomar dela.'] } },
      { id: 'mata', label: 'E a mata?', gesture: 'alert', say: {
        chegada: ['De dia é mata normal, eu ia lá catar amora. Mas em noite de cobrança eles montam a gaiola na clareira.'],
        floresta: ['Então você foi mesmo. Volta inteiro, tá? Eu não vou aguentar outro enterro seu.'],
        portal: ['Dizem que a caverna da encosta vai dar no celeiro dele. Promete que volta?'],
        depois: ['Semana que vem eu volto a catar amora lá. Vou fazer torta. Primeira vez em anos.'] } },
    ],
  },
  morador: {
    name: 'Morador da praça', gesture: 'alert',
    open: {
      first: ['Opa! Não faz isso comigo! Eu carreguei o seu caixão, rapaz. Você era pesado!'],
      again: ['Eu ainda levo um susto quando você aparece. Não é nada pessoal.'],
      night: ['Vai pra dentro. Em noite de cobrança, quem tá na rua eles anotam.'],
      depois: ['Todo mundo viu você voltar. Minha neta já tá brincando de ser você.'],
    },
    topics: [
      { id: 'praca', label: 'O que aconteceu aqui?', gesture: 'none', say: {
        chegada: [['Você vê essas barracas cheias de comida? Ninguém aqui pode tocar. Tá tudo anotado no nome do Bispo.', '>E se a pessoa comer assim mesmo?', 'Aí anotam o nome dela também. Começa com um pão. O meu avô morreu devendo a colher.'], ['Faz trezentos anos que ninguém morre de fome nesta vila. Eles repetem isso toda semana. E é verdade, esse é o problema.']],
        floresta: ['A gente ouviu o grito na mata. Ninguém saiu de casa. Eu também não, não vou mentir.'],
        portal: ['As crianças voltaram! Foi um choro só, acordou a rua inteira.'],
        depois: ['Domingo a gente vai limpar a praça. Se você ainda estiver por aqui, tem almoço.'] } },
      { id: 'fonte', label: 'Por que a fonte secou?', gesture: 'none', say: {
        chegada: ['No ano da seca trocaram a água por trigo. Na hora pareceu bom negócio. Desde então a fonte é dele.'],
        floresta: ['Hoje de manhã tinha um fio d’água. Só um fio.'],
        portal: ['Secou de novo. Nem uma gota.'],
        depois: ['Pingou a noite inteira! A moça do balde fez fila sozinha, tadinha.'] } },
      { id: 'bispo', label: 'Quem é VHAZRAEL?', gesture: 'alert', say: {
        chegada: [['Fala baixo. Ele era daqui, sabia? Na grande fome vendeu tudo que tinha e comprou comida pra vila inteira.', '>Então ele era um homem bom.', 'Era. É isso que ninguém entende. Só que ele nunca parou de anotar.'], ['Tudo que nasce nesta terra é dele, até o que a gente planta no quintal.']],
        floresta: ['Meu cunhado desceu pra pedir mais prazo. Voltou com ouro no pescoço e não quis falar nada.'],
        portal: ['Hoje o chão tremeu aqui debaixo da praça. Uma vez só. Foi você?'],
        depois: ['No fim era um homem como a gente. Eu fico pensando nisso quando vou dormir.'] } },
    ],
  },
  moradora: {
    name: 'Moradora com balde', gesture: 'inspect',
    open: {
      first: ['Ai, que susto! Não chega assim por trás, ainda mais você!'],
      again: ['Outra volta, outro balde vazio. Uma hora essa fonte enche.'],
      night: ['Shh. Vou só até a fonte e já volto. Não conta pra ninguém.'],
      depois: ['Ouvi dizer que a fonte pingou a noite toda! Vou ver com os meus olhos.'],
    },
    topics: [
      { id: 'ajuda', label: 'Precisa de ajuda?', gesture: 'none', say: {
        chegada: ['Obrigada, mas balde vazio não pesa nada.'],
        floresta: ['Ajuda as crianças primeiro. O meu balde espera.'],
        portal: ['Se for pra encosta, leva água. Eu te daria a minha, mas olha o balde.'],
        depois: ['Já ajudou. Olha, tá molhado! Faz meses que esse balde não ficava molhado.'] } },
      { id: 'empenho', label: 'Você também deve?', gesture: 'inspect', say: {
        chegada: ['Meu filho comeu um pão a mais no inverno. Ele tem quatro anos. Agora cobram até a água que eu pego.'],
        floresta: ['Hoje apareceu ouro na unha do meu filho. Só na unha. Por enquanto.'],
        portal: ['A unha dele limpou! Não sei se foi a água ou se foi você. Nem quero saber.'],
        depois: ['Olhei a mão dele três vezes hoje. Nada de ouro. Ele já tá rindo de mim.'] } },
      { id: 'familia', label: 'Mora sozinha?', gesture: 'none', say: {
        chegada: ['Com o meu filho e o meu irmão, aquele que carrega saco o dia inteiro. Se puder, fala com ele. Ele anda quieto demais.'],
        floresta: ['Meu irmão não dorme desde que montaram a gaiola. Fica sentado na porta do quarto do menino.'],
        portal: ['Ele tá mais calmo. Ontem até dormiu sentado na mesa.'],
        depois: ['Meu irmão deu risada ontem. Eu nem lembrava como era.'] } },
    ],
  },
  carregador: {
    name: 'Carregador', gesture: 'none',
    open: {
      first: ['Licença, licença, que tá pesado! Ah… é você. Então é verdade o que tão falando.'],
      again: ['De novo no meu caminho? Fala, enquanto eu respiro.'],
      night: ['Última viagem do dia. Depois, casa e tranca.'],
      depois: ['Olha só, hoje eu tô carregando pra gente mesmo. Pesa igual, mas não parece.'],
    },
    topics: [
      { id: 'saco', label: 'O que você carrega?', gesture: 'none', say: {
        chegada: ['Trigo, do largo da ponte até a mesa da praça. Eles contam na saída e na chegada. O que faltar, entra no meu nome.'],
        floresta: ['Essa semana tem menos. Os Cobradores levaram uma parte, e nos sacos do Edrik ninguém quer encostar.'],
        portal: ['Hoje é só palha, pras camas das crianças. Essa eu levo com gosto.'],
        depois: ['Trigo! Pouco, mas é nosso. E ninguém contou na saída.'] } },
      { id: 'marco', label: 'O que é o Marco do Dízimo?', gesture: 'none', say: {
        chegada: ['Aquela pedra com o sino, na estrada. Quando ele toca, é porque alguém não conseguiu pagar.'],
        floresta: ['De manhã o Edrik ainda tava lá, de ouro, ajoelhado. Passei de novo agora e só tem a marca no chão. Levaram ele.'],
        portal: ['O sino tocou sozinho essa madrugada. Uma vez só. Arrepiei inteiro.'],
        depois: ['Alguém amarrou um lenço na pedra. Acho que foi a Nyra. Ninguém vai tirar.'] } },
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
  else if (night && T.open.night) line = pick(T.open.night, m.n);
  else if (phase === 'depois' && T.open.depois) line = pick(T.open.depois, m.n);
  else if (m.n === 0 && phase === 'chegada') line = pick(T.open.first, 0);
  else if (m.n === 0) line = pick(T.open.again, 0); // o herói já passou pela vila nesta fase: não se apresenta de novo
  else line = pick(T.open.again, m.n);
  // reconhece que o herói voltou de uma etapa da missão (memória de fase)
  const back = m.n > 0 && m.lastPhase && m.lastPhase !== phase && phase !== 'chegada' ? [{ who: T.name, text: phase === 'depois' ? 'Você conseguiu mesmo, hein?' : phase === 'portal' ? 'Você voltou! Tão dizendo que você foi parar debaixo da terra.' : 'Teve uma luz na mata essa noite. Era você?' }] : [];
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
  if (topicId === 'tchau') { const bye = id === 'teo' ? 'Hm.' : id === 'lia' ? 'Se cuida, viu?' : id === 'bento' ? 'Vai com cuidado, menino.' : 'Até.'; return { pages: [{ who: T.name, text: bye }], gesture: 'none', done: true }; }
  const t = T.topics.find(x => x.id === topicId); if (!t) return { pages: [], gesture: 'none', done: true };
  const m = npcMem(mem, id), k = m.topics[topicId] || 0; m.topics[topicId] = k + 1;
  if (t.suspicion) m.suspicion += t.suspicion;
  const phase = talkPhase(ctx.questStep);
  const text = t.hint ? ctx.hint : pick(t.say[phase] || t.say.chegada, k);
  const pages = (Array.isArray(text) ? text : [text]).map(l => l.startsWith('>') ? { who: ctx.heroName || 'Você', text: l.slice(1).trim() } : { who: T.name, text: l });
  if (id === 'teo' && m.suspicion === 3 && phase === 'chegada') pages.push({ who: T.name, text: 'E para de rondar a minha porta. Se quer saber da sua irmã, vem com o dinheiro e a gente conversa direito.' });
  return { pages, gesture: t.gesture || 'none', done: false };
}
