/**
 * MOD 204 — Marco 2: Ato I como no roteiro original do autor (docs/roteiro/M2-ATO1.md).
 * Dados e transições puras. As cenas são listas de passos do diretor (cutscenes3d.js);
 * o jogo cuida de câmera, animações, inimigos e cenários. O nome digitado entra no lugar de {nome}.
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  1 vila: 0 a caminho · 1 chegou (procurar o vendedor)
 *  2 floresta à noite: luta 1 + 2 Seguidores (journeyEnemyIndex 0..3)
 *  3 a chave: 0 gaiola fechada · 1 crianças transformadas (luta 2) · 2 desmaio
 *  4 esgotos: 0 a caminho (massacre, 3 Enemy2) · 1 pista (ir à caverna) · 2 dentro (5 Seguidores) · 3 o buraco
 *  5 o lugar estranho: o Guardião do Portal
 *  6 portal liberado · 7 dimensão de VHAZRAEL · 8 Ato I concluído
 */
export const ACT1 = {
  version: 6,
  rev: 2,
  purse: 8,
  bribe: 5,
  rescueReward: 12,
  portalReward: 8,
  wardenReward: 18,
  enemyTotal: 3,
  childEnemies: 2,
  massacreEnemies: 3,
  feedingEnemies: 5,
  cellEnemies: 10,
  pathEnemies: 12,
  mountainSentries: 2,
  sentryHp: 100,
  enemy2Hp: 140,
  wardenHp: 300,
  vhazraelReward: 40
};

const BANNED = ['porra', 'merda', 'caralho', 'fdp', 'puta', 'viado', 'cuzao', 'buceta'];

export function sanitizePlayerName(raw) {
  // Rejeitar controles invisíveis (inclusive tab e NUL), sem transformá-los em espaços.
  // Isso mantém nomes de HUD, legendas e saves em uma única linha previsível.
  if (/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(String(raw ?? ''))) return { ok: false, error: 'Use de 3 a 12 caracteres, em uma única linha.' };
  const name = String(raw || '').replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > 12) return { ok: false, error: 'Use de 3 a 12 caracteres, em uma única linha.' };
  if (!/^[\p{L}][\p{L} '\-.]{2,11}$/u.test(name)) {
    return { ok: false, error: 'Use letras, espaço, apóstrofo ou hífen.' };
  }
  const folded = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (BANNED.some((word) => folded.includes(word))) {
    return { ok: false, error: 'Escolha um nome que possa ser dito em voz alta.' };
  }
  return { ok: true, name };
}

function clampInt(value, min, max, fallback) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function baseProgress() {
  return {
    version: ACT1.version,
    act1Rev: ACT1.rev,
    questStep: 0,
    act1Sub: 0,
    sakuraRest: -1,
    sideRewardClaims: [],
    coins: 0,
    journeyEnemyIndex: 0,
    mountainIndex: 0,
    playerName: '',
    captorsTaunted: false,
    childrenFreed: false,
    awakeningSeen: false,
    actCardSeen: false,
    wardenTaunted: false,
    wardenDefeated: false,
    portalOpened: false,
    portalRewardClaimed: false,
    bishopsDefeated: 0,
    vhazraelRewardClaimed: false,
    ...progressionFields(null, 0)
  };
}

