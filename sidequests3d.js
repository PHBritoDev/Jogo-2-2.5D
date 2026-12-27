/**
 * MOD 192 — Missões opcionais do Ato I (regras puras; testes em sidequests3d.test.mjs).
 * Pequenas histórias da vila que ampliam o mundo sem desviar do objetivo principal.
 * Estados: 'locked' → 'available' → 'active' → 'ready' → 'done'.
 */
export const SIDE_QUESTS = [
  {
    id: 'ervas', giver: 'ERVAS', title: 'Flores de Vigília', minStep: 1,
    goal: { type: 'collect', item: 'flor', count: 4 },
    reward: { coins: 10, xp: 30 },
    offer: [
      { who: 'Mara · Ervas', text: 'Ninguém dorme nesta vila desde a última cobrança. Eu faço um chá de flor de vigília que ajuda, mas as minhas acabaram.' },
      { who: 'Mara · Ervas', text: 'Elas brilham um pouco, no meio das árvores, longe da trilha. Eu sei onde estão todas. Só que eu… não consigo ir lá.' },
      { who: 'Mara · Ervas', text: 'Traz quatro pra mim? E olha bem cada uma antes de colher.' }
    ],
    progressLine: 'Encontre Flores de Vigília (brilham entre as árvores)',
    turnIn: [
      { who: 'Mara · Ervas', text: 'Você leu os nomes, né? Eu planto uma pra cada criança que eles levam. Eu sei que é besteira.' },
      { who: 'Mara · Ervas', text: 'Não era pelo chá. Eu queria que alguém fosse lá olhar, porque eu não tenho coragem.' },
      { who: 'Mara · Ervas', text: 'Leva o dinheiro por três. A da Lira eu vou plantar de novo aqui na porta, pra ela ver quando voltar.' }
    ]
  },
  {
    id: 'pingente', giver: 'FRUTAS', title: 'O Pingente do Neto', minStep: 2,
    goal: { type: 'collect', item: 'pingente', count: 1 },
    reward: { coins: 14, xp: 35 },
    offer: [
      { who: 'Maren · Frutas', text: 'Meu neto foi levado na noite da cobrança. Arrastaram ele pela mata, e o pingente da mãe dele caiu perto do lago escuro.' },
      { who: 'Maren · Frutas', text: 'Não é de ouro, por isso deixaram pra trás. Mas é a única coisa dela que sobrou, e ele dorme segurando.' },
      { who: 'Maren · Frutas', text: 'Se você passar por lá, procura pra mim? Quando ele voltar, eu quero ter isso na mão.' }
    ],
    progressLine: 'Procure o pingente perto do Lago Escuro',
    turnIn: [
      { who: 'Maren · Frutas', text: 'É esse mesmo! Olha aqui atrás, ela gravou o nome do menino com a ponta da faca.' },
      { who: 'Maren · Frutas', text: 'Toma. Eu sei que não paga, mas leva. E obrigada por não rir de mim por causa de um pingente.' }
    ]
  },
  {
    id: 'abrigos', giver: 'ARTESANATO', title: 'Pedras que Lembram', minStep: 1,
    goal: { type: 'waystones', count: 3 },
    reward: { coins: 12, xp: 40 },
    offer: [
      { who: 'Nara · Artesanato', text: 'Meu avô talhou três pedras na mata pra ajudar quem precisava fugir de noite. Quem toca nelas acha o caminho de volta.' },
      { who: 'Nara · Artesanato', text: 'Tem duas famílias querendo ir embora antes da próxima cobrança. São sete pessoas, uma ainda mama.' },
      { who: 'Nara · Artesanato', text: 'Eu não mando ninguém pra mata sem saber se as três ainda acendem. Você testa pra mim?' }
    ],
    progressLine: 'Vá até as três pedras de abrigo e veja se acendem',
    turnIn: [
      { who: 'Nara · Artesanato', text: 'As três acenderam? Então dá pra ir. Eles saem hoje, assim que escurecer.' },
      { who: 'Nara · Artesanato', text: 'Eu fico. Alguém precisa abrir a banca amanhã e dizer pros Cobradores que não viu nada.' },
      { who: 'Nara · Artesanato', text: 'Leva isto. Era do meu avô, e ele ia gostar de saber que as pedras serviram pra alguma coisa.' }
    ]
  }
];

