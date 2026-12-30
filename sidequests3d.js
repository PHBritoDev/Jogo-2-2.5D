/**
 * MOD 192 — Missões opcionais do Ato I (regras puras; testes em sidequests3d.test.mjs).
 * Pequenas histórias da vila que ampliam o mundo sem desviar do objetivo principal.
 * Estados: 'locked' → 'available' → 'active' → 'ready' → 'done'.
 */
export const SIDE_QUESTS = [
  {
    id: 'ervas', giver: 'ERVAS', title: 'Flores de Vigília', minStep: 1,
    goal: { type: 'collect', item: 'flor', count: 4 },
    reward: { coins: 100, xp: 30 },
    offer: [
      { who: 'Mara · Ervas', text: 'Você vai pra mata? Preciso de quatro flores de vigília. Elas brilham no meio das árvores.' },
      { who: 'Mara · Ervas', text: 'Eu plantei uma pra cada criança que os demônios levaram. Não tenho coragem de ir lá sozinha.' },
      { who: 'Mara · Ervas', text: 'Cada flor tem um laço com um nome. Traz pra mim, por favor?' }
    ],
    progressLine: 'Encontre Flores de Vigília (brilham entre as árvores)',
    turnIn: [
      { who: 'Mara · Ervas', text: 'São elas. Agora eu sei que ninguém esqueceu essas crianças.' },
      { who: 'Mara · Ervas', text: 'Vou plantar todas aqui na praça, pra quando elas voltarem.' },
      { who: 'Mara · Ervas', text: 'Toma, é seu. E traz elas de volta.' }
    ]
  },
  {
    id: 'pingente', giver: 'FRUTAS', title: 'O Pingente do Neto', minStep: 2,
    goal: { type: 'collect', item: 'pingente', count: 1 },
    reward: { coins: 140, xp: 35 },
    offer: [
      { who: 'Maren · Frutas', text: 'Os demônios levaram o meu neto pela mata. O pingente da mãe dele caiu perto do lago escuro.' },
      { who: 'Maren · Frutas', text: 'É a única coisa que sobrou dela. Ele dorme segurando.' },
      { who: 'Maren · Frutas', text: 'Se você passar por lá, procura pra mim? Quando ele voltar, eu quero ter isso na mão.' }
    ],
    progressLine: 'Procure o pingente perto do Lago Escuro',
    turnIn: [
      { who: 'Maren · Frutas', text: 'É esse mesmo! Tem até o nome dele gravado atrás.' },
      { who: 'Maren · Frutas', text: 'Muito obrigada. Leva isto, você mereceu.' }
    ]
  },
  {
    id: 'abrigos', giver: 'ARTESANATO', title: 'Pedras que Lembram', minStep: 1,
    goal: { type: 'waystones', count: 3 },
    reward: { coins: 120, xp: 40 },
    offer: [
      { who: 'Nara · Artesanato', text: 'Meu avô deixou três pedras de abrigo na mata. Quem toca nelas acha o caminho de volta.' },
      { who: 'Nara · Artesanato', text: 'Tem duas famílias querendo fugir do Bispo hoje à noite. São sete pessoas.' },
      { who: 'Nara · Artesanato', text: 'Só posso mandar eles se as três pedras ainda acenderem. Você testa pra mim?' }
    ],
    progressLine: 'Vá até as três pedras de abrigo e veja se acendem',
    turnIn: [
      { who: 'Nara · Artesanato', text: 'As três acenderam? Então dá pra ir. Eles saem hoje, assim que escurecer.' },
      { who: 'Nara · Artesanato', text: 'Eu fico. Se os bandidos perguntarem, eu não vi nada.' },
      { who: 'Nara · Artesanato', text: 'Leva isto. Você salvou sete pessoas hoje.' }
    ]
  }
];

