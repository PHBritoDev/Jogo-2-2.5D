/**
 * MOD 398/407 — Ato I "O Pão": história da docs/historia/BIBLIA.md (seção 5). Mesmas etapas e cenas do Mod 398, sentido novo.
 * Dados e transições puras. As cenas são listas de passos do diretor (cutscenes3d.js);
 * o jogo cuida de câmera, animações, inimigos e cenários. O nome digitado entra no lugar de {nome}.
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  1 estrada/vila: 0 prólogo do sino (Marco do Dízimo) · 1 em Eldória (procurar Téo, o penhorista)
 *  2 mata à noite: a gaiola das garantias, 1 + 2 Cobradores (journeyEnemyIndex 0..3)
 *  3 a chave de ouro: 0 gaiola fechada · 1 cobrança executada (carcereiros) · 2 a marca queima (desmaio)
 *  4 mina e cofre: 0 a Cobrança Geral (3 demônios) · 1 a chave de Téo · 2 dentro do cofre (5 Penhorados) · 3 a boca do cofre
 *  5 o Guardião do Portal (e a Pessoa Misteriosa)
 *  6 porta do Bispo aberta · 7 casa de VHAZRAEL · 8 Ato I concluído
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

const STAT_KEYS = ['kills', 'rescues', 'perfectBlocks', 'flawless', 'places', 'ruins', 'bishops', 'worms'];
const SKILL_IDS = ['magic', 'magic2', 'magic3', 'ultimate'];
// Mod 445: Quantum, as três Palavras novas e a Espada do Círculo ficavam de fora e a compra sumia ao recarregar
const ITEM_IDS = SKILL_IDS.concat(['aurora', 'vigilia', 'quantum', 'celeste', 'magic_plus', 'magic2_plus', 'magic3_plus', 'skill_x_rupture', 'skill_twin_portals', 'skill_judgment_dragon', 'skill_storm_eye', 'asas']); // Mod 474: sem 'asas' e 'worms' aqui, as asas e as vitórias nas dunas sumiam ao recarregar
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
    sword: ['aurora', 'vigilia', 'quantum', 'celeste'].includes(r.sword) && owned.includes(r.sword) ? r.sword : 'prota',
    stats,
    achievementsClaimed: list(r.achievementsClaimed),
    bestiary: list(r.bestiary),
    bestiaryRewarded: list(r.bestiaryRewarded),
    shopVisited: !!r.shopVisited,
    // Mod 445 — o que já foi anunciado e o que o jogador já viu na loja (null = save anterior: nada é anunciado de uma vez)
    announced: Array.isArray(r.announced) ? list(r.announced) : null,
    shopSeen: list(r.shopSeen),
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
export const BESTIARY_IDS = new Set(['captor', 'demon2', 'warden', 'vhazrael', 'vorgazhek', 'zealot', 'zarkhael', 'hollow', 'veraxion', 'ganancia', 'sentry', 'verme']);
export function migrateBishopOneName(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const out = { ...raw };
  for (const k of Object.keys(raw)) if (/RewardClaimed$/.test(k) && !REWARD_KEYS.has(k)) { if (raw[k]) out.vhazraelRewardClaimed = true; delete out[k]; }
  const fix = list => Array.isArray(list) ? [...new Set(list.map(id => typeof id === 'string' && !BESTIARY_IDS.has(id) && /^v/.test(id) ? 'vhazrael' : id))] : list;
  if (out.bestiary) out.bestiary = fix(out.bestiary); if (out.bestiaryRewarded) out.bestiaryRewarded = fix(out.bestiaryRewarded);
  return out;
}

/** Mod 451: última etapa da campanha (ACT7N.done). Ficou em 30 quando o Ato VII entrou, e todo save do Ato VII (até de quem zerou) voltava para o começo dele. */
export const LAST_STEP = 35;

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
    const step = clampInt(raw.questStep, 0, LAST_STEP, 0);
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
    // do jeito novo (o roteiro mudou: vendedor, floresta à noite, caverna). Ouro, nome e compras ficam.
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
const VENDOR_ROLE = 'Penhorista';
const VENDOR_LABEL = `${VENDOR_FIRST_NAME} · ${VENDOR_ROLE}`;

