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

const STAT_KEYS = ['kills', 'rescues', 'perfectBlocks', 'flawless', 'places', 'ruins', 'bishops'];
const SKILL_IDS = ['magic', 'magic2', 'magic3', 'ultimate'];
// Mod 445: Quantum, as três Palavras novas e a Espada do Círculo ficavam de fora e a compra sumia ao recarregar
const ITEM_IDS = SKILL_IDS.concat(['aurora', 'vigilia', 'quantum', 'celeste', 'magic_plus', 'magic2_plus', 'magic3_plus', 'skill_x_rupture', 'skill_twin_portals', 'skill_judgment_dragon']);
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
      : ['ATO I · O SINO DO DÍZIMO', 'Siga a estrada até Eldória'],
    2: ['ATO I · A GAIOLA DAS GARANTIAS', 'Ache a gaiola na mata antes que a lua suba'],
    3: safeSub >= 2
      ? ['ATO I · O AMANHECER', 'A marca parou de queimar. Fale com Aethraziel']
      : safeSub >= 1
        ? ['ATO I · COBRANÇA EXECUTADA', 'Derrote os carcereiros que saíram da terra']
        : ['ATO I · A CHAVE DE OURO', 'Abra a gaiola com a chave dos Cobradores'],
    4: [['ATO I · A COBRANÇA DA MINA', 'Suba a trilha da mina: estão cobrando os mineiros'],
      ['ATO I · A CHAVE DO CELEIRO', 'Leve a chave de Téo até a caverna da encosta'],
      ['ATO I · O CELEIRO DE OURO', 'Desça pelo celeiro seguindo o barulho dos grãos'],
      ['ATO I · O FUNDO DO CELEIRO', 'Investigue o fundo do celeiro']][clampInt(safeSub, 0, 3, 0)],
    5: ['ATO I · O GUARDIÃO DO PORTAL', 'Atravesse o salão e derrote o Guardião do Portal'],
    6: ['ATO I · O PORTAL DO BISPO', 'Entre no portal: VHAZRAEL espera do outro lado'],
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

/** Sem moedas: Téo não fala de graça, nem com quem ele ajudou a enterrar. */
export function vendorRefusalScene() {
  return [
    say(S.hero, 'Téo. Sou eu.'),
    say(S.vendor, 'Eu sei quem é. Informação custa. Até pra quem saiu da cova.')
  ];
}

/** Téo, o penhorista: lê no livro a dívida do pão da casa do herói. A Lira foi a garantia. */
export function vendorScene() {
  return [
    say(S.hero, 'Téo. Sou eu.'),
    say(S.vendor, 'Eu sei. Eu ajudei a cavar a sua cova.'),
    say(S.vendor, 'Não sei como você tá de pé, e não quero saber. O que você quer?'),
    say(S.hero, 'A Lira. Pra onde levaram?'),
    say(S.vendor, 'Aqui nada é de graça. Nem pra você.'),
    shot('saco-de-ouro', 2.6, { cam: 'two', a: 'hero', b: 'vendor', side: 1, dist: 3.4 }, { with: [act('entregar-ouro')] }),
    say(S.vendor, 'Sua casa. Dívida do pão, quatro meses. Garantia: Lira.'),
    say(S.vendor, 'Garantia vai pra gaiola da mata. Depois desce pro celeiro do Bispo.'),
    say(S.hero, 'Ela tá viva?'),
    say(S.vendor, 'Garantia viva vale mais.'),
    say(S.vendor, 'E a filha do Edrik vai pra mesma gaiola quando o sol se puser.'),
    say(S.vendor, 'Essa marca na sua mão… não é selo do Bispo. Nunca vi uma dessas.'),
    say(S.hero, 'Nem eu.'),
    act('anoitecer'),
    wait(2.6)
  ];
}

/** Mata à noite: Nyra na gaiola das garantias. Os Cobradores já sabem que o morto voltou. */
export function forestFirstScene() {
  return [
    shot('gaiola-de-longe', 3.2, { cam: 'look', on: 'cage', off: [5, 2.6, 7], at: [0, .8, 0] }, { with: [act('choro')] }),
    say(S.nyra, 'Você veio! Você é o irmão da Lira, né? Ela falava de você.', { actor: 'cage' }),
    shot('seguidor-surge', 2.2, { cam: 'look', on: 'enemy', off: [2.2, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('surgir-seguidor')] }),
    say(S.follower, 'O morto que anda. O Bispo já sabe de você.'),
    say(S.follower, 'Sua irmã passou por esta gaiola. Já desceu.'),
    say(S.hero, 'Abre a gaiola.'),
    say(S.follower, 'A chave tá comigo. Vem pegar.')
  ];
}

