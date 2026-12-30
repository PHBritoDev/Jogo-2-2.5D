/**
 * MOD 188 — Progressão da Galáxia 1 no mundo 3D (regras puras; testes em progression3d.test.mjs).
 * Nível/XP, Loja Central (setores, requisitos de ato + nível + ouro), conquistas e catálogo de inimigos.
 * O ouro sozinho nunca libera um item: cada oferta declara etapa da campanha e nível mínimos.
 */
import { teto, DESPERTAR } from './evolucao.js';
import { COMUM, FORTE, daEtapa, DEGRAUS, num } from './moedas3d.js';
/** Mod 501 (E2): 25 níveis, com limite por Despertar (evolucao.js). Nenhum XP já ganho vale menos do que valia com 15 níveis. */
export const LEVELS = [0, 60, 150, 280, 450, 680, 980, 1350, 1800, 2250, 2700, 3200, 3700, 4000, 4350, 4700, 5050, 5500, 6000, 6600, 7250, 7950, 8650, 9300, 10000];
export const XP_REWARDS = { captor: 22, demon2: 40, sentry: 32, warden: 70, rescue: 50, ruin: 15, revanche: 300, vhazrael: 160, zealot: 45, hollow: 55 };

/** Mod 445 (N5) — recompensa por inimigo vencido na jornada. beast = registro do Arquivo (null: gente comum não entra nele).
    Antes, Demônio 3, Demônio 4, os mini-chefes e o líder da torre pagavam como um Seguidor (22 XP, 4 moedas). */
export const KILL_REWARDS = Object.freeze({
  captor: { beast: 'captor', xp: XP_REWARDS.captor, gold: COMUM },
  bandit1: { beast: null, xp: 18, gold: COMUM }, bandit4: { beast: null, xp: 30, gold: COMUM },
  demon2: { beast: 'demon2', xp: XP_REWARDS.demon2, gold: FORTE },
  demon3: { beast: 'zealot', xp: XP_REWARDS.zealot, gold: FORTE },
  demon4: { beast: 'hollow', xp: XP_REWARDS.hollow, gold: FORTE },
  sentry: { beast: 'sentry', xp: XP_REWARDS.sentry, gold: FORTE },
  warden: { beast: 'warden', xp: XP_REWARDS.warden, gold: 0 }, // as 180 moedas dele saem na cena da queda
  miniboss2: { beast: 'demon2', xp: 100, gold: 500 },
  miniboss3: { beast: 'zealot', xp: 130, gold: 900 },
  miniboss4: { beast: 'hollow', xp: 160, gold: 1300 },
  leader4: { beast: 'hollow', xp: 200, gold: 1600 },
  // Mod 472 (N7): as lutas do Coliseu pagam bolsa; sem ela a Espada do Sol era prêmio que ninguém tinha como comprar
  evo1: { beast: null, xp: 150, gold: 1300 }, evo2: { beast: null, xp: 150, gold: 1300 }, evo3: { beast: null, xp: 150, gold: 1300 },
  elite1: { beast: null, xp: 220, gold: 1900 }, elite2: { beast: null, xp: 220, gold: 1900 }, elite4: { beast: null, xp: 220, gold: 1900 },
  sombra: { beast: null, xp: 500, gold: 4200 },
  zealot: { beast: 'zealot', xp: XP_REWARDS.zealot, gold: FORTE }, hollow: { beast: 'hollow', xp: XP_REWARDS.hollow, gold: FORTE }
});
/** Mod 502: comum e forte pagam pelo ato da etapa; mini-chefe e lutador do Coliseu têm preço próprio. */
export const killReward = (profile, etapa = 0) => { const r = KILL_REWARDS[profile] || KILL_REWARDS.captor; return typeof r.gold === 'number' ? r : { ...r, gold: daEtapa(r.gold, etapa) }; };

function safeXp(xp) {
  const value = Number(xp);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}
/** Nível de verdade: o que o XP paga, até o limite do Despertar. Sem o segundo número, é o nível do XP puro. */
export function levelFromXp(xp, despertar = 7) {
  const value = safeXp(xp);
  let lvl = 1;
  for (let i = 1; i < LEVELS.length; i++) if (value >= LEVELS[i]) lvl = i + 1;
  return Math.min(lvl, teto(despertar));
}
export function levelProgress(xp, despertar = 7) {
  const value = safeXp(xp);
  const lvl = levelFromXp(value, despertar), preso = lvl === teto(despertar) && lvl < LEVELS.length;
  if (preso) return { level: lvl, into: 0, need: 0, max: true, preso };
  const cur = LEVELS[lvl - 1], next = LEVELS[lvl];
  return { level: lvl, into: next === undefined ? 0 : value - cur, need: next === undefined ? 0 : next - cur, max: next === undefined };
}
/** Bônus por nível: vida e mana máximas crescem pouco, para o combate não ficar trivial. */
/** Mod 320 — vida máxima do herói ×5 (pedido do criador para a luta longa com o VHAZRAEL). Só a vida máxima/base:
    corações, dano recebido e cura proporcional não mudam; a vida atual não é salva (recarrega cheia). */