const STAT_KEYS = ['kills', 'rescues', 'perfectBlocks', 'flawless', 'places', 'ruins', 'bishops'];
const SKILL_IDS = ['magic', 'magic2', 'magic3', 'ultimate'];
const ITEM_IDS = SKILL_IDS.concat(['aurora', 'vigilia', 'celeste', 'magic_plus', 'magic2_plus']);
/** Mod 188: XP, compras, espada equipada, estatísticas, conquistas e catálogo. */
export function progressionFields(raw, questStep) {
  const r = raw && typeof raw === 'object' ? raw : {};
  let owned = Array.isArray(r.owned) ? r.owned.filter(id => ITEM_IDS.includes(id)) : null;
  if (!owned) {
    // Progresso do Mod 186/187: as Palavras vinham por etapa; quem já as tinha não perde.
    owned = [];
    if (questStep >= 4) owned.push('magic');
    if (questStep >= 6) owned.push('magic2');
    if (clampInt(r.bishopsDefeated, 0, 4, 0) >= 1) owned.push('magic3');
  }
  const stats = {};
  for (const k of STAT_KEYS) stats[k] = clampInt(r.stats && r.stats[k], 0, Number.MAX_SAFE_INTEGER, 0);
  // IDs de conquistas e bestiário representam registros únicos; saves antigos podem conter duplicatas.
  const list = v => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))].slice(0, 64) : []);
  return {
    xp: clampInt(r.xp, 0, Number.MAX_SAFE_INTEGER, 0),
    owned: [...new Set(owned)],
    sword: ['aurora', 'vigilia', 'celeste'].includes(r.sword) && owned.includes(r.sword) ? r.sword : 'prota',
    stats,
    achievementsClaimed: list(r.achievementsClaimed),
    bestiary: list(r.bestiary),
    bestiaryRewarded: list(r.bestiaryRewarded),
    shopVisited: !!r.shopVisited,
    playSeconds: clampInt(r.playSeconds, 0, Number.MAX_SAFE_INTEGER, 0),
    ledgersFound: Array.isArray(r.ledgersFound) ? [...new Set(r.ledgersFound.filter(i => Number.isInteger(i) && i >= 0 && i < 3))] : [],
    vorgazhekRewardClaimed: !!r.vorgazhekRewardClaimed,
    lateFound: Array.isArray(r.lateFound) ? [...new Set(r.lateFound.filter(i => Number.isInteger(i) && i >= 0 && i < 8))] : [],
    lateFoundStep: clampInt(r.lateFoundStep, 0, Number.MAX_SAFE_INTEGER, 0),
    lateFightIndex: clampInt(r.lateFightIndex, 0, 5, 0),
    lateBossClaimed: { zarkhael: !!(r.lateBossClaimed && r.lateBossClaimed.zarkhael), veraxion: !!(r.lateBossClaimed && r.lateBossClaimed.veraxion) },
    gauntletIndex: clampInt(r.gauntletIndex, 0, 4, 0),
    finaleClaimed: !!r.finaleClaimed,
    // MOD 206 — casaco de frio do Ato III (comprado na estrada da cidade de neve).
    coatOwned: !!r.coatOwned,
    coatOn: !!r.coatOwned && !!r.coatOn,
    zarkhaelClaimed: !!r.zarkhaelClaimed,
    // MOD 207 — pergaminho de encantamento do Ato IV.
    scrollOwned: !!r.scrollOwned,
    veraxionClaimed: !!r.veraxionClaimed
  };
}

/**
 * MOD 247 — nome canônico VHAZRAEL. Saves anteriores guardavam a recompensa do Bispo 1 numa chave `*RewardClaimed`
 * com o nome antigo e o id antigo no bestiário. A detecção é ESTRUTURAL (o nome antigo não existe mais no código): em
 * toda a história do projeto só existiram três chaves `*RewardClaimed` (portal, Bispo 1, VORGAZHEK) e um único id de
 * bestiário foi renomeado, então a chave desconhecida e o id fora do catálogo são do Bispo 1. Nenhum progresso se perde.
 */
const REWARD_KEYS = new Set(['portalRewardClaimed', 'vhazraelRewardClaimed', 'vorgazhekRewardClaimed']);
export const BESTIARY_IDS = new Set(['captor', 'demon2', 'warden', 'vhazrael', 'vorgazhek', 'zealot', 'zarkhael', 'hollow', 'veraxion', 'ganancia', 'sentry']);
export function migrateBishopOneName(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const out = { ...raw };
  for (const k of Object.keys(raw)) if (/RewardClaimed$/.test(k) && !REWARD_KEYS.has(k)) { if (raw[k]) out.vhazraelRewardClaimed = true; delete out[k]; }
  const fix = list => Array.isArray(list) ? [...new Set(list.map(id => typeof id === 'string' && !BESTIARY_IDS.has(id) && /^v/.test(id) ? 'vhazrael' : id))] : list;
  if (out.bestiary) out.bestiary = fix(out.bestiary); if (out.bestiaryRewarded) out.bestiaryRewarded = fix(out.bestiaryRewarded);
  return out;
}