/** Mais dois Cobradores — e a semente da traição. */
export function forestSecondScene() {
  return [
    shot('mais-dois', 2.4, { cam: 'look', on: 'hero', off: [-3, 2.4, -4.5], at: [0, 1, 4] }, { with: [act('surgir-dois')] }),
    say(S.follower, 'Quem te contou que a gente tava aqui, morto?'),
    say(S.follower, 'Pergunta pro Téo quanto ele ganhou pra te entregar.'),
    say(S.hero, '…')
  ];
}

export function keyFoundScene() {
  return [say(S.hero, 'Uma chave de ouro. Tá quente, igual à minha mão.')];
}

/** Abrir a gaiola sem pagar dispara a cobrança: as crianças afundam na terra e dois carcereiros se erguem. */
export function cageScene() {
  return [
    shot('abrir-gaiola', 2.4, { cam: 'look', on: 'cage', off: [3.2, 1.8, 3.4], at: [0, .7, 0] }, { with: [act('abrir-gaiola')] }),
    say(S.nyra, 'Não! Não abre sem pagar, eles disseram que—', { actor: 'cage' }),
    shot('transformacao', 6.5, { cam: 'look', on: 'cage', off: [4.2, 2.2, 4.6], at: [0, .9, 0] }, { with: [act('transformar-criancas')] }),
    say(S.vhazrael, 'Garantia solta sem pagar? Então eu cobro agora.', { actor: 'cage' }),
    say(S.hero, 'Devolve elas!'),
    say(S.vhazrael, 'Vem buscar. Você gosta tanto de voltar.', { actor: 'cage' })
  ];
}