export const HERO_HP_MULT = 5;
export function statsForLevel(level, despertar = 0) {
  // Saves corrompidos não devem gerar HP, mana ou dano NaN/Infinity.
  const raw = Number(level);
  const safeLevel = Number.isFinite(raw) && raw >= 1
    ? Math.min(LEVELS.length, Math.floor(raw)) : 1;
  const d = Math.max(0, Math.min(7, Math.floor(Number(despertar)) || 0));
  return { maxHP: Math.round((100 + (safeLevel - 1) * 10) * HERO_HP_MULT * DESPERTAR.vida ** d / 10) * 10, maxMana: 100 + (safeLevel - 1) * 6, damageBonus: Math.round(((1 + (safeLevel - 1) * .04) * DESPERTAR.dano ** d - 1) * 1e4) / 1e4 };
}

/** Etapas da campanha usadas como requisito (questStep do Ato I). */
export const STEP_NAMES = {
  4: 'libertar as crianças das gaiolas', 5: 'vencer as sentinelas da subida', 6: 'derrotar o guarda da passagem', 8: 'vencer VHAZRAEL, o Primeiro Bispo'
};

export const SHOP_SECTORS = [
  { id: 'escrituras', name: 'Câmara das Escrituras', blurb: 'Poderes novos, liberados conforme você avança na história.' },
  { id: 'arsenal', name: 'Arsenal das Lâminas', blurb: 'Cada espada tem um peso, um alcance e um jeito de lutar.' },
  { id: 'conquistas', name: 'Salão das Conquistas', blurb: 'Cumpra os desafios e pegue a recompensa.' },
  { id: 'arquivo', name: 'Arquivo dos Inimigos', blurb: 'O que você já enfrentou e o que ainda falta encontrar.' },
  { id: 'fragmentos', name: 'Câmara dos Fragmentos', blurb: 'Selada até a Galáxia 4.', lockedUntilGalaxy: 4 }
];

