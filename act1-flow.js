/**
 * Ato I "O primeiro selo" — Mod 498, história nova (docs/historia/BIBLIA.md, v3). Mesmas etapas e lugares de antes.
 * Dados e transições puras. As cenas são listas de passos do diretor (cutscenes3d.js);
 * o jogo cuida de câmera, animações, inimigos e cenários. O nome digitado entra no lugar de {nome}.
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  1 estrada/vila: 0 gritos na estrada · 1 em Eldória (perguntar ao Téo onde está VHAZRAEL)
 *  2 mata à noite: a gaiola dos prisioneiros, 1 + 2 demônios (journeyEnemyIndex 0..3)
 *  3 a chave: 0 gaiola fechada · 1 era armadilha (demônios saem do chão) · 2 a marca queima (desmaio)
 *  4 mina: 0 três demônios atacam os mineiros · 1 a chave de Téo · 2 dentro da caverna (5 demônios) · 3 o buraco dos prisioneiros
 *  5 o Guardião do Portal (e a Mira)
 *  6 porta do Bispo aberta · 7 casa de VHAZRAEL · 8 primeiro selo quebrado
 */
export const ACT1 = {
  version: 6,
  rev: 2,
  purse: 80,
  bribe: 50,
  rescueReward: 120,
  portalReward: 80,
  wardenReward: 180,
  enemyTotal: 3,
  childEnemies: 2,
  massacreEnemies: 3,
  feedingEnemies: 5,
  cellEnemies: 10,
  pathEnemies: 12,
  mountainSentries: 2,
  sentryHp: 100,
  massacreHp: 140,
  wardenHp: 300,
  vhazraelReward: 400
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

const STAT_KEYS = CONTADORES; // Mod 530: os contadores das conquistas moram em conquistas.js
const SKILL_IDS = ['magic', 'magic2', 'magic3', 'ultimate'];
// Mod 445: Quantum, as três Palavras novas e a Espada do Círculo ficavam de fora e a compra sumia ao recarregar
const ITEM_IDS = SKILL_IDS.concat(['aurora', 'vigilia', 'quantum', 'sakura', 'celeste', 'magic_plus', 'magic2_plus', 'magic3_plus', 'skill_x_rupture', 'skill_twin_portals', 'skill_judgment_dragon', 'skill_storm_eye', 'asas', 'forja1', 'forja2', 'forja3', 'forja4', 'forja5', 'forja6', 'forja7']); // Mod 474: sem 'asas' e 'worms' aqui, as asas e as vitórias nas dunas sumiam ao recarregar
import { CONTADORES } from './conquistas.js';
import { leEvolucao, pisoDeXp, leFormaFinal } from './evolucao.js';
import { leMateriais } from './materiais.js';
import { leForja } from './forja.js';
import { leEncomendas } from './encomendas.js';
import { leRaros } from './cavalos-raros.js';
import { leMaestria, gravaMaestria } from './maestria.js';
import { normalizeLoadout } from './skills3d.js';
/** Mod 188: XP, compras, espada equipada, estatísticas, conquistas e catálogo. */
export function progressionFields(raw, questStep) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const azar = {}; for (const f of ['garra', 'couro', 'cristal']) azar[f] = clampInt(r.azar && r.azar[f], 0, 9, 0);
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
  if (questStep >= 5) stats.rescues = Math.max(1, stats.rescues); // Mod 501: o resgate das crianças nunca era contado e a conquista Libertador não saía
  const antigo = r.despertar === undefined, evolucao = leEvolucao(r, questStep, clampInt(r.act1Sub, 0, 9, 0)); // Mod 501 (E2)
  // IDs de conquistas e bestiário representam registros únicos; saves antigos podem conter duplicatas.
  const list = v => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))].slice(0, 64) : []);
  return {
    xp: Math.max(antigo ? pisoDeXp(questStep) : 0, clampInt(r.xp, 0, Number.MAX_SAFE_INTEGER, 0)),
    ...evolucao, formaFinal: leFormaFinal(r.formaFinal, questStep, clampInt(r.act1Sub, 0, 9, 0)), // Mod 557
    ...gravaMaestria(leMaestria(r, questStep, owned, clampInt(r.bishopsDefeated, 0, 4, 0))), // Mod 503 (E4): pontos e caminhos das magias, poder do Bispo
    // Mod 545: peças, níveis das espadas, fusões e treino do cavalo. Os degraus da Forja antiga viram nível e saem da lista de compras.
    materiais: leMateriais(r.materiais), encomendas: leEncomendas(r.encomendas), raros: leRaros(r.raros), azar, forja: leForja(r.forja, { tem: new Set(owned), espada: r.sword }),
    loadout: Array.isArray(r.loadout) ? normalizeLoadout(r.loadout) : undefined, // Mod 501: os poderes escolhidos voltavam ao padrão ao recarregar
    owned: [...new Set(owned)].filter(id => !/^forja/.test(id)),
    sword: ['aurora', 'vigilia', 'quantum', 'sakura', 'celeste'].includes(r.sword) && owned.includes(r.sword) ? r.sword : 'prota',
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
export const BESTIARY_IDS = new Set(['captor', 'demon2', 'warden', 'vhazrael', 'vorgazhek', 'zealot', 'zarkhael', 'hollow', 'veraxion', 'ganancia', 'sentry', 'verme', 'cobrador']);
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
    // Mod 556: o dragão vem antes da Ganância. Quem estava na porta dela (29) vai para Eldória; quem já tinha matado e estava no dia seguinte continua nele.
    const lido = clampInt(raw.questStep, 0, LAST_STEP, 0), step = lido === 29 ? 30 : lido;
    if (lido === 29) raw = { ...raw, act1Sub: 0 }; else if (step === 34 && raw.finaleClaimed && !(Number(raw.act1Sub) > 0)) raw = { ...raw, act1Sub: 2 };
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
const VENDOR_ROLE = 'Comerciante';
const VENDOR_LABEL = `${VENDOR_FIRST_NAME} · ${VENDOR_ROLE}`;

/** Texto do HUD de missão para cada etapa (e sub-etapa) do Ato I. O objetivo diz o que fazer agora. */
export function questPresentation(step, sub = 0) {
  // Bad values from an old save must not display a future mission checkpoint.
  const safeSub = clampInt(sub, 0, 9, 0);
  const pages = {
    0: ['ATO I · O PRIMEIRO SELO', 'Fale com Aethraziel'],
    1: safeSub >= 1
      ? ['ATO I · ELDÓRIA', `Pergunte a ${VENDOR_FIRST_NAME}, o comerciante, onde VHAZRAEL se esconde`]
      : ['ATO I · A CAMINHO DA VILA', 'Leve a Nyra até Eldória'],
    2: ['ATO I · A GAIOLA NA MATA', 'Tire a Nyra e as outras crianças da gaiola na mata'],
    3: safeSub >= 2
      ? ['ATO I · O AMANHECER', 'A marca parou de queimar. Fale com Aethraziel']
      : safeSub >= 1
        ? ['ATO I · ERA UMA ARMADILHA', 'Derrote os demônios que levaram as crianças']
        : ['ATO I · A CHAVE', 'Abra a gaiola com a chave dos demônios'],
    4: [['ATO I · A TRILHA DA MINA', 'Suba a trilha da mina: os demônios estão atacando os mineiros'],
      ['ATO I · A ENTRADA ESCONDIDA', 'Abra a caverna da encosta com a chave de Téo'],
      ['ATO I · A MINA DO BISPO', 'Entre na caverna e ache os prisioneiros'],
      ['ATO I · OS PRISIONEIROS', 'Vá até o buraco no fundo da caverna: tem gente presa lá embaixo']][clampInt(safeSub, 0, 3, 0)],
    5: safeSub >= 1
      ? ['ATO I · O GUARDIÃO DO PORTAL', 'Suba a escadaria e derrote o Guardião que protege a porta de VHAZRAEL']
      : ['ATO I · O FUNDO DA CAVERNA', 'Os prisioneiros estão a salvo. Siga até o portal no fundo da caverna'],
    6: ['ATO I · A PORTA DO BISPO', 'Entre no portal e enfrente VHAZRAEL'],
    7: ['ATO I · O PRIMEIRO BISPO', 'Mate VHAZRAEL e quebre o primeiro selo'],
    8: ['ATO I · CONCLUÍDO', 'O primeiro selo quebrou. O próximo Bispo está em Cinzária, a oeste']
  };
  const pair = pages[step] || pages[8];
  return { title: pair[0], objective: pair[1] };
}

/** Mod 498: contador que diz ao jogador quanto falta para poder ferir a Ganância. Um Bispo morto = um selo quebrado. */
export function sealsLabel(bishopsDefeated) { return `SELOS ${clampInt(bishopsDefeated, 0, 4, 0)}/4`; }

export function combatStep(step) {
  return step === 2 || step === 3 || step === 4 || step === 5;
}

/* ---------- Falas — Mod 498 (docs/historia/BIBLIA.md, v3) ----------
 * O herói é o anjo que guardava os sete Pecados. VHAZRAEL carrega o primeiro selo e o matou no prólogo.
 * Demônio comum não conversa: ameaça em poucas palavras. Quem VHAZRAEL amaldiçoa vira ouro até ele morrer. */
export const SPEAKERS = {
  hero: 'heroi', guide: 'Aethraziel', vendor: VENDOR_LABEL, follower: 'Demônio', nyra: 'Nyra', edrik: 'Edrik',
  demon: 'Demônio da Mina', child: 'Criança', warden: 'Guardião do Portal', vhazrael: 'VHAZRAEL', victim: 'Mineiro', teo: 'Téo',
  golden: 'Homem de Ouro'
};
const S = SPEAKERS;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/** Chegada a Eldória: barracas cheias e ninguém com coragem de encostar. */
export function villageArrivalScene() {
  return [
    shot('vila-panorama', 5.5, { cam: 'crane', anchor: 'village', from: [26, 18, 34], to: [12, 6, 20], lookFrom: [0, 2, 0], lookTo: [0, 1.5, 0] },
      { with: [act('titulo', { kicker: 'GALÁXIA 1 · MUNDO DA GANÂNCIA', title: 'Eldória' }), act('som-descoberta')] }),
    shot('vila-miseria', 3.5, { cam: 'crane', anchor: 'village', from: [4, 2.8, 9.2], to: [8.4, 2.4, 7.6], lookFrom: [12.5, .3, 2.6], lookTo: [6.2, 1, 6.4] })
  ];
}

/** Sem moedas: Téo diz quanto quer, e o jogador sai sabendo o que falta. */
export function vendorRefusalScene() {
  return [
    say(S.hero, 'Você é o Téo? Preciso saber onde VHAZRAEL se esconde.'),
    say(S.vendor, 'Fala baixo! Quem fala do Bispo vira ouro.'),
    say(S.vendor, `De graça eu não me arrisco. Volta com ${ACT1.bribe} moedas.`)
  ];
}

/** Téo vende a informação: os prisioneiros são o caminho até o Bispo, e a Nyra acabou de ser levada. */
export function vendorScene() {
  return [
    say(S.hero, 'Você é o Téo? Preciso saber onde VHAZRAEL se esconde.'),
    say(S.vendor, 'Fala baixo! Quem fala do Bispo vira ouro. Isso vai te custar umas moedas.'),
    shot('saco-de-ouro', 2.6, { cam: 'two', a: 'hero', b: 'vendor', side: 1, dist: 3.4 }, { with: [act('entregar-ouro')] }),
    say(S.vendor, 'Ele se esconde embaixo da terra. A entrada eu não sei.'),
    say(S.hero, 'Quem sabe?'),
    say(S.vendor, 'Os demônios dele. Toda noite eles juntam prisioneiros numa gaiola, na mata, e depois levam pra lá.'),
    say(S.vendor, 'Hoje pegaram mais crianças. Aquela menina que chegou com você está no meio.'),
    say(S.hero, 'A Nyra? Eu acabei de trazer ela pra cá!'),
    say(S.vendor, 'Então corre. A gaiola fica na clareira, do outro lado da ponte.'),
    act('anoitecer'),
    wait(2.6)
  ];
}

/** Mata à noite: Nyra na gaiola e um demônio de guarda. */
export function forestFirstScene() {
  return [
    shot('gaiola-de-longe', 3.2, { cam: 'look', on: 'cage', off: [5, 2.6, 7], at: [0, .8, 0] }, { with: [act('choro')] }),
    say(S.nyra, 'Aqui! Tira a gente daqui! Eles vão levar a gente pra debaixo da terra!', { actor: 'cage' }),
    shot('seguidor-surge', 2.2, { cam: 'look', on: 'enemy', off: [2.2, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('surgir-seguidor')] }),
    say(S.follower, 'Carne nova.'),
    say(S.hero, 'Sai da frente.')
  ];
}

/** Mais dois demônios: já esperavam por ele. */
export function forestSecondScene() {
  return [
    shot('mais-dois', 2.4, { cam: 'look', on: 'hero', off: [-3, 2.4, -4.5], at: [0, 1, 4] }, { with: [act('surgir-dois')] }),
    say(S.follower, 'O comerciante falou a verdade. Ele veio.'),
    say(S.hero, 'O Téo me entregou…')
  ];
}

export function keyFoundScene() {
  return [say(S.hero, 'A chave da gaiola. Aguenta aí, Nyra. Já vou abrir.')];
}

/** A gaiola era isca: o chão puxa as crianças e dois demônios saem no lugar. */
export function cageScene() {
  return [
    shot('abrir-gaiola', 2.4, { cam: 'look', on: 'cage', off: [3.2, 1.8, 3.4], at: [0, .7, 0] }, { with: [act('abrir-gaiola')] }),
    say(S.nyra, 'Espera! O chão tá mexendo!', { actor: 'cage' }),
    shot('transformacao', 6.5, { cam: 'look', on: 'cage', off: [4.2, 2.2, 4.6], at: [0, .9, 0] }, { with: [act('transformar-criancas')] }),
    say(S.vhazrael, 'Eu já te matei uma vez, anjo. Como você voltou?', { actor: 'cage' }),
    say(S.hero, 'Devolve elas, VHAZRAEL!'),
    say(S.vhazrael, 'Tudo nesta terra é meu. Elas também. Matem ele de novo!', { actor: 'cage' })
  ];
}

/** O poder do Bispo faz a marca queimar e derruba o herói. De manhã, o anjo o acorda e os dois decidem o próximo passo. */
export function faintScene() {
  return [
    say(S.hero, 'Minha mão… tá queimando. Eu não consigo ficar em…'),
    shot('desmaio', 2.4, { cam: 'look', on: 'hero', off: [2.4, 1.4, 2.4], at: [0, .6, 0] }, { with: [act('desmaiar')] }),
    act('amanhecer'),
    wait(2.2),
    shot('anjo-chama', 2.2, { cam: 'look', on: 'hero', off: [0, 2.6, 1.6], at: [0, .3, 0] }, { with: [act('anjo-aparece')] }),
    say(S.guide, '{nome}… {nome}! {NOME}!'),
    shot('levantar', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.2 }, { with: [act('levantar')] }),
    say(S.hero, 'Era uma armadilha. VHAZRAEL puxou as crianças pra debaixo da terra.'),
    say(S.guide, 'Ele usou o poder dele muito perto de você. Por isso a marca queimou.'),
    say(S.hero, 'Antes de apagar eu vi uma mulher de capa vermelha. Ela matou um demônio e foi embora.'),
    say(S.guide, 'Deve ser uma caçadora. Tome cuidado com ela. O poder dela não veio de Deus.'),
    say(S.hero, 'As crianças ainda estão vivas?'),
    say(S.guide, 'Estão. Ele precisa delas vivas para trocar com a Ganância.'),
    say(S.guide, 'Há demônios na trilha da mina. Um deles pode levar você até a entrada.'),
    say(S.hero, 'Então vamos pra mina.'),
    act('anjo-parte')
  ];
}