// Mod 411 — pedidos dos moradores espalhados pela vila (BIBLIA.md, regras 6 e 7); cenário em village-requests3d.js.
SIDE_QUESTS.push(
  {
    id: 'agua', giver: 'MORADORA', title: 'Água Sem Dono', minStep: 1, returnTo: 'volte à moradora do balde',
    goal: { type: 'collect', item: 'agua', count: 1 },
    reward: { coins: 10, xp: 30 },
    offer: [
      { who: 'Moradora com balde', text: 'Você tem um minuto? Apareceu ouro na unha do meu filho. Só na unha, por enquanto.' },
      { who: 'Moradora com balde', text: 'A fonte é do Bispo e o rio eles contam balde por balde. Mas lá no Remanso, dentro da mata, tem um olho-d’água que nunca entrou no livro.' },
      { who: 'Moradora com balde', text: 'Minha mãe dizia que água sem dono limpa o selo. Eu não sei se é verdade, mas não tenho mais nada pra tentar. Enche pra mim?' }
    ],
    progressLine: 'Encha o balde no olho-d’água do Recanto do Remanso',
    turnIn: [
      { who: 'Moradora com balde', text: 'Tá gelada! Vou lavar a mão dele agora mesmo.' },
      { who: 'Moradora com balde', text: 'Se não funcionar, pelo menos hoje ele dorme achando que funcionou. Obrigada, viu?' }
    ]
  },
  {
    id: 'graos', giver: 'CARREGADOR', title: 'O Trigo do Edrik', minStep: 1, returnTo: 'volte ao carregador',
    goal: { type: 'collect', item: 'grao', count: 4 },
    reward: { coins: 12, xp: 35 },
    offer: [
      { who: 'Carregador', text: 'Os sacos do Edrik ficaram lá na Reserva Oeste. Ninguém quer encostar, acham que dá azar.' },
      { who: 'Carregador', text: 'Só que o Cobrador conta como dívida. E dívida de quem virou ouro passa pra filha. A Nyra tem nove anos.' },
      { who: 'Carregador', text: 'Um saco rasgou e o trigo caiu pela trilha das samambaias. Se você juntar, eu entrego na mesa como se fosse meu.' }
    ],
    progressLine: 'Junte o trigo do Edrik na Trilha das Samambaias',
    turnIn: [
      { who: 'Carregador', text: 'Tá tudo aqui. A conta do Edrik fecha e a menina não herda nada.' },
      { who: 'Carregador', text: 'Olha a que ponto a gente chegou. Catando trigo do chão pra devolver pro homem que tem todo o trigo do mundo.' }
    ]
  },
  {
    id: 'nomes', giver: 'MORADOR', title: 'O Nome na Pedra', minStep: 1, returnTo: 'volte ao morador da praça',
    goal: { type: 'collect', item: 'nome', count: 1 },
    reward: { coins: 8, xp: 40 },
    offer: [
      { who: 'Morador da praça', text: 'Quando alguém vira ouro, o Téo tem que riscar o nome do livro. No dia seguinte ninguém fala mais da pessoa.' },
      { who: 'Morador da praça', text: 'Antigamente a gente escrevia os nomes na laje do Círculo de Pedras, no fundo da mata. Minha perna não chega mais lá.' },
      { who: 'Morador da praça', text: 'O Edrik me ajudou a levantar a minha casa. Escreve o nome dele lá pra mim?' }
    ],
    progressLine: 'Escreva o nome do Edrik na laje do Círculo de Pedras',
    turnIn: [
      { who: 'Morador da praça', text: 'Você viu o seu nome lá, né? Fui eu que escrevi, na noite do seu enterro.' },
      { who: 'Morador da praça', text: 'Agora eu não sei se risco. Dá azar riscar? Vou deixar. Se alguém perguntar, é outro com o mesmo nome.' }
    ]
  },
  {
    // Mod 415 — morros entre a mina e o esgoto (hill-oratory3d.js). "Santo do pau oco": ouro escondido do imposto.
    id: 'santo', giver: 'MINEIRO', title: 'O Santo do Pau Oco', minStep: 4, returnTo: 'volte ao mineiro da trilha',
    goal: { type: 'collect', item: 'santo', count: 1 },
    reward: { coins: 4, xp: 45 },
    offer: [
      { who: 'Mineiro da trilha', text: 'Levaram tudo da mina. Quase tudo. Chega mais perto, que eu não quero falar alto.' },
      { who: 'Mineiro da trilha', text: 'O ouro do mês tá dentro do santo do oratório, no morro do leste. O santo é oco. Meu avô já fazia assim.' },
      { who: 'Mineiro da trilha', text: 'Os Cobradores tão revirando o morro. Se acharem, levam a minha menina no lugar do ouro. Pega o santo antes deles?' }
    ],
    progressLine: 'Traga o santo oco do oratório no morro leste',
    turnIn: [
      { who: 'Mineiro da trilha', text: 'Ainda tá pesado. Nossa, eu nem tava respirando.' },
      { who: 'Mineiro da trilha', text: 'Isso não vai pra dívida. Vai virar comida. Se eu pagar, eles inventam outra conta.' },
      { who: 'Mineiro da trilha', text: 'Escuta, três noites atrás passaram aqui com uma menina. Ela gritava pelo irmão e olhava pra trás. Achei que você ia querer saber.' }
    ]
  }
);