const FORJA_ONDE = ['libertar as crianças das gaiolas', 'entrar no vulcão de Cinzária (Ato II)', 'preparar a estalagem (Ato III)', 'entrar na Torre (Ato IV)', 'pegar as asas no Coliseu (Ato V)', 'entrar na casa da Ganância (Ato VI)', 'derrubar o Gaspar no prado (Ato VII)'];
export const SHOP_ITEMS = [
  { id: 'magic', sector: 'escrituras', kind: 'skill', name: 'Cerco das Cinco Lâminas Celestiais', cost: 200, level: 2, step: 4,
    desc: 'Um toque: cinco espadas descem em volta do inimigo, partem todas juntas e o lugar explode. 24 de mana; 8 s de recarga.' },
  { id: 'magic2', sector: 'escrituras', kind: 'skill', name: 'Chuva de Estrelas Celestiais', cost: 350, level: 3, step: 5,
    desc: 'Lance luz ao céu para abrir um círculo e chover 90 estrelas em ondas durante 10 s. 42 de mana; recarga de 10 s.' },
  { id: 'magic3', sector: 'escrituras', kind: 'skill', name: 'Tornado da Fênix Celestial', cost: 700, level: 4, step: 8,
    desc: 'O tornado prende o inimigo por 3 s e explode. Depois uma fênix cai em cima dele e o deixa queimando por 3 s. 45 de mana; 12 s de recarga.' },
  { id: 'ultimate', sector: 'escrituras', kind: 'skill', name: 'Julgamento Divino — Colapso da Luz Eterna', cost: 2400, level: 6, step: 11,
    desc: 'O golpe mais forte: um buraco negro cai no alvo e a onda pega quem estiver perto. 80 de mana, 30 s de recarga.', stepText: 'ouvir a família Arruda no Ato II — A Dívida dos Vivos' },
  { id: 'magic_plus', sector: 'escrituras', kind: 'upgrade', name: 'Cerco Celestial II', cost: 1400, level: 7, step: 16, stepText: 'chegar a Invernália (Ato III)',
    desc: 'Aprimora o dano de cada lâmina de 14 para 16. Requer Cerco das Cinco Lâminas Celestiais.', requires: 'magic' },
  { id: 'magic2_plus', sector: 'escrituras', kind: 'upgrade', name: 'Chuva de Estrelas II', cost: 1800, level: 8, step: 16, stepText: 'chegar a Invernália (Ato III)',
    desc: 'Aumenta o dano de cada estrela de 4 para 5. Requer Chuva de Estrelas Celestiais.', requires: 'magic2' },
  { id: 'magic3_plus', sector: 'escrituras', kind: 'upgrade', name: 'Espada do Círculo', cost: 4500, level: 9, step: 21, stepText: 'chegar à Torre (Ato IV)',
    desc: 'Aprimora a Fênix: quando ela cai, uma espada gigante sobe do chão no mesmo lugar e tira mais 60 de vida. Requer Tornado da Fênix Celestial.', requires: 'magic3' },
  // MOD 233 — Palavras novas: compráveis e equipáveis em qualquer um dos três espaços normais (Inventário → PALAVRAS).
  { id: 'skill_x_rupture', sector: 'escrituras', kind: 'skill', name: 'Ruptura em X', cost: 550, level: 4, step: 8,
    desc: 'Dois cortes vermelhos em X que vão reto até o alvo e acertam duas vezes. 26 de mana; 6,5 s de recarga.' },
  { id: 'skill_twin_portals', sector: 'escrituras', kind: 'skill', name: 'Portais da Perseguição', cost: 1500, level: 6, step: 12, stepText: 'entrar no vulcão de Cinzária (Ato II)',
    desc: 'Dois portais disparam em linha reta, seguram o inimigo e explodem juntos. 40 de mana; 11 s de recarga.' },
  { id: 'skill_judgment_dragon', sector: 'escrituras', kind: 'skill', name: 'Dragão do Julgamento', cost: 2600, level: 7, step: 16, stepText: 'chegar a Invernália (Ato III)',
    desc: 'Um dragão de fogo dourado avança, engole o alvo e explode. 55 de mana; 18 s de recarga.' },
  // Mod 468 — a Palavra que junta inimigos; nasce do ciclone da torre, que o herói vê no Ato IV
  { id: 'skill_storm_eye', sector: 'escrituras', kind: 'skill', name: 'Olho da Tempestade', cost: 5500, level: 9, step: 23, stepText: 'ouvir Tomé na serra (Ato IV)',
    desc: 'Um ciclone nasce no alvo, puxa quem estiver em volta, aperta e chama um raio no centro. Fere todos que estão dentro; chefes não são arrastados. 42 de mana; 14 s de recarga.' },
  { id: 'aurora', sector: 'arsenal', kind: 'sword', name: 'Dívida de Sangue', cost: 300, level: 3, step: 4,
    desc: 'Espada pesada, com uma caveira na guarda. Golpes lentos e largos que deixam fogo no caminho. +20% de dano. Rito Quatro Dívidas: quatro cortes de fogo que vão longe.' },
  { id: 'vigilia', sector: 'arsenal', kind: 'sword', name: 'Asa da Noite', cost: 2000, level: 7, step: 16, stepText: 'chegar a Invernália (Ato III)',
    desc: 'A guarda tem forma de asa de morcego. É a mais rápida: acerta muitas vezes em pouco tempo. +44% de dano. Rito Noite de Caça: um giro que corta tudo em volta.' },
  // MOD 233 — Presa do Dragão (id 'quantum', para o salvamento antigo continuar valendo): à venda somente a partir da METADE do Ato III (etapa 17, a armadilha de Invernália, depois da
  // cidade e da estalagem). O ouro e o nível sozinhos nunca liberam a compra.
  { id: 'quantum', sector: 'arsenal', kind: 'sword', name: 'Presa do Dragão', cost: 3200, level: 8, step: 17, stepText: 'preparar a estalagem (Ato III)',
    desc: 'Lâmina curva com escamas de dragão. O corte fica aberto e fere o alvo outra vez, logo depois. +60% de dano. Rito Dragões Gêmeos: dois dragões de aço sobem em volta do inimigo.' },
  // MOD 208 — a relíquia do torneio do coliseu (Ato V): aparece na loja depois das cinco lutas.
  { id: 'celeste', sector: 'arsenal', kind: 'sword', name: 'Espada do Sol', cost: 12000, level: 6, step: 27, stepText: 'vencer as cinco lutas do Coliseu (Ato V)', unlock: 'celeste',
    desc: 'Veio da arena do Coliseu. É a mais forte: +92% de dano e o maior alcance, com golpes que pedem calma. Rito Coroa do Meio-Dia: o sol desce em cima do alvo.' },
  // Mod 502 (E3) — a Forja: um degrau por ato, vale para todas as espadas
  ...DEGRAUS.map((f, i) => ({ id: f.id, sector: 'arsenal', kind: 'forja', name: 'Forja da Espada ' + (i + 1), cost: f.custo, level: f.nivel, step: f.etapa, stepText: FORJA_ONDE[i], ...(i ? { requires: DEGRAUS[i - 1].id } : {}),
    desc: 'A lâmina volta para o fogo e sai mais forte. +3% de dano em todas as suas espadas, somando com os degraus que você já fez.' }))
];