/** Trilha da mina: os demônios atacam os mineiros e o Téo, que já não serve para nada. */
export function massacreScene() {
  return [
    shot('massacre', 2.8, { cam: 'look', on: 'massacre', off: [7, 3, 6], at: [0, 1, 0] }, { with: [act('massacre-inicio')] }),
    shot('mineiros-de-joelhos', .7, { cam: 'look', on: 'victim', off: [1.1, 1.05, 3.6], at: [-.2, .85, 0] }),
    say(S.victim, 'Socorro! Não tem mais ouro na mina! A gente já entregou tudo!', { actor: 'plano' }),
    shot('teo-no-chao', .7, { cam: 'look', on: 'teo', off: [1.3, 1.15, 2.7], at: [0, .85, 0] }),
    say(S.teo, 'Eu entreguei o anjo pra vocês! Vocês prometeram me deixar em paz!', { actor: 'plano' }),
    shot('mineiro-implora', .6, { cam: 'look', on: 'victim', off: [-1.5, .95, 2.6], at: [0, .85, 0] }),
    say(S.victim, 'Não! Por favor! Eu tenho dois filhos em casa!', { actor: 'plano' }),
    shot('correndo', 2.4, { cam: 'follow', on: 'hero', off: [0, 2.2, -4.5], at: [0, 1.2, 6] }, { with: [act('correr-ate-massacre')] }),
    shot('ataque-aos-moradores', 5, { cam: 'look', on: 'massacre', off: [2.8, 1.2, 5.6], at: [0, 1.55, 0] }, { with: [act('massacre-fim')] }),
    say(S.demon, 'Você não serve mais.'),
    say(S.hero, 'Ei! É atrás de mim que vocês estão!')
  ];
}