export const SIDE_QUEST_WAYSTONES = Object.freeze([
  'abrigo-vila',
  'abrigo-mata',
  'abrigo-caverna'
]);

// Uma entrega cruza dois saves (campanha e vila); o pending evita perder ou pagar duas vezes em crash.
function normalizePendingReward(value, quests) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const q = SIDE_QUESTS.find(item => item.id === value.questId);
  if (!q || quests[q.id]?.state !== 'done' || quests[q.id]?.progress !== q.goal.count || value.claimId !== 'side:' + q.id + ':v2') return null;
  const { coins, xp, beforeCoins, afterCoins, beforeXp, afterXp } = value;
  if (![coins, xp, beforeCoins, afterCoins, beforeXp, afterXp].every(Number.isSafeInteger)) return null;
  if (coins !== q.reward.coins || xp !== q.reward.xp || coins < 0 || xp <= 0 || beforeCoins < 0 || beforeXp < 0) return null;
  if (afterCoins !== beforeCoins + coins || afterXp !== beforeXp + xp) return null;
  return { claimId: value.claimId, questId: q.id, coins, xp, beforeCoins, afterCoins, beforeXp, afterXp };
}

// Progresso salvo/em memória acima da meta é corrupção, não uma missão concluída.
function safeSideProgress(value, max) {
  // Saves antigos podem guardar números como texto, mas só inteiros decimais são contadores válidos.
  let n;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\d+$/.test(value.trim())) n = Number(value.trim());
  else return 0;
  if (!Number.isSafeInteger(n) || n < 0 || n > max) return 0;
  return n;
}

export function createSideState(saved) {
  const out = {};
  for (const q of SIDE_QUESTS) {
    const s = saved && saved[q.id];
    const state = ['available', 'active', 'ready', 'done'].includes(s && s.state) ? s.state : 'locked';
    // Uma missão apenas disponível ainda não foi aceita; não restaure coleta anterior ao aceite.
    const progress = ['locked', 'available'].includes(state) ? 0 : safeSideProgress(s && s.progress, q.goal.count);
    // Um save corrompido não pode entregar recompensa sem cumprir a meta.
    // Missões já concluídas permanecem concluídas para não duplicar pagamentos.
    out[q.id] = { state: state === 'ready' && progress < q.goal.count ? 'active' : state, progress };
  }
  out.pendingReward = normalizePendingReward(saved && saved.pendingReward, out);
  return out;
}

export function settleSideReward(state, persistedCampaign, applyReward) {
  const pending = state && state.pendingReward;
  if (!pending) return 'none';
  // Saldos são fungíveis: vitórias/loja podem elevá-los e compras podem reduzi-los.
  // Só o claimId gravado no mesmo snapshot V6 de moedas/XP prova esta transação.
  const hasClaim = snapshot =>
    !!pending.claimId && Array.isArray(snapshot?.sideRewardClaims) &&
    snapshot.sideRewardClaims.includes(pending.claimId);
  if (hasClaim(persistedCampaign)) {
    state.pendingReward = null;
    return 'already-applied';
  }
  if (typeof applyReward !== 'function') return 'pending';
  let nextCampaign = null;
  try { nextCampaign = applyReward(pending); } catch (_) { return 'pending'; }
  if (hasClaim(nextCampaign)) {
    state.pendingReward = null;
    return 'applied';
  }
  return 'pending';
}