// Mod 411 — pedidos dos moradores espalhados pela vila (BIBLIA.md, regras 6 e 7); cenário em village-requests3d.js.
SIDE_QUESTS.push(
  {
    id: 'agua', giver: 'MORADORA', title: 'Água do Remanso', minStep: 1, returnTo: 'volte à moradora do balde',
    goal: { type: 'collect', item: 'agua', count: 1 },
    reward: { coins: 100, xp: 30 },
    offer: [
      { who: 'Moradora com balde', text: 'Me ajuda? Apareceu ouro na unha do meu filho. A maldição do Bispo tá começando nele.' },
      { who: 'Moradora com balde', text: 'Dizem que a água pura do Remanso, dentro da mata, segura a maldição. Os bandidos ainda não acharam esse lugar.' },
      { who: 'Moradora com balde', text: 'Eu não posso deixar ele sozinho. Enche o balde pra mim?' }
    ],
    progressLine: 'Encha o balde no olho-d’água do Recanto do Remanso',
    turnIn: [
      { who: 'Moradora com balde', text: 'Tá gelada! Vou lavar a mão dele agora mesmo.' },
      { who: 'Moradora com balde', text: 'Parou de crescer! Obrigada! Agora só falta alguém acabar com aquele Bispo.' }
    ]
  },
  {
    id: 'graos', giver: 'CARREGADOR', title: 'O Trigo do Edrik', minStep: 1, returnTo: 'volte ao carregador',
    goal: { type: 'collect', item: 'grao', count: 4 },
    reward: { coins: 120, xp: 35 },
    offer: [
      { who: 'Carregador', text: 'O trigo do Edrik ficou na Reserva Oeste. Era a comida da Nyra pro inverno.' },
      { who: 'Carregador', text: 'Um saco rasgou e o trigo caiu pela Trilha das Samambaias.' },
      { who: 'Carregador', text: 'Eu não posso sair daqui, os bandidos me contam. Você junta pra ela?' }
    ],
    progressLine: 'Junte o trigo do Edrik na Trilha das Samambaias',
    turnIn: [
      { who: 'Carregador', text: 'Tá tudo aqui! Vou esconder na casa da Maren, que tá cuidando da Nyra.' },
      { who: 'Carregador', text: 'Pelo menos comida não vai faltar pra ela. Valeu mesmo.' }
    ]
  },
  {
    id: 'nomes', giver: 'MORADOR', title: 'O Nome na Pedra', minStep: 1, returnTo: 'volte ao morador da praça',
    goal: { type: 'collect', item: 'nome', count: 1 },
    reward: { coins: 80, xp: 40 },
    offer: [
      { who: 'Morador da praça', text: 'Quando alguém vira ouro, os bandidos proíbem a gente de falar o nome da pessoa.' },
      { who: 'Morador da praça', text: 'A gente escreve escondido, numa laje do Círculo de Pedras, no fundo da mata. É pra ninguém esquecer.' },
      { who: 'Morador da praça', text: 'O Edrik me ajudou a construir a minha casa. Escreve o nome dele lá pra mim?' }
    ],
    progressLine: 'Escreva o nome do Edrik na laje do Círculo de Pedras',
    turnIn: [
      { who: 'Morador da praça', text: 'Obrigado. Tem muitos nomes lá, né?' },
      { who: 'Morador da praça', text: 'Se você matar o Bispo, eu mesmo vou lá apagar todos. Um por um.' }
    ]
  },
  {
    // Mod 415 — morros entre a mina e o esgoto (hill-oratory3d.js). "Santo do pau oco": ouro escondido do imposto.
    id: 'santo', giver: 'MINEIRO', title: 'O Santo do Pau Oco', minStep: 4, returnTo: 'volte ao mineiro da trilha',
    goal: { type: 'collect', item: 'santo', count: 1 },
    reward: { coins: 40, xp: 45 },
    offer: [
      { who: 'Mineiro da trilha', text: 'Os demônios levaram quase tudo da mina. Fala baixo comigo.' },
      { who: 'Mineiro da trilha', text: 'Eu escondi o resto do ouro dentro do santo oco do oratório, no morro do leste.' },
      { who: 'Mineiro da trilha', text: 'Os bandidos tão procurando lá agora. Esse ouro é a comida da minha família. Pega o santo antes deles?' }
    ],
    progressLine: 'Traga o santo oco do oratório no morro leste',
    turnIn: [
      { who: 'Mineiro da trilha', text: 'Ainda tá pesado! O ouro tá todo aí dentro.' },
      { who: 'Mineiro da trilha', text: 'Isso vai virar comida pra minha filha. Obrigado.' },
      { who: 'Mineiro da trilha', text: 'Uma dica: vi os demônios levando gente pra caverna da encosta. Se procura alguém, é lá.' }
    ]
  }
);