/** Téo confessa, entrega a chave e diz onde fica a entrada. */
export function clueScene() {
  return [
    act('teo-levanta'),
    say(S.teo, 'Você me salvou… depois do que eu fiz?', { actor: 'teo' }),
    say(S.hero, 'Você me entregou pra eles.'),
    say(S.teo, 'Eu tive medo. Quem não ajuda o Bispo vira ouro.', { actor: 'teo' }),
    say(S.hero, 'Então me ajuda agora. Onde fica a entrada?'),
    say(S.teo, 'Na caverna da encosta. Toma a chave. Os prisioneiros ficam no buraco lá do fundo.', { actor: 'teo' }),
    say(S.hero, 'Volta pra vila e avisa as famílias. Eu vou trazer todo mundo.')
  ];
}

/** Dentro da caverna: Edrik de ouro, obrigado a contar o trigo do Bispo. */
export function feedingScene() {
  return [
    shot('rastros', 2.6, { cam: 'look', on: 'hero', off: [1.4, 1.9, -2.6], at: [0, .2, 5] }),
    shot('banquete', 3, { cam: 'look', on: 'feeding', off: [1.9, 1.5, 2.6], at: [-.2, .55, 0] }, { with: [act('chegar-no-edrik')] }),
    say(S.golden, 'Trezentos e doze… trezentos e treze…', { actor: 'feeding' }),
    say(S.hero, 'Edrik? Trouxeram você pra cá?'),
    say(S.edrik, 'Ele me manda contar o trigo dele. Eu não consigo parar.', { actor: 'feeding' }),
    say(S.edrik, 'A Nyra passou por aqui, chorando. Levaram ela lá pro fundo.', { actor: 'feeding' }),
    say(S.hero, 'Eu vou buscar ela. E depois eu mato quem fez isso com você.')
  ];
}