export const SWORDS = {
  prota: { id: 'prota', name: 'Espada do Chamado', damage: 25, reach: 2.0, trail: 0xffe2a0 },
  aurora: { id: 'aurora', name: 'Dívida de Sangue', damage: 30, reach: 2.25, trail: 0xff6a2a },
  vigilia: { id: 'vigilia', name: 'Asa da Noite', damage: 36, reach: 2.4, trail: 0xff3048 },
  quantum: { id: 'quantum', name: 'Presa do Dragão', damage: 40, reach: 2.5, trail: 0xffffff },
  celeste: { id: 'celeste', name: 'Espada do Sol', damage: 48, reach: 2.6, trail: 0xffd25a }
};

/** Requisito de compra com motivo legível. owned: Set de ids. */
export function shopStatus(item, { questStep = 0, level = 1, coins = 0, owned = new Set() } = {}) {
  if (item.disabled) return { state: 'locked', reason: 'Em desenvolvimento.' };
  if (owned.has(item.id)) return { state: 'owned', reason: 'Já é seu.' };
  // Comparações com NaN são falsas; saves corrompidos não podem pular requisitos.
  const stepValue = Number(questStep);
  const levelValue = Number(level);
  if (!Number.isFinite(stepValue) || stepValue < 0 || !Number.isFinite(levelValue) || levelValue < 1)
    return { state: 'locked', reason: 'Progresso inválido; recarregue o jogo.' };
  if (stepValue < item.step) {
    const what = item.stepText || STEP_NAMES[item.step] || 'avançar na campanha';
    return { state: 'locked', reason: 'Disponível após ' + what + '.' };
  }
  if (item.requires && !owned.has(item.requires)) return { state: 'locked', reason: 'Requer ' + (SHOP_ITEMS.find(i => i.id === item.requires) || {}).name + '.' };
  if (levelValue < item.level) return { state: 'level', reason: 'Requer nível ' + item.level + '.' };
  // NaN ignora comparações (<), liberando compra e propagando NaN ao save.
  if (typeof coins !== 'number' || !Number.isFinite(coins) || coins < 0)
    return { state: 'gold', reason: 'Saldo de moedas inválido.' };
  if (coins < item.cost) return { state: 'gold', reason: 'Faltam ' + num(item.cost - coins) + ' moedas.' };
  return { state: 'buyable', reason: '' };
}

export function buyItem(item, ctx) {
  const st = shopStatus(item, ctx);
  if (st.state !== 'buyable') return { ok: false, reason: st.reason };
  return { ok: true, coins: ctx.coins - item.cost };
}

export const ACHIEVEMENTS = [
  { id: 'primeiro-golpe', name: 'Primeira Luz', desc: 'Derrote o primeiro captor.', reward: 60, goal: 1, stat: 'kills' },
  { id: 'libertador', name: 'Libertador', desc: 'Liberte as crianças das gaiolas.', reward: 100, goal: 1, stat: 'rescues' },
  { id: 'defesa-perfeita', name: 'Escudo da Fé', desc: 'Faça uma Defesa Perfeita.', reward: 80, goal: 1, stat: 'perfectBlocks' },
  { id: 'intocavel', name: 'Intocável', desc: 'Vença um combate sem ser atingido.', reward: 120, goal: 1, stat: 'flawless' },
  { id: 'explorador', name: 'Explorador', desc: 'Descubra 5 locais da floresta.', reward: 100, goal: 5, stat: 'places' },
  { id: 'ruina', name: 'O Que Foi Esquecido', desc: 'Encontre a ruína escondida.', reward: 60, goal: 1, stat: 'ruins' },
  { id: 'cacador', name: 'Mão Firme', desc: 'Derrote 6 servos da Ganância.', reward: 150, goal: 6, stat: 'kills' },
  { id: 'purificacao', name: 'Primeiro Selo', desc: 'Vença VHAZRAEL, o Primeiro Bispo.', reward: 250, goal: 1, stat: 'bishops' },
  { id: 'dunas', name: 'Senhor das Dunas', desc: 'Vença três lutas contra os Monstros de Areia.', reward: 6000, goal: 3, stat: 'worms' }
];

