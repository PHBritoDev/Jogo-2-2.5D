/**
 * Eldória — conversas jogáveis com os moradores (Mod 319+; falas reescritas no Mod 398 para a história "O Nome Empenhado"). Puro, sem Three: testável em Node.
 *
 * Não é IA conversacional ilimitada nem LLM: é diálogo ramificado curto, escrito por personagem, que muda com o
 * momento do Ato I (fase da missão), a hora (noite), e uma memória leve por NPC (quantas conversas, tópicos já
 * perguntados, desconfiança de Téo). Nada aqui avança missão, dá moedas ou altera recompensas: a sequência canônica
 * do vendedor (PERGUNTAR · TÉO, saco de ouro, vendorScene) continua no act1-flow e tem prioridade no jogo.
 *
 * Fases (a partir de questStep): chegada (0–1, antes de Téo falar), floresta (2–5: crianças, gaiola, esgoto),
 * portal (6–7), depois (8+: VHAZRAEL caiu). Nenhuma fala contradiz o roteiro novo: a marca do herói e a verdade sobre o
 * livro só são explicadas por Téo na cena canônica.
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
    name: 'Bento · Alimentos', gesture: 'inspect',
    open: {
      first: ['Você estava na estrada hoje cedo? Então viu o Edrik. Sente aqui um instante.'],
      again: ['Voltou para ouvir um velho? Pouca gente para, hoje em dia.', 'Ainda por aqui. Bom. Ninguém devia passar este dia sozinho.'],
      night: ['Noite de cobrança. Porta fechada e vela apagada, é o que se faz.'],
      depois: ['Dormi a noite inteira. Sem sino. Tinha esquecido como era.'],
    },
    topics: [
      { id: 'edrik', label: 'Você conhecia o Edrik?', gesture: 'none', say: {
        chegada: ['Plantava a melhor cevada da clareira. Pegou três sacas no inverno ruim, para não ver a menina passar fome.', 'Ele me disse semana passada: "Bento, se eu faltar, alguém olha a Nyra?" Eu disse que sim. E agora?'],
        floresta: ['Ouvi dizer que você foi atrás da filha dele. O Edrik teria gostado de você.'],
        portal: ['Trouxeram as crianças de volta pela ponte, de madrugada. A Nyra perguntou do pai. Ninguém soube responder.'],
        depois: ['Vamos plantar a cevada dele na beira da estrada. Ele ia achar bobagem. Vamos plantar mesmo assim.'] } },
      { id: 'marca', label: 'Que marca é essa na mão das pessoas?', gesture: 'inspect', say: {
        chegada: ['Olha a minha: um dente de ouro na palma. Empenhei dois anos de vida quando minha mulher adoeceu. Não adiantou.', 'Quanto mais a dívida cresce, mais a marca sobe pelo braço. Quando chega no peito… você viu.'],
        floresta: ['A minha esquentou esta noite. Todo mundo sentiu. Como se alguém lá embaixo estivesse contando.'],
        portal: ['Esfriou de repente. Igual quando a febre quebra.'],
        depois: ['Sumiu. Olhei a mão a manhã inteira, feito criança. Sumiu.'] } },
      { id: 'conselho', label: 'Algum conselho?', gesture: 'none', hint: true },
    ],
  },
  teo: {
    name: 'Téo · Penhorista', gesture: 'alert',
    open: {
      first: ['Vai empenhar ou vai só olhar?'],
      again: ['De novo você. Fale baixo.', 'Hm. Você não desiste, né?'],
      suspicious: ['Você pergunta demais, forasteiro. Aqui, quem pergunta muito acaba no livro.'],
      night: ['Fechado. Noite de cobrança eu não abro, não converso e não vejo ninguém.'],
      depois: ['…Você voltou. Eu não tenho o direito de pedir nada. Mas obrigado.'],
    },
    topics: [
      { id: 'penhor', label: 'O que se empenha aqui?', gesture: 'inspect', say: {
        chegada: ['Tudo. Anel, arado, a cor dos olhos, um inverno de lembrança. Eu só anoto. Quem cobra é outro.'],
        floresta: ['Hoje não anoto nada. Não me olhe assim.'],
        portal: ['Rasguei a minha cópia do livro. Não adianta nada, eu sei. Mas rasguei.'],
        depois: ['Estou devolvendo o que ficou na prateleira. Sem cobrar. Não sei fazer outra coisa para pedir perdão.'] } },
      { id: 'livro', label: 'Que livro é esse?', gesture: 'alert', suspicion: 1, say: {
        chegada: ['O livro do Bispo. Cada vila tem uma cópia. A verdadeira fica embaixo, onde ninguém desce duas vezes.', 'Já disse: o livro fica embaixo. Agora some, antes que alguém nos veja.'],
        floresta: ['Eu já te disse o que sabia. E talvez mais do que devia.'],
        portal: ['Se você queimar o original, todas as cópias queimam junto. Foi o que sempre me disseram.'],
        depois: ['Minha cópia virou cinza sozinha, na prateleira. Eu vi.'] } },
      { id: 'cobradores', label: 'Quem são os Cobradores?', gesture: 'alert', suspicion: 1, say: {
        chegada: ['Devedores que pagaram adiantado: trocaram a própria dívida por servir. Têm medo de nós porque já foram nós.'],
        floresta: ['Eles oferecem a mesma coisa a todo mundo. Um ano. Só um ano a mais.'],
        portal: ['Sumiram dois dias. Quando somem, é porque estão ocupados embaixo.'],
        depois: ['Os que sobraram andam pela estrada sem saber para onde ir. Sem dívida, não sabem quem são.'] } },
    ],
  },
  lia: {
    name: 'Maren · Frutas', gesture: 'inspect',
    open: {
      first: ['Olá. Estou separando as frutas que ainda podem alimentar alguém. Pegue uma, é por minha conta.'],
      again: ['Você de novo! Fico feliz.', 'Que bom ver você inteiro.'],
      night: ['Ainda acordado? Hoje nenhuma mãe dorme. Nem eu.'],
      depois: ['As crianças voltaram a brincar perto da fonte. A Nyra também. Ouviu? Que som bonito.'],
    },
    topics: [
      { id: 'nyra', label: 'Você conhece a Nyra?', gesture: 'none', say: {
        chegada: ['Ela vem roubar ameixa da minha banca e devolve o caroço, toda séria, "para pagar". Oito anos e já aprendeu.', 'Se a dívida passar para ela hoje à noite… não. Não quero nem pensar.'],
        floresta: ['Fiquei na janela a noite toda. Vi uma luz dourada na mata e depois mais nada.'],
        portal: ['Ela voltou com as outras, enrolada numa capa clara. Não chorou. Isso me assustou mais.'],
        depois: ['Ela me pediu sementes de cevada. Disse que é para o pai. Dei o saco inteiro.'] } },
      { id: 'frutas', label: 'Como estão as frutas?', gesture: 'inspect', say: {
        chegada: ['Metade apodrece antes de amadurecer. Minha avó dizia que a terra sente quando a gente deve.', 'Ameixa boa só tinha no sítio do Edrik. Agora ninguém vai colher.'],
        floresta: ['Guardei estas para as famílias das garantias. Não é muito, mas é doce.'],
        portal: ['Hoje nem arrumei a banca. As mãos tremem.'],
        depois: ['Brotou um galho novo na pereira do adro. Pequeno, mas verde.'] } },
      { id: 'mata', label: 'E a mata?', gesture: 'alert', say: {
        chegada: ['De dia é só mata. Na noite da cobrança, a gaiola aparece na clareira. Ninguém sabe quem a monta.'],
        floresta: ['Então você foi mesmo. Que os céus te guardem lá dentro.'],
        portal: ['Dizem que a caverna da encosta respira. Prometa que volta.'],
        depois: ['Quero colher amoras lá de novo. Um dia. Com você por perto, talvez.'] } },
    ],
  },
  morador: {
    name: 'Morador da praça', gesture: 'alert',
    open: {
      first: ['…Desculpe, levei um susto. Ouvi o sino hoje cedo e achei que era a minha vez.'],
      again: ['Você ainda por aqui? Fico mais tranquilo, até.'],
      night: ['Procure um teto, moço. Noite de cobrança a praça não é de ninguém.'],
      depois: ['Eu vi você voltar. A praça inteira viu.'],
    },
    topics: [
      { id: 'praca', label: 'O que aconteceu aqui?', gesture: 'none', say: {
        chegada: ['Trezentos anos sem fome, dizem os velhos. Ninguém conta o preço na mesma frase.', 'Meu avô dizia que o Bispo salvou a vila. Meu avô também virou moeda.'],
        floresta: ['Ninguém saiu de casa. Mas todo mundo ouviu o grito na mata.'],
        portal: ['As crianças voltaram. Os pais delas choraram tanto que acordaram a rua.'],
        depois: ['Vamos limpar a praça no domingo. Se quiser ajudar, traga as mãos.'] } },
      { id: 'fonte', label: 'Por que a fonte secou?', gesture: 'none', say: {
        chegada: ['Empenharam a água no ano da seca. Desde então a fonte é dele. Ainda pinga às vezes, à noite.'],
        floresta: ['Hoje de manhã tinha um fio d’água. Só um fio.'],
        portal: ['Seca de novo. Nem gota.'],
        depois: ['Pingou a noite inteira. Sem dono. A moça do balde até sorriu.'] } },
      { id: 'bispo', label: 'Quem é VHAZRAEL?', gesture: 'alert', say: {
        chegada: ['Fala baixo. Era um homem daqui, dizem. O primeiro que assinou. Ninguém lembra a cara dele, só a letra.'],
        floresta: ['Quem desce para pedir mais prazo volta com a marca no pescoço. Quando volta.'],
        portal: ['Hoje o chão tremeu debaixo da praça. Uma vez só.'],
        depois: ['Era só um homem. É isso que mais me dá medo: era só um homem.'] } },
    ],
  },
  moradora: {
    name: 'Moradora com balde', gesture: 'inspect',
    open: {
      first: ['Ah! Não me assuste assim. Vou até a fonte… mesmo sabendo que ela não é nossa.'],
      again: ['Outra volta, outro balde vazio. Mas eu vou, todo dia.'],
      night: ['Shh. Vou só até a fonte e volto. Hábito.'],
      depois: ['Ouvi dizer que a fonte pingou a noite toda! Vou ver com meus olhos.'],
    },
    topics: [
      { id: 'ajuda', label: 'Precisa de ajuda?', gesture: 'none', say: {
        chegada: ['Gentileza sua. Mas o balde vazio não pesa — é o vazio que pesa.'],
        floresta: ['Ajude as garantias, isso sim. O meu balde espera.'],
        portal: ['Se for para a encosta, leve água. Eu não tenho, mas alguém tem.'],
        depois: ['Já ajudou. Mais do que imagina.'] } },
      { id: 'empenho', label: 'Você também empenhou algo?', gesture: 'inspect', say: {
        chegada: ['A voz da minha mãe. Eu lembro que ela cantava, mas não lembro como. Valeu um mês de pão.'],
        floresta: ['Hoje sonhei com uma música. Acordei chorando e não sei qual era.'],
        portal: ['Esta noite quase lembrei. Quase.'],
        depois: ['Lembrei! Era uma cantiga de ninar, boba, sobre um pássaro. Eu cantei para o balde. Não ria.'] } },
      { id: 'familia', label: 'Mora sozinha?', gesture: 'none', say: {
        chegada: ['Com meu irmão. Ele carrega sacos do largo da ponte até a mesa de ração. Pouco pagamento, muito peso.'],
        floresta: ['Meu irmão não dorme desde a gaiola. Ele tem dois filhos pequenos.'],
        portal: ['Estamos todos em casa cedo agora. Todos.'],
        depois: ['Meu irmão riu ontem. Fazia tanto tempo que estranhei o som.'] } },
    ],
  },
  carregador: {
    name: 'Carregador', gesture: 'none',
    open: {
      first: ['Ufa… Licença, forasteiro. Esse saco não espera.'],
      again: ['De novo no meu caminho? Brincadeira. Fale, enquanto eu respiro.'],
      night: ['Última viagem do dia. Depois, casa e tranca.'],
      depois: ['O saco hoje parece mais leve. Deve ser o humor.'],
    },
    topics: [
      { id: 'saco', label: 'O que você carrega?', gesture: 'none', say: {
        chegada: ['Ração, do largo da ponte até a mesa da praça. Metade vai para o Marco do Dízimo antes de chegar aqui.'],
        floresta: ['Menos ração esta semana. Os Cobradores levaram parte, e os sacos do Edrik ninguém quer tocar.'],
        portal: ['Hoje só palha para as camas. Ninguém quis sair para buscar grão.'],
        depois: ['Grão de verdade! Pouco, mas de verdade. E ninguém para descontar no caminho.'] } },
      { id: 'marco', label: 'O que é o Marco do Dízimo?', gesture: 'none', say: {
        chegada: ['O obelisco com sino, na estrada. Toda manhã de cobrança alguém fica de joelhos ali.'],
        floresta: ['Passei por lá agora há pouco. Ainda tem moeda espalhada no chão. Ninguém pega.'],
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