export function migrateProgress(raw) {
  const base = baseProgress();
  if (!raw || typeof raw !== 'object') return base;
  raw = migrateBishopOneName(raw);
  // Saves corrompidos podem conter Infinity/NaN: nunca propagar moedas não finitas ao HUD/loja.
  // Somente escalares numéricos legados: Number([40]) e Number(true) não são moedas ganhas.
  const scalarCoins = typeof raw.coins === 'number' || (typeof raw.coins === 'string' && raw.coins.trim() !== '');
  const rawCoins = scalarCoins ? Number(raw.coins) : NaN;
  const coins = Number.isFinite(rawCoins) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(rawCoins))) : 0;
  // Preserva nomes de saves antigos (2–16 caracteres) sem permitir novos nomes fora do limite atual.
  const named = sanitizePlayerName(raw.playerName || '');
  const legacyName = String(raw.playerName || '').replace(/\s+/g, ' ').trim();
  const savedName = named.ok ? named.name : (legacyName.length >= 2 && legacyName.length <= 16 && /^[\p{L}][\p{L} '\-.]{1,15}$/u.test(legacyName) && !BANNED.some(word => legacyName.toLowerCase().includes(word)) ? legacyName : '');
  const shared = {
    coins,
    sideRewardClaims: Array.isArray(raw.sideRewardClaims)
      ? [...new Set(raw.sideRewardClaims.filter(id => typeof id === 'string' && /^side:[a-z0-9_-]+:v2$/.test(id)))].slice(-32)
      : [],
    playerName: savedName,
    captorsTaunted: !!raw.captorsTaunted,
    childrenFreed: !!raw.childrenFreed,
    awakeningSeen: !!raw.awakeningSeen,
    actCardSeen: !!raw.actCardSeen
  };
  const version = Number(raw.version);
  if (version >= ACT1.version) {
    const step = clampInt(raw.questStep, 0, 30, 0);
    // Concluir o Ato I exige derrotar VHAZRAEL; saves antigos podem perder o contador.
    // Reconstituir apenas o mínimo canônico, sem apagar vitórias posteriores.
    const bishopsDefeated = Math.max(step >= 8 ? 1 : 0, clampInt(raw.bishopsDefeated, 0, 4, 0));
    const out = {
      ...base,
      ...shared,
      questStep: step,
      act1Sub: clampInt(raw.act1Sub, 0, 9, 0),
      sakuraRest: Number.isInteger(raw.sakuraRest) && raw.sakuraRest >= 0 && raw.sakuraRest <= 62 ? raw.sakuraRest : -1,
      journeyEnemyIndex: clampInt(raw.journeyEnemyIndex, 0, ACT1.enemyTotal, 0),
      mountainIndex: clampInt(raw.mountainIndex, 0, ACT1.mountainSentries, 0),
      wardenTaunted: !!raw.wardenTaunted,
      wardenDefeated: !!raw.wardenDefeated,
      portalOpened: !!raw.portalOpened,
      portalRewardClaimed: !!raw.portalRewardClaimed,
      bishopsDefeated,
      vhazraelRewardClaimed: !!raw.vhazraelRewardClaimed || step >= 8,
      ...progressionFields({ ...raw, bishopsDefeated }, step)
    };
    // Save do Ato I antigo (antes do Marco 2) parado no meio do ato: a etapa é mantida, mas a etapa recomeça
    // do jeito novo (o roteiro mudou: vendedor, floresta à noite, esgotos). Ouro, nome e compras ficam.
    if ((Number(raw.act1Rev) || 1) < ACT1.rev && step >= 1 && step <= 7) {
      Object.assign(out, { act1Sub: 0, journeyEnemyIndex: 0, mountainIndex: 0, captorsTaunted: false, childrenFreed: false });
      if (step <= 5) Object.assign(out, { wardenTaunted: false, wardenDefeated: false });
    }
    return out;
  }
  if (version === 5) {
    // O fim antigo (passo 5) era o portal fechado de propósito.
    // Quem já chegou lá continua na subida, sem perder ouro nem receber de novo a recompensa do portal.
    const previousStep = clampInt(raw.questStep, 0, 5, 0);
    const alreadyPaidPortal = previousStep >= 5;
    const step = previousStep >= 4 ? 4 : previousStep;
    return {
      ...base,
      ...shared,
      questStep: step,
      journeyEnemyIndex: clampInt(raw.journeyEnemyIndex, 0, ACT1.enemyTotal, 0),
      mountainIndex: 0,
      portalRewardClaimed: alreadyPaidPortal,
      // A migração de V5 não deve apagar compras, XP, bestiário ou conquistas.
      ...progressionFields(raw, step)
    };
  }
  // Missão anterior à V5: conserva o ouro e recomeça o resgate.
  return { ...base, coins };
}

const VENDOR_FIRST_NAME = 'Téo';
const VENDOR_ROLE = 'Provisões';
const VENDOR_LABEL = `${VENDOR_FIRST_NAME} · ${VENDOR_ROLE}`;

/** Texto do HUD de missão para cada etapa (e sub-etapa) do Ato I. */
export function questPresentation(step, sub = 0) {
  // Bad values from an old save must not display a future mission checkpoint.
  const safeSub = clampInt(sub, 0, 9, 0);
  const pages = {
    0: ['ATO I · O PREÇO DE UMA VIDA', 'Fale com o Anjo-Guia'],
    1: safeSub >= 1
      ? ['ATO I · A VILA DA CLAREIRA', `Pergunte a ${VENDOR_FIRST_NAME} sobre o Pecado da Ganância`]
      : ['ATO I · O PREÇO DE UMA VIDA', 'Siga a trilha até a pequena vila e fale com um vendedor'],
    2: ['ATO I · A FLORESTA À NOITE', 'Investigue o choro de crianças na floresta'],
    3: safeSub >= 2
      ? ['ATO I · O AMANHECER', 'A luta terminou. Recupere o fôlego e escute o Anjo-Guia']
      : safeSub >= 1
        ? ['ATO I · RECEPTÁCULOS', 'Derrote as crianças possuídas pelos demônios']
        : ['ATO I · A CHAVE', 'Abra a gaiola com a chave dos Seguidores'],
    4: [['ATO I · GRITOS NA TRILHA', 'Investigue os gritos dos moradores na trilha da montanha'],
      ['ATO I · A PISTA', 'Siga a pista até a entrada da caverna, na encosta'],
      ['ATO I · OS ESGOTOS', 'Avance pelo esgoto seguindo os rastros de sangue'],
      ['ATO I · O BURACO', 'Investigue o buraco no fundo do esgoto']][clampInt(safeSub, 0, 3, 0)],
    5: ['ATO I · O GUARDIÃO DO PORTAL', 'Siga pelo caminho vazio e derrote o guardião do portal'],
    6: ['ATO I · O PORTAL DE VHAZRAEL', 'Entre no portal: a dimensão de VHAZRAEL está do outro lado'],
    7: ['ATO I · DIMENSÃO ABERTA', 'Encontre VHAZRAEL na dimensão e derrote o Primeiro Bispo'],
    8: ['ATO I · CONCLUÍDO', 'VHAZRAEL caiu. Uma longa jornada começa']
  };
  const pair = pages[step] || pages[8];
  return { title: pair[0], objective: pair[1] };
}

export function combatStep(step) {
  return step === 2 || step === 3 || step === 4 || step === 5;
}

/* ---------- Falas (texto revisado; o original está em docs/roteiro/M2-ATO1.md) ---------- */
export const SPEAKERS = {
  hero: 'heroi', guide: 'Anjo-Guia', vendor: VENDOR_LABEL, follower: 'Seguidor da Ganância',
  demon: 'Demônio da Ganância', child: 'Criança', warden: 'Guardião do Portal', vhazrael: 'VHAZRAEL', victim: 'Morador'
};
const S = SPEAKERS;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/** Chegada à vila: plano aberto mostrando a vila de longe, nome na tela e som de descoberta. */
export function villageArrivalScene() {
  return [
    shot('vila-panorama', 5.5, { cam: 'crane', anchor: 'village', from: [26, 18, 34], to: [12, 6, 20], lookFrom: [0, 2, 0], lookTo: [0, 1.5, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · MUNDO DA GANÂNCIA', title: 'Vila da Clareira' }), act('som-descoberta')] }),
    shot('vila-miseria', 3.5, { cam: 'crane', anchor: 'village', from: [4, 2.8, 9.2], to: [8.4, 2.4, 7.6], lookFrom: [12.5, .3, 2.6], lookTo: [6.2, 1, 6.4] })
  ];
}

/** Sem dinheiro: o vendedor nem conversa. */
export function vendorRefusalScene() {
  return [
    say(S.hero, 'Bom dia. Posso perguntar uma coisa?'),
    say(S.vendor, 'Perguntar custa. Se não vai comprar nada, vaza.')
  ];
}

/**
 * Mod 395 — Ato I reescrito (docs/narrativa/ato-1-renascimento-mod395.md): falas curtas e naturais, mesma ordem de cenas.
 * Téo só fala depois do ouro; o medo dele mostra o mundo sem precisar de discurso.
 */
export function vendorScene() {
  return [
    say(S.hero, 'Bom dia. Posso perguntar uma coisa?'),
    say(S.vendor, 'Perguntar custa. Se não vai comprar nada, vaza.'),
    shot('saco-de-ouro', 2.6, { cam: 'two', a: 'hero', b: 'vendor', side: 1, dist: 3.4 }, { with: [act('entregar-ouro')] }),
    say(S.vendor, '…Fala baixo. Aqui até as paredes devem dinheiro a alguém.'),
    say(S.hero, 'O que aconteceu com esta vila?'),
    say(S.vendor, 'A Ganância. Chegou faz uns anos dizendo que era deus. Hoje todo o ouro do mundo passa pela mão dele.'),
    say(S.vendor, 'Quem não paga, some. Quem paga… paga de novo no mês seguinte.'),
    say(S.hero, 'E onde eu encontro esse deus?'),
    say(S.vendor, 'Ele não aparece. Manda os Bispos. O daqui se chama VHAZRAEL.'),
    say(S.vendor, 'De madrugada tem choro de crianças na floresta. Dizem que pais endividados vendem os filhos pra ele.'),
    say(S.hero, 'Vendem… os próprios filhos?'),
    say(S.vendor, 'Fome faz gente boa assinar qualquer coisa. Eu assinei.'),
    say(S.hero, 'E a criança?'),
    say(S.vendor, 'Lia. Seis anos. …Agora vai. E se tem amor à vida, não volta aqui contando que fui eu.'),
    act('anoitecer'),
    wait(2.6)
  ];
}

/** Na floresta à noite: o choro, o primeiro Seguidor e a provocação. */
export function forestFirstScene() {
  return [
    shot('gaiola-de-longe', 3.2, { cam: 'look', on: 'cage', off: [5, 2.6, 7], at: [0, .8, 0] }, { with: [act('choro')] }),
    say(S.child, 'Tem alguém aí? Por favor…', { actor: 'cage' }),
    shot('seguidor-surge', 2.2, { cam: 'look', on: 'enemy', off: [2.2, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('surgir-seguidor')] }),
    say(S.follower, 'Olha só. A noite trouxe mais um sacrifício.'),
    say(S.follower, 'VHAZRAEL paga em ouro por cada um. Por você, talvez pague o dobro.'),
    say(S.hero, 'Abre essa gaiola. Agora.'),
    say(S.follower, 'A chave está comigo. Vem buscar.')
  ];
}

/** Depois do primeiro: surgem mais dois. */
export function forestSecondScene() {
  return [
    shot('mais-dois', 2.4, { cam: 'look', on: 'hero', off: [-3, 2.4, -4.5], at: [0, 1, 4] }, { with: [act('surgir-dois')] }),
    say(S.follower, 'Quem te mandou aqui?'),
    say(S.hero, 'Ninguém que vocês queiram conhecer.'),
    say(S.follower, 'Rindo assim, você não duraria um minuto contra VHAZRAEL.')
  ];
}

export function keyFoundScene() {
  return [say(S.hero, 'A chave. Aguentem só mais um pouco.')];
}

/** Abrir a gaiola: as crianças viram Seguidores. */
export function cageScene() {
  return [
    shot('abrir-gaiola', 2.4, { cam: 'look', on: 'cage', off: [3.2, 1.8, 3.4], at: [0, .7, 0] }, { with: [act('abrir-gaiola')] }),
    say(S.hero, 'Pronto. Vocês estão bem?'),
    say(S.child, 'Socorro… tem alguma coisa dentro de mim…', { actor: 'cage' }),
    say(S.hero, 'O que está acontecendo?'),
    shot('transformacao', 6.5, { cam: 'look', on: 'cage', off: [4.2, 2.2, 4.6], at: [0, .9, 0] }, { with: [act('transformar-criancas')] }),
    say(S.vhazrael, 'Entrega recebida. Obrigado, viajante.', { actor: 'cage' }),
    say(S.hero, 'Essa voz… não é delas. Eles usaram as crianças como receptáculo.'),
    say(S.hero, 'Me perdoem. Eu vou acabar com isso rápido.')
  ];
}

/** Desmaio na floresta e o amanhecer com o Anjo. */
export function faintScene() {
  return [
    say(S.hero, 'Por que estou… tão tonto…'),
    shot('desmaio', 2.4, { cam: 'look', on: 'hero', off: [2.4, 1.4, 2.4], at: [0, .6, 0] }, { with: [act('desmaiar')] }),
    act('amanhecer'),
    wait(2.2),
    shot('anjo-chama', 2.2, { cam: 'look', on: 'hero', off: [0, 2.6, 1.6], at: [0, .3, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, '{nome}… {nome}! {NOME}!'),
    shot('levantar', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.2 }, { with: [act('levantar')] }),
    say(S.hero, 'Já é de manhã? As crianças…'),
    say(S.guide, 'Eu vi o que sobrou. Não foi culpa sua. Elas já não eram crianças quando você chegou.'),
    say(S.hero, 'Alguém me derrubou. Eu senti uma presença antes de apagar.'),
    say(S.guide, 'Eu também senti. Uma energia vermelha, que não era de demônio. Alguém está nos observando.'),
    say(S.guide, 'Enquanto você dormia, segui o rastro dos Seguidores. Ele termina nos esgotos.'),
    say(S.hero, 'Debaixo da vila. Debaixo dos pés de todo mundo.'),
    say(S.guide, 'É onde a Ganância guarda o que não quer que vejam.'),
    say(S.hero, 'Já estou indo…'),
    act('anjo-parte')
  ];
}

/** No caminho: demônios matando moradores. O herói chega tarde demais. */
export function massacreScene() {
  return [
    shot('massacre', 2.8, { cam: 'look', on: 'massacre', off: [7, 3, 6], at: [0, 1, 0] }, { with: [act('massacre-inicio')] }),
    say(S.victim, 'Leva tudo! A gente não tem mais nada!', { actor: 'victim' }),
    say(S.hero, 'Parem!'),
    shot('correndo', 2.4, { cam: 'follow', on: 'hero', off: [0, 2.2, -4.5], at: [0, 1.2, 6] }, { with: [act('correr-ate-massacre')] }),
    shot('ataque-aos-moradores', 3.2, { cam: 'look', on: 'massacre', off: [5, 2.4, 5], at: [0, .9, 0] }, { with: [act('massacre-fim')] }),
    say(S.hero, 'Eles tinham entregado tudo…'),
    say(S.demon, 'Tudo é sempre pouco. A Ganância ensina isso.'),
    say(S.hero, 'Então aprenda isto: aqui acaba a existência de vocês.')
  ];
}

export function clueScene() {
  return [
    say(S.hero, 'Um mapa sujo de sangue. Marca uma caverna na encosta… é a entrada dos esgotos.')
  ];
}

/** Os cinco Seguidores no fundo do esgoto. */
export function feedingScene() {
  return [
    shot('rastros', 2.6, { cam: 'look', on: 'hero', off: [1.4, 1.9, -2.6], at: [0, .2, 5] }),
    shot('banquete', 2.6, { cam: 'look', on: 'feeding', off: [6, 3, 6], at: [0, .8, 0] }),
    say(S.hero, 'Larguem eles!'),
    say(S.follower, 'Chegou a nossa sobremesa.', { actor: 'feeding' })
  ];
}

/** O buraco: o Anjo chega, o herói pula, acorda cercado, desmaia e acorda numa jaula. */
export function holeScene() {
  return [
    shot('buraco', 2.4, { cam: 'look', on: 'hole', off: [3, 4, 4], at: [0, -1, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Esse buraco não é natural. Alguém cavou de baixo para cima.'),
    say(S.guide, 'E isto aqui… uma pena negra. Queimada na ponta.'),
    say(S.hero, 'Demônio com penas?'),
    say(S.guide, '…Alguns já tiveram outras.'),
    say(S.hero, 'Eles estão lá embaixo. Eu vou.'),
    shot('correr-buraco', 1.6, { cam: 'follow', on: 'hero', off: [0, 2.4, -4], at: [0, 0, 5] }, { with: [act('correr-ao-buraco')] }),
    say(S.guide, 'Espera! Não seja imprudente!', { auto: 1.8 }),
    shot('pular', 1.6, { cam: 'look', on: 'hole', off: [0, 7, 2], at: [0, -4, 0] }, { with: [act('pular')] }),
    act('piscar'),
    wait(2.4),
    shot('cercado', 3.4, { cam: 'orbit', on: 'hero', r: 5.2, h: 2.2, from: 0, to: 2.4 }, { with: [act('acordar-cercado')] }),
    say(S.hero, 'Quantos…'),
    act('desmaiar-de-novo'),
    wait(2.6),
    shot('na-jaula', 4, { cam: 'look', on: 'cell', off: [3.4, 2.2, 3.6], at: [0, 1, 0] }, { with: [act('acordar-na-jaula')] }),
    say(S.hero, 'Ei! Me tira daqui!'),
    shot('anjo-chega', 2, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.6 }, { with: [act('anjo-chega-jaula')] }),
    say(S.guide, 'Shh. Eles ainda estão perto.'),
    shot('anjo-vigia', 2.6, { cam: 'look', on: 'guide', off: [1.8, 1.9, 2.8], at: [0, 1.6, 0] }, { with: [act('anjo-vigia')] }),
    wait(.5),
    shot('anjo-liberta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 }, { with: [act('anjo-abre-jaula')] }),
    shot('sair-da-jaula', 2, { cam: 'look', on: 'hero', off: [2.6, 1.8, 3.2], at: [0, 1, 0] }, { with: [act('heroi-sai-jaula')] }),
    say(S.guide, 'Nunca mais seja imprudente assim. Se você cair, este mundo cai junto.'),
    shot('horda', 3, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [0, 1, 9] }, { with: [act('horda-chega')] }),
    say(S.guide, 'Vá por ali. Eu seguro estes.'),
    say(S.hero, 'Sozinho? São dezenas.'),
    say(S.guide, 'Eu sou um dos arcanjos mais fortes de Deus. Vá.'),
    say(S.hero, 'Então por que não é você quem enfrenta VHAZRAEL?'),
    say(S.guide, 'Porque ele me conhece. Vá. Agora.', { auto: 2.2 }),
    shot('barreira-do-anjo', 1.6, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [7, 1.5, 0] }, { with: [act('anjo-luta')] })
  ];
}

/** O lugar estranho: o portal ao longe e o Guardião. */
export function wardenIntroScene() {
  return [
    shot('portal-de-longe', 3.4, { cam: 'look', on: 'hero', off: [1.2, 2.2, -3], at: [0, 2, 26] }),
    shot('guardiao', 2.4, { cam: 'look', on: 'enemy', off: [2, 1.8, 4.2], at: [0, 1.3, 0] }, { with: [act('surgir-guardiao')] }),
    say(S.hero, 'Sai da frente.'),
    say(S.warden, 'Você não dará mais nenhum passo.')
  ];
}

/** O Guardião derrotado implora; o herói não poupa demônios. */
export function wardenDefeatScene() {
  return [
    say(S.warden, 'Espera… eu só estava seguindo ordens.'),
    say(S.hero, 'Que portal é esse?'),
    say(S.warden, 'A dimensão isolada de VHAZRAEL. Ele mesmo a criou. Fica longe deste mundo.'),
    say(S.warden, 'E aquela mulher… ela não é dos nossos. Ela não é de ninguém.'),
    shot('guardiao-desfeito', 2, { cam: 'look', on: 'enemy', off: [2.6, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('desfazer-guardiao')] }),
    say(S.hero, 'Demônios não merecem misericórdia. Não depois das crianças.'),
    say(S.hero, 'VHAZRAEL é o primeiro passo para salvar este mundo.')
  ];
}

/** Dentro da dimensão, antes da luta. */
export function vhazraelIntroScene() {
  return [
    say(S.vhazrael, 'Um humano. Na minha casa.'),
    say(S.hero, 'Vim cobrar pelas crianças.'),
    say(S.vhazrael, 'Cobrar? De um deus? Você acha que pode matar uma divindade?'),
    say(S.hero, 'Só conheço uma divindade, e eu só vi uma: no Céu. Você não é ela.'),
    say(S.vhazrael, 'Sinto o cheiro dele em você. Aethraziel ainda manda os outros sangrarem no lugar dele?'),
    say(S.hero, 'Como você sabe esse nome?'),
    say(S.vhazrael, 'Aqui tudo tem preço. Até as respostas.'),
    say(S.vhazrael, 'Então ajoelhe. Vou mandar sua alma para ele em pedaços.')
  ];
}

/** VHAZRAEL caindo. */
export function vhazraelDefeatScene() {
  return [
    say(S.vhazrael, 'Impossível… eu sou um dos quatro Bispos da Ganância…'),
    say(S.vhazrael, 'Essa luz… você é realmente um humano?')
  ];
}

/** De volta ao início do mapa: o esgoto sumiu; tela escura e o Ato II. */
export function afterVhazraelScene() {
  return [
    shot('volta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Você voltou vivo. Eu admito que duvidei.'),
    say(S.hero, 'Onde foi parar o portal? E os esgotos?'),
    say(S.guide, 'Com VHAZRAEL morto, a dimensão fechou, e todo o esgoto sumiu com ela.'),
    say(S.guide, 'Os contratos dele queimaram junto. Ninguém em Eldória deve mais nada.'),
    say(S.hero, 'O vendedor precisa saber. A filha dele…'),
    say(S.guide, 'Conte a ele. Só não prometa o que não pode devolver.'),
    say(S.hero, 'Ele sabia o seu nome, Aethraziel.'),
    say(S.guide, 'Eu conheci quem ele era antes. Esse já morreu faz tempo.'),
    say(S.hero, 'E aquela mulher da floresta?'),
    say(S.guide, 'Não sei quem ela é. Mas ela lutou do nosso lado. Por enquanto.'),
    say(S.guide, 'Ainda faltam três Bispos. É uma longa jornada.'),
    act('escuro'),
    wait(2.4)
  ];
}

/** Troca {nome}/{NOME} pelo nome do jogador e "heroi" pelo nome como orador. */
export function personalizeLine(step, name) {
  const n = String(name || 'Viajante');
  if (!step || step.type !== 'say') return step;
  return { ...step, who: step.who === S.hero ? n : step.who, text: step.text.replace(/\{NOME\}/g, n.toUpperCase()).replace(/\{nome\}/g, n) };
}

/* ---------- Transições ---------- */
/** Floresta: o 1º Seguidor, depois mais 2 (3 no total) e a chave. */
export function afterEnemyDefeated(index, total = ACT1.enemyTotal) {
  const limit = clampInt(total, 1, ACT1.enemyTotal, ACT1.enemyTotal);
  const next = Math.min(limit, clampInt(index, 0, limit, 0) + 1);
  if (next >= limit) return { questStep: 3, journeyEnemyIndex: next, status: 'A chave caiu do último Seguidor. Abra a gaiola.' };
  return { questStep: 2, journeyEnemyIndex: next, status: next === 1 ? 'Mais deles saem da mata.' : 'Falta um.' };
}

export function afterWardenDefeat() {
  return { questStep: 6, wardenDefeated: true, status: 'O Guardião caiu. O portal de VHAZRAEL está aberto.' };
}

/** Avanço dentro do Ato I por sub-etapa (para salvar onde o jogador está). */
export function nextAct1Sub(step, sub) {
  // Saves antigos podem restaurar a etapa como texto; nunca concatenar "4" + 1.
  const safeStep = clampInt(step, 0, 30, 0);
  const last = { 1: 1, 3: 2, 4: 3 }[safeStep];
  if (last === undefined) return { questStep: safeStep, act1Sub: 0 };
  const safeSub = clampInt(sub, 0, last, 0);
  if (safeSub < last) return { questStep: safeStep, act1Sub: safeSub + 1 };
  return { questStep: safeStep + 1, act1Sub: 0 };
}

/** A entrada usa a dimensão estável já publicada. Não cria arena nova. */
export function vhazraelHandoffPlan() {
  return { mode: 'existing-dimension', replaceDimension: false, entry: './index.html?vhazraelTest=1&fromPortal=1' };
}

export function portalBlockedLines() {
  return [{ who: S.guide, text: 'Ainda não. Há um guardião diante do portal.' }];
}

/** Volta da dimensão: a vitória sobre VHAZRAEL fecha o Ato I uma única vez. */
export function afterVhazraelVictory(progress) {
  const p = progress || {};
  // Checkpoints antigos podem estar na etapa concluída sem a flag de pagamento.
  // Nunca pagar o Bispo novamente ao retomar um Ato I já finalizado.
  // Um checkpoint parcialmente gravado pode já contar o Bispo, mesmo antes de avançar a etapa.
  const first = !p.vhazraelRewardClaimed && clampInt(p.questStep, 0, 30, 0) < 8
    && clampInt(p.bishopsDefeated, 0, 4, 0) === 0;
  return {
    // Uma vitória repetida não pode retroceder um save que já iniciou atos posteriores.
    questStep: Math.max(8, clampInt(p.questStep, 0, 30, 0)),
    bishopsDefeated: Math.max(1, clampInt(p.bishopsDefeated, 0, 4, 0)),
    vhazraelRewardClaimed: true,
    coinsGained: first ? ACT1.vhazraelReward : 0
  };
}

/** Mod 395 — a Pessoa Misteriosa (Sandra; o nome só é dito no Ato VI) ajuda contra o Guardião do Portal. */
export const ACT1_ALLY = Object.freeze({
  name: 'Pessoa Misteriosa', enter: 'Não olhe pra mim. Olhe pra ele.', leave: 'Ainda não é hora de saber meu nome.',
  reach: 2.4, every: 2.7, small: .009, big: .02
});
/** Dano pequeno e previsível: no máximo ~1/4 da vida do Guardião numa luta de 60 s (o herói continua vencendo a luta). */
export function act1AllyDamage(maxHp, hit) { return Math.max(1, Math.round(maxHp * (hit % 3 === 0 ? ACT1_ALLY.big : ACT1_ALLY.small))); }