/** Texto do HUD de missão para cada etapa (e sub-etapa) do Ato I — Mod 407, "O Pão" (docs/historia/BIBLIA.md). */
export function questPresentation(step, sub = 0) {
  // Bad values from an old save must not display a future mission checkpoint.
  const safeSub = clampInt(sub, 0, 9, 0);
  const pages = {
    0: ['ATO I · O PÃO', 'Fale com Aethraziel'],
    1: safeSub >= 1
      ? ['ATO I · ELDÓRIA', `Pergunte a ${VENDOR_FIRST_NAME}, o penhorista, para onde levaram a Lira`]
      : ['ATO I · O SINO DO DÍZIMO', 'Siga a estrada até Eldória: alguém lá sabe para onde levaram a Lira'],
    2: ['ATO I · A GAIOLA DAS GARANTIAS', 'Tire a Nyra da gaiola da mata antes que a lua suba'],
    3: safeSub >= 2
      ? ['ATO I · O AMANHECER', 'A marca parou de queimar. Fale com Aethraziel']
      : safeSub >= 1
        ? ['ATO I · COBRANÇA EXECUTADA', 'Derrote os carcereiros que engoliram as crianças']
        : ['ATO I · A CHAVE DE OURO', 'Abra a gaiola com a chave dos Cobradores'],
    4: [['ATO I · A COBRANÇA DA MINA', 'Suba a trilha da mina: quem cobra lá sabe onde estão as crianças'],
      ['ATO I · A CHAVE DO CELEIRO', 'Abra a caverna da encosta com a chave de Téo e ache as crianças'],
      ['ATO I · O CELEIRO DE OURO', 'Siga o rastro de grãos até o celeiro no fundo da caverna'],
      ['ATO I · O ABISMO', 'Vá até a ponte no fundo do celeiro: tem alguém chamando lá embaixo']][clampInt(safeSub, 0, 3, 0)],
    5: safeSub >= 1
      ? ['ATO I · O GUARDIÃO DO PORTAL', 'Suba a escadaria e passe pelo Guardião: atrás dele está quem assinou a página da Lira']
      : ['ATO I · O FUNDO DA CAVERNA', 'Saia da prisão e atravesse o portal no fundo da caverna'],
    6: ['ATO I · O PORTAL DO BISPO', 'Entre no portal e pergunte a VHAZRAEL para onde a Lira foi'],
    7: ['ATO I · A CASA DE VHAZRAEL', 'Derrote VHAZRAEL, o Primeiro Bispo'],
    8: ['ATO I · CONCLUÍDO', 'Os celeiros abriram. O rastro da Lira vai para o oeste']
  };
  const pair = pages[step] || pages[8];
  return { title: pair[0], objective: pair[1] };
}

export function combatStep(step) {
  return step === 2 || step === 3 || step === 4 || step === 5;
}

/* ---------- Falas — Mod 407 "O Pão" (docs/historia/BIBLIA.md, seção 5) ----------
 * O herói é de Eldória: morreu três dias antes defendendo a irmã, Lira, levada como garantia da dívida do pão.
 * Todo mundo na vila o conhece (e o enterrou). VHAZRAEL comprou as colheitas na grande fome; hoje é dono de cada grão.
 * Quem come sem pagar recebe o selo: o ouro sobe pelo corpo até a pessoa virar estátua (os Dourados). */
