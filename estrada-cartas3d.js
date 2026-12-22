/**
 * Mod 417 — Ato IV · A ESTRADA DAS CARTAS (BIBLIA.md v2, Ato IV "A Carta"; plano de mapa aprovado em 10/12/2026).
 *
 * Antes a torre de VÉRAXION ficava a 200 m da vila de Eldória: não havia jornada. Agora ela fica no fim de uma estrada de
 * correio abandonada de ~1,7 km, que sai ao sul de Invernália, corta a serra por uma garganta e desce um vale longo até a
 * torre. A torre é vista desde o primeiro passo (marco no horizonte, como os triângulos de Breath of the Wild: o olho vai
 * para o pico, o relevo esconde e revela) e cada trecho da estrada conta um pedaço do tema do ato — cartas que não chegam.
 *
 * Referências pesquisadas (não genéricas):
 *  - Dead Letter Office (EUA, 1825): cartas sem destino eram abertas só para achar valores ou o dono; as que ninguém
 *    reclamava eram queimadas; fotos de soldados nunca entregues viraram um memorial informal.
 *    → a torre "guarda" as cartas; salteadores abrem as malas atrás do dinheiro dentro delas; memorial de pedras.
 *  - Correio colonial no Brasil: condutores levavam malotes de cabeça de comarca em comarca e trocavam animais em postos de
 *    muda. → o Posto da Muda, com o livro de malas despachadas e a ferradura de cada estafeta pregada na garganta.
 *  - Kaze no denwa (Ōtsuchi, Japão, 2010–11): cabine sem linha onde enlutados falam com quem morreu, com um caderno ao
 *    lado. → a Caixa do Vento: caixa de correio sem endereço, com um caderno, oposta à torre (aqui a carta é feita para
 *    não chegar a ninguém; na torre, ela é impedida de chegar).
 *  - Regra 6/7 da Bíblia: algo a cada 1–3 min de caminhada, tipos variados, e NPC com desejo pequeno e concreto
 *    (Celeste quer só saber se o Joaquim escreveu).
 *
 * Este arquivo: dados + relevo (puro, testado em node) + construtor das malhas (recebe THREE). Todo procedural e leve.
 */
import { TOWER } from './tower3d.js';
import { vestirMontanha } from './montanha-viva3d.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash2 = (x, z, s = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x, z, s = 0) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, s), b = hash2(ix + 1, iz, s), c = hash2(ix, iz + 1, s), d = hash2(ix + 1, iz + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, oct = 4, s = 0) { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < oct; i++) { t += vnoise(x * f, z * f, s + i * 17) * a; n += a; a *= .5; f *= 2.03; } return t / n; }
const ridge = (x, z, s) => { const n = 1 - Math.abs(fbm(x, z, 4, s) * 2 - 1); return n * n; };

/* ===================== A ESTRADA ===================== */
/** Eixo da estrada (x, z, cota do chão). 0 = bifurcação ao sul de Invernália; 17 = praça da torre. */
const AUTHORED = [
  [340, -70, 26], [322, -10, 24], [310, 60, 27], [326, 130, 36], [350, 205, 46], [330, 282, 55],
  [270, 350, 63], [180, 410, 72], [82, 452, 82], [-30, 500, 74], [-150, 548, 64], [-280, 600, 55],
  [-400, 652, 50], [-520, 700, 56], [-622, 752, 66], [-722, 808, 78], [-800, 858, 86], [-866, 912, 90]
];
export const CARTAS_ROUTE = Object.freeze(AUTHORED.map(([x, z, y]) => Object.freeze({ x, z, y })));
export const CARTAS_LENGTHS = (() => { const L = [0]; for (let i = 1; i < CARTAS_ROUTE.length; i++) L.push(L[i - 1] + Math.hypot(CARTAS_ROUTE[i].x - CARTAS_ROUTE[i - 1].x, CARTAS_ROUTE[i].z - CARTAS_ROUTE[i - 1].z)); return Object.freeze(L); })();
export const CARTAS_TOTAL = CARTAS_LENGTHS[CARTAS_LENGTHS.length - 1];
const SEG = CARTAS_ROUTE.slice(1).map((b, k) => { const a = CARTAS_ROUTE[k], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; return { a, b, dx, dz, L2, L: Math.sqrt(L2), s0: CARTAS_LENGTHS[k] }; });

/** Largura (meia) do vale em cada trecho: praças largas, garganta estreita. */
export const CARTAS_SITES = Object.freeze([
  { id: 'bifurcacao', i: 0, w: 95, span: 170 }, { id: 'garganta', i: 3, w: 11, span: 55 }, { id: 'posto', i: 5, w: 40, span: 70 },
  { id: 'mirante', i: 8, w: 34, span: 60 }, { id: 'arvore', i: 10, w: 28, span: 50 }, { id: 'espera', i: 12, w: 30, span: 50 },
  { id: 'caixa', i: 14, w: 30, span: 50 }, { id: 'memorial', i: 16, w: 26, span: 40 }, { id: 'praca', i: 17, w: 48, span: 70 }
].map(o => Object.freeze({ ...o, s: CARTAS_LENGTHS[o.i] })));
const BASE_HW = 20, OUTER = 210;
/** Caixa jogável de Eldória (Ato I e arredores): o relevo de lá fica intocado pela estrada. */
const ELDORIA = Object.freeze({ x0: -215, x1: 215, z0: -290, z1: 235 });
/** Mod 461: a garganta por onde a estrada de Teren chega ao prado. A serra das Cartas fechava o fim dela com um paredão de 80 m. */
const TEREN = Object.freeze({ x0: -30, x1: 150, z0: 200, z1: 300 });
const foraDe = (c, x, z) => Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1));
export function halfWidth(s) {
  let hw = BASE_HW, lo = BASE_HW;
  for (const o of CARTAS_SITES) { const k0 = Math.max(0, 1 - Math.abs(s - o.s) / o.span), k = k0 * k0 * (3 - 2 * k0), v = BASE_HW + (o.w - BASE_HW) * k; if (o.w > BASE_HW) hw = Math.max(hw, v); else lo = Math.min(lo, v); }
  return lo < BASE_HW ? Math.min(hw, lo) : hw;
}
/** Cota do chão da estrada no comprimento s (patamares suaves em cada nó). */
export function floorAt(s) {
  if (s <= 0) return CARTAS_ROUTE[0].y; if (s >= CARTAS_TOTAL) return CARTAS_ROUTE[CARTAS_ROUTE.length - 1].y;
  let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1), u = t * t * (3 - 2 * t); return g.a.y + (g.b.y - g.a.y) * u;
}
/** Ponto do eixo no comprimento s, com a direção da estrada (dx, dz unitários). */
export function pointAt(s, off = 0) {
  s = clamp(s, 0, CARTAS_TOTAL); let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1), dx = g.dx / g.L, dz = g.dz / g.L;
  return { x: g.a.x + g.dx * t - dz * off, z: g.a.z + g.dz * t + dx * off, y: floorAt(s), dx, dz, yaw: Math.atan2(dx, dz) };
}
const BOX = { x0: -1130, x1: 690, z0: -400, z1: 1180 };
/** Projeção no eixo: d = distância, s = comprimento, hw = meia largura, ws = entrada (0 perto de Invernália), W = peso. */
/* Grade grossa de rejeição: o relevo do jogo inteiro (Eldória incluída, que fica dentro da caixa) chama cartasQuery a cada
   consulta de altura/colisão. Célula sem nenhum trecho a menos de (meia-largura máxima + OUTER) devolve null sem varrer
   os 17 segmentos. */
const GRID_C = 40, GNX = Math.ceil((BOX.x1 - BOX.x0) / GRID_C), GNZ = Math.ceil((BOX.z1 - BOX.z0) / GRID_C);
const NEAR_GRID = (() => { const half = GRID_C * .7072, g = new Uint8Array(GNX * GNZ);
  for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) { const x = BOX.x0 + (i + .5) * GRID_C, z = BOX.z0 + (j + .5) * GRID_C;
    for (const s of SEG) { const t = clamp(((x - s.a.x) * s.dx + (z - s.a.z) * s.dz) / s.L2, 0, 1); if (Math.hypot(x - s.a.x - s.dx * t, z - s.a.z - s.dz * t) < halfWidth(s.s0 + t * s.L) + OUTER + half + 4) { g[j * GNX + i] = 1; break; } } }
  return g; })();