/** Atualiza disponibilidade e prontidão. ctx.waystones aceita Set/array de IDs registrados. */
export function refreshSide(state, ctx) {
  for (const q of SIDE_QUESTS) {
    const s = state[q.id];
    // Um estado ready restaurado/adulterado sem progresso suficiente não deve
    // instruir o jogador a entregar uma missão que turnInSide recusará.
    if (['active', 'ready'].includes(s.state) && (!Number.isSafeInteger(s.progress) || s.progress < 0 || s.progress > q.goal.count)) {
      s.progress = safeSideProgress(s.progress, q.goal.count);
    }
    if (s.state === 'ready' && s.progress < q.goal.count) {
      s.state = 'active';
    }
    const rawStep = ctx?.questStep;
    // Saves legados podem usar strings decimais; Number() sozinho também aceita hexadecimal e expoente.
    const decimalStep = typeof rawStep === 'string' && /^\d+$/.test(rawStep.trim());
    const step = typeof rawStep === 'number' ? rawStep : decimalStep ? Number(rawStep.trim()) : NaN;
    const hasStep = Number.isSafeInteger(step) && step >= 0;
    // Um save não pode manter uma missão disponível se a campanha foi restaurada para antes do desbloqueio.
    if (s.state === 'available' && hasStep && step < q.minStep) {
      s.state = 'locked';
      s.progress = 0;
    }
    if (s.state === 'locked' && hasStep && step >= q.minStep) {
      s.state = 'available';
      // Um desbloqueio nunca herda coleta residual de estado bloqueado/corrompido.
      s.progress = 0;
    }
    if (q.goal.type === 'waystones' && ['active', 'ready'].includes(s.state)) {
      // A missão pertence a Eldória: abrigos da jornada/Ato II não contam para ela.
      const registered = ctx?.waystones;
      const has = registered instanceof Set
        ? (id) => registered.has(id)
        : Array.isArray(registered) ? (id) => registered.includes(id) : null;
      if (has) {
        s.progress = Math.min(q.goal.count, SIDE_QUEST_WAYSTONES.reduce((count, id) => count + (has(id) ? 1 : 0), 0));
        if (s.state === 'ready' && s.progress < q.goal.count) s.state = 'active';
      }
    }
    if (s.state === 'active' && s.progress >= q.goal.count) s.state = 'ready';
  }
  return state;
}

export function acceptSide(state, id) {
  const s = state[id];
  if (!s || s.state !== 'available') return false;
  // A missão começa sem progresso: nenhum estado anterior ao aceite conta.
  s.progress = 0;
  s.state = 'active';
  return true;
}

/** Coleta um item; só conta se a missão correspondente estiver ativa. */
export function collectSide(state, item) {
  for (const q of SIDE_QUESTS) {
    const s = state[q.id];
    if (q.goal.type === 'collect' && q.goal.item === item && s.state === 'active') {
      s.progress = Math.min(q.goal.count, safeSideProgress(s.progress, q.goal.count) + 1);
      if (s.progress >= q.goal.count) s.state = 'ready';
      return q;
    }
  }
  return null;
}

/** Entrega: devolve a recompensa uma única vez. */
export function turnInSide(state, id, options) {
  const q = SIDE_QUESTS.find(x => x.id === id), s = state[id];
  if (!q || !s || s.state !== 'ready' || !Number.isSafeInteger(s.progress) || s.progress !== q.goal.count) return null;
  if (q.goal.type === 'waystones') {
    const registered = options?.waystones;
    const has = registered instanceof Set
      ? (waystoneId) => registered.has(waystoneId)
      : Array.isArray(registered) ? (waystoneId) => registered.includes(waystoneId) : null;
    if (!has || SIDE_QUEST_WAYSTONES.some(waystoneId => !has(waystoneId)) || typeof options.persistWaystones !== 'function') return null;
    let persisted = false;
    try { persisted = options.persistWaystones() === true; } catch (_) {}
    if (!persisted) return null;
  }
  s.state = 'done';
  return q.reward;
}

export function questForGiver(state, giver) {
  return SIDE_QUESTS.find(q => q.giver === giver && ['available', 'active', 'ready'].includes(state[q.id].state)) || null;
}

// Categorias expostas pelos vendedores que já têm interação ativa na vila.
// Isso não associa missões a personagens: apenas evita mandar o jogador falar com
// um giver que ainda não existe no runtime. Novos givers devem ser passados pelo call-site.
const ACTIVE_VILLAGE_VENDOR_CATEGORIES = Object.freeze(['ALIMENTOS', 'PROVISÕES', 'FRUTAS', 'MORADORA', 'CARREGADOR', 'MORADOR', 'MINEIRO']);

export function activeSideLines(state, availableGivers = ACTIVE_VILLAGE_VENDOR_CATEGORIES) {
  const activeGivers = availableGivers instanceof Set
    ? availableGivers
    : new Set(Array.isArray(availableGivers) ? availableGivers.filter(value => typeof value === 'string') : []);
  return SIDE_QUESTS.filter(q => ['active', 'ready'].includes(state[q.id].state)).map(q => {
    const s = state[q.id];
    const progress = safeSideProgress(s.progress, q.goal.count);
    if (s.state === 'ready' && progress >= q.goal.count) {
      if (activeGivers.has(q.giver)) return q.title + ' · ' + (q.returnTo || 'volte a ' + q.offer[0].who.split(' · ')[0]);
      const status = q.goal.type === 'waystones'
        ? progress + '/' + q.goal.count + ' pedras acesas'
        : progress + '/' + q.goal.count + ' itens reunidos';
      return q.title + ' · ' + status;
    }
    return q.title + ' · ' + progress + '/' + q.goal.count;
  });
}