/** O buraco dos prisioneiros: o herói se deixa capturar para chegar até eles; o anjo solta todo mundo. */
export function holeScene() {
  return [
    shot('buraco', 2.4, { cam: 'look', on: 'hole', off: [3, 4, 4], at: [0, -1, 0] }, { with: [act('anjo-aparece')] }),
    say(S.child, 'Tem alguém aí em cima? Socorro! A gente tá preso!', { actor: 'hole' }),
    say(S.guide, 'São os prisioneiros. Mas há demônios demais lá embaixo para lutar perto deles.'),
    say(S.hero, 'Então eu deixo me prenderem. Eles vão me jogar na cela, junto com as crianças.'),
    say(S.guide, 'E depois?'),
    say(S.hero, 'Você entra escondido e abre a porta. Consegue?'),
    say(S.guide, 'Consigo. Só não morra antes de eu chegar.'),
    shot('correr-buraco', 1.6, { cam: 'follow', on: 'hero', off: [0, 2.4, -4], at: [0, 0, 5] }, { with: [act('correr-ao-buraco')] }),
    shot('pular', 1.6, { cam: 'look', on: 'hole', off: [0, 7, 2], at: [0, -4, 0] }, { with: [act('pular')] }),
    act('piscar'),
    wait(2.4),
    shot('cercado', 3.4, { cam: 'orbit', on: 'hero', r: 5.2, h: 2.2, from: 0, to: 2.4 }, { with: [act('acordar-cercado')] }),
    say(S.vhazrael, 'O anjo sem asas veio sozinho. Joguem ele na cela. A Ganância vai pagar bem.', { actor: 'plano' }),
    act('desmaiar-de-novo'),
    wait(2.6),
    shot('na-jaula', 4, { cam: 'look', on: 'cell', off: [1.5, 1.7, 5.2], at: [0, 1, 0] }, { with: [act('acordar-na-jaula')] }),
    shot('nyra-na-cela', 1.2, { cam: 'look', on: 'nyra', off: [.7, 1.25, 3.3], at: [0, .85, 0] }),
    say(S.nyra, 'Ei! Sou eu, a Nyra! Eles pegaram você também?', { actor: 'plano' }),
    shot('heroi-na-cela', .5, { cam: 'look', on: 'cell', off: [-.9, 1.5, 3.7], at: [0, 1.1, 0] }),
    say(S.hero, 'Eu deixei. Vim tirar vocês daqui. Tá todo mundo aí?', { actor: 'plano' }),
    shot('nyra-responde', .6, { cam: 'look', on: 'nyra', off: [-.8, 1.15, 2.8], at: [0, .85, 0] }),
    say(S.nyra, 'Tá! Ninguém se machucou.', { actor: 'plano' }),
    shot('anjo-chega', 2, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.6 }, { with: [act('anjo-chega-jaula')] }),
    say(S.guide, 'Falem baixo. Eu vou abrir.', { actor: 'plano' }),
    shot('anjo-vigia', 2.6, { cam: 'look', on: 'cell', off: [-2.2, 1.9, 6.4], at: [0, 1.3, 1.6] }, { with: [act('anjo-vigia')] }),
    wait(.5),
    shot('anjo-liberta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 }, { with: [act('anjo-abre-jaula')] }),
    shot('sair-da-jaula', 2, { cam: 'look', on: 'hero', off: [2.6, 1.8, 3.2], at: [0, 1, 0] }, { with: [act('heroi-sai-jaula')] }),
    say(S.hero, 'Deu certo. Leva todo mundo pra vila.'),
    shot('horda', 3, { cam: 'look', on: 'muro', off: [2.4, 2.6, 10.6], at: [0, 1, 0] }, { with: [act('horda-chega')] }),
    say(S.guide, 'Eles nos viram! Eu seguro os demônios e tiro as crianças daqui.'),
    say(S.guide, 'O portal de VHAZRAEL fica no fundo da caverna. Vá e quebre o selo!'),
    say(S.hero, 'Cuida delas.', { auto: 2 }),
    shot('barreira-do-anjo', 3.6, { cam: 'look', on: 'muro', off: [4.2, 2.3, 9.6], at: [0, 1.5, 3] }, { with: [act('anjo-luta')] })
  ];
}