export function cartasQuery(x, z) {
  if (x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1) return null;
  { const i = Math.min(GNX - 1, (x - BOX.x0) / GRID_C | 0), j = Math.min(GNZ - 1, (z - BOX.z0) / GRID_C | 0); if (!NEAR_GRID[j * GNX + i]) return null; }
  let best = 1e18, bs = 0;
  for (const g of SEG) { const t = clamp(((x - g.a.x) * g.dx + (z - g.a.z) * g.dz) / g.L2, 0, 1), ex = x - g.a.x - g.dx * t, ez = z - g.a.z - g.dz * t, d2 = ex * ex + ez * ez; if (d2 < best) { best = d2; bs = g.s0 + t * g.L; } }
  const d = Math.sqrt(best), hw = halfWidth(bs), ws = smooth(40, 120, bs), wout = 1 - smooth(hw + OUTER - 60, hw + OUTER, d);
  // a borda larga do vale não pode entrar em Eldória (Ato I): fora da caixa de Eldória a mistura sobe em 50 m
  const we = smooth(10, 60, Math.min(foraDe(ELDORIA, x, z), foraDe(TEREN, x, z)));
  return { d, s: bs, hw, ws, W: ws * wout * we };
}
/** Onde começa e acaba a malha do chão da estrada. */
export const CARTAS_MALHA = Object.freeze({ x0: -1130, z0: -20, x1: 690, z1: 1180 });
/** Mod 463: o chão vizinho só pode ser recortado onde a malha da estrada existe. O peso passava 28 m ao norte dela e sobrava um buraco na descida do castelo para a vila. */
export function cartasCobre(x, z, folga = 0) {
  if (x < CARTAS_MALHA.x0 + folga || x > CARTAS_MALHA.x1 - folga || z < CARTAS_MALHA.z0 + folga || z > CARTAS_MALHA.z1 - folga) return false;
  const q = cartasQuery(x, z); return !!q && q.W > .02;
}
/** Relevo próprio do vale (sem mistura): chão da estrada, encostas e serras de alturas variadas. */
export function cartasGround(x, z, q = cartasQuery(x, z)) {
  if (!q) return 0;
  const y0 = floorAt(q.s), d = q.d, e = d - q.hw;
  const inner = .045 * Math.max(0, Math.min(d, q.hw) - 5) + (fbm(x * .06, z * .06, 3, 5) - .5) * 1.3 * smooth(4.5, Math.max(6, q.hw), d);
  if (e <= 0) return y0 + inner;
  const H = 70 + 110 * fbm(x * .0042 + 11, z * .0042 - 7, 3, 9), L = 78;
  const rise = H * (1 - Math.exp(-e / L)) * smooth(0, 16, e) + 26 * ridge(x * .011, z * .011, 21) * smooth(12, 90, e) + (fbm(x * .05, z * .05, 3, 31) - .5) * 4 * smooth(2, 20, e);
  return y0 + .045 * Math.max(0, q.hw - 5) + rise;
}
/** Verdadeiro se o ponto está no chão livre da estrada (o resto da colisão vem dos sólidos e do relevo antigo). */
export function cartasFree(q) { return !!q && q.W > 0 && q.d < q.hw + 2; }
/** Sinal do vento (para onde as cartas voam): sempre para a torre, com redemoinho perto dela. */
export function windAt(x, z) {
  const dx = TOWER.base.x - x, dz = TOWER.base.z - z, L = Math.hypot(dx, dz) || 1, swirl = smooth(90, 20, L);
  return { x: (dx / L) * (1 - swirl) + (-dz / L) * swirl, z: (dz / L) * (1 - swirl) + (dx / L) * swirl };
}
/** Ponto-guia ~32 m à frente na estrada (marcador do objetivo enquanto o herói caminha). */
export function cartasGuide(x, z, target = CARTAS_TOTAL) {
  const q = cartasQuery(x, z); if (!q || q.d > q.hw + 40) return pointAt(0);
  return pointAt(Math.min(target, q.s + 32));
}

/* ===================== LUGARES DA ESTRADA ===================== */
const at = (s, off = 0) => { const p = pointAt(s, off); return { x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, yaw: p.yaw }; };
const S_ = id => CARTAS_SITES.find(o => o.id === id).s;
export const POSTO = Object.freeze({ ...at(S_('posto'), -22), w: 11, h: 7.5 });
export const MIRANTE = Object.freeze(at(S_('mirante') + 26, 13));
export const ARVORE = Object.freeze(at(S_('arvore'), 12));
export const ESPERA = Object.freeze({ stone: at(S_('espera') - 4, 7), bench: at(S_('espera') + 1, 8.6), celeste: at(S_('espera') + 1, 8.6) });
export const CAIXA = Object.freeze(at(S_('caixa'), 12));
export const MARCO_CORREIO = Object.freeze(at(150, 11));
export const GARGANTA = Object.freeze(at(S_('garganta') + 6, 8.4));
/** Torre de VÉRAXION e as cenas (as coordenadas moram em tower3d.js para o resto do jogo). */
export const TOWER_SITE = TOWER;