export function achievementState(a, stats = {}, claimed = new Set()) {
  const raw = Number(stats[a.stat]);
  // Um contador infinito/corrompido não pode concluir a conquista automaticamente.
  const value = Math.min(a.goal, Math.max(0, Number.isFinite(raw) ? Math.floor(raw) : 0));
  return { value, done: value >= a.goal, claimed: claimed.has(a.id) };
}

/** Catálogo por ato. Silhueta até a primeira vitória; descoberta rende um bônus único. */
export const BESTIARY = [
  { id: 'captor', act: 1, name: 'Seguidor da Ganância', cls: 'Servo', img: 'Enemy1-ui.webp', discoveryReward: 30,
    lore: 'Já foi uma pessoa. Fez um trato com a Ganância e virou isto. Ataca com garras e recua quando está ferido.' },
  { id: 'demon2', act: 1, name: 'Demônio da Ganância', cls: 'Servo', img: 'Demonio2-ui.webp', discoveryReward: 40,
    lore: 'Anda em bando pelas trilhas e leva gente para o Bispo. Ataca em grupo.' },
  { id: 'warden', act: 1, name: 'Guardião do Portal', cls: 'Mini-chefe', img: 'Enemy1-ui.webp', discoveryReward: 60,
    lore: 'Guarda a entrada de VHAZRAEL, no alto da escadaria da caverna. É lento e forte, com golpes largos.' },
  { id: 'vhazrael', act: 1, name: 'VHAZRAEL', cls: 'Primeiro Bispo · O Ceifador dos Condenados', img: 'Vhazrael-vs.webp', discoveryReward: 100,
    lore: 'O Ceifador dos Condenados. Era o homem mais rico de Eldória. Na grande fome, deixou a vila morrer com o celeiro cheio. Trocou todo mundo para nunca mais perder nada.' },
  { id: 'vorgazhek', act: 2, name: 'VORGAZHEK', cls: 'Segundo Bispo', img: 'Vorgazhek-vs.webp', discoveryReward: 250,
    lore: 'O Arauto das Almas Endividadas. Comandava o exército de Cinzária. Perdeu uma guerra, fugiu e pediu à Ganância uma força que ninguém vencesse. Cada pessoa jogada no fogo o deixa mais forte.' },
  { id: 'zealot', act: 3, name: 'Zelote do Altar', cls: 'Servo', img: 'Demonio3-ui.webp', discoveryReward: 120,
    lore: 'Soldado do ZAR\'KHAEL. Desce do castelo de noite para levar quem sobrou na vila.' },
  { id: 'zarkhael', act: 3, name: "ZAR'KHAEL", cls: 'Terceiro Bispo', img: 'Zarkhael-vs.webp', discoveryReward: 350,
    lore: 'O carrasco do rei de Invernália. Com medo de morrer, pediu à Ganância para viver para sempre. Quem ele toca congela, e os anos da pessoa ficam com ele.' },
  { id: 'hollow', act: 4, name: 'Servo sem Eco', cls: 'Servo', img: 'Enemy4-ui.webp', discoveryReward: 180,
    lore: 'Assinou um contrato para guardar a torre do juiz. Já não lembra o próprio nome.' },
  { id: 'veraxion', act: 4, name: 'VÉRAXION', cls: 'Quarto Bispo', img: 'Veraxion-vs.webp', discoveryReward: 500,
    lore: 'O juiz que vendia sentença. Pediu à Ganância que toda palavra dele valesse, e na torre dele tudo o que ele fala vira lei.' },
  { id: 'ganancia', act: 5, name: 'GANÂNCIA', cls: 'Pecado Capital', img: 'Ganancia-vs.webp', discoveryReward: 4000,
    lore: 'Não precisava mentir. Bastava que alguém desejasse um pouco mais. Luta em três formas.' },
  { id: 'verme', act: 6, name: 'Monstro de Areia', cls: 'Fera do deserto', img: 'MonstroDeAreia-ui.webp', discoveryReward: 1500,
    lore: 'Vive debaixo das dunas e caça pelo barulho dos passos. Quando erra o bote, fica preso na areia.' }
];

export function bestiaryEntry(entry, defeated = new Set()) {
  const known = defeated.has(entry.id);
  return known ? { ...entry, known: true } : { id: entry.id, act: entry.act, known: false, name: '???', cls: 'Desconhecido', img: entry.img, lore: 'Derrote-o para registrar.' };
}