/** O salão diante do portal e o Guardião. */
export function wardenIntroScene() {
  return [
    shot('portal-de-longe', 3.4, { cam: 'look', on: 'hero', off: [1.2, 2.2, -3], at: [0, 2, 26] }),
    shot('guardiao', 2.4, { cam: 'look', on: 'enemy', off: [2, 1.8, 4.2], at: [0, 1.3, 0] }, { with: [act('surgir-guardiao')] }),
    say(S.warden, 'Ninguém passa.'),
    say(S.hero, 'Eu passo.')
  ];
}

export function wardenDefeatScene() {
  return [
    say(S.warden, 'Mestre… ele… passou…'),
    shot('guardiao-desfeito', 2, { cam: 'look', on: 'enemy', off: [2.6, 1.6, 3.6], at: [0, 1, 0] }, { with: [act('desfazer-guardiao')] }),
    say(S.hero, 'A marca tá queimando. VHAZRAEL está atrás dessa porta.')
  ];
}

/** VHAZRAEL: o homem mais rico de Eldória, que deixou a vila passar fome com o celeiro cheio. Não se arrepende. */
export function vhazraelIntroScene() {
  return [
    say(S.vhazrael, 'Voltou de novo para morrer?'),
    say(S.hero, 'Voltei pra buscar o selo.'),
    say(S.vhazrael, 'Eu já fui o homem mais rico de Eldória. Na grande fome, só o meu celeiro estava cheio.'),
    say(S.hero, 'E você não abriu.'),
    say(S.vhazrael, 'Não abri. Era meu. A Ganância viu isso e me ofereceu um trato: eu nunca mais perderia nada.'),
    say(S.hero, 'E o que você deu em troca?'),
    say(S.vhazrael, 'A vila inteira. Foi barato.'),
    say(S.hero, 'Hoje você perde tudo.')
  ];
}