/** Eventos de descoberta (uma vez por aparelho). r = raio. */
export const CARTAS_EVENTS = Object.freeze([
  { id: 'marco', ...MARCO_CORREIO, r: 14, title: 'A ESTRADA DAS CARTAS', line: 'Um marco de pedra com uma corneta de correio entalhada. Embaixo, riscado à faca: "Daqui pra frente, nenhuma carta volta." Ao sul, depois da serra, uma torre escura gira o céu.' },
  { id: 'garganta', ...GARGANTA, r: 12, title: 'GARGANTA DO ESTAFETA', line: 'Ferraduras pregadas na rocha, uma para cada estafeta que passou. Na mais nova alguém riscou: "J. — volto antes da festa." Faz trinta anos que ninguém prega outra.' },
  { id: 'livro', x: POSTO.x, z: POSTO.z, r: 7, title: 'LIVRO DA MUDA', after: 'posto', line: 'Na página velha, borrada: "Mala 1.204 seguiu para a torre com o estafeta Joaquim." Na de agora, tinta fresca: "Uma menina de trança, com quatro Cobradores. Para a torre. Pediu papel e lápis."' },
  { id: 'arvore', ...ARVORE, r: 16, title: 'A ÁRVORE DAS CARTAS', line: 'O vento da serra corre todo para a torre. O que escapa fica preso aqui: centenas de cartas nos galhos, molhadas, secas, molhadas de novo. Nenhuma foi aberta.' },
  { id: 'caixa', ...CAIXA, r: 7, title: 'A CAIXA DO VENTO', line: 'Uma caixa de correio sem endereço. Na tábua: "Escreva para quem não pode mais responder. O vento entrega." Ao lado, um caderno com a capa inchada de chuva.' },
  { id: 'torre', x: TOWER.view.x, z: TOWER.view.z, r: 26, title: 'A TORRE DE CARTAS', line: 'De perto, as pedras da torre são maços de envelopes, amarrados e empilhados. O vento traz mais a cada minuto. Nenhum sai.' }
]);
/** Caderno da Caixa do Vento (falas curtas, como nos cadernos reais de Ōtsuchi) e a fala do herói. */
export const CAIXA_NOTEBOOK = Object.freeze([
  { who: 'Caderno', text: '"Pai, a roça deu este ano. Eu plantei do jeito que o senhor mandava e que eu falava que era errado."' },
  { who: 'Caderno', text: '"Não sei se a torre pega estas também. Se pegar, devolve. Não é pra você."' },
  { who: 'Caderno', text: '"Mãe, eu casei. Ele ronca igual ao vô. A senhora ia rir."' },
  { who: 'heroi', text: 'Se eu fosse escrever, era pra Lira. Mas ela ainda pode me responder. Então não é aqui que eu escrevo.' }
]);
/** As seis cartas da estrada (coletáveis; +3 moedas cada). `holder` = quem a entrega no jogo. */
export const CARTAS_LETTERS = Object.freeze([
  { id: 'ana', ...at(128, -9), env: 'Para Ana, na padaria de Eldória.', line: '"Ana, escondi o que sobrou do soldo dentro do pão, então morde devagar. E não conta pra tua mãe. — Rui."' },
  { id: 'joaquim', x: POSTO.x, z: POSTO.z, inside: true, env: 'Lacrada. "Para Celeste, no marco da légua nove." A letra é apressada.', line: 'Alguém leu o endereço e não teve coragem de abrir. É para entregar, não para ler.' },
  { id: 'menina', ...at(S_('arvore') + 6, 15), env: 'Para a menina do vestido amarelo que me deu água no poço de Cinzária.', line: '"Eu não sei o seu nome. Eu tava com febre e você me deu água na sua caneca. Eu fiquei bom. Queria que você soubesse."' },
  { id: 'hilda', ...at(1062, -10), env: 'Para Hilda, Invernália, casa da porta verde.', line: 'O papel é muito velho. "Hilda, vou te pedir em casamento na festa do sol. Se eu perder a coragem na hora, já fica pedido aqui."' },
  { id: 'pipoca', ...at(S_('caixa') + 24, 11), env: 'Para o céu.', line: 'Letra de criança: "Céu, devolve o Pipoca. Ele é preto com uma orelha branca. Ele tem medo de trovão e não sabe voltar sozinho."' },
  { id: 'lira', ...at(1600, -8), env: 'O seu nome, na letra redonda da Lira.', line: 'O lacre é de ouro e não abre, nem com a faca, nem com a marca. Mas é a letra dela. Se ela escreveu, ela tá viva.' }
]);
export const CELESTE_LINES = Object.freeze({
  first: [
    { who: 'Celeste', text: 'Ô moço, você vem lá de cima, da muda? Viu um estafeta de chapéu de couro? Joaquim, o nome dele.' },
    { who: 'heroi', text: 'Não vi ninguém, dona. Faz tempo que ele passou?' },
    { who: 'Celeste', text: 'Trinta anos. Não precisa fazer essa cara, eu sei. Eu venho na hora da mala, sento um pouco e volto. Já virou costume.' },
    { who: 'Celeste', text: 'Ele levou uma mala pra torre e disse que me escrevia de lá. A gente tinha um menino de seis anos, o Tomé.' },
    { who: 'Celeste', text: 'Eu não espero mais ele voltar. Só queria saber se ele escreveu. Se escreveu, ele não largou a gente. É isso que eu queria saber.' }
  ],
  remind: [{ who: 'Celeste', text: 'Se você passar no Posto da Muda, olha nas malas pra mim? Celeste, légua nove. A letra dele é corrida, parece que tá sempre atrasado.' }],
  deliver: [
    { who: 'heroi', text: 'Dona Celeste, isso tava no Posto da Muda. Tem o seu nome.' },
    { who: 'Celeste', text: 'É a letra dele. Olha esse C, todo torto… Espera, deixa eu sentar. Ah. Eu já tô sentada.' },
    { who: 'Celeste', text: '"Celeste, a torre é mais longe do que falaram. Volto antes da festa. Diz pro Tomé que o cavalinho tá pronto, escondi atrás do paiol."' },
    { who: 'Celeste', text: 'Atrás do paiol. O Tomé tem trinta e seis anos, e até hoje acha que o pai foi embora porque quis.' },
    { who: 'Celeste', text: 'Toma, era dele. Ele dizia que apito de estafeta abre qualquer porteira. Obrigada, moço. Eu já sei o que eu queria saber.' }
  ],
  done: [{ who: 'Celeste', text: 'Vou contar pro Tomé hoje, antes de escurecer. E vou olhar atrás daquele paiol.' }]
});
export const CELESTE_REWARD = Object.freeze({ coins: 25, xp: 80 });
export const LETTER_COINS = 3;

/** Abrigos (viagem rápida) da estrada: fora da linha de caminhada, no chão plano do vale. */
export const CARTAS_SHELTERS = Object.freeze([
  { id: 'abrigo-cartas-espera', name: 'Abrigo do Marco da Espera', ...at(S_('espera') + 34, -12) },
  { id: 'abrigo-cartas-torre', name: 'Abrigo da Torre', x: -810.6, z: 848.9 }
].map(({ yaw, ...w }) => Object.freeze(w)));
/** Pontos do mapa. */
export const CARTAS_POIS = Object.freeze([
  { id: 'cartas-marco', name: 'Marco do Correio', ...at(150), kind: 'camp', revealRadius: 30 },
  { id: 'cartas-garganta', name: 'Garganta do Estafeta', ...at(S_('garganta')), kind: 'danger', revealRadius: 26 },
  { id: 'cartas-muda', name: 'Posto da Muda', ...at(S_('posto')), kind: 'village', revealRadius: 34 },
  { id: 'cartas-mirante', name: 'Mirante do Correio', ...at(S_('mirante')), kind: 'clearing', revealRadius: 34 },
  { id: 'cartas-arvore', name: 'Árvore das Cartas', ...at(S_('arvore')), kind: 'clearing', revealRadius: 28 },
  { id: 'cartas-espera', name: 'Marco da Espera', ...at(S_('espera')), kind: 'camp', revealRadius: 28 },
  { id: 'cartas-caixa', name: 'Caixa do Vento', ...at(S_('caixa')), kind: 'clearing', revealRadius: 28 }
].map(({ yaw, ...p }) => Object.freeze(p)));
/** Checkpoints de queda/morte ao longo da estrada (comprimentos). */
export const CARTAS_CHECKPOINTS = Object.freeze([150, S_('garganta') + 40, S_('posto') + 20, S_('mirante') - 10, S_('arvore') - 20, S_('espera') - 18, S_('caixa') - 20, S_('memorial') - 20, CARTAS_TOTAL - 4].map((s, i) => Object.freeze({ id: 'cartas-cp' + i, ...at(s) })));

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function textTexture(THREE, lines, { w = 512, h = 256, bg = '#6b5a45', fg = '#2a1e12', font = 'bold 44px serif', horn = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 40, 1);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font;
  const top = horn ? .62 : .5, step = h / (lines.length + 1);
  if (horn) { g.strokeStyle = fg; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h * .24, 34, Math.PI * .15, Math.PI * 1.85); g.stroke(); g.beginPath(); g.moveTo(w / 2 + 30, h * .24 - 18); g.lineTo(w / 2 + 92, h * .24 - 34); g.lineTo(w / 2 + 92, h * .24 + 2); g.closePath(); g.fill(); }
  lines.forEach((l, i) => g.fillText(l, w / 2, horn ? h * top + (i - (lines.length - 1) / 2) * 46 : step * (i + 1)));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function swirlTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); const R = rng(417);
  for (let i = 0; i < 700; i++) { const a = R() * Math.PI * 2, r = 24 + R() * 100, arm = a + r * .035, x = Math.cos(arm) * r, y = Math.sin(arm) * r, s = 6 + R() * 18, k = Math.max(0, 1 - Math.abs(r - 78) / 60);
    const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${60 + R() * 40 | 0},${50 + R() * 30 | 0},${90 + R() * 50 | 0},${.16 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill(); }
  return new THREE.CanvasTexture(c);
}

/**
 * Constrói o mundo da estrada. `heightAt` = relevo final do jogo (já misturado). O chão é montado aos poucos
 * (`buildStep`, um bloco por quadro, do mais perto para o mais longe) para não travar o jogo.
 */
