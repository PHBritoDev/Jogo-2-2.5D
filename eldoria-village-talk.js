/**
 * Eldória — conversas jogáveis com os moradores (Mod 319+; falas reescritas no Mod 407 para a história "O Pão", BIBLIA.md).
 * O herói nasceu aqui e foi enterrado três dias antes: todo mundo o conhece. Puro, sem Three: testável em Node.
 *
 * Não é IA conversacional ilimitada nem LLM: é diálogo ramificado curto, escrito por personagem, que muda com o
 * momento do Ato I (fase da missão), a hora (noite), e uma memória leve por NPC (quantas conversas, tópicos já
 * perguntados, desconfiança de Téo). Nada aqui avança missão, dá moedas ou altera recompensas: a sequência canônica
 * do vendedor (PERGUNTAR · TÉO, saco de ouro, vendorScene) continua no act1-flow e tem prioridade no jogo.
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
      first: ['Eu te enterrei com estas mãos. E você tá aqui. Senta. Come primeiro, pergunta depois.'],
      again: ['Comeu? Então come mais um pedaço. Ninguém viu.', 'Ainda por aqui. Bom. Ninguém devia passar este dia sozinho.'],
      night: ['Forno apagado. Noite de cobrança ninguém assa nada.'],
      depois: ['…'],
    },
    topics: [
      { id: 'lira', label: 'Você viu a Lira?', gesture: 'none', say: {
        chegada: ['Vi quando levaram. Ela não chorou. Ficou olhando pra você no chão.', 'Ela vinha aqui toda manhã buscar o pão de vocês dois. Levava um só e dizia que já tinha comido.'],
        floresta: ['Se ela passou pela gaiola, foi há três noites. Vai, rapaz.'],
        portal: ['…'],
        depois: ['…'] } },
      { id: 'pao', label: 'Como você ainda tem pão?', gesture: 'inspect', say: {
        chegada: ['O trigo é do Bispo. O forno é do Bispo. Eu asso e entrego tudo contado.', 'Mas farinha cai no chão, né? O que cai no chão eu junto. E dou pra quem tem fome.'],
        floresta: ['Ontem à noite levei pão pras crianças da gaiola. Se alguém viu… paciência.'],
        portal: ['…'],
        depois: ['…'] } },
      { id: 'conselho', label: 'Algum conselho?', gesture: 'none', hint: true },
    ],
  },
  teo: {
    name: 'Téo · Penhorista', gesture: 'alert',
    open: {
      first: ['Você devia estar debaixo da terra.'],
      again: ['De novo você. Fala baixo.', 'Hm. Morto e teimoso.'],
      suspicious: ['Você pergunta demais. Aqui, quem pergunta muito vai parar no livro.'],
      night: ['Fechado. Noite de cobrança eu não abro e não vejo ninguém.'],
      depois: ['…Você voltou de novo. Eu não tenho direito de pedir nada. Mas obrigado.'],
    },
    topics: [
      { id: 'penhor', label: 'O que se empenha aqui?', gesture: 'inspect', say: {
        chegada: ['Ferramenta, anel, colcha. Tudo vira pão. E todo pão vira dívida.'],
        floresta: ['Hoje não anoto nada. Não me olha assim.'],
        portal: ['Rasguei a minha cópia do livro. Não adianta, eu sei. Mas rasguei.'],
        depois: ['Tô devolvendo o que ficou na prateleira. Sem cobrar. É o jeito que eu sei pedir perdão.'] } },
      { id: 'livro', label: 'Que livro é esse?', gesture: 'alert', suspicion: 1, say: {
        chegada: ['O livro do Bispo. Cada grão que sai do celeiro tá anotado lá. E quem comeu.', 'Já disse: o original fica embaixo. Agora some, antes que alguém veja a gente.'],
        floresta: ['Eu já te disse o que sabia. Talvez mais do que devia.'],
        portal: ['Se o original queimar, as cópias queimam junto. É o que dizem.'],
        depois: ['Minha cópia virou cinza sozinha na prateleira. Eu vi.'] } },
      { id: 'cobradores', label: 'Quem são os Cobradores?', gesture: 'alert', suspicion: 1, say: {
        chegada: ['Gente daqui que deve tanto que passou a cobrar os outros. Cada cobrança abate um pouco da deles.'],
        floresta: ['Eles oferecem a mesma coisa pra todo mundo: apagar a sua dívida. Ninguém nunca viu apagarem.'],
        portal: ['Sumiram dois dias. Quando somem, é porque estão ocupados lá embaixo.'],
        depois: ['Os que sobraram andam pela estrada sem saber pra onde ir. Sem dívida, não sabem quem são.'] } },
    ],
  },
  lia: {
    name: 'Maren · Frutas', gesture: 'inspect',
    open: {
      first: ['…É você mesmo. A vila inteira foi no seu enterro. Pega uma fruta. Ninguém precisa saber.'],
      again: ['Você de novo. Que bom.', 'Ainda inteiro. Que bom.'],
      night: ['Ainda acordado? Hoje nenhuma mãe dorme. Nem eu.'],
      depois: ['As crianças voltaram a brincar perto da fonte. A Nyra também. Ouviu?'],
    },
    topics: [
      { id: 'nyra', label: 'Você conhece a Nyra?', gesture: 'none', say: {
        chegada: ['Ela pega ameixa da minha banca e devolve o caroço, toda séria, "pra pagar". Oito anos e já aprendeu.', 'Se a dívida do pai passar pra ela hoje à noite… não. Não quero nem pensar.'],
        floresta: ['Fiquei na janela a noite toda. Vi uma luz dourada na mata e depois mais nada.'],
        portal: ['Ela voltou com as outras, enrolada numa capa clara. Não chorou. Isso me assustou mais.'],
        depois: ['Ela me pediu sementes de cevada. Disse que é pro pai. Dei o saco inteiro.'] } },
      { id: 'lira', label: 'Você lembra da Lira?', gesture: 'none', say: {
        chegada: ['Ela trançava o cabelo da Nyra aqui do lado da banca. Todo dia.', 'Guardava caroço de ameixa no bolso. Dizia que um dia ia plantar um pomar só dela.'],
        floresta: ['Se achar a Lira, diz que o pomar dela tá esperando.'],
        portal: ['A Nyra voltou. A Lira não. Eu sinto muito.'],
        depois: ['Plantei um caroço da Lira do lado da fonte. Pra quando ela voltar.'] } },
      { id: 'mata', label: 'E a mata?', gesture: 'alert', say: {
        chegada: ['De dia é só mata. Na noite da cobrança, a gaiola aparece na clareira. Ninguém sabe quem monta.'],
        floresta: ['Então você foi mesmo. Toma cuidado lá dentro.'],
        portal: ['Dizem que a caverna da encosta desce até o celeiro dele. Promete que volta?'],
        depois: ['Quero colher amora lá de novo. Um dia. Com você por perto, talvez.'] } },
    ],
  },
  morador: {
    name: 'Morador da praça', gesture: 'alert',
    open: {
      first: ['…Eu carreguei o seu caixão. Você tá… quente?'],
      again: ['Ainda me arrepio quando te vejo.'],
      night: ['Procura um teto. Noite de cobrança a praça não é de ninguém.'],
      depois: ['Eu vi você voltar. A praça inteira viu.'],
    },
    topics: [
      { id: 'praca', label: 'O que aconteceu aqui?', gesture: 'none', say: {
        chegada: ['Os velhos dizem que faz trezentos anos que ninguém morre de fome aqui. Só não falam do preço.', 'Meu avô dizia que o Bispo salvou a vila. Depois cobraram até a colher dele.'],
        floresta: ['Ninguém saiu de casa. Mas todo mundo ouviu o grito na mata.'],
        portal: ['As crianças voltaram. Os pais choraram tanto que acordaram a rua.'],
        depois: ['Vamos limpar a praça no domingo. Se quiser ajudar, traz as mãos.'] } },
      { id: 'fonte', label: 'Por que a fonte secou?', gesture: 'none', say: {
        chegada: ['Venderam a água no ano da seca, pra comprar trigo. Desde então a fonte é dele.'],
        floresta: ['Hoje de manhã tinha um fio d’água. Só um fio.'],
        portal: ['Seca de novo. Nem gota.'],
        depois: ['Pingou a noite inteira. Sem dono. A moça do balde até sorriu.'] } },
      { id: 'bispo', label: 'Quem é VHAZRAEL?', gesture: 'alert', say: {
        chegada: ['Fala baixo. Era um homem daqui. Na grande fome, comprou todas as colheitas. Ninguém morreu.', 'Desde então, tudo que nasce nesta terra é dele. Até o que a gente come.'],
        floresta: ['Quem desce pra pedir mais prazo volta com ouro no pescoço. Quando volta.'],
        portal: ['Hoje o chão tremeu debaixo da praça. Uma vez só.'],
        depois: ['Era só um homem. É isso que mais me dá medo: era só um homem.'] } },
    ],
  },
  moradora: {
    name: 'Moradora com balde', gesture: 'inspect',
    open: {
      first: ['Ah! Não me assusta assim. Ainda mais você.'],
      again: ['Outra volta, outro balde vazio. Mas eu vou, todo dia.'],
      night: ['Shh. Vou só até a fonte e volto. Costume.'],
      depois: ['Ouvi dizer que a fonte pingou a noite toda! Vou ver com os meus olhos.'],
    },
    topics: [
      { id: 'ajuda', label: 'Precisa de ajuda?', gesture: 'none', say: {
        chegada: ['Obrigada, mas balde vazio não pesa nada.'],
        floresta: ['Ajuda as garantias, isso sim. O meu balde espera.'],
        portal: ['Se for pra encosta, leva água. Eu não tenho, mas alguém tem.'],
        depois: ['Já ajudou. Mais do que imagina.'] } },
      { id: 'empenho', label: 'Você também deve?', gesture: 'inspect', say: {
        chegada: ['Meu filho comeu um pão a mais no inverno. Desde então a água da fonte também entrou na conta.'],
        floresta: ['Hoje apareceu ouro na unha do meu filho. Só na unha. Por enquanto.'],
        portal: ['A unha dele tá limpa de novo. Não sei por quê.'],
        depois: ['Lavei a mão dele três vezes. Nada de ouro. Ele riu de mim.'] } },
      { id: 'familia', label: 'Mora sozinha?', gesture: 'none', say: {
        chegada: ['Com meu irmão. Ele carrega saco de trigo do largo da ponte até a mesa da praça. Pouco pagamento, muito peso.'],
        floresta: ['Meu irmão não dorme desde a gaiola. Ele tem dois filhos pequenos.'],
        portal: ['Agora todo mundo fica em casa cedo. Todo mundo.'],
        depois: ['Meu irmão riu ontem. Fazia tanto tempo que estranhei o som.'] } },
    ],
  },
  carregador: {
    name: 'Carregador', gesture: 'none',
    open: {
      first: ['Ufa… Licença. Esse saco não espera.'],
      again: ['De novo no meu caminho? Fala, enquanto eu respiro.'],
      night: ['Última viagem do dia. Depois, casa e tranca.'],
      depois: ['O saco hoje parece mais leve. Deve ser o humor.'],
    },
    topics: [
      { id: 'saco', label: 'O que você carrega?', gesture: 'none', say: {
        chegada: ['Trigo, do largo da ponte até a mesa da praça. Tudo contado. Um grão a menos e quem paga sou eu.'],
        floresta: ['Menos trigo esta semana. Os Cobradores levaram parte, e os sacos do Edrik ninguém quer tocar.'],
        portal: ['Hoje só palha pras camas. Ninguém quis sair pra buscar grão.'],
        depois: ['Trigo de verdade! Pouco, mas nosso. E ninguém pra descontar no caminho.'] } },
      { id: 'marco', label: 'O que é o Marco do Dízimo?', gesture: 'none', say: {
        chegada: ['O obelisco com sino, na estrada. Toda manhã de cobrança alguém fica de joelhos ali.'],
        floresta: ['Passei lá agora há pouco. O Edrik ainda tá lá. De ouro. Ninguém tem coragem de tocar.'],
        portal: ['O sino tocou sozinho esta madrugada. Uma vez. Depois parou.'],
        depois: ['Alguém amarrou um lenço no obelisco. Acho que foi a Nyra.'] } },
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
  const back = m.n > 0 && m.lastPhase && m.lastPhase !== phase && phase !== 'chegada' ? [{ who: T.name, text: phase === 'depois' ? 'Então é verdade o que contam de você.' : phase === 'portal' ? 'Você voltou de baixo da terra. Inteiro, graças aos céus.' : 'Vi a luz na mata esta noite. Era você?' }] : [];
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
  if (topicId === 'tchau') { const bye = id === 'teo' ? 'Hm.' : id === 'lia' ? 'Cuide-se. De verdade.' : id === 'bento' ? 'Vá com cuidado, rapaz.' : 'Até.'; return { pages: [{ who: T.name, text: bye }], gesture: 'none', done: true }; }
  const t = T.topics.find(x => x.id === topicId); if (!t) return { pages: [], gesture: 'none', done: true };
  const m = npcMem(mem, id), k = m.topics[topicId] || 0; m.topics[topicId] = k + 1;
  if (t.suspicion) m.suspicion += t.suspicion;
  const phase = talkPhase(ctx.questStep);
  const text = t.hint ? ctx.hint : pick(t.say[phase] || t.say.chegada, k);
  const pages = [{ who: T.name, text }];
  if (id === 'teo' && m.suspicion === 3 && phase === 'chegada') pages.push({ who: T.name, text: 'E pare de rondar minha porta. Se quer resposta, sabe quanto custa.' });
  return { pages, gesture: t.gesture || 'none', done: false };
}