/** Mod 558: quem pega o pedido depois que as crianças voltaram (6) ou que VHAZRAEL caiu (8) ouve a fala daquele momento. */
const PEDIDO_DEPOIS = Object.freeze({
  ervas: { de: 6,
    offer: [{ who: 'Mara · Ervas', text: 'Você vai pra mata? Preciso de quatro flores de vigília. Elas brilham no meio das árvores.' }, { who: 'Mara · Ervas', text: 'Eu plantei uma pra cada criança que os demônios levaram. Agora elas voltaram!' }, { who: 'Mara · Ervas', text: 'Quero dar cada flor na mão da criança certa. Traz pra mim, por favor?' }],
    turnIn: [{ who: 'Mara · Ervas', text: 'São elas. Cada laço tem um nome.' }, { who: 'Mara · Ervas', text: 'Vou chamar as crianças agora mesmo.' }, { who: 'Mara · Ervas', text: 'Toma, é seu. Obrigada por trazer elas de volta.' }] },
  pingente: { de: 6,
    offer: [{ who: 'Maren · Frutas', text: 'O meu neto voltou pra casa! Mas o pingente da mãe dele caiu perto do lago escuro.' }, { who: 'Maren · Frutas', text: 'É a única coisa que sobrou dela. Ele não dorme sem o pingente.' }, { who: 'Maren · Frutas', text: 'Se você passar por lá, procura pra mim?' }],
    turnIn: [{ who: 'Maren · Frutas', text: 'É esse mesmo! Tem até o nome dele gravado atrás.' }, { who: 'Maren · Frutas', text: 'Hoje ele dorme. Muito obrigada. Leva isto, você mereceu.' }] },
  abrigos: { de: 8,
    offer: [{ who: 'Nara · Artesanato', text: 'Meu avô deixou três pedras de abrigo na mata. Quem toca nelas acha o caminho de volta.' }, { who: 'Nara · Artesanato', text: 'Duas famílias fugiram do Bispo e ainda não voltaram. São sete pessoas.' }, { who: 'Nara · Artesanato', text: 'Se as três pedras acenderem, elas acham o caminho de casa. Você testa pra mim?' }],
    turnIn: [{ who: 'Nara · Artesanato', text: 'As três acenderam? Então eles conseguem voltar!' }, { who: 'Nara · Artesanato', text: 'Já pus sete pratos na mesa.' }, { who: 'Nara · Artesanato', text: 'Leva isto. Você trouxe sete pessoas pra casa.' }] },
  agua: { de: 8,
    offer: [{ who: 'Moradora com balde', text: 'Me ajuda? O ouro do Bispo saiu da mão do meu filho, mas deixou uma ferida.' }, { who: 'Moradora com balde', text: 'Dizem que a água pura do Remanso, dentro da mata, fecha qualquer corte.' }, { who: 'Moradora com balde', text: 'Eu não posso deixar ele sozinho. Enche o balde pra mim?' }],
    turnIn: [{ who: 'Moradora com balde', text: 'Tá gelada! Vou lavar a mão dele agora mesmo.' }, { who: 'Moradora com balde', text: 'Já parou de doer! Obrigada!' }] },
  graos: { de: 8,
    offer: [{ who: 'Carregador', text: 'O trigo do Edrik ficou na Reserva Oeste. É a comida dele e da Nyra pro inverno.' }, { who: 'Carregador', text: 'Um saco rasgou e o trigo caiu pela Trilha das Samambaias.' }, { who: 'Carregador', text: 'Eu tô com a praça inteira pra carregar. Você junta pra eles?' }],
    turnIn: [{ who: 'Carregador', text: 'Tá tudo aqui! Vou levar pra casa do Edrik agora mesmo.' }, { who: 'Carregador', text: 'Comida não vai faltar pra eles. Valeu mesmo.' }] },
  nomes: { de: 8,
    offer: [{ who: 'Morador da praça', text: 'Quando alguém virava ouro, a gente escrevia o nome escondido, numa laje do Círculo de Pedras.' }, { who: 'Morador da praça', text: 'Agora todo mundo voltou. Eu fui lá apagar os nomes e não tive coragem.' }, { who: 'Morador da praça', text: 'Escreve o seu do lado do nome do Edrik? É pra ninguém esquecer quem ajudou.' }],
    turnIn: [{ who: 'Morador da praça', text: 'Obrigado. Agora aquela laje conta uma história boa.' }, { who: 'Morador da praça', text: 'Vou levar a minha neta lá pra ver.' }],
    linha: 'Escreva o seu nome na laje do Círculo de Pedras' },
  santo: { de: 8,
    offer: [{ who: 'Mineiro da trilha', text: 'O Bispo caiu, mas ainda tem bandido solto. Fala baixo comigo.' }, { who: 'Mineiro da trilha', text: 'Eu escondi o ouro da mina dentro do santo oco do oratório, no morro do leste.' }, { who: 'Mineiro da trilha', text: 'Os bandidos tão procurando lá agora. Esse ouro é a comida da minha família. Pega o santo antes deles?' }],
    turnIn: [{ who: 'Mineiro da trilha', text: 'Ainda tá pesado! O ouro tá todo aí dentro.' }, { who: 'Mineiro da trilha', text: 'Isso vai virar comida pra minha filha. Obrigado.' }] }
});
export function falaDoPedido(q, qual, passo) { const D = PEDIDO_DEPOIS[q.id]; return D && passo >= D.de ? D[qual] : q[qual]; }
export function linhaDoPedido(q, passo) { const D = PEDIDO_DEPOIS[q.id]; return D?.linha && passo >= D.de ? D.linha : q.progressLine; }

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
  let { coins, xp, beforeCoins, afterCoins, beforeXp, afterXp } = value;
  // Mod 502: entrega que ficou no meio do caminho com o prêmio antigo recebe o valor novo
  if (coins * 10 === q.reward.coins && afterCoins === beforeCoins + coins) { coins = q.reward.coins; afterCoins = beforeCoins + coins; }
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