/** A marca queima e derruba o herói; ao amanhecer, Aethraziel não responde à pergunta que importa. Mira passa na clareira. */
export function faintScene() {
  return [
    say(S.hero, 'A mão… tá queimando…'),
    shot('desmaio', 2.4, { cam: 'look', on: 'hero', off: [2.4, 1.4, 2.4], at: [0, .6, 0] }, { with: [act('desmaiar')] }),
    act('amanhecer'),
    wait(2.2),
    shot('anjo-chama', 2.2, { cam: 'look', on: 'hero', off: [0, 2.6, 1.6], at: [0, .3, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, '{nome}… {nome}! {NOME}!'),
    shot('levantar', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.2 }, { with: [act('levantar')] }),
    say(S.hero, 'Ele levou as crianças. Porque eu abri a gaiola.'),
    say(S.guide, 'Ele levou porque é a lei dele. Não por sua causa.'),
    say(S.hero, 'Minha mão queimou quando ele falou.'),
    say(S.guide, 'Eu vi.'),
    say(S.hero, 'Você sabe o que é isso.'),
    say(S.guide, '…'),
    say(S.hero, 'Antes de apagar, vi uma mulher de capa vermelha arrancar uma página da gaiola. Depois sumiu.'),
    say(S.guide, 'Fica longe dela.'),
    say(S.guide, 'Os Cobradores subiram pra mina. Vamos.'),
    act('anjo-parte')
  ];
}

/** A cobrança na trilha da mina — e Téo gritando a própria traição. */
export function massacreScene() {
  return [
    shot('massacre', 2.8, { cam: 'look', on: 'massacre', off: [7, 3, 6], at: [0, 1, 0] }, { with: [act('massacre-inicio')] }),
    say(S.victim, 'A mina não deu nada esse mês! Não tem o que levar!', { actor: 'victim' }),
    say(S.teo, 'Eu paguei! Eu contei do morto! Vocês prometeram apagar a minha dívida!', { actor: 'massacre' }),
    shot('correndo', 2.4, { cam: 'follow', on: 'hero', off: [0, 2.2, -4.5], at: [0, 1.2, 6] }, { with: [act('correr-ate-massacre')] }),
    shot('ataque-aos-moradores', 3.2, { cam: 'look', on: 'massacre', off: [5, 2.4, 5], at: [0, .9, 0] }, { with: [act('massacre-fim')] }),
    say(S.demon, 'A dívida a gente apagou. Faltam os juros.'),
    say(S.hero, 'Soltem ele!')
  ];
}

/** Téo, ferido, confessa e entrega a chave do celeiro. */
export function clueScene() {
  return [
    say(S.teo, 'Fui eu que contei que você ia pra mata. Me prometeram apagar a dívida da minha casa.', { actor: 'hero' }),
    say(S.hero, 'E apagaram?'),
    say(S.teo, 'Não. Toma essa chave. A caverna da encosta desce até o celeiro dele.', { actor: 'hero' }),
    say(S.teo, 'As crianças tão lá embaixo. A sua irmã… eu não sei.', { actor: 'hero' })
  ];
}

/** No celeiro: Dourados contando grãos. Um deles ainda usa o lenço de Edrik. */
export function feedingScene() {
  return [
    shot('rastros', 2.6, { cam: 'look', on: 'hero', off: [1.4, 1.9, -2.6], at: [0, .2, 5] }),
    shot('banquete', 2.6, { cam: 'look', on: 'feeding', off: [6, 3, 6], at: [0, .8, 0] }),
    say(S.golden, 'Um grão… mais um grão… a conta nunca fecha.', { actor: 'feeding' }),
    say(S.hero, 'Esse lenço… Edrik?'),
    say(S.edrik, 'A Nyra… ela comeu hoje?', { actor: 'feeding' }),
    say(S.hero, 'Vai comer. Eu prometo.')
  ];
}

/** O fundo do celeiro: a página rasgada (a Lira foi repassada ao oeste), o salto imprudente, a cela e o anjo. */
export function holeScene() {
  return [
    shot('buraco', 2.4, { cam: 'look', on: 'hole', off: [3, 4, 4], at: [0, -1, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Esse buraco desce até o fundo do celeiro.'),
    say(S.hero, 'Tem uma página presa aqui. Rasgada.'),
    say(S.hero, '"Garantia: Lira. Repassada ao oeste." O resto foi arrancado.'),
    say(S.guide, '{nome}, espera—'),
    say(S.child, 'Socorro! Tem alguém aí em cima?', { actor: 'hole' }),
    shot('correr-buraco', 1.6, { cam: 'follow', on: 'hero', off: [0, 2.4, -4], at: [0, 0, 5] }, { with: [act('correr-ao-buraco')] }),
    say(S.guide, 'Espera! É uma armadilha!', { auto: 1.8 }),
    shot('pular', 1.6, { cam: 'look', on: 'hole', off: [0, 7, 2], at: [0, -4, 0] }, { with: [act('pular')] }),
    act('piscar'),
    wait(2.4),
    shot('cercado', 3.4, { cam: 'orbit', on: 'hero', r: 5.2, h: 2.2, from: 0, to: 2.4 }, { with: [act('acordar-cercado')] }),
    say(S.vhazrael, 'Bem-vindo ao meu celeiro. Você também comeu do meu pão.'),
    act('desmaiar-de-novo'),
    wait(2.6),
    shot('na-jaula', 4, { cam: 'look', on: 'cell', off: [3.4, 2.2, 3.6], at: [0, 1, 0] }, { with: [act('acordar-na-jaula')] }),
    say(S.nyra, 'Moço… a gente tá na cela do lado. Tira a gente daqui.', { actor: 'cell' }),
    shot('anjo-chega', 2, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.6 }, { with: [act('anjo-chega-jaula')] }),
    say(S.guide, 'Shh.'),
    shot('anjo-vigia', 2.6, { cam: 'look', on: 'guide', off: [1.8, 1.9, 2.8], at: [0, 1.6, 0] }, { with: [act('anjo-vigia')] }),
    wait(.5),
    shot('anjo-liberta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 }, { with: [act('anjo-abre-jaula')] }),
    shot('sair-da-jaula', 2, { cam: 'look', on: 'hero', off: [2.6, 1.8, 3.2], at: [0, 1, 0] }, { with: [act('heroi-sai-jaula')] }),
    say(S.hero, 'A página dizia "repassada ao oeste". A Lira não tá aqui.'),
    say(S.guide, 'Não. Ele já passou a garantia dela adiante.'),
    say(S.hero, 'Pra quem?'),
    say(S.guide, 'Pra quem ele deve.'),
    shot('horda', 3, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [0, 1, 9] }, { with: [act('horda-chega')] }),
    say(S.guide, 'Eu levo as crianças. Você vai atrás do VHAZRAEL. Ele sabe pra onde ela foi.'),
    say(S.hero, 'E depois você me conta por que eu voltei.'),
    say(S.guide, 'Só não morre de novo.', { auto: 2.2 }),
    shot('barreira-do-anjo', 1.6, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [7, 1.5, 0] }, { with: [act('anjo-luta')] })
  ];
}

/** O salão diante do portal e o Guardião que pesa os devedores. */
export function wardenIntroScene() {
  return [
    shot('portal-de-longe', 3.4, { cam: 'look', on: 'hero', off: [1.2, 2.2, -3], at: [0, 2, 26] }),
    shot('guardiao', 2.4, { cam: 'look', on: 'enemy', off: [2, 1.8, 4.2], at: [0, 1.3, 0] }, { with: [act('surgir-guardiao')] }),
    say(S.warden, 'O morto que voltou. O Bispo mandou eu te parar aqui.'),
    say(S.hero, 'Tenta.')
  ];
}

/** Ao cair, o Guardião revela que o próprio Bispo deve — e o que a mulher de vermelho faz com as páginas. */
export function wardenDefeatScene() {
  return [
    say(S.warden, 'O Bispo… também deve.'),
    say(S.hero, 'Deve a quem?'),
    say(S.warden, 'À Ganância. Cada grão que ele toma vai pra ela.'),
    say(S.warden, 'E a mulher de vermelho rouba páginas do livro. Quem perde a página, ninguém consegue cobrar.'),
    shot('guardiao-desfeito', 2, { cam: 'look', on: 'enemy', off: [2.6, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('desfazer-guardiao')] }),
    say(S.hero, 'Então eu acabo com isso.')
  ];
}

/** Na casa de VHAZRAEL: ele comprou as colheitas na grande fome para ninguém morrer. Hoje é dono de cada grão. */
export function vhazraelIntroScene() {
  return [
    say(S.vhazrael, 'O morto. Eu sabia que você vinha.'),
    say(S.hero, 'Cadê a minha irmã?'),
    say(S.vhazrael, 'Repassada. A garantia dela valia mais no oeste.'),
    say(S.vhazrael, 'Na grande fome, as pessoas comiam casca de árvore. Eu comprei cada colheita pra ninguém morrer.'),
    say(S.vhazrael, 'Ninguém morreu. Mas o pão tem dono.'),
    say(S.hero, 'Você levou uma criança por causa de pão.'),
    say(S.vhazrael, 'Ninguém tira nada de mim. Nem a fome tirou.')
  ];
}

/** VHAZRAEL caindo: o ouro sai do corpo e sobra o homem da fome. */
export function vhazraelDefeatScene() {
  return [
    say(S.vhazrael, 'O ouro… tá saindo…'),
    say(S.vhazrael, 'Eu só queria que ninguém passasse fome.')
  ];
}

/** De volta: os celeiros abertos, as crianças em casa, Bento que virou ouro, a memória da Lira e o rastro para o oeste. */
export function afterVhazraelScene() {
  return [
    shot('volta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'As crianças tão em casa. A Nyra comeu pão hoje. Sem dever nada.'),
    say(S.hero, 'E os celeiros?'),
    say(S.guide, 'Abertos. O trigo é de quem plantou.'),
    say(S.hero, 'E o Bento?'),
    say(S.guide, 'Pro Bento, a gente chegou tarde.'),
    say(S.hero, 'A Lira sempre partia o último pão no meio. E me dava a metade maior.'),
    say(S.hero, 'Eu fingia que não via.'),
    say(S.guide, 'A garantia dela foi pro oeste.'),
    say(S.hero, 'A mulher de vermelho também falou do oeste. Mira.'),
    say(S.hero, 'Então eu vou pro oeste.'),
    say(S.hero, 'E você ainda não me disse por que eu voltei.'),
    say(S.guide, 'Vamos.'),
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
  return [{ who: S.guide, text: 'Ainda não. Há um Guardião pesando quem passa.' }];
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

/** Mod 395/407 — Mira, a ladra de páginas (modelo da Sandra), ajuda contra o Guardião e diz o nome ao sair (BIBLIA.md). */
export const ACT1_ALLY = Object.freeze({
  name: 'Mulher de Capa Vermelha', enter: 'Ninguém cobra quem não tem página. Olha pra ele, não pra mim.', leave: 'Mira. A gente se vê no oeste.',
  reach: 2.4, every: 2.7, small: .009, big: .02
});
/** Dano pequeno e previsível: no máximo ~1/4 da vida do Guardião numa luta de 60 s (o herói continua vencendo a luta). */
export function act1AllyDamage(maxHp, hit) { return Math.max(1, Math.round(maxHp * (hit % 3 === 0 ? ACT1_ALLY.big : ACT1_ALLY.small))); }
