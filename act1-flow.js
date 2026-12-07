/**
 * MOD 398 — Ato I "O Nome Empenhado": história nova (docs/narrativa/ato-1-o-nome-empenhado-mod398.md), sem a anterior.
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
const VENDOR_ROLE = 'Penhorista';
const VENDOR_LABEL = `${VENDOR_FIRST_NAME} · ${VENDOR_ROLE}`;

/** Texto do HUD de missão para cada etapa (e sub-etapa) do Ato I — Mod 398, "O Nome Empenhado". */
export function questPresentation(step, sub = 0) {
  // Bad values from an old save must not display a future mission checkpoint.
  const safeSub = clampInt(sub, 0, 9, 0);
  const pages = {
    0: ['ATO I · O NOME EMPENHADO', 'Fale com Aethraziel'],
    1: safeSub >= 1
      ? ['ATO I · ELDÓRIA', `Procure ${VENDOR_FIRST_NAME}, o penhorista, e pergunte pela marca da sua mão`]
      : ['ATO I · O SINO DO DÍZIMO', 'Siga a estrada até Eldória'],
    2: ['ATO I · A GAIOLA DAS GARANTIAS', 'Encontre Nyra na mata antes que a lua suba'],
    3: safeSub >= 2
      ? ['ATO I · O AMANHECER', 'A marca parou de queimar. Escute Aethraziel']
      : safeSub >= 1
        ? ['ATO I · COBRANÇA EXECUTADA', 'Derrote os carcereiros que se ergueram da gaiola']
        : ['ATO I · A CHAVE DE OURO', 'Abra a gaiola com a chave dos Cobradores'],
    4: [['ATO I · A COBRANÇA GERAL', 'Suba a trilha da mina: os Cobradores estão cobrando os mineiros'],
      ['ATO I · A CHAVE DO COFRE', 'Leve a chave de Téo até a caverna da encosta'],
      ['ATO I · O COFRE DO BISPO', 'Desça pelo cofre seguindo o tilintar das moedas'],
      ['ATO I · A BOCA DO COFRE', 'Investigue a boca do cofre, no fundo']][clampInt(safeSub, 0, 3, 0)],
    5: ['ATO I · O GUARDIÃO DO PORTAL', 'Atravesse o salão vazio e derrote o Guardião do Portal'],
    6: ['ATO I · O PORTAL DO BISPO', 'Entre no portal: VHAZRAEL espera do outro lado'],
    7: ['ATO I · A CASA DE VHAZRAEL', 'Derrote VHAZRAEL, o Primeiro Bispo, e queime o livro'],
    8: ['ATO I · CONCLUÍDO', 'O livro queimou. O seu nome não estava nele']
  };
  const pair = pages[step] || pages[8];
  return { title: pair[0], objective: pair[1] };
}

export function combatStep(step) {
  return step === 2 || step === 3 || step === 4 || step === 5;
}