/** VHAZRAEL cai: a memória mostra o dia do trato. Ele não pede perdão. */
export function vhazraelDefeatScene() {
  return [
    say(S.vhazrael, 'Não… eu não posso perder. Ela me prometeu!'),
    say(S.hero, 'Ela mentiu.'),
    act('memoria'),
    say(S.vhazrael, 'Eu faria tudo de novo.'),
    say(S.hero, 'Eu sei. Por isso acaba aqui.'),
    say(S.vhazrael, 'Ainda faltam três selos, anjo. Você não vai chegar no último.')
  ];
}

/** Fim do ato: primeiro selo quebrado, a vila livre do ouro e o próximo destino. */
export function afterVhazraelScene() {
  return [
    shot('volta', 2.6, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.4 }, { with: [act('anjo-aparece')] }),
    say(S.guide, 'O primeiro selo quebrou. Faltam três.'),
    say(S.hero, 'E as pessoas que viraram ouro?'),
    say(S.guide, 'Voltaram ao normal. O Edrik já está em casa com a Nyra, e o Bento abriu a banca.'),
    say(S.hero, 'E a Lira?'),
    say(S.guide, 'Está bem. Ela mandou você não morrer de novo.'),
    say(S.hero, 'Quem é o próximo?'),
    say(S.guide, 'VORGAZHEK. Ele tomou Cinzária, a cidade do vulcão, e carrega o segundo selo.'),
    say(S.hero, 'A caçadora de capa vermelha se chama Mira. Ela me ajudou contra o Guardião.'),
    say(S.guide, 'Aceite a ajuda. Mas não confie nela ainda.'),
    say(S.hero, 'Vamos pra Cinzária.'),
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
  if (next >= limit) return { questStep: 3, journeyEnemyIndex: next, status: 'O último demônio deixou cair a chave. Abra a gaiola.' };
  return { questStep: 2, journeyEnemyIndex: next, status: next === 1 ? 'Mais demônios saem da mata.' : 'Falta um.' };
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

/** Mira, a caçadora de demônios (modelo da Sandra), ajuda contra o Guardião e diz o nome ao sair (BIBLIA.md). */
export const ACT1_ALLY = Object.freeze({
  name: 'Mulher de Capa Vermelha', chama: 'Venham! Matem os dois!', enter: 'Os demônios são meus! Fica com o grandão!', cai: 'Me dá um segundo!', leave: 'Meu nome é Mira. Eu caço demônios. O Bispo é todo seu.'
});