export function createCartasWorld(THREE, { heightAt, low = false, detail = null, softDot = null, near = { x: CARTAS_ROUTE[0].x, z: CARTAS_ROUTE[0].z }, apron = null, skipTile = null, skipHorizon = null } = {}) {
  const root = new THREE.Group(); root.name = 'estrada-das-cartas';
  const R = rng(1417), cell = low ? 7 : 5, X0 = CARTAS_MALHA.x0, Z0 = CARTAS_MALHA.z0, NX = Math.ceil((CARTAS_MALHA.x1 - X0) / cell) + 1, NZ = Math.ceil((CARTAS_MALHA.z1 - Z0) / cell) + 1, TILE = 40;
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0, map: detail || null, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, emissive: 0x1b1f16, emissiveIntensity: 1 }); vestirMontanha(THREE, groundMat, { low });
  const ground = new THREE.Group(); ground.name = 'estrada-chao'; root.add(ground);
  const tiles = []; for (let tj = 0; tj < NZ - 1; tj += TILE) for (let ti = 0; ti < NX - 1; ti += TILE) { const cx = X0 + (ti + TILE / 2) * cell, cz = Z0 + (tj + TILE / 2) * cell; tiles.push({ ti, tj, d: Math.hypot(cx - near.x, cz - near.z) }); }
  tiles.sort((a, b) => a.d - b.d);
  let tileCursor = 0, cellsBuilt = 0, trisBuilt = 0;
  const C = { road: [.42, .35, .26], rut: [.29, .24, .18], grass: [.29, .39, .19], straw: [.47, .45, .26], moss: [.2, .29, .15], rock: [.35, .34, .33], rock2: [.47, .45, .41], lichen: [.38, .4, .27], snow: [.86, .87, .9], far: [.3, .34, .29], campo: [.062, .125, .036], neve: [.50, .58, .68], gelo: [.10, .20, .32] };
  // Mod 461: onde a serra encosta em Eldória ela começa no verde de lá (o cinza-claro aparecia como uma faixa atrás dos morros do prado)
  const borda = [0, 0, 0], corBorda = (x, z) => { const k = smooth(55, 130, Math.min(foraDe(ELDORIA, x, z), foraDe(TEREN, x, z))); for (let c = 0; c < 3; c++) borda[c] = C.campo[c] + (C.far[c] - C.campo[c]) * k;
    const n = neveDaSaida(x, z); if (n > 0) { const m = smooth(.38, .66, fbm(x * .05, z * .05, 3, 29)), azul = smooth(26, -10, z); for (let c = 0; c < 3; c++) { const v = C.neve[c] + (C.gelo[c] - C.neve[c]) * azul * (.35 + .65 * m); borda[c] += (v - borda[c]) * n; } } return borda; };
  // Mod 463: na saída de Invernália o chão começa na neve de lá e ela acaba em manchas (era uma linha reta entre a neve e o capim)
  const neveDaSaida = (x, z) => { const a = smooth(212, 250, x) * smooth(150, 10, z); return a <= 0 ? 0 : smooth(.42, .62, a * 1.15 + (fbm(x * .045, z * .045, 3, 17) - .5) * .7 * (1 - smooth(20, -14, z))); };
  const mix = (a, b, t, o, k) => { for (let c = 0; c < 3; c++) o[k + c] = a[c] + (b[c] - a[c]) * t; };
  function buildTile(t) {
    const w = Math.min(TILE, NX - 1 - t.ti) + 1, h = Math.min(TILE, NZ - 1 - t.tj) + 1, W2 = w + 2, H2 = h + 2;
    const hs = new Float32Array(W2 * H2), qs = new Array(w * h);
    let any = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + (t.ti + i) * cell, z = Z0 + (t.tj + j) * cell, q = cartasQuery(x, z); qs[j * w + i] = q && q.W > 0 ? q : null; if (q && q.W > 0) any = true; }
    if (!any) return;
    // células: pelo menos um canto dentro da região
    const keep = []; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; if (!(qs[a] || qs[a + 1] || qs[a + w] || qs[a + w + 1])) continue;
      if (skipTile && skipTile(X0 + (t.ti + i + .5) * cell, Z0 + (t.tj + j + .5) * cell)) continue; keep.push(a); } // Mod 418: a Via dos Contratados cobre a saída sul da praça
    if (!keep.length) return;
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const x = X0 + (t.ti + i - 1) * cell, z = Z0 + (t.tj + j - 1) * cell; hs[j * W2 + i] = heightAt(x, z); }
    const P = new Float32Array(w * h * 3), N = new Float32Array(w * h * 3), Cc = new Float32Array(w * h * 3), UV = new Float32Array(w * h * 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, x = X0 + (t.ti + i) * cell, z = Z0 + (t.tj + j) * cell, y = hs[(j + 1) * W2 + i + 1];
      P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; UV[k * 2] = x * .12; UV[k * 2 + 1] = z * .12;
      const hx = hs[(j + 1) * W2 + i + 2] - hs[(j + 1) * W2 + i], hz = hs[(j + 2) * W2 + i + 1] - hs[j * W2 + i + 1], l = Math.hypot(hx, 2 * cell, hz);
      const nx = -hx / l, ny = 2 * cell / l, nz = -hz / l; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz;
      const q = qs[k] || cartasQuery(x, z), o = k * 3;
      if (!q) { const B = corBorda(x, z); for (let c = 0; c < 3; c++) Cc[o + c] = B[c]; continue; }
      const n = fbm(x * .03, z * .03, 3, 3), steep = smooth(.82, .55, ny), rel = y - floorAt(q.s);
      mix(C.grass, C.straw, smooth(.35, .7, n), Cc, o);
      if (q.d > q.hw) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(base, C.moss, smooth(0, 30, q.d - q.hw) * .6, Cc, o); }
      if (steep > 0) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(base, n > .5 ? C.rock2 : C.rock, steep, Cc, o); }
      // pé das paredes: musgo e líquen sobem pela rocha úmida até ~25 m (a garganta guarda a umidade)
      if (steep > 0 && rel < 32) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(base, n > .55 ? C.lichen : C.moss, steep * smooth(32, 6, rel) * (.45 + .4 * fbm(x * .11, z * .11, 2, 2)), Cc, o); }
      if (rel > 95) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(base, C.snow, smooth(95, 135, rel) * (1 - steep * .55), Cc, o); }
      // saída de Invernália: a neve vai rareando nos primeiros 220 m (manchas, não degrau)
      if (q.s < 220) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(base, C.snow, smooth(220, 70, q.s) * smooth(.25, .6, fbm(x * .05, z * .05, 2, 2) + .25 * smooth(220, 70, q.s)) * .85, Cc, o); }
      if (q.d < 3.3) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]], rut = Math.abs(q.d - 1.15) < .32 ? 1 : 0; mix(base, rut ? C.rut : C.road, smooth(3.3, 2.2, q.d), Cc, o); }
      const shade = .9 + .14 * hash2(x, z, 9); for (let c = 0; c < 3; c++) Cc[o + c] *= shade;
      if (q.W < 1) { const base = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(corBorda(x, z), base, q.W * q.W, Cc, o); }
    }
    const I = []; for (const a of keep) { const b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.name = 'estrada-chao'; ground.add(m); cellsBuilt += keep.length; trisBuilt += keep.length * 2;
  }

  /* --- horizonte: serras grossas onde nenhuma outra malha existe (sul e oeste da estrada) --- */
  function buildHorizon() {
    const c2 = low ? 60 : 44, HX0 = -1800, HX1 = 980, HZ0 = 160, HZ1 = 1760, mx = Math.round((HX1 - HX0) / c2) + 1, mz = Math.round((HZ1 - HZ0) / c2) + 1;
    const p = [], col = [], idx = [];
    for (let j = 0; j < mz; j++) for (let i = 0; i < mx; i++) { const x = HX0 + i * c2, z = HZ0 + j * c2, y = heightAt(x, z) + 10 * ridge(x * .003, z * .003, 5); p.push(x, y, z); const k = .82 + .18 * fbm(x * .01, z * .01, 2, 2), sn = smooth(150, 230, y); col.push((C.far[0] + (C.snow[0] - C.far[0]) * sn) * k, (C.far[1] + (C.snow[1] - C.far[1]) * sn) * k, (C.far[2] + (C.snow[2] - C.far[2]) * sn) * k); }
    const covered = (x, z) => apron && x > apron.x0 && x < apron.x1 && z > apron.z0 && z < apron.z1 && !(x < -118 && z > -175);
    for (let j = 0; j < mz - 1; j++) for (let i = 0; i < mx - 1; i++) { const x = HX0 + (i + .5) * c2, z = HZ0 + (j + .5) * c2, q = cartasQuery(x, z);
      if (q && q.W >= 1) continue; if (covered(x, z) || (x < -112 && z < 300) || x > 990 || (skipHorizon && skipHorizon(x, z))) continue;
      const a = j * mx + i, b = a + 1, c = a + mx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 })); m.name = 'estrada-horizonte'; m.frustumCulled = false; root.add(m); return idx.length / 3;
  }

  /* --- materiais compartilhados --- */
  const stone = new THREE.MeshStandardMaterial({ color: 0x8d8790, roughness: .95, flatShading: true });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4d34, roughness: .95 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x3f2d20, roughness: 1 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xece2c8, roughness: .9, side: THREE.DoubleSide });
  const leather = new THREE.MeshStandardMaterial({ color: 0x5a3b26, roughness: .85 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x4a4744, roughness: .6, metalness: .5 });
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const solids = [];
  const place = (obj, x, z, yaw = 0, dy = 0) => { obj.position.set(x, heightAt(x, z) + dy, z); obj.rotation.y = yaw; root.add(obj); return obj; };
  const sign = (lines, opts, wdt = 1.7, hgt = .85) => new THREE.Mesh(new THREE.PlaneGeometry(wdt, hgt), new THREE.MeshStandardMaterial({ map: textTexture(THREE, lines, opts), roughness: .95, side: THREE.DoubleSide }));

  /* Marco do Correio (bifurcação): pilar de pedra com a corneta entalhada e uma tabuleta de madeira. */
  { const g = new THREE.Group(); const pil = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.9, .5), stone); pil.position.y = .95; pil.castShadow = true; g.add(pil);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 10, 1, false, 0, Math.PI), stone); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 1.9; g.add(top);
    const plate = sign(['CORREIO DO SUL', 'PARA A TORRE'], { bg: '#8a8590', fg: '#2c2830', font: 'bold 50px serif', horn: true }, .62, .62); plate.position.set(0, 1.25, .26); g.add(plate);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 2.6, 6), darkWood); post.position.set(1.6, 1.3, 0); g.add(post);
    const board = sign(['TORRE ↓', 'ÚLTIMA MUDA'], { bg: '#7a5a3c', fg: '#22160c' }, 1.4, .6); board.position.set(1.6, 2.2, .1); board.rotation.z = -.08; g.add(board);
    const m = MARCO_CORREIO; place(g, m.x, m.z, m.yaw + Math.PI); solids.push({ x: m.x, z: m.z, r: .7 });
    const p2 = { x: m.x + Math.cos(m.yaw + Math.PI) * 1.6, z: m.z - Math.sin(m.yaw + Math.PI) * 1.6 }; solids.push({ x: p2.x, z: p2.z, r: .25 }); }

  /* Garganta do Estafeta: rocha à beira da estrada com ferraduras pregadas. */
  { const g = new THREE.Group(), G = GARGANTA; const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), stone); rock.scale.set(1.3, 1.2, .8); rock.position.y = 1.4; rock.castShadow = true; g.add(rock);
    const parts = []; for (let i = 0; i < 23; i++) { const row = i % 6, col = Math.floor(i / 6); parts.push({ g: new THREE.TorusGeometry(.13, .03, 4, 10, Math.PI * 1.4), m: M(-1.2 + row * .45, .9 + col * .42, -1.65, 0, 0, Math.PI * .8) }); }
    const shoes = new THREE.Mesh(mergeGeos(THREE, parts), iron); shoes.rotation.y = Math.PI; g.add(shoes);
    place(g, G.x, G.z, G.yaw + Math.PI / 2); solids.push({ x: G.x, z: G.z, r: 2.6 }); }

  /* Posto da Muda: casa de pedra sem telhado, curral quebrado, varão de amarrar, malas rasgadas e cartas no chão. */
  const postoGroup = new THREE.Group(); postoGroup.name = 'posto-da-muda';
  { const P = POSTO, w = P.w, h = P.h, t = .55, parts = [], wallH = (k) => 2.6 + .9 * Math.sin(k * 1.7) - (k % 3 === 0 ? 1.1 : 0);
    // paredes (porta voltada para a estrada, lado -x local)
    const wallSeg = (x0, z0, x1, z1, n) => { for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, cx = x0 + (x1 - x0) * (a + b) / 2, cz = z0 + (z1 - z0) * (a + b) / 2, L = Math.hypot(x1 - x0, z1 - z0) / n, hh = wallH(k + x0 * .3 + z0 * .7);
      parts.push({ g: new THREE.BoxGeometry(L + .02, hh, t), m: M(cx, hh / 2, cz, 0, -Math.atan2(z1 - z0, x1 - x0), 0) }); } };
    wallSeg(-w / 2, -h / 2, w / 2, -h / 2, 5); wallSeg(-w / 2, h / 2, w / 2, h / 2, 5); wallSeg(w / 2, -h / 2, w / 2, h / 2, 4);
    wallSeg(-w / 2, -h / 2, -w / 2, -1.1, 2); wallSeg(-w / 2, 1.1, -w / 2, h / 2, 2);
    const house = new THREE.Mesh(mergeGeos(THREE, parts), stone); house.castShadow = true; house.receiveShadow = true; postoGroup.add(house);
    // vigas caídas e balcão com o livro
    const beams = mergeGeos(THREE, [{ g: new THREE.BoxGeometry(w * .9, .22, .26), m: M(0, 1.2, -.6, .25, .1, .3) }, { g: new THREE.BoxGeometry(w * .7, .22, .26), m: M(.8, .4, 1.4, 0, -.4, .06) }, { g: new THREE.BoxGeometry(3, 1, .7), m: M(2.6, .5, 1.6, 0, 0, 0) }]);
    const bm = new THREE.Mesh(beams, darkWood); bm.castShadow = true; postoGroup.add(bm);
    const book = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .36), leather); book.position.set(2.6, 1.04, 1.5); book.rotation.y = .3; postoGroup.add(book);
    // malas de couro rasgadas e cartas espalhadas (dentro e diante da porta)
    const bagParts = []; for (let i = 0; i < 6; i++) bagParts.push({ g: new THREE.SphereGeometry(.42, 7, 5), m: M(-w / 2 - 2.5 - R() * 4, .22, -2 + R() * 4, 0, R() * 3, 0, 1.3, .55, .8) });
    postoGroup.add(new THREE.Mesh(mergeGeos(THREE, bagParts), leather));
    const papers = []; for (let i = 0; i < 46; i++) papers.push({ g: new THREE.PlaneGeometry(.26, .18), m: M(-w / 2 - 6 + R() * 9, .03 + R() * .02, -3.4 + R() * 6.8, -Math.PI / 2, R() * 6, 0) });
    postoGroup.add(new THREE.Mesh(mergeGeos(THREE, papers), paper));
    // curral e varão
    const fence = []; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, x = w / 2 + 4 + Math.cos(a) * 4.5, z = Math.sin(a) * 4.5 - 1; fence.push({ g: new THREE.CylinderGeometry(.08, .1, 1.3, 5), m: M(x, .65, z, 0, 0, (i % 3 === 1 ? .35 : 0)) }); if (i < 8 && i !== 3) fence.push({ g: new THREE.BoxGeometry(1.8, .1, .08), m: M(x + Math.cos(a + .35) * .8, 1, z + Math.sin(a + .35) * .8, 0, -(a + Math.PI / 2 + .18), 0) }); }
    fence.push({ g: new THREE.BoxGeometry(2.4, .1, .1), m: M(-w / 2 - 3.2, 1.05, 3.4, 0, 0, 0) }, { g: new THREE.CylinderGeometry(.07, .08, 1.1, 5), m: M(-w / 2 - 4.3, .55, 3.4) }, { g: new THREE.CylinderGeometry(.07, .08, 1.1, 5), m: M(-w / 2 - 2.1, .55, 3.4) });
    postoGroup.add(new THREE.Mesh(mergeGeos(THREE, fence), wood));
    const plaque = sign(['POSTO DA MUDA', 'TROCA DE ANIMAIS · MALAS'], { bg: '#77583a', fg: '#1d1209', font: 'bold 40px serif' }, 1.9, .7); plaque.position.set(-w / 2 - .32, 2.35, 1.8); plaque.rotation.y = -Math.PI / 2; postoGroup.add(plaque);
    place(postoGroup, P.x, P.z, P.yaw + Math.PI / 2, -.15);
    // sólidos das paredes (em mundo)
    const c = Math.cos(postoGroup.rotation.y), s = Math.sin(postoGroup.rotation.y), toW = (lx, lz) => ({ x: P.x + lx * c + lz * s, z: P.z - lx * s + lz * c });
    const wallPts = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .7); for (let k = 0; k <= n; k++) solids.push({ ...toW(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n), r: .42 }); };
    wallPts(-w / 2, -h / 2, w / 2, -h / 2); wallPts(-w / 2, h / 2, w / 2, h / 2); wallPts(w / 2, -h / 2, w / 2, h / 2); wallPts(-w / 2, -h / 2, -w / 2, -1.25); wallPts(-w / 2, 1.25, -w / 2, h / 2);
    for (let k = 0; k <= 4; k++) solids.push({ ...toW(1.3 + k * .65, 1.6), r: .4 });
  }

  /* Mirante do Correio: mureta baixa na beirada, com um vão. */
  { const g = new THREE.Group(), parts = []; for (let i = 0; i < 11; i++) { if (i === 5) continue; const a = (i - 5) * .16; parts.push({ g: new THREE.BoxGeometry(1.25, .7 + (i % 2) * .15, .55), m: M(Math.sin(a) * 7.5, .35, Math.cos(a) * 7.5 - 7.5, 0, a, 0) }); }
    const wall = new THREE.Mesh(mergeGeos(THREE, parts), stone); wall.castShadow = true; g.add(wall);
    const m = MIRANTE, side = pointAt(S_('mirante') + 26), ny = Math.atan2(m.x - side.x, m.z - side.z); place(g, m.x, m.z, ny + Math.PI, -.1);
    g.updateMatrixWorld(true); for (let i = 0; i < 11; i++) { if (i === 5) continue; const a = (i - 5) * .16, v = new THREE.Vector3(Math.sin(a) * 7.5, 0, Math.cos(a) * 7.5 - 7.5).applyMatrix4(g.matrixWorld); solids.push({ x: v.x, z: v.z, r: .62 }); } }

  /* Árvore das Cartas: tronco seco enorme com centenas de cartas presas nos galhos. */
  { const g = new THREE.Group(), A = ARVORE, parts = [], tips = [];
    parts.push({ g: new THREE.CylinderGeometry(.55, 1.05, 7.5, 8), m: M(0, 3.7, 0) });
    for (let i = 0; i < 9; i++) { const a = i * 2.39, tilt = .7 + (i % 3) * .18, L = 3.6 + (i % 4) * .9, y = 4.6 + (i % 3) * 1.4, q = new THREE.Euler(Math.sin(a) * tilt, 0, Math.cos(a) * tilt);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(0, y, 0), new THREE.Quaternion().setFromEuler(q), new THREE.Vector3(1, 1, 1)); const cg = new THREE.CylinderGeometry(.08, .26, L, 5); cg.translate(0, L / 2, 0); parts.push({ g: cg, m });
      const tip = new THREE.Vector3(0, L, 0).applyMatrix4(m); tips.push({ base: new THREE.Vector3(0, y, 0), tip }); }
    const trunk = new THREE.Mesh(mergeGeos(THREE, parts), darkWood); trunk.castShadow = true; g.add(trunk);
    const pc = []; for (let i = 0; i < 170; i++) { const b = tips[i % tips.length], t = .25 + R() * .75, p = b.base.clone().lerp(b.tip, t); pc.push({ g: new THREE.PlaneGeometry(.3, .21), m: M(p.x + (R() - .5) * .4, p.y - .12 - R() * .2, p.z + (R() - .5) * .4, (R() - .5) * 1.2, R() * 6, (R() - .5) * 1.2) }); }
    for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = 1.4 + R() * 4; pc.push({ g: new THREE.PlaneGeometry(.28, .2), m: M(Math.cos(a) * r, .03, Math.sin(a) * r, -Math.PI / 2, R() * 6, 0) }); }
    g.add(new THREE.Mesh(mergeGeos(THREE, pc), paper)); place(g, A.x, A.z, 0, -.2); solids.push({ x: A.x, z: A.z, r: 1.2 }); }

  /* Marco da Espera: pedra "LÉGUA 9" e o banco da Celeste. */
  { const E = ESPERA, st = new THREE.Group(); const stoneM = new THREE.Mesh(new THREE.BoxGeometry(.55, 1.3, .32), stone); stoneM.position.y = .65; stoneM.castShadow = true; st.add(stoneM);
    const pl = sign(['LÉGUA', '9'], { bg: '#8a8590', fg: '#2c2830', font: 'bold 70px serif' }, .48, .62); pl.position.set(0, .82, .17); st.add(pl); place(st, E.stone.x, E.stone.z, E.stone.yaw - Math.PI / 2); solids.push({ x: E.stone.x, z: E.stone.z, r: .45 });
    const b = new THREE.Group(); b.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(1.8, .1, .5), m: M(0, .46, 0) }, { g: new THREE.BoxGeometry(.12, .46, .42), m: M(-.75, .23, 0) }, { g: new THREE.BoxGeometry(.12, .46, .42), m: M(.75, .23, 0) }]), wood));
    place(b, E.bench.x, E.bench.z, E.bench.yaw - Math.PI / 2); solids.push({ x: E.bench.x, z: E.bench.z, r: .55 }); }

  /* Caixa do Vento: poste com caixa de correio sem endereço, telhadinho, tábua e caderno. */
  { const K = CAIXA, g = new THREE.Group();
    g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.09, .11, 1.25, 6), m: M(0, .62, 0) }, { g: new THREE.BoxGeometry(1.1, .07, .8), m: M(0, 1.78, 0, 0, 0, .0) }, { g: new THREE.CylinderGeometry(.05, .06, .95, 5), m: M(.9, .48, .2) }, { g: new THREE.BoxGeometry(.5, .05, .38), m: M(.9, .96, .2, -.35, 0, 0) }]), wood));
    const box = new THREE.Mesh(new THREE.BoxGeometry(.62, .52, .46), new THREE.MeshStandardMaterial({ color: 0x7a2f2a, roughness: .7 })); box.position.y = 1.5; box.castShadow = true; g.add(box);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(.36, .04, .02), iron); slot.position.set(0, 1.62, .24); g.add(slot);
    const nb = new THREE.Mesh(new THREE.BoxGeometry(.32, .05, .24), paper); nb.position.set(.9, 1.0, .2); nb.rotation.x = -.35; g.add(nb);
    const plate = sign(['SEM ENDEREÇO', 'O VENTO ENTREGA'], { bg: '#6e573f', fg: '#1d1209', font: 'bold 46px serif' }, .9, .4); plate.position.set(0, 1.05, .14); g.add(plate);
    place(g, K.x, K.z, K.yaw + Math.PI / 2); solids.push({ x: K.x, z: K.z, r: .5 }); }

  /* Pinheiros e rochas nas encostas (instâncias). */
  const pine = mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.18, .28, 2.2, 5), m: M(0, 1.1, 0) }, { g: new THREE.ConeGeometry(1.7, 3.4, 7), m: M(0, 3.2, 0) }, { g: new THREE.ConeGeometry(1.35, 2.8, 7), m: M(0, 4.7, 0) }, { g: new THREE.ConeGeometry(.9, 2.2, 7), m: M(0, 6, 0) }]);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x3d5236, roughness: .95, flatShading: true });
  const trees = [], rocks = [], d = new THREE.Object3D();
  for (let i = 0; i < 14000 && trees.length < (low ? 360 : 720); i++) { const s = R() * CARTAS_TOTAL, side = R() < .5 ? -1 : 1, hw = halfWidth(s), off = side * (hw + 3 + (R() < .62 ? R() * 34 : R() * 95)), p = pointAt(s, off); if (s < 120) continue; const q = cartasQuery(p.x, p.z); if (!q || q.W < .9 || q.d < q.hw + 2) continue;
    const y = heightAt(p.x, p.z), rel = y - floorAt(q.s), slope = Math.hypot(heightAt(p.x + 2, p.z) - heightAt(p.x - 2, p.z), heightAt(p.x, p.z + 2) - heightAt(p.x, p.z - 2)) / 4; if (rel > 95 || slope > 1.25) continue; trees.push({ x: p.x, z: p.z, y, s: .75 + R() * .8, yaw: R() * 6.28 }); }
  for (let i = 0; i < 4000 && rocks.length < (low ? 120 : 220); i++) { const s = 120 + R() * (CARTAS_TOTAL - 120), off = (R() < .5 ? -1 : 1) * (halfWidth(s) * (.55 + R() * .9)), p = pointAt(s, off), q = cartasQuery(p.x, p.z); if (!q || q.W < .9 || q.d < 6) continue;
    if (Math.hypot(p.x - TOWER.base.x, p.z - TOWER.base.z) < TOWER.radius + 14) continue; if ([POSTO, ARVORE, CAIXA, ESPERA.bench, MIRANTE, ...CARTAS_SHELTERS, ...CARTAS_LETTERS].some(o => Math.hypot(o.x - p.x, o.z - p.z) < 10)) continue;
    rocks.push({ x: p.x, z: p.z, s: .5 + R() * 1.6, yaw: R() * 6.28 }); }
  const pineIM = new THREE.InstancedMesh(pine, pineMat, Math.max(1, trees.length)); pineIM.count = trees.length;
  trees.forEach((t, i) => { d.position.set(t.x, t.y - .2, t.z); d.rotation.set(0, t.yaw, 0); d.scale.setScalar(t.s); d.updateMatrix(); pineIM.setMatrixAt(i, d.matrix); }); pineIM.castShadow = true; pineIM.name = 'estrada-pinheiros'; root.add(pineIM);
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 + .2 * Math.sin(p.getX(i) * 5.1 + p.getZ(i) * 3.7); p.setXYZ(i, p.getX(i) * v, p.getY(i) * .6 * v, p.getZ(i) * v); } rockGeo.computeVertexNormals(); }
  const rockIM = new THREE.InstancedMesh(rockGeo, stone, Math.max(1, rocks.length)); rockIM.count = rocks.length;
  rocks.forEach((r, i) => { d.position.set(r.x, heightAt(r.x, r.z) - r.s * .22, r.z); d.rotation.set(0, r.yaw, 0); d.scale.set(r.s * 1.3, r.s, r.s); d.updateMatrix(); rockIM.setMatrixAt(i, d.matrix); if (r.s > .9) solids.push({ x: r.x, z: r.z, r: r.s * 1.05 }); });
  rockIM.castShadow = true; rockIM.receiveShadow = true; rockIM.name = 'estrada-rochas'; root.add(rockIM);
  for (const t of trees) if (cartasQuery(t.x, t.z).d < cartasQuery(t.x, t.z).hw + 6) solids.push({ x: t.x, z: t.z, r: .4 });
  { const tc = new THREE.Color(); trees.forEach((t, i) => { tc.setRGB(.78 + .4 * hash2(t.x, t.z, 3), .85 + .3 * hash2(t.x, t.z, 5), .78 + .3 * hash2(t.x, t.z, 7)); pineIM.setColorAt(i, tc); }); if (pineIM.instanceColor) pineIM.instanceColor.needsUpdate = true; }
  /* Capim em touceiras no chão da estrada (fora do leito batido) — quebra o chão liso. Duas lâminas cruzadas. */
  const tuft = (() => { const P = [], Nn = []; for (let k = 0; k < 7; k++) { const a = k * 2.399, r = .05 + .12 * (k % 3), lean = .18 + .1 * (k % 2), h = .45 + .1 * ((k * 5) % 4), cx = Math.cos(a) * r, cz = Math.sin(a) * r, px = -Math.sin(a) * .045, pz = Math.cos(a) * .045, tx = cx + Math.cos(a) * lean, tz = cz + Math.sin(a) * lean;
      P.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, tx, h, tz); for (let v = 0; v < 3; v++) Nn.push(Math.cos(a) * .3, .95, Math.sin(a) * .3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); return g; })();
  const tuftMat = new THREE.MeshLambertMaterial({ color: 0x7f8c48, side: THREE.DoubleSide });
  const tufts = []; for (let i = 0; i < 20000 && tufts.length < (low ? 900 : 2200); i++) { const s = 40 + R() * (CARTAS_TOTAL - 40), hw = halfWidth(s), off = (R() < .5 ? -1 : 1) * (3.6 + R() * (hw + 6)), p = pointAt(s, off), q = cartasQuery(p.x, p.z); if (!q || q.W < .6 || q.d < 3.6 || q.d > q.hw + 6) continue; if (Math.hypot(p.x - TOWER.base.x, p.z - TOWER.base.z) < TOWER.radius + 4) continue; tufts.push({ x: p.x, z: p.z, s: .55 + R() * .8, yaw: R() * 3.14 }); }
  const tuftIM = new THREE.InstancedMesh(tuft, tuftMat, Math.max(1, tufts.length)); tuftIM.count = tufts.length;
  { const tc = new THREE.Color(); tufts.forEach((t, i) => { d.position.set(t.x, heightAt(t.x, t.z) - .05, t.z); d.rotation.set(0, t.yaw, 0); d.scale.set(t.s, t.s * (.8 + .5 * hash2(t.x, t.z, 2)), t.s); d.updateMatrix(); tuftIM.setMatrixAt(i, d.matrix); const k = hash2(t.x, t.z, 4); tc.setRGB(.75 + .35 * k, .8 + .25 * k, .55 + .3 * (1 - k)); tuftIM.setColorAt(i, tc); }); }
  tuftIM.name = 'estrada-capim'; root.add(tuftIM);
  /* Marcos de pedra a cada ~150 m, topo caiado: no correio colonial o condutor contava os marcos para saber a légua;
     aqui são a trilha de migalhas entre um marco visível e o próximo (regra do triângulo). */
  const postGeo = mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.42, 1.25, .3), m: M(0, .6, 0) }]), capGeo = new THREE.BoxGeometry(.44, .22, .32);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe9e4d6, roughness: .9 });
  const posts = []; for (let s = 220; s < CARTAS_TOTAL - 60; s += 150) { const side = (posts.length % 2 ? 1 : -1), p = pointAt(s, side * 4.4); if ([POSTO, ARVORE, CAIXA, ESPERA.bench, MIRANTE, ...CARTAS_SHELTERS].some(o => Math.hypot(o.x - p.x, o.z - p.z) < 6)) continue; posts.push({ x: p.x, z: p.z, yaw: p.yaw }); }
  const postIM = new THREE.InstancedMesh(postGeo, stone, Math.max(1, posts.length)), capIM = new THREE.InstancedMesh(capGeo, capMat, Math.max(1, posts.length)); postIM.count = capIM.count = posts.length;
  posts.forEach((t, i) => { const y = heightAt(t.x, t.z) - .1; d.position.set(t.x, y, t.z); d.rotation.set(0, t.yaw, .04); d.scale.setScalar(1); d.updateMatrix(); postIM.setMatrixAt(i, d.matrix); d.position.y = y + 1.3; d.updateMatrix(); capIM.setMatrixAt(i, d.matrix); solids.push({ x: t.x, z: t.z, r: .35 }); });
  postIM.name = 'estrada-marcos'; capIM.name = 'estrada-marcos-cal'; postIM.castShadow = true; root.add(postIM, capIM);

  /* Cartas coletáveis: envelope com brilho fraco. */
  const letterItems = CARTAS_LETTERS.map(L => {
    const g = new THREE.Group(); const env = new THREE.Mesh(new THREE.BoxGeometry(.34, .03, .24), L.id === 'lira' ? new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: .8 }) : paper); g.add(env);
    if (L.id === 'lira') { const seal = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .02, 10), new THREE.MeshStandardMaterial({ color: 0xe0b040, metalness: .85, roughness: .25, emissive: 0x5a3a08, emissiveIntensity: .9 })); seal.position.y = .025; g.add(seal); }
    let glow = null; if (softDot) { glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: L.id === 'lira' ? 0xffd36a : 0xfff1c8, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); glow.scale.set(.9, .9, 1); glow.position.y = .2; g.add(glow); }
    const x = L.inside ? POSTO.x + Math.cos(postoGroup.rotation.y) * 2.6 + Math.sin(postoGroup.rotation.y) * 1.5 : L.x, z = L.inside ? POSTO.z - Math.sin(postoGroup.rotation.y) * 2.6 + Math.cos(postoGroup.rotation.y) * 1.5 : L.z;
    g.position.set(x, heightAt(x, z) + (L.inside ? 1.06 : .12), z); g.rotation.y = R() * 6; g.name = "carta-" + L.id; root.add(g);
    return { id: L.id, group: g, glow, x, z, taken: false };
  });

  /* Cartas ao vento em volta do herói. Mod 450 (E4): a coluna que girava em volta da torre saiu, e perto dela nem estas voam: o vento de lá roda. */
  const flyN = low ? 36 : 70, flyGeo = new THREE.PlaneGeometry(.3, .21), flyIM = new THREE.InstancedMesh(flyGeo, paper, flyN); flyIM.frustumCulled = false; flyIM.name = 'cartas-ao-vento'; root.add(flyIM);
  const fly = []; for (let i = 0; i < flyN; i++) fly.push({ x: (R() - .5) * 60, y: .5 + R() * 6, z: (R() - .5) * 60, sp: 3 + R() * 4, ph: R() * 6.28, rx: R() * 6, rz: R() * 6 });
  const towerY = heightAt(TOWER.base.x, TOWER.base.z);
  /* Montes de cartas na base da torre. */
  { const heaps = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .3; if (Math.abs(Math.sin(a / 2)) < .2) continue; const r = TOWER.radius + 1.6; heaps.push({ g: new THREE.SphereGeometry(1.4 + (i % 3) * .5, 8, 5), m: M(TOWER.base.x + Math.sin(a) * r, towerY - .35, TOWER.base.z + Math.cos(a) * r, 0, a, 0, 1.3, .38, 1) }); }
    const hm = new THREE.Mesh(mergeGeos(THREE, heaps), paper); hm.receiveShadow = true; hm.name = 'torre-montes-de-cartas'; root.add(hm); }

  /* A torre no horizonte (impostor): mesma silhueta vista a qualquer distância, sem névoa, escalada pela câmera. */
  const far = new THREE.Group(); far.name = 'torre-no-horizonte';
  const farMat = new THREE.MeshBasicMaterial({ color: 0x2b2733, fog: false, transparent: true, opacity: 1, depthWrite: true });
  { const body = mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(7.2, 12.2, 66, 12), m: M(0, 33, 0) }, { g: new THREE.CylinderGeometry(9.6, 7.4, 5, 12), m: M(0, 68, 0) },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ g: new THREE.ConeGeometry(1.2, 7, 5), m: M(Math.sin(i * .785) * 8.6, 73.5, Math.cos(i * .785) * 8.6) }))]);
    far.add(new THREE.Mesh(body, farMat)); }
  const swirlMat = new THREE.SpriteMaterial({ map: swirlTexture(THREE), color: 0x8c7fb0, transparent: true, opacity: .85, depthWrite: false, fog: false });
  const swirl = new THREE.Sprite(swirlMat); swirl.scale.set(150, 150, 1); swirl.position.y = 86; far.add(swirl);
  const swirl2 = new THREE.Sprite(swirlMat.clone()); swirl2.material.opacity = .55; swirl2.scale.set(220, 220, 1); swirl2.position.y = 90; far.add(swirl2);
  far.visible = false; far.frustumCulled = false; far.traverse(o => { o.frustumCulled = false; }); root.add(far);
  const farTmp = new THREE.Vector3(), towerTop = new THREE.Vector3(TOWER.base.x, towerY, TOWER.base.z);

  const solidAt = (x, z) => { for (const o of solids) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < o.r * o.r) return true; } return false; };
  let horizonTris = 0;
  function buildStep(budgetMs = 9) {
    const t0 = performance.now();
    while (tileCursor < tiles.length && performance.now() - t0 < budgetMs) buildTile(tiles[tileCursor++]);
    if (tileCursor >= tiles.length && !horizonTris) horizonTris = buildHorizon() || 1;
    return tileCursor >= tiles.length;
  }

  let flyK = 0;
  /**
   * opts: { camera, showFar (impostor), fogColor, roadWeight (0..1 o herói está na estrada) }
   */
  function update(dt, t, P, opts = {}) {
    const cam = opts.camera;
    // impostor: homotetia a partir da câmera — mesma projeção, sempre dentro do plano de corte
    if (opts.showFar && cam) { const D = cam.position.distanceTo(towerTop); const k = Math.min(1, 520 / Math.max(1, D)), fade = smooth(260, 420, D);
      far.visible = fade > .01; if (far.visible) { farTmp.copy(towerTop).sub(cam.position).multiplyScalar(k).add(cam.position); far.position.copy(farTmp); far.scale.setScalar(k);
        farMat.opacity = fade; swirlMat.opacity = .85 * fade; swirl2.material.opacity = .55 * fade; swirl.material.rotation = t * .05; swirl2.material.rotation = -t * .03;
        if (opts.fogColor) { farMat.color.setRGB(.17, .15, .2).lerp(opts.fogColor, .38 * smooth(400, 1600, D)); } } }
    else far.visible = false;
    // cartas ao vento: em volta do herói quando ele está na estrada
    flyK += ((opts.roadWeight || 0) > .3 && Math.hypot(P.x - TOWER.base.x, P.z - TOWER.base.z) > TOWER.radius + 70 ? 1 : -1) * dt * .7; flyK = clamp(flyK, 0, 1); flyIM.visible = flyK > .01;
    if (flyIM.visible) { const w = windAt(P.x, P.z); for (let i = 0; i < flyN; i++) { const f = fly[i]; f.x += w.x * f.sp * dt; f.z += w.z * f.sp * dt; f.y += Math.sin(t * 2 + f.ph) * dt * .8; f.rx += dt * 3; f.rz += dt * 2.2;
        if (f.x * f.x + f.z * f.z > 34 * 34) { const a = Math.atan2(-w.z, -w.x) + (R() - .5) * 1.8, r = 26 + R() * 6; f.x = Math.cos(a) * r; f.z = Math.sin(a) * r; f.y = .5 + R() * 5; }
        d.position.set(P.x + f.x, heightAt(P.x + f.x, P.z + f.z) + f.y * flyK, P.z + f.z); d.rotation.set(f.rx, f.ph, f.rz); d.scale.setScalar(flyK); d.updateMatrix(); flyIM.setMatrixAt(i, d.matrix); }
      flyIM.instanceMatrix.needsUpdate = true; }
    for (const L of letterItems) if (L.glow && L.group.visible) L.glow.material.opacity = .45 + Math.sin(t * 3 + L.x) * .25;
  }
  function setLetterTaken(id, taken = true) { const L = letterItems.find(l => l.id === id); if (L) { L.taken = taken; L.group.visible = !taken; } }
  return { root, ground, update, buildStep, solidAt, letterItems, setLetterTaken, towerY, stats: () => ({ tiles: tiles.length, built: tileCursor, cells: cellsBuilt, tris: trisBuilt, horizonTris, trees: trees.length, rocks: rocks.length, tufts: tufts.length, posts: posts.length, solids: solids.length }) };
}