/* ---------- Falas — Mod 398 (docs/narrativa/ato-1-o-nome-empenhado-mod398.md): história nova, sem nada da anterior ---------- */
export const SPEAKERS = {
  hero: 'heroi', guide: 'Aethraziel', vendor: VENDOR_LABEL, follower: 'Cobrador', nyra: 'Nyra', edrik: 'Edrik',
  demon: 'Demônio da Cobrança', child: 'Criança', warden: 'Guardião do Portal', vhazrael: 'VHAZRAEL', victim: 'Mineiro', teo: 'Téo'
};
const S = SPEAKERS;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/** Chegada a Eldória: a vila inteira de luto pelo que aconteceu na estrada. */
export function villageArrivalScene() {
  return [
    shot('vila-panorama', 5.5, { cam: 'crane', anchor: 'village', from: [26, 18, 34], to: [12, 6, 20], lookFrom: [0, 2, 0], lookTo: [0, 1.5, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · MUNDO DA GANÂNCIA', title: 'Eldória' }), act('som-descoberta')] }),
    shot('vila-miseria', 3.5, { cam: 'crane', anchor: 'village', from: [4, 2.8, 9.2], to: [8.4, 2.4, 7.6], lookFrom: [12.5, .3, 2.6], lookTo: [6.2, 1, 6.4] })
  ];
}

/** Sem moedas: Téo não fala de graça. */
export function vendorRefusalScene() {
  return [
    say(S.hero, 'Preciso saber de uma marca.'),
    say(S.vendor, 'Aqui nem conselho é de graça, forasteiro. Palavra também é penhor.')
  ];
}

/** Téo, o penhorista: a marca "de primeira página", a lei da herança da dívida e a gaiola da mata. */
export function vendorScene() {
  return [
    say(S.hero, 'Preciso saber de uma marca.'),
    say(S.vendor, 'Aqui nem conselho é de graça, forasteiro. Palavra também é penhor.'),
    shot('saco-de-ouro', 2.6, { cam: 'two', a: 'hero', b: 'vendor', side: 1, dist: 3.4 }, { with: [act('entregar-ouro')] }),
    say(S.vendor, 'Mostra a mão. …Isso não é marca de saca nem de casa.'),
    say(S.vendor, 'É de primeira página. Quem tem isso não deve ouro. Deve o nome.'),
    say(S.hero, 'Quem cobra?'),
    say(S.vendor, 'VHAZRAEL. O Primeiro Bispo. O livro dele fica debaixo dos nossos pés.'),
    say(S.hero, 'O Edrik morreu na estrada hoje. A filha dele…'),
    say(S.vendor, 'Nyra. Ao pôr do sol a dívida do pai passa para ela. É a lei.'),
    say(S.hero, 'Ela tem oito anos.'),
    say(S.vendor, 'A lei não sabe contar idade. Só moeda.'),
    say(S.vendor, 'Os Cobradores levam as garantias para a gaiola da mata. Se for, vá antes da lua.'),
    say(S.hero, 'Por que está me ajudando?'),
    say(S.vendor, '…Você pagou. Agora sai da minha porta.'),
    act('anoitecer'),
    wait(2.6)
  ];
}

/** Mata à noite: Nyra na gaiola das garantias; os Cobradores sabiam que o herói viria. */
export function forestFirstScene() {
  return [
    shot('gaiola-de-longe', 3.2, { cam: 'look', on: 'cage', off: [5, 2.6, 7], at: [0, .8, 0] }, { with: [act('choro')] }),
    say(S.nyra, 'Moço? Você veio mesmo?', { actor: 'cage' }),
    shot('seguidor-surge', 2.2, { cam: 'look', on: 'enemy', off: [2.2, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('surgir-seguidor')] }),
    say(S.follower, 'O homem sem nome. O Bispo disse que você viria. Disse até o preço.'),
    say(S.follower, 'Você vale mais que esta vila inteira, sabia?'),
    say(S.hero, 'Abre a gaiola.'),
    say(S.follower, 'A chave está comigo. Vem buscar.')
  ];
}

/** Mais dois Cobradores — e a semente da traição. */
export function forestSecondScene() {
  return [
    shot('mais-dois', 2.4, { cam: 'look', on: 'hero', off: [-3, 2.4, -4.5], at: [0, 1, 4] }, { with: [act('surgir-dois')] }),
    say(S.follower, 'Quem te contou da gaiola, forasteiro?'),
    say(S.follower, 'Pergunte ao penhorista quanto ele cobrou por você.'),
    say(S.hero, '…')
  ];
}

export function keyFoundScene() {
  return [say(S.hero, 'Uma chave de ouro. Quente… igual à marca.')];
}

/** Abrir a gaiola sem pagar dispara a cobrança: as crianças afundam na terra e dois carcereiros se erguem. */
export function cageScene() {
  return [
    shot('abrir-gaiola', 2.4, { cam: 'look', on: 'cage', off: [3.2, 1.8, 3.4], at: [0, .7, 0] }, { with: [act('abrir-gaiola')] }),
    say(S.nyra, 'Não! Não abre sem pagar, ele disse que—', { actor: 'cage' }),
    shot('transformacao', 6.5, { cam: 'look', on: 'cage', off: [4.2, 2.2, 4.6], at: [0, .9, 0] }, { with: [act('transformar-criancas')] }),
    say(S.vhazrael, 'Garantia resgatada sem pagamento. Cobrança executada.', { actor: 'cage' }),
    say(S.hero, 'Devolve elas!'),
    say(S.vhazrael, 'Venha buscar, devedor. Você sabe onde fica o livro.', { actor: 'cage' })
  ];
}

/** A marca queima e derruba o herói; ao amanhecer, Aethraziel não responde à pergunta que importa. */
export function faintScene() {
  return [
    say(S.hero, 'A mão… está queimando…'),
    shot('desmaio', 2.4, { cam: 'look', on: 'hero', off: [2.4, 1.4, 2.4], at: [0, .6, 0] }, { with: [act('desmaiar')] }),
    act('amanhecer'),
    wait(2.2),
    shot('anjo-chama', 2.2, { cam: 'look', on: 'hero', off: [0, 2.6, 1.6], at: [0, .3, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, '{nome}… {nome}! {NOME}!'),
    shot('levantar', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.2 }, { with: [act('levantar')] }),
    say(S.hero, 'Ele levou as crianças para baixo da terra. Porque eu abri.'),
    say(S.guide, 'Por causa da lei dele. Não da sua mão.'),
    say(S.hero, 'A marca queimou quando ele falou. Como se eu fosse dele.'),
    say(S.guide, 'Ninguém é dele.'),
    say(S.hero, 'Você não respondeu.'),
    say(S.hero, 'Antes de apagar, vi uma mulher na beira da clareira. Capa vermelha. Ela só olhou.'),
    say(S.guide, 'Então ela também está cobrando alguém. Fique longe dela.'),
    say(S.guide, 'Os Cobradores subiram a trilha da mina ao amanhecer. Comece por quem vende respostas.'),
    act('anjo-parte')
  ];
}

/** A Cobrança Geral na trilha da mina — e Téo gritando a própria traição. */
export function massacreScene() {
  return [
    shot('massacre', 2.8, { cam: 'look', on: 'massacre', off: [7, 3, 6], at: [0, 1, 0] }, { with: [act('massacre-inicio')] }),
    say(S.victim, 'A mina não deu nada este mês! Não tem o que levar!', { actor: 'victim' }),
    say(S.teo, 'Eu paguei! Eu entreguei o forasteiro! Vocês prometeram um ano!', { actor: 'massacre' }),
    shot('correndo', 2.4, { cam: 'follow', on: 'hero', off: [0, 2.2, -4.5], at: [0, 1.2, 6] }, { with: [act('correr-ate-massacre')] }),
    shot('ataque-aos-moradores', 3.2, { cam: 'look', on: 'massacre', off: [5, 2.4, 5], at: [0, .9, 0] }, { with: [act('massacre-fim')] }),
    say(S.demon, 'Prometemos um ano. Não dissemos de quem.'),
    say(S.hero, 'Larguem ele.')
  ];
}

/** Téo, ferido, confessa e entrega a chave do cofre. */
export function clueScene() {
  return [
    say(S.teo, 'Eu disse a eles onde você ia estar. Por um ano a mais de vida.', { actor: 'hero' }),
    say(S.hero, 'E valeu?'),
    say(S.teo, '…Eles iam levar o ano de qualquer jeito. Toma. A caverna da encosta desce até o cofre.', { actor: 'hero' }),
    say(S.teo, 'As crianças estão lá. O livro também.', { actor: 'hero' })
  ];
}

/** No cofre: Penhorados contando moedas. Um deles ainda usa o lenço de Edrik. */
export function feedingScene() {
  return [
    shot('rastros', 2.6, { cam: 'look', on: 'hero', off: [1.4, 1.9, -2.6], at: [0, .2, 5] }),
    shot('banquete', 2.6, { cam: 'look', on: 'feeding', off: [6, 3, 6], at: [0, .8, 0] }),
    say(S.follower, 'Mais uma… mais uma… a conta nunca fecha…', { actor: 'feeding' }),
    say(S.hero, 'Esse lenço… Edrik?'),
    say(S.edrik, 'Nyra… já… pagou…?', { actor: 'feeding' }),
    say(S.hero, 'Ela está viva. Eu prometo que vai continuar.')
  ];
}

/** A boca do cofre: a página assinada com uma pena, o salto imprudente, a cela e a confissão de Aethraziel. */
export function holeScene() {
  return [
    shot('buraco', 2.4, { cam: 'look', on: 'hole', off: [3, 4, 4], at: [0, -1, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'Não é um buraco. É uma boca. O cofre respira por aqui.'),
    say(S.hero, 'Uma página do livro. "Passagem ao Mundo da Ganância. Preço: um nome."'),
    say(S.hero, 'Não tem assinatura. Só o desenho de uma pena.'),
    say(S.guide, '{nome}, escute—'),
    say(S.child, 'Socorro! Tem alguém aí em cima?', { actor: 'hole' }),
    shot('correr-buraco', 1.6, { cam: 'follow', on: 'hero', off: [0, 2.4, -4], at: [0, 0, 5] }, { with: [act('correr-ao-buraco')] }),
    say(S.guide, 'Espere! É isso que ele quer!', { auto: 1.8 }),
    shot('pular', 1.6, { cam: 'look', on: 'hole', off: [0, 7, 2], at: [0, -4, 0] }, { with: [act('pular')] }),
    act('piscar'),
    wait(2.4),
    shot('cercado', 3.4, { cam: 'orbit', on: 'hero', r: 5.2, h: 2.2, from: 0, to: 2.4 }, { with: [act('acordar-cercado')] }),
    say(S.vhazrael, 'Bem-vindo ao cofre, devedor. A sua conta venceu.'),
    act('desmaiar-de-novo'),
    wait(2.6),
    shot('na-jaula', 4, { cam: 'look', on: 'cell', off: [3.4, 2.2, 3.6], at: [0, 1, 0] }, { with: [act('acordar-na-jaula')] }),
    say(S.nyra, 'Moço… a gente está na cela do lado. Ele vai pesar a gente na balança.', { actor: 'cell' }),
    shot('anjo-chega', 2, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.6 }, { with: [act('anjo-chega-jaula')] }),
    say(S.guide, 'Shh.'),
    shot('anjo-vigia', 2.6, { cam: 'look', on: 'guide', off: [1.8, 1.9, 2.8], at: [0, 1.6, 0] }, { with: [act('anjo-vigia')] }),
    wait(.5),
    shot('anjo-liberta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 }, { with: [act('anjo-abre-jaula')] }),
    shot('sair-da-jaula', 2, { cam: 'look', on: 'hero', off: [2.6, 1.8, 3.2], at: [0, 1, 0] }, { with: [act('heroi-sai-jaula')] }),
    say(S.hero, 'A pena na página. Fala. Agora.'),
    say(S.guide, 'Fui eu. A Ganância só abre a porta para quem paga. Paguei com o seu nome.'),
    say(S.hero, 'Você vendeu quem eu sou.'),
    say(S.guide, 'Vendi o que você ainda pode recuperar. Era isso, ou chegar tarde para todos eles.'),
    shot('horda', 3, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [0, 1, 9] }, { with: [act('horda-chega')] }),
    say(S.guide, 'As crianças vêm comigo. VHAZRAEL é com você: o seu nome está no livro dele.'),
    say(S.hero, 'Depois disto eu não confio mais em você.'),
    say(S.guide, 'Não precisa. Só sobreviva.', { auto: 2.2 }),
    shot('barreira-do-anjo', 1.6, { cam: 'look', on: 'hero', off: [-2.2, 2.8, -3.4], at: [7, 1.5, 0] }, { with: [act('anjo-luta')] })
  ];
}

/** O salão diante do portal e o Guardião que pesa os devedores. */
export function wardenIntroScene() {
  return [
    shot('portal-de-longe', 3.4, { cam: 'look', on: 'hero', off: [1.2, 2.2, -3], at: [0, 2, 26] }),
    shot('guardiao', 2.4, { cam: 'look', on: 'enemy', off: [2, 1.8, 4.2], at: [0, 1.3, 0] }, { with: [act('surgir-guardiao')] }),
    say(S.warden, 'O devedor sem nome. O Bispo mandou pesar você antes da porta.'),
    say(S.hero, 'Então pese.')
  ];
}

/** Ao cair, o Guardião revela que o próprio Bispo deve — e que a mulher de vermelho não cabe no livro. */
export function wardenDefeatScene() {
  return [
    say(S.warden, 'Você não entende… o Bispo também deve.'),
    say(S.hero, 'Deve a quem?'),
    say(S.warden, 'À Ganância. Trezentos anos de juros. Ele cobra a vila para pagar a própria conta.'),
    say(S.warden, 'E aquela mulher… ninguém consegue escrever o nome dela. Ela queimou a própria página.'),
    shot('guardiao-desfeito', 2, { cam: 'look', on: 'enemy', off: [2.6, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('desfazer-guardiao')] }),
    say(S.hero, 'Então eu fecho essa conta.')
  ];
}

/** Na casa de VHAZRAEL: um vilão que acredita ter salvado Eldória. */
export function vhazraelIntroScene() {
  return [
    say(S.vhazrael, 'O homem que Aethraziel empenhou. Chegou na data certa.'),
    say(S.hero, 'Vim buscar as crianças e o meu nome.'),
    say(S.vhazrael, 'Há trezentos anos Eldória comia raiz e enterrava filhos. Eu assinei por eles.'),
    say(S.vhazrael, 'Dei trezentas colheitas. Toda bondade tem juros, devedor. Alguém precisa pagá-los.'),
    say(S.hero, 'Então pague você.'),
    say(S.vhazrael, 'Eu pago. Com vocês.')
  ];
}

/** VHAZRAEL caindo: o nome nunca esteve com ele. */
export function vhazraelDefeatScene() {
  return [
    say(S.vhazrael, 'A conta não fecha comigo… sobe… sempre sobe…'),
    say(S.vhazrael, 'O seu nome nunca esteve aqui. Eu o repassei… a Ela.')
  ];
}

/** De volta: contratos queimados, as crianças em casa, os Penhorados que não voltam, e o nome com a própria Ganância. */
export function afterVhazraelScene() {
  return [
    shot('volta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'As crianças estão em casa. Todas. Nyra perguntou por você.'),
    say(S.hero, 'E o Edrik?'),
    say(S.guide, 'Quem virou Penhorado não volta. O livro só apaga a dívida dos vivos.'),
    say(S.hero, 'O livro queimou. E a minha marca continua aqui.'),
    say(S.guide, 'Porque o seu nome não estava com ele. Foi repassado para cima. Para a própria Ganância.'),
    say(S.hero, 'Então eu vou buscá-lo.'),
    say(S.hero, 'E a mulher da floresta? A que queimou a própria página?'),
    say(S.guide, 'Ela já foi embora. Mas quem queima a própria página sempre volta para ver o fogo.'),
    say(S.guide, 'Eu vou com você. Se você deixar.'),
    say(S.hero, '…Vamos. Mas da próxima vez, me pergunta antes de vender alguma coisa minha.'),
    say(S.guide, 'Combinado.'),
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

/** Mod 395 — a Pessoa Misteriosa (Sandra; o nome só é dito no Ato VI) ajuda contra o Guardião do Portal. */
export const ACT1_ALLY = Object.freeze({
  name: 'Pessoa Misteriosa', enter: 'Ele não cobra quem já queimou a própria página. Olhe pra ele, não pra mim.', leave: 'Meu nome? Eu também não tenho mais um.',
  reach: 2.4, every: 2.7, small: .009, big: .02
});
/** Dano pequeno e previsível: no máximo ~1/4 da vida do Guardião numa luta de 60 s (o herói continua vencendo a luta). */
export function act1AllyDamage(maxHp, hit) { return Math.max(1, Math.round(maxHp * (hit % 3 === 0 ? ACT1_ALLY.big : ACT1_ALLY.small))); }