export const SPEAKERS = {
  hero: 'heroi', guide: 'Aethraziel', vendor: VENDOR_LABEL, follower: 'Cobrador', nyra: 'Nyra', edrik: 'Edrik',
  demon: 'Demônio da Cobrança', child: 'Criança', warden: 'Guardião do Portal', vhazrael: 'VHAZRAEL', victim: 'Mineiro', teo: 'Téo',
  golden: 'Dourado'
};
const S = SPEAKERS;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/** Chegada a Eldória: a vila onde o herói nasceu, com comida nas barracas que ninguém pode comer. */
export function villageArrivalScene() {
  return [
    shot('vila-panorama', 5.5, { cam: 'crane', anchor: 'village', from: [26, 18, 34], to: [12, 6, 20], lookFrom: [0, 2, 0], lookTo: [0, 1.5, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · MUNDO DA GANÂNCIA', title: 'Eldória' }), act('som-descoberta')] }),
    shot('vila-miseria', 3.5, { cam: 'crane', anchor: 'village', from: [4, 2.8, 9.2], to: [8.4, 2.4, 7.6], lookFrom: [12.5, .3, 2.6], lookTo: [6.2, 1, 6.4] })
  ];
}

/** Sem moedas: Téo se assusta, reconhece o herói e diz quanto quer (Mod 446: o jogador sai sabendo o que falta). */
export function vendorRefusalScene() {
  return [
    say(S.hero, 'Téo, sou eu. Preciso saber da Lira.'),
    say(S.vendor, 'Não chega perto! Eu ajudei a te enterrar, rapaz. Eu joguei a terra.'),
    say(S.vendor, `Se é pra eu me arriscar falando com defunto, de graça não vai ser. Arruma ${ACT1.bribe} moedas e volta aqui.`)
  ];
}

/** Téo, o penhorista: lê no livro a dívida do pão da casa do herói. A Lira foi a garantia. Ele já mostra que também deve. */
export function vendorScene() {
  return [
    say(S.hero, 'Téo, sou eu. Eu também não entendo como eu tô aqui. Só preciso saber pra onde levaram a Lira.'),
    say(S.vendor, 'Fala baixo e finge que tá olhando a mercadoria. Se virem você na minha porta, sobra pra mim.'),
    say(S.vendor, 'Eu ajudei a cavar a sua cova. Eu joguei a terra, rapaz. Me dá um minuto.'),
    say(S.hero, 'Eu não tenho um minuto. Ela tá sozinha com eles há três dias.'),
    say(S.vendor, 'Tá, tá. Mas informação tem preço. Eu também devo. Todo mundo aqui deve.'),
    shot('saco-de-ouro', 2.6, { cam: 'two', a: 'hero', b: 'vendor', side: 1, dist: 3.4 }, { with: [act('entregar-ouro')] }),
    say(S.vendor, 'Deixa eu ver no livro… sua casa. Dívida do pão, quatro meses. Garantia: Lira.'),
    say(S.hero, 'Garantia? Ela tem doze anos, Téo.'),
    say(S.vendor, 'No livro não tem idade. Quem fica no lugar da dívida vai pra gaiola da mata. Depois levam pro celeiro do Bispo.'),
    say(S.hero, 'Então ela pode estar viva.'),
    say(S.vendor, 'Tá viva. Ninguém estraga uma garantia, ela só vale inteira.'),
    say(S.vendor, 'E tem mais. A dívida do Edrik passou pra filha. Vieram buscar a menina agora há pouco.'),
    say(S.hero, 'A Nyra? Eu acabei de trazer ela pra cá!'),
    say(S.vendor, 'Pois é. Vai na clareira da mata antes que a lua suba. Depois disso eles descem com todo mundo da gaiola.'),
    say(S.vendor, 'E cobre essa mão. Eu já vi todo tipo de selo, e isso aí não é selo do Bispo.'),
    say(S.hero, 'Eu queria saber o que é tanto quanto você.'),
    act('anoitecer'),
    wait(2.6)
  ];
}

/** Mata à noite: Nyra na gaiola das garantias. O Cobrador da porta também deve: se abrir, quem entra é ele. */
export function forestFirstScene() {
  return [
    shot('gaiola-de-longe', 3.2, { cam: 'look', on: 'cage', off: [5, 2.6, 7], at: [0, .8, 0] }, { with: [act('choro')] }),
    say(S.nyra, 'É você! Os outros falaram que a Lira passou uma noite aqui. Ela dizia pra todo mundo que o irmão dela ia voltar.', { actor: 'cage' }),
    shot('seguidor-surge', 2.2, { cam: 'look', on: 'enemy', off: [2.2, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('surgir-seguidor')] }),
    say(S.follower, 'Olha só, é verdade mesmo. O morto tá andando por aí. O Bispo vai querer ver isso.'),
    say(S.hero, 'Cadê a minha irmã?'),
    say(S.follower, 'Passou por aqui faz três noites e já desceu. Eu só tomo conta da gaiola, o resto não é comigo.'),
    say(S.hero, 'Então abre e vai pra casa. Ninguém precisa se machucar.'),
    say(S.follower, 'Se eu abrir, quem entra aí dentro no lugar deles sou eu. A chave tá comigo. Vem pegar.')
  ];
}

/** Mais dois Cobradores — e a traição do Téo. */
export function forestSecondScene() {
  return [
    shot('mais-dois', 2.4, { cam: 'look', on: 'hero', off: [-3, 2.4, -4.5], at: [0, 1, 4] }, { with: [act('surgir-dois')] }),
    say(S.follower, 'Pode parar aí. A gente já tava esperando você hoje.'),
    say(S.follower, 'Quer saber quem contou? Pergunta pro Téo quanto ele ganhou pra te entregar.'),
    say(S.hero, 'O Téo? Eu paguei ele pra me ajudar!'),
    say(S.follower, 'A gente também.')
  ];
}

export function keyFoundScene() {
  return [say(S.hero, 'Uma chave de ouro. Tá quente, do mesmo jeito que a minha mão.'), say(S.hero, 'Aguenta aí, Nyra. Já vou abrir.')];
}

/** Abrir a gaiola sem pagar dispara a cobrança: as crianças afundam na terra e dois carcereiros se erguem. */
export function cageScene() {
  return [
    shot('abrir-gaiola', 2.4, { cam: 'look', on: 'cage', off: [3.2, 1.8, 3.4], at: [0, .7, 0] }, { with: [act('abrir-gaiola')] }),
    say(S.nyra, 'Espera! Não abre sem pagar! Ontem um homem abriu e o chão começou a—', { actor: 'cage' }),
    shot('transformacao', 6.5, { cam: 'look', on: 'cage', off: [4.2, 2.2, 4.6], at: [0, .9, 0] }, { with: [act('transformar-criancas')] }),
    say(S.vhazrael, 'Quem solta uma garantia assume a dívida dela. Você não tem com que pagar, então eu cobro agora.', { actor: 'cage' }),
    say(S.hero, 'Devolve elas! Elas não te devem nada!'),
    say(S.vhazrael, 'Todo mundo nesta terra come do meu trigo. Se você quer as crianças, desça e venha conversar comigo.', { actor: 'cage' })
  ];
}

/** A marca queima e derruba o herói; ao amanhecer, Aethraziel não responde à pergunta que importa. Mira passa na clareira. */
export function faintScene() {
  return [
    say(S.hero, 'Minha mão… tá queimando. Eu não consigo ficar em…'),
    shot('desmaio', 2.4, { cam: 'look', on: 'hero', off: [2.4, 1.4, 2.4], at: [0, .6, 0] }, { with: [act('desmaiar')] }),
    act('amanhecer'),
    wait(2.2),
    shot('anjo-chama', 2.2, { cam: 'look', on: 'hero', off: [0, 2.6, 1.6], at: [0, .3, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, '{nome}… {nome}! {NOME}!'),
    shot('levantar', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.2 }, { with: [act('levantar')] }),
    say(S.hero, 'As crianças. Elas afundaram na minha frente. Eu abri a gaiola e elas afundaram.'),
    say(S.guide, 'Você não tinha como saber. Quem inventou essa regra foi ele.'),
    say(S.hero, 'Minha mão queimou na hora em que ele falou. E você não parece surpreso.'),
    say(S.guide, 'Não estou surpreso. Estou preocupado.'),
    say(S.hero, 'Antes de eu apagar tinha uma mulher de capa vermelha. Ela arrancou uma página que tava presa na gaiola e foi embora.'),
    say(S.guide, 'Se ela aparecer de novo, fique longe dela.'),
    say(S.hero, 'Por quê? Quem é ela?'),
    say(S.guide, 'Depois. Os Cobradores subiram para a mina, e hoje é dia de cobrança lá.'),
    say(S.hero, 'Então alguém lá em cima sabe por onde se desce até essas crianças. Vamos.'),
    act('anjo-parte')
  ];
}

/** A cobrança na trilha da mina — e Téo gritando a própria traição. */
export function massacreScene() {
  return [
    shot('massacre', 2.8, { cam: 'look', on: 'massacre', off: [7, 3, 6], at: [0, 1, 0] }, { with: [act('massacre-inicio')] }),
    say(S.victim, 'A mina tá seca! A gente cavou o mês inteiro e não saiu nada! Pode olhar, pode entrar e olhar!', { actor: 'victim' }),
    say(S.teo, 'Eu fiz a minha parte! Eu contei do morto! Vocês disseram que a minha dívida sumia!', { actor: 'massacre' }),
    shot('correndo', 2.4, { cam: 'follow', on: 'hero', off: [0, 2.2, -4.5], at: [0, 1.2, 6] }, { with: [act('correr-ate-massacre')] }),
    shot('ataque-aos-moradores', 3.2, { cam: 'look', on: 'massacre', off: [5, 2.4, 5], at: [0, .9, 0] }, { with: [act('massacre-fim')] }),
    say(S.demon, 'E sumiu. O que você deve agora são os juros.'),
    say(S.hero, 'Larga ele! Quem vocês querem sou eu!')
  ];
}

/** Téo, ferido, confessa e entrega a chave do celeiro. */
export function clueScene() {
  return [
    say(S.teo, 'Fui eu. Eu contei que você ia pra mata. Eles falaram que apagavam a dívida da minha casa inteira.', { actor: 'hero' }),
    say(S.hero, 'E você acreditou?'),
    say(S.teo, 'Eu queria acreditar. Faz vinte anos que eu anoto a dívida dos outros e a minha só cresce.', { actor: 'hero' }),
    say(S.hero, 'Levaram as crianças, Téo. Elas afundaram no chão.'),
    say(S.teo, 'Toma. É a chave do celeiro dele, eu guardava uma cópia. A caverna da encosta desce até lá embaixo.', { actor: 'hero' }),
    say(S.teo, 'As crianças devem estar no fundo. Da sua irmã eu não sei. Juro que não sei.', { actor: 'hero' }),
    say(S.hero, 'Vai pra casa, Téo. A gente conversa quando eu voltar.')
  ];
}

/** No celeiro: o Edrik de ouro conta o trigo. O herói o reconhece pelo chapéu (o mesmo do Marco). */
export function feedingScene() {
  return [
    shot('rastros', 2.6, { cam: 'look', on: 'hero', off: [1.4, 1.9, -2.6], at: [0, .2, 5] }),
    shot('banquete', 3, { cam: 'look', on: 'feeding', off: [1.9, 1.5, 2.6], at: [-.2, .55, 0] }, { with: [act('chegar-no-edrik')] }),
    say(S.golden, 'Trezentos e doze… trezentos e treze… não, esse eu já contei. Do começo. Um… dois…', { actor: 'feeding' }),
    say(S.hero, 'Esse chapéu. Edrik? É você?'),
    say(S.edrik, 'Ah, é você, rapaz… A Nyra já jantou? Ela só come o pão sem a casca.', { actor: 'feeding' }),
    say(S.hero, 'Ela vai jantar hoje. Eu vou tirar ela daqui, Edrik. Eu prometo.'),
    say(S.edrik, 'Então tá bom. Deixa eu terminar aqui, que já me perdi na conta.', { actor: 'feeding' })
  ];
}

/** O fundo do celeiro: a página rasgada (a Lira foi repassada ao oeste), o salto imprudente, a cela e o anjo. */
export function holeScene() {
  return [
    shot('buraco', 2.4, { cam: 'look', on: 'hole', off: [3, 4, 4], at: [0, -1, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Esse buraco vai até o fundo do celeiro. Não chegue perto da beira.'),
    say(S.hero, 'Tem uma página presa aqui. Rasgaram a metade de baixo.'),
    say(S.hero, '"Garantia: Lira. Repassada ao oeste." O resto arrancaram.'),
    say(S.hero, 'Repassada? Então ela não tá mais aqui?'),
    say(S.guide, '{nome}, espere. Ninguém deixa uma página dessas à mostra sem querer.'),
    say(S.child, 'Tem alguém aí em cima? Socorro! A gente não consegue subir!', { actor: 'hole' }),
    shot('correr-buraco', 1.6, { cam: 'follow', on: 'hero', off: [0, 2.4, -4], at: [0, 0, 5] }, { with: [act('correr-ao-buraco')] }),
    say(S.guide, 'Não pule! É isso que ele quer!', { auto: 1.8 }),
    shot('pular', 1.6, { cam: 'look', on: 'hole', off: [0, 7, 2], at: [0, -4, 0] }, { with: [act('pular')] }),
    act('piscar'),
    wait(2.4),
    shot('cercado', 3.4, { cam: 'orbit', on: 'hero', r: 5.2, h: 2.2, from: 0, to: 2.4 }, { with: [act('acordar-cercado')] }),
    say(S.vhazrael, 'Bem-vindo ao meu celeiro. Pode olhar em volta. Tudo que você comeu na vida saiu daqui.', { actor: 'plano' }),
    act('desmaiar-de-novo'),
    wait(2.6),
    shot('na-jaula', 4, { cam: 'look', on: 'cell', off: [1.5, 1.7, 5.2], at: [0, 1, 0] }, { with: [act('acordar-na-jaula')] }),
    shot('nyra-na-cela', 1.2, { cam: 'look', on: 'nyra', off: [.7, 1.25, 3.3], at: [0, .85, 0] }),
    say(S.nyra, 'Ei. Sou eu, a Nyra. A gente tá na cela do lado. Você caiu de muito alto.', { actor: 'plano' }),
    say(S.hero, 'Tá todo mundo aí com você?'),
    shot('nyra-responde', .6, { cam: 'look', on: 'nyra', off: [-.8, 1.15, 2.8], at: [0, .85, 0] }),
    say(S.nyra, 'Tá. Os pequenos tão com fome, mas eu falei pra eles que você vinha.', { actor: 'plano' }),
    shot('anjo-chega', 2, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.6 }, { with: [act('anjo-chega-jaula')] }),
    say(S.guide, 'Falem baixo. Eu vou abrir.'),
    shot('anjo-vigia', 2.6, { cam: 'look', on: 'cell', off: [-2.2, 1.9, 6.4], at: [0, 1.3, 1.6] }, { with: [act('anjo-vigia')] }),
    wait(.5),
    shot('anjo-liberta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 }, { with: [act('anjo-abre-jaula')] }),
    shot('sair-da-jaula', 2, { cam: 'look', on: 'hero', off: [2.6, 1.8, 3.2], at: [0, 1, 0] }, { with: [act('heroi-sai-jaula')] }),
    say(S.hero, 'A página dizia "repassada ao oeste". A Lira não tá aqui, né?'),
    say(S.guide, 'Não. O Bispo já passou a dívida dela adiante.'),
    say(S.hero, 'Pra quem? Quem é que cobra de um Bispo?'),
    say(S.guide, 'Alguém para quem até ele deve.'),
    shot('horda', 3, { cam: 'look', on: 'muro', off: [2.4, 2.6, 10.6], at: [0, 1, 0] }, { with: [act('horda-chega')] }),
    say(S.guide, 'Eu levo as crianças para cima. Vá atrás de VHAZRAEL. Ele assinou a página, ele sabe para onde ela foi.'),
    say(S.hero, 'E depois você me explica por que eu voltei. Sem mudar de assunto.'),
    say(S.guide, 'Combinado. Agora vá, e não morra de novo.', { auto: 2.6 }),
    shot('barreira-do-anjo', 2.4, { cam: 'look', on: 'muro', off: [4.4, 2.5, 10.4], at: [0, 1.6, 2] }, { with: [act('anjo-luta')] })
  ];
}

/** O salão diante do portal e o Guardião, porteiro de um Bispo que não recebe ninguém. */
export function wardenIntroScene() {
  return [
    shot('portal-de-longe', 3.4, { cam: 'look', on: 'hero', off: [1.2, 2.2, -3], at: [0, 2, 26] }),
    shot('guardiao', 2.4, { cam: 'look', on: 'enemy', off: [2, 1.8, 4.2], at: [0, 1.3, 0] }, { with: [act('surgir-guardiao')] }),
    say(S.warden, 'Você é o que voltou da cova. O Bispo mandou avisar que não recebe ninguém hoje.'),
    say(S.hero, 'Eu não vim marcar hora.')
  ];
}

/** Ao cair, o Guardião revela que o próprio Bispo deve — e o que a mulher de vermelho faz com as páginas. */
export function wardenDefeatScene() {
  return [
    say(S.warden, 'Guardo a porta dele há tanto tempo… e a minha conta nunca baixou. A dele também não. O Bispo… também deve.'),
    say(S.hero, 'O Bispo deve? Pra quem?'),
    say(S.warden, 'Pra Ganância. Cada grão que ele toma de vocês, ele entrega pra ela.'),
    say(S.hero, 'E a mulher de vermelho? O que ela quer com as páginas?'),
    say(S.warden, 'Ela rouba as páginas do livro. Quem fica sem página, ninguém mais consegue cobrar.'),
    shot('guardiao-desfeito', 2, { cam: 'look', on: 'enemy', off: [2.6, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('desfazer-guardiao')] }),
    say(S.hero, 'Então existe um jeito de apagar uma dívida.')
  ];
}

/** Na casa de VHAZRAEL: ele comprou as colheitas na grande fome para ninguém morrer. Hoje é dono de cada grão. */
export function vhazraelIntroScene() {
  return [
    say(S.vhazrael, 'Você veio mesmo. Faz muito tempo que ninguém sobe até aqui só pra conversar.'),
    say(S.hero, 'Cadê a minha irmã?'),
    say(S.vhazrael, 'Não está mais comigo. Repassei a dívida dela para o oeste, junto com outras quarenta.'),
    say(S.hero, 'Você fala dela como se fosse uma saca de trigo.'),
    say(S.vhazrael, 'Você não viu a grande fome. As mães ferviam casca de árvore. Eu vendi tudo e comprei cada colheita pra ninguém morrer.'),
    say(S.vhazrael, 'E ninguém morreu. Nem um. Mas trigo dado acaba, então eu comecei a anotar.'),
    say(S.hero, 'E quando foi que anotar virou levar criança de casa?'),
    say(S.vhazrael, 'Foi aos poucos. Mas não vou abrir mão de nada. Foi abrindo mão que este povo passou fome.')
  ];
}

/** VHAZRAEL caindo: o ouro sai do corpo e sobra o homem da fome. */
export function vhazraelDefeatScene() {
  return [
    say(S.vhazrael, 'Que estranho… o ouro tá saindo. Faz trezentos anos que eu não sentia as mãos.'),
    say(S.hero, 'Pra onde ela foi? Me fala só isso.'),
    say(S.vhazrael, 'Pro oeste, pela garganta. Com os outros.'),
    act('memoria'),
    say(S.vhazrael, 'Eu só queria que ninguém passasse fome. No começo… era só isso.')
  ];
}

/** De volta: os celeiros abertos, as crianças em casa, Bento que virou ouro, a metade do pão e o rastro para o oeste. */
export function afterVhazraelScene() {
  return [
    shot('volta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'As crianças estão em casa. A Nyra comeu pão hoje e ninguém anotou.'),
    say(S.hero, 'E o trigo?'),
    say(S.guide, 'Abriram os celeiros. Estão dividindo na praça, meio sem jeito. Faz muito tempo que ninguém divide nada aqui.'),
    say(S.hero, 'O Bento devia estar lá, brigando com a fila. Ele guardava pão pra Lira todo dia e nunca anotou nenhum.'),
    say(S.guide, 'Ele levou pão para as crianças da gaiola, e cobraram dele. Para o Bento, nós chegamos tarde.'),
    say(S.hero, 'A Lira partia o último pão no meio e me dava a metade maior. Naquela noite eu pedi pra ela guardar a minha.'),
    say(S.hero, 'Eu falei que já voltava.'),
    say(S.guide, 'A garganta do oeste está aberta. Se formos agora, ainda pegamos o rastro.'),
    say(S.hero, 'A mulher de vermelho também foi pra lá. O nome dela é Mira.'),
    say(S.guide, 'Eu pedi para você ficar longe dela.'),
    say(S.hero, 'Pediu, e não disse por quê. Você também prometeu me contar por que eu voltei.'),
    say(S.guide, 'Prometi. No caminho.'),
    say(S.hero, 'Então eu vou pro oeste. Mas essa conversa você tá me devendo.'),
    act('escuro'),
    wait(2.4)
  ];
}

/** Troca {nome}/{NOME} pelo nome do jogador e "heroi" pelo nome como orador (antes da escolha do nome: "Você"). */
export function personalizeLine(step, name) {
  const n = String(name || 'Viajante');
  if (!step || step.type !== 'say') return step;
  return { ...step, who: step.who === S.hero ? (name ? n : 'Você') : step.who, text: step.text.replace(/\{NOME\}/g, n.toUpperCase()).replace(/\{nome\}/g, n) };
}

/* ---------- Transições ---------- */
/** Floresta: o 1º Seguidor, depois mais 2 (3 no total) e a chave. */
export function afterEnemyDefeated(index, total = ACT1.enemyTotal) {
  const limit = clampInt(total, 1, ACT1.enemyTotal, ACT1.enemyTotal);
  const next = Math.min(limit, clampInt(index, 0, limit, 0) + 1);
  if (next >= limit) return { questStep: 3, journeyEnemyIndex: next, status: 'A chave de ouro caiu do último Cobrador. Abra a gaiola.' };
  return { questStep: 2, journeyEnemyIndex: next, status: next === 1 ? 'Mais Cobradores saem da mata.' : 'Falta um.' };
}

export function afterWardenDefeat() {
  return { questStep: 6, wardenDefeated: true, status: 'O Guardião caiu. A porta do Bispo está aberta.' };
}

/** Avanço dentro do Ato I por sub-etapa (para salvar onde o jogador está). */
export function nextAct1Sub(step, sub) {
  // Saves antigos podem restaurar a etapa como texto; nunca concatenar "4" + 1.
  const safeStep = clampInt(step, 0, LAST_STEP, 0);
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
  return [{ who: S.guide, text: 'Ainda não. O Guardião continua na frente da porta.' }];
}

/** Volta da dimensão: a vitória sobre VHAZRAEL fecha o Ato I uma única vez. */
export function afterVhazraelVictory(progress) {
  const p = progress || {};
  // Checkpoints antigos podem estar na etapa concluída sem a flag de pagamento.
  // Nunca pagar o Bispo novamente ao retomar um Ato I já finalizado.
  // Um checkpoint parcialmente gravado pode já contar o Bispo, mesmo antes de avançar a etapa.
  const first = !p.vhazraelRewardClaimed && clampInt(p.questStep, 0, LAST_STEP, 0) < 8
    && clampInt(p.bishopsDefeated, 0, 4, 0) === 0;
  return {
    // Uma vitória repetida não pode retroceder um save que já iniciou atos posteriores.
    questStep: Math.max(8, clampInt(p.questStep, 0, LAST_STEP, 0)),
    bishopsDefeated: Math.max(1, clampInt(p.bishopsDefeated, 0, 4, 0)),
    vhazraelRewardClaimed: true,
    coinsGained: first ? ACT1.vhazraelReward : 0
  };
}

/** Mod 395/407 — Mira, a ladra de páginas (modelo da Sandra), ajuda contra o Guardião e diz o nome ao sair (BIBLIA.md). */
export const ACT1_ALLY = Object.freeze({
  name: 'Mulher de Capa Vermelha', enter: 'Nossa, de perto ele é bem maior. Você bate na frente, eu bato atrás!', leave: 'Meu nome é Mira. Se a sua irmã foi pro oeste, a gente ainda se vê.',
  reach: 2.4, every: 2.7, small: .009, big: .02
});
/** Dano pequeno e previsível: no máximo ~1/4 da vida do Guardião numa luta de 60 s (o herói continua vencendo a luta). */
export function act1AllyDamage(maxHp, hit) { return Math.max(1, Math.round(maxHp * (hit % 3 === 0 ? ACT1_ALLY.big : ACT1_ALLY.small))); }
