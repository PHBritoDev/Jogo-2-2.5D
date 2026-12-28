/**
 * Mod 418 — Ato V · O PRÊMIO: a VIA DOS CONTRATADOS (BIBLIA.md v2, Ato V; pedido de 10/12/2026: atos longe um do outro,
 * com jornada de verdade). Antes o Coliseu ficava a 150 m de Eldória. Agora ele fica no fim de uma estrada de ~1,4 km que
 * sai da praça da torre de VÉRAXION, desce a serra para o sudeste e termina numa bacia cercada de montanhas.
 *
 * Pesquisa usada (cada lugar da estrada vem de uma coisa real, nada inventado no vazio):
 *  - Edicta munerum: anúncios de jogos pintados de vermelho nas paredes de Pompeia ("haverá caça, haverá toldo").
 *    → os editos pintados nas rochas: "O COLISEU DEVOLVE O QUE VOCÊ PERDEU".
 *  - Ludus: escola de gladiadores. O treino era no palus (poste de madeira) com a rudis (espada de pau); Plínio conta que
 *    eles eram chamados de "hordearii", comedores de cevada, e bebiam cinza de planta depois do treino. Em Pompeia ficou
 *    o grafite "Celadus, suspirium puellarum" (Celado, o suspiro das moças). → a Escola Vazia.
 *  - Ad digitum: o lutador vencido erguia o dedo para pedir a vida. Stans missus: os dois saíam de pé, sem vencedor
 *    (Marcial, Prisco e Vero: os dois ganharam a rudis). → a regra que o herói aprende e usa na última rodada.
 *  - Desenhos a carvão de crianças com lutas de gladiadores, achados em Pompeia em 2024, a um metro do chão.
 *    → o Muro das Crianças e a memória da Lira: "Eu não quero um herói. Quero meu irmão."
 *  - Missilia: fichas jogadas à plateia, trocadas por pão. → os Dourados de Eldória pegando fichas na carroça.
 *  - Via Appia: os túmulos ficavam na estrada, fora da cidade. Epitáfio de Urbico (Milão): "lutou 13 vezes, viveu 22 anos;
 *    a mulher e as filhas puseram; quem vencer, que mate". → a Via dos Túmulos, com o túmulo vazio "PARA O PRÓXIMO".
 *  - Cena libera: a festa pública na véspera dos jogos, quando o povo via de perto quem ia lutar. → a festa dos contratados.
 *  - Juramento do gladiador (Petrônio, Satíricon 117): "ser queimado, amarrado, ferido e morto pelo ferro".
 *    → o contrato que o herói assina na mesa do Editor.
 *
 * Este arquivo: dados + relevo (puro, testado em node) + construtor das malhas (recebe THREE).
 */
import { BORDA_VALE } from './passo-heroi.js';
import { assentaPedra } from './assenta-pedra.js';
import { saiaDoChao } from './saia-chao.js';
import { COLOSSEUM } from './coliseum3d.js';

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
/** Eixo (x, z, cota). 0 = praça da torre (fim da Estrada das Cartas); 16 = centro do Coliseu; 18 = portão leste. */
const AUTHORED = [
  [-866, 912, 90], [-846, 968, 88], [-790, 1008, 85], [-700, 1030, 81], [-590, 1032, 77], [-480, 1012, 71],
  [-370, 996, 65], [-255, 1004, 60], [-140, 1018, 56], [-25, 1006, 52], [90, 982, 48], [200, 966, 45],
  [305, 958, 42], [370, 946, 40], [420, 941, 40], [COLOSSEUM.gate.x - 10, COLOSSEUM.gate.z, 40],
  [COLOSSEUM.center.x, COLOSSEUM.center.z, 40], [COLOSSEUM.center.x + 55, COLOSSEUM.center.z, 40], [COLOSSEUM.center.x + 92, COLOSSEUM.center.z - 2, 40]
];
export const VIA_ROUTE = Object.freeze(AUTHORED.map(([x, z, y]) => Object.freeze({ x, z, y })));
export const VIA_LENGTHS = (() => { const L = [0]; for (let i = 1; i < VIA_ROUTE.length; i++) L.push(L[i - 1] + Math.hypot(VIA_ROUTE[i].x - VIA_ROUTE[i - 1].x, VIA_ROUTE[i].z - VIA_ROUTE[i - 1].z)); return Object.freeze(L); })();
export const VIA_TOTAL = VIA_LENGTHS[VIA_LENGTHS.length - 1];
/** Comprimento até o portão oeste do Coliseu (onde a caminhada do Ato V termina). */
export const VIA_GATE_S = VIA_LENGTHS[15] + 10;
const SEG = VIA_ROUTE.slice(1).map((b, k) => { const a = VIA_ROUTE[k], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; return { a, b, dx, dz, L2, L: Math.sqrt(L2), s0: VIA_LENGTHS[k] }; });

/** Trechos com largura própria (s = comprimento na estrada; w = meia largura do vale). */
export const VIA_SITES = Object.freeze([
  { id: 'saida', s: 0, w: 36, span: 60 }, { id: 'porta', s: 96, w: 12, span: 42 }, { id: 'ludo', s: 300, w: 40, span: 72 },
  { id: 'muro', s: 486, w: 26, span: 50 }, { id: 'missilia', s: 690, w: 40, span: 72 }, { id: 'tumbas', s: 980, w: 17, span: 160 },
  { id: 'veterano', s: 1150, w: 26, span: 40 }, { id: 'festa', s: 1262, w: 46, span: 74 }, { id: 'feira', s: 1372, w: 30, span: 40 },
  { id: 'coliseu', s: VIA_LENGTHS[16], w: 68, span: 120 }
].map(o => Object.freeze(o)));
const BASE_HW = 20, OUTER = 200, PAD_R = 47;
export function viaHalfWidth(s) {
  let hw = BASE_HW, lo = BASE_HW;
  for (const o of VIA_SITES) { const k0 = Math.max(0, 1 - Math.abs(s - o.s) / o.span), k = k0 * k0 * (3 - 2 * k0), v = BASE_HW + (o.w - BASE_HW) * k; if (o.w > BASE_HW) hw = Math.max(hw, v); else lo = Math.min(lo, v); }
  return lo < BASE_HW ? Math.min(hw, lo) : hw;
}
export function viaFloorAt(s) {
  if (s <= 0) return VIA_ROUTE[0].y; if (s >= VIA_TOTAL) return VIA_ROUTE[VIA_ROUTE.length - 1].y;
  let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1), u = t * t * (3 - 2 * t); return g.a.y + (g.b.y - g.a.y) * u;
}
/** Ponto do eixo no comprimento s (off = deslocamento lateral, + à esquerda de quem anda). */
export function viaPoint(s, off = 0) {
  s = clamp(s, 0, VIA_TOTAL); let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1), dx = g.dx / g.L, dz = g.dz / g.L;
  return { x: g.a.x + g.dx * t - dz * off, z: g.a.z + g.dz * t + dx * off, y: viaFloorAt(s), dx, dz, yaw: Math.atan2(dx, dz) };
}
export const VIA_BOX = Object.freeze({ x0: -1110, x1: 940, z0: 680, z1: 1290 });
const BOX = VIA_BOX, GRID_C = 40, GNX = Math.ceil((BOX.x1 - BOX.x0) / GRID_C), GNZ = Math.ceil((BOX.z1 - BOX.z0) / GRID_C);
const NEAR_GRID = (() => { const half = GRID_C * .7072, g = new Uint8Array(GNX * GNZ);
  for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) { const x = BOX.x0 + (i + .5) * GRID_C, z = BOX.z0 + (j + .5) * GRID_C;
    for (const s of SEG) { const t = clamp(((x - s.a.x) * s.dx + (z - s.a.z) * s.dz) / s.L2, 0, 1); if (Math.hypot(x - s.a.x - s.dx * t, z - s.a.z - s.dz * t) < viaHalfWidth(s.s0 + t * s.L) + OUTER + half + 4) { g[j * GNX + i] = 1; break; } } }
  return g; })();
/** Projeção no eixo: d = distância, s = comprimento, hw = meia largura, W = peso (1 dentro do vale e das encostas). */
export function viaQuery(x, z) {
  if (x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1) return null;
  { const i = Math.min(GNX - 1, (x - BOX.x0) / GRID_C | 0), j = Math.min(GNZ - 1, (z - BOX.z0) / GRID_C | 0); if (!NEAR_GRID[j * GNX + i]) return null; }
  let best = 1e18, bs = 0;
  for (const g of SEG) { const t = clamp(((x - g.a.x) * g.dx + (z - g.a.z) * g.dz) / g.L2, 0, 1), ex = x - g.a.x - g.dx * t, ez = z - g.a.z - g.dz * t, d2 = ex * ex + ez * ez; if (d2 < best) { best = d2; bs = g.s0 + t * g.L; } }
  const d = Math.sqrt(best), hw = viaHalfWidth(bs), W = 1 - smooth(hw + OUTER - 60, hw + OUTER, d);
  return W > 0 ? { d, s: bs, hw, W } : null;
}
/** Relevo da via: chão da estrada, encostas de tufo e serras; pátio plano em volta do Coliseu. */
export function viaGround(x, z, q = viaQuery(x, z)) {
  if (!q) return 0;
  const y0 = viaFloorAt(q.s), d = q.d, e = d - q.hw;
  const inner = .04 * Math.max(0, Math.min(d, q.hw) - 5) + (fbm(x * .06, z * .06, 3, 7) - .5) * 1.1 * smooth(4.5, Math.max(6, q.hw), d);
  let h;
  if (e <= 0) h = y0 + inner;
  else { const H = 60 + 120 * fbm(x * .0042 - 3, z * .0042 + 5, 3, 13), L = 74;
    h = y0 + .04 * Math.max(0, q.hw - 5) + H * (1 - Math.exp(-e / L)) * smooth(0, 16, e) + 24 * ridge(x * .011, z * .011, 23) * smooth(12, 90, e) + (fbm(x * .05, z * .05, 3, 37) - .5) * 4 * smooth(2, 20, e); }
  const r = Math.hypot(x - COLOSSEUM.center.x, z - COLOSSEUM.center.z); if (r < PAD_R + 14) { const k = smooth(PAD_R + 14, PAD_R, r); h = h + (VIA_ROUTE[16].y - h) * k; }
  return h;
}
export function viaFree(q) { return !!q && q.W > 0 && q.d < q.hw + BORDA_VALE; }
/** Ponto-guia ~32 m à frente (marcador enquanto o herói anda). */
export function viaGuide(x, z, target = VIA_GATE_S) {
  const q = viaQuery(x, z); if (!q || q.d > q.hw + 40) return viaPoint(0);
  return viaPoint(Math.min(target, q.s + 32));
}

/* ===================== LUGARES ===================== */
const at = (s, off = 0) => { const p = viaPoint(s, off); return { x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, yaw: p.yaw, s }; };
export const S_ = id => VIA_SITES.find(o => o.id === id).s;
/** Editos pintados (cal branca, letras vermelhas), na rocha da beira da estrada. */
export const EDICTS = Object.freeze([
  { id: 'edito-porta', ...at(S_('porta') - 4, 10.5), lines: ['O COLISEU DEVOLVE', 'O QUE VOCÊ PERDEU', '· SETE LUTAS ·', 'ASSINE NA PORTA'] },
  { id: 'edito-toldo', ...at(560, -17), lines: ['HAVERÁ TOLDO', 'HAVERÁ PÃO', 'PARA QUEM ASSISTIR'] },
  { id: 'edito-festa', ...at(1196, 15), lines: ['O EDITOR SAÚDA', 'OS CONTRATADOS', 'FESTA NA VÉSPERA'] }
].map(o => Object.freeze(o)));
export const LUDUS = Object.freeze({ ...at(S_('ludo'), -21), r: 11 });
export const MURO = Object.freeze({ ...at(S_('muro'), 15) });
export const MISSILIA = Object.freeze({ cart: at(S_('missilia'), 12), token: at(S_('missilia') + 9, 4), child: at(S_('missilia') - 6, 9), mother: at(S_('missilia') - 4, 13.5) });
/** Via dos Túmulos: túmulos dos dois lados; quatro têm epitáfio legível. */
export const TOMBS = Object.freeze([
  { id: 'tacio', ...at(870, -12.5), kind: 'altar', text: ['TÁCIO · 13 LUTAS · 22 ANOS', 'A MULHER, LAURA, E A FILHA DE', 'CINCO MESES PUSERAM ESTA PEDRA.', 'QUEM VENCER, QUE MATE.'] },
  { id: 'mae', ...at(935, 12.5), kind: 'round', text: ['AQUI JACI, PADEIRA DE ELDÓRIA.', 'QUERIA O FORNO DE VOLTA.', 'GANHOU SEIS LUTAS.'] },
  { id: 'prisco', ...at(1016, -12.5), kind: 'house', text: ['PRISCO, DUAS VEZES CONTRATADO.', 'GANHOU A ESPADA DE PAU.', 'ASSINOU DE NOVO.'] },
  { id: 'proximo', ...at(1100, 12.5), kind: 'empty', text: ['PARA O PRÓXIMO.'] }
].map(o => Object.freeze(o)));
export const TOMB_FILLERS = Object.freeze([840, 900, 960, 990, 1050, 1075, 1125].map((s, i) => Object.freeze({ ...at(s, (i % 2 ? 1 : -1) * (12.5 + (i % 3))), kind: ['round', 'altar', 'house', 'cippus'][i % 4] })));
export const DESERTOR = Object.freeze({ spot: at(1060, 3), guards: [at(1046, -3), at(1052, 6), at(1040, 2)].map(o => ({ x: o.x, z: o.z })) });
export const VETERANO = Object.freeze({ ...at(S_('veterano'), -9), yaw: 0 });
/** A festa da véspera (cena libera): mesas compridas ao longo da estrada, os seis contratados nos bancos de fora, a mesa
 *  do Editor na cabeceira. Quadro local da festa: lx = ao longo da estrada, lz = para a esquerda de quem anda. */
const FB = viaPoint(S_('festa'), -20), FU = { x: FB.dx, z: FB.dz }, FN = { x: -FB.dz, z: FB.dx };
const festaAt = (lx, lz) => ({ x: Math.round((FB.x + FU.x * lx + FN.x * lz) * 100) / 100, z: Math.round((FB.z + FU.z * lx + FN.z * lz) * 100) / 100 });
export const FESTA = Object.freeze({
  center: Object.freeze({ ...festaAt(0, 0), s: S_('festa') }), yaw: Math.atan2(-FU.z, FU.x),
  editorYaw: Math.atan2(-FU.x, -FU.z), table: Object.freeze(festaAt(18, 0)), editor: Object.freeze({ ...festaAt(19.3, 0), yaw: Math.atan2(-FU.x, -FU.z) }),
  sign: Object.freeze(festaAt(16.2, 0)), rows: [-3.1, 3.1], length: 26, local: festaAt
});
export const CONTRATADOS_SEATS = Object.freeze([0, 1, 2, 3, 4, 5].map(i => { const side = i % 2 ? 1 : -1, p = festaAt(-10 + i * 4, side * 4.15), talk = festaAt(-10 + i * 4, side * 5.7);
  return Object.freeze({ ...p, yaw: Math.atan2(-FN.x * side, -FN.z * side), talk: Object.freeze(talk) }); }));
/** Mod 491: as duas mesas da festa têm 26 m e não se atravessam. A seta escolhe o convidado mais perto (antes ia de um lado
    para o outro das mesas, na ordem da lista) e, se houver mesa no meio, aponta primeiro para a ponta dela. */
const festaLocal = p => { const dx = p.x - FB.x, dz = p.z - FB.z; return [dx * FU.x + dz * FU.z, dx * FN.x + dz * FN.z]; };
const festaFaixa = v => v > 3.1 ? 1 : v < -3.1 ? -1 : 0, PONTA = 14.8;
export function festaProximo(P, faltam) { return faltam.reduce((m, i) => { const t = CONTRATADOS_SEATS[i].talk, d = Math.hypot(t.x - P.x, t.z - P.z); return !m || d < m.d ? { i, d } : m; }, null)?.i ?? -1; }
export function festaCaminho(P, alvo) {
  const [u, v] = festaLocal(P), [tu, tv] = festaLocal(alvo), a = festaFaixa(v), b = festaFaixa(tv);
  if (a === b || Math.abs(u) > 24 || Math.abs(u) > PONTA - 1 && Math.abs(tu) > PONTA - 1 && u * tu > 0) return alvo;
  const e = Math.abs(u) > PONTA - 1 ? Math.sign(u) : Math.abs(PONTA - u) + Math.abs(PONTA - tu) < Math.abs(PONTA + u) + Math.abs(PONTA + tu) ? 1 : -1;
  return Math.abs(u) > PONTA - 1 ? festaAt(e * PONTA, b ? b * 5.4 : 0) : festaAt(e * PONTA, a ? a * 5.4 : v);
}
/** Eventos de descoberta (uma vez por aparelho). r = raio. */
export const VIA_EVENTS = Object.freeze([
  { id: 'porta', ...at(S_('porta')), r: 16, title: 'A PORTA DO SUL', line: 'A serra se fecha numa fenda. Na rocha caiada, em letras vermelhas: "O COLISEU DEVOLVE O QUE VOCÊ PERDEU." Embaixo, à faca: "devolveu meu pai em ouro".' },
  { id: 'ludo', ...LUDUS, r: 22, title: 'A ESCOLA VAZIA', line: 'Postes de treino rachados de tanto golpe, espadas de pau, tigelas de cevada. Na parede: "QUEM ERGUE O DEDO PEDE A VIDA." Ao lado, outra mão: "Celado, o suspiro das moças. 3 vitórias."' },
  { id: 'toldo', ...EDICTS[1], r: 14, title: 'O EDITO DO TOLDO', line: 'Pintura nova sobre pintura velha. "Haverá toldo, haverá pão para quem assistir." Por baixo ainda se lê a de antes: "Haverá chuva de moedas."' },
  { id: 'missilia', ...MISSILIA.cart, r: 18, title: 'AS FICHAS DO PÃO', line: 'Uma carroça joga fichas de madeira para gente dourada até a cintura. Cada ficha vale um pão. "Um pão por luta assistida", diz a tábua.' },
  { id: 'tumbas', ...TOMBS[0], r: 18, title: 'A VIA DOS TÚMULOS', line: 'Dos dois lados, túmulos de quem perdeu. Em cada um, o que a pessoa queria de volta. Nenhum diz se conseguiu.' },
  { id: 'coliseu', x: COLOSSEUM.gate.x - 30, z: COLOSSEUM.gate.z, r: 30, title: 'O COLISEU', line: 'Três andares de arcos. Lá dentro, uma multidão que não se mexe quando ninguém luta. Quem perdeu fica: o Coliseu guarda tudo.' }
].map(o => Object.freeze(o)));
/** Textos curtos para ler de perto (botão LER). */
export const VIA_READABLES = Object.freeze([
  ...EDICTS.map(e => ({ id: e.id, x: e.x, z: e.z, r: 4.2, who: 'Edito pintado', text: '"' + e.lines.join(' ') + '"' })),
  ...TOMBS.map(t => ({ id: 'tumulo-' + t.id, x: t.x, z: t.z, r: 4, who: 'Epitáfio', text: t.text.join(' ') })),
  { id: 'celado', x: LUDUS.x, z: LUDUS.z, r: 6, who: 'Parede da escola', text: '"Quem ergue o dedo pede a vida. Se o juiz deixar, os dois saem de pé." Embaixo, em letra de aluno: "Celado, o suspiro das moças."' }
].map(o => Object.freeze(o)));
/** Abrigos (viagem rápida) e pontos do mapa. */
export const VIA_SHELTERS = Object.freeze([
  { id: 'abrigo-via-coliseu', name: 'Abrigo do Coliseu', ...at(S_('festa') - 34, 14) }
].map(({ yaw, s, ...w }) => Object.freeze(w)));
export const VIA_POIS = Object.freeze([
  { id: 'via-porta', name: 'Porta do Sul', ...at(S_('porta')), kind: 'danger', revealRadius: 26 },
  { id: 'via-escola', name: 'Escola Vazia', ...LUDUS, kind: 'clearing', revealRadius: 30 },
  { id: 'via-muro', name: 'Muro das Crianças', ...MURO, kind: 'secret', revealRadius: 20 },
  { id: 'via-fichas', name: 'Carroça das Fichas', ...MISSILIA.cart, kind: 'camp', revealRadius: 30 },
  { id: 'via-tumulos', name: 'Via dos Túmulos', ...at(985), kind: 'danger', revealRadius: 34 },
  { id: 'via-festa', name: 'Festa da Véspera', ...FESTA.center, kind: 'village', revealRadius: 34 }
].map(({ yaw, s, ...p }) => Object.freeze(p)));
export const VIA_CHECKPOINTS = Object.freeze([60, 200, 400, 600, 800, 1000, 1180, 1320].map((s, i) => Object.freeze({ id: 'via-cp' + i, ...at(s) })));

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Tábua/parede pintada: cal com letras vermelhas (editos) ou pedra com letras entalhadas (epitáfios). */
function paintTexture(THREE, lines, { w = 512, h = 320, bg = '#e8e0cc', fg = '#a3261c', font = 'bold 46px serif', grime = .22 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), R = rng(lines.join('').length * 31 + w);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,45,30,${grime * R()})`; g.fillRect(R() * w, R() * h, 4 + R() * 60, 1 + R() * 3); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font;
  const step = h / (lines.length + 1); lines.forEach((l, i) => { g.save(); g.translate(w / 2, step * (i + 1)); g.rotate((R() - .5) * .02); g.fillText(l, 0, 0); g.restore(); });
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(232,224,204,${.5 * R()})`; g.fillRect(R() * w, R() * h, 2 + R() * 14, 2 + R() * 9); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
/** Desenhos a carvão de criança: lutadores de palito, um escudo, a plateia de bolinhas, e (num canto) dois irmãos de mão dada. */
function charcoalTexture(THREE) {
  const w = 1024, h = 384, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), R = rng(2024);
  g.fillStyle = '#cdbfa2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(90,70,50,${.12 * R()})`; g.fillRect(R() * w, R() * h, 3 + R() * 50, 1 + R() * 4); }
  g.strokeStyle = 'rgba(30,26,24,.85)'; g.lineCap = 'round'; g.lineJoin = 'round';
  const wob = (x, y) => [x + (R() - .5) * 2.4, y + (R() - .5) * 2.4];
  const line = (pts, wd = 4) => { g.lineWidth = wd; g.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = wob(x, y); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); };
  const fighter = (x, y, s, dir, shield) => { g.beginPath(); g.lineWidth = 4; g.arc(x, y - 62 * s, 11 * s, 0, 6.3); g.stroke(); line([[x, y - 50 * s], [x, y - 18 * s]]); line([[x, y - 18 * s], [x - 12 * s, y]]); line([[x, y - 18 * s], [x + 12 * s, y]]);
    line([[x, y - 42 * s], [x + dir * 26 * s, y - 52 * s], [x + dir * 52 * s, y - 70 * s]]); line([[x, y - 42 * s], [x - dir * 18 * s, y - 34 * s]]);
    if (shield) { g.lineWidth = 3; g.beginPath(); g.ellipse(x - dir * 22 * s, y - 34 * s, 10 * s, 15 * s, 0, 0, 6.3); g.stroke(); } };
  fighter(250, 300, 1.25, 1, true); fighter(430, 300, 1.25, -1, false); line([[300, 160], [330, 132]], 3); line([[318, 150], [338, 150]], 3);
  for (let i = 0; i < 26; i++) { g.beginPath(); g.lineWidth = 2.5; g.arc(140 + i * 17 + (R() - .5) * 6, 82 + (i % 3) * 14, 6, 0, 6.3); g.stroke(); }
  g.font = 'bold 30px serif'; g.fillStyle = 'rgba(30,26,24,.8)'; g.fillText('VENCI', 236, 330); g.fillText('13', 470, 196);
  // dois irmãos de mão dada (o maior com uma espada riscada por cima, com força)
  const kid = (x, y, s) => { g.beginPath(); g.lineWidth = 4; g.arc(x, y - 52 * s, 10 * s, 0, 6.3); g.stroke(); line([[x, y - 42 * s], [x, y - 14 * s]]); line([[x, y - 14 * s], [x - 10 * s, y]]); line([[x, y - 14 * s], [x + 10 * s, y]]); };
  kid(760, 320, 1.3); kid(830, 320, 1); line([[760, 290], [796, 296], [830, 300]], 3);
  line([[742, 300], [700, 236]], 3); g.lineWidth = 7; g.strokeStyle = 'rgba(25,20,18,.9)'; line([[690, 226], [760, 290]], 7); line([[694, 292], [758, 228]], 7);
  // Mod 448: o desenho novo da Lira, mais escuro que os outros: um pão partido, com uma metade maior
  g.strokeStyle = 'rgba(12,9,8,1)'; g.lineWidth = 7; g.beginPath(); g.ellipse(915, 250, 44, 33, 0, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.ellipse(940, 250, 23, 20, 0, -Math.PI * .5, Math.PI * .5); g.stroke();
  line([[915, 217], [922, 230], [911, 242], [922, 256], [912, 270], [915, 283]], 6); line([[940, 230], [934, 241], [943, 252], [935, 262], [940, 270]], 6); line([[890, 236], [900, 250]], 5); line([[884, 254], [894, 266]], 5);
  g.strokeStyle = 'rgba(25,20,18,.9)';
  g.beginPath(); g.lineWidth = 3; g.arc(930, 70, 26, 0, 6.3); g.stroke(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; line([[930 + Math.cos(a) * 34, 70 + Math.sin(a) * 34], [930 + Math.cos(a) * 48, 70 + Math.sin(a) * 48]], 2.5); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

/**
 * Constrói o mundo da via. `heightAt` = relevo final do jogo. `skipTile(x, z)` = célula que outra malha já cobre
 * (a Estrada das Cartas na praça da torre). O chão é montado aos poucos (`buildStep`).
 */
export function createViaWorld(THREE, { heightAt, low = false, detail = null, softDot = null, near = { x: VIA_ROUTE[0].x, z: VIA_ROUTE[0].z }, skipTile = null } = {}) {
  const root = new THREE.Group(); root.name = 'via-dos-contratados';
  // grade alinhada com a da Estrada das Cartas (X0 = -1130, Z0 = -20), para as duas malhas se encontrarem sem fresta
  const R = rng(1418), cell = low ? 7 : 5, X0 = -1130 + Math.floor((BOX.x0 + 1130) / cell) * cell, Z0 = -20 + Math.floor((BOX.z0 + 20) / cell) * cell;
  const NX = Math.ceil((BOX.x1 - X0) / cell) + 1, NZ = Math.ceil((BOX.z1 - Z0) / cell) + 1, TILE = 40;
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0, map: detail || null, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, emissive: 0x1c1a12, emissiveIntensity: 1 });
  const ground = new THREE.Group(); ground.name = 'via-chao'; root.add(ground);
  const tiles = []; for (let tj = 0; tj < NZ - 1; tj += TILE) for (let ti = 0; ti < NX - 1; ti += TILE) { const cx = X0 + (ti + TILE / 2) * cell, cz = Z0 + (tj + TILE / 2) * cell; tiles.push({ ti, tj, d: Math.hypot(cx - near.x, cz - near.z) }); }
  tiles.sort((a, b) => a.d - b.d);
  let tileCursor = 0, cellsBuilt = 0, trisBuilt = 0;
  // Paleta do sul: capim seco, terra ocre, tufo amarelado, basalto do calçamento romano, areia batida perto do Coliseu.
  const C = { grass: [.36, .38, .2], dry: [.5, .45, .27], ochre: [.52, .4, .26], tuff: [.56, .5, .4], tuff2: [.46, .41, .33], basalt: [.3, .3, .31], joint: [.2, .2, .2], curb: [.5, .48, .44], sand: [.62, .52, .38], scrub: [.27, .31, .17], far: [.34, .33, .26] };
  const mix = (a, b, t, o, k) => { for (let c = 0; c < 3; c++) o[k + c] = a[c] + (b[c] - a[c]) * t; };
  const colX = COLOSSEUM.center.x, colZ = COLOSSEUM.center.z;
  function buildTile(t) {
    const w = Math.min(TILE, NX - 1 - t.ti) + 1, h = Math.min(TILE, NZ - 1 - t.tj) + 1, W2 = w + 2, H2 = h + 2;
    const hs = new Float32Array(W2 * H2), qs = new Array(w * h); let any = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + (t.ti + i) * cell, z = Z0 + (t.tj + j) * cell, q = viaQuery(x, z); qs[j * w + i] = q; if (q) any = true; }
    if (!any) return;
    const keep = []; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; if (!(qs[a] || qs[a + 1] || qs[a + w] || qs[a + w + 1])) continue;
      if (skipTile && skipTile(X0 + (t.ti + i + .5) * cell, Z0 + (t.tj + j + .5) * cell)) continue; keep.push(a); }
    if (!keep.length) return;
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) hs[j * W2 + i] = heightAt(X0 + (t.ti + i - 1) * cell, Z0 + (t.tj + j - 1) * cell);
    const P = new Float32Array(w * h * 3), N = new Float32Array(w * h * 3), Cc = new Float32Array(w * h * 3), UV = new Float32Array(w * h * 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, x = X0 + (t.ti + i) * cell, z = Z0 + (t.tj + j) * cell, y = hs[(j + 1) * W2 + i + 1];
      P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; UV[k * 2] = x * .12; UV[k * 2 + 1] = z * .12;
      const hx = hs[(j + 1) * W2 + i + 2] - hs[(j + 1) * W2 + i], hz = hs[(j + 2) * W2 + i + 1] - hs[j * W2 + i + 1], l = Math.hypot(hx, 2 * cell, hz);
      const nx = -hx / l, ny = 2 * cell / l, nz = -hz / l; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz;
      const q = qs[k] || viaQuery(x, z), o = k * 3;
      if (!q) { for (let c = 0; c < 3; c++) Cc[o + c] = C.far[c]; continue; }
      const n = fbm(x * .03, z * .03, 3, 4), steep = smooth(.82, .55, ny), rel = y - viaFloorAt(q.s);
      mix(C.grass, C.dry, smooth(.3, .72, n + .15 * smooth(600, 1300, q.s)), Cc, o);
      if (q.d > q.hw) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, n > .55 ? C.ochre : C.scrub, smooth(0, 40, q.d - q.hw) * .55, Cc, o); }
      if (steep > 0) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, n > .48 ? C.tuff : C.tuff2, steep, Cc, o); }
      if (rel > 110) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, C.tuff, smooth(110, 150, rel) * .6, Cc, o); }
      // pátio de areia batida em volta do Coliseu
      const rc = Math.hypot(x - colX, z - colZ); if (rc < 70) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, C.sand, smooth(70, 50, rc), Cc, o); }
      // calçamento de basalto (como a Via Appia) com meio-fio de pedra clara; juntas escuras em losango
      if (q.d < 3.6 && q.s > 26) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]], u = x * .9 + z * .9, v = x * .9 - z * .9, jn = Math.min(Math.abs(u - Math.round(u)), Math.abs(v - Math.round(v))) < .09;
        mix(b, q.d > 3 ? C.curb : jn ? C.joint : C.basalt, smooth(3.6, 3.1, q.d) * smooth(26, 60, q.s), Cc, o); }
      const shade = .9 + .14 * hash2(x, z, 11); for (let c = 0; c < 3; c++) Cc[o + c] *= shade;
      if (q.W < 1) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(C.far, b, q.W, Cc, o); }
    }
    const I = []; for (const a of keep) { const b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); }
    const S = saiaDoChao(keep, w, h, { P, N, C: Cc, UV }, I); // Mod 482: sem fresta de céu onde o chão da estrada acaba
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(S.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(S.N, 3)); g.setAttribute('color', new THREE.BufferAttribute(S.C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(S.UV, 2)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.name = 'via-chao'; ground.add(m); cellsBuilt += keep.length; trisBuilt += keep.length * 2;
  }

  /* --- materiais --- */
  const tuff = new THREE.MeshStandardMaterial({ color: 0xb9a888, roughness: .95, flatShading: true });
  const marble = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: .8 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4d34, roughness: .95 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x3f2d20, roughness: 1 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x8a2a20, roughness: .9, side: THREE.DoubleSide });
  const linen = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: .95, side: THREE.DoubleSide });
  const clay = new THREE.MeshStandardMaterial({ color: 0x9a5a3a, roughness: .9 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: .85, roughness: .3, emissive: 0x3a2604, emissiveIntensity: .8 });
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const solids = [], d = new THREE.Object3D();
  const place = (obj, x, z, yaw = 0, dy = 0) => { obj.position.set(x, heightAt(x, z) + dy, z); obj.rotation.y = yaw; root.add(obj); return obj; };
  const toW = (o, lx, lz) => { const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y); return { x: o.position.x + lx * c + lz * s, z: o.position.z - lx * s + lz * c }; };
  const panel = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .95, side: THREE.DoubleSide }));
  /** o rosto de uma placa olha para a estrada: yaw do grupo = direção de quem lê. */
  const faceRoad = (p) => { const a = viaPoint(p.s); return Math.atan2(a.x - p.x, a.z - p.z); };

  /* Editos: placa de cal numa rocha de tufo. */
  for (const e of EDICTS) { const g = new THREE.Group(); const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), tuff); rock.scale.set(1.5, 1.25, .75); rock.position.y = 1.2; rock.castShadow = true; g.add(rock);
    const p = panel(paintTexture(THREE, e.lines), 2.6, 1.6); p.position.set(0, 1.55, .9); p.rotation.x = -.06; g.add(p); g.name = e.id; place(g, e.x, e.z, faceRoad(e)); solids.push({ x: e.x, z: e.z, r: 2.4 }); }

  /* A Escola Vazia (ludus): paliçada em anel com um vão, postes de treino rachados, a estante de espadas de pau,
     a mesa com tigelas de cevada e o muro com a regra pintada e o grafite do Celado. */
  { const g = new THREE.Group(), r = LUDUS.r, parts = [], posts = [], openA = 0;
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - openA), Math.cos(a - openA))) < .32) continue; if (i % 7 === 3) continue;
      const hh = 2.1 + .5 * hash2(i, 1, 2); parts.push({ g: new THREE.CylinderGeometry(.13, .16, hh, 5), m: M(Math.sin(a) * r, hh / 2, Math.cos(a) * r, 0, 0, (i % 9 === 0) ? .28 : 0) }); }
    for (let i = 0; i < 5; i++) { const a = 2.2 + i * .55, pr = 5.2; posts.push({ g: new THREE.CylinderGeometry(.2, .24, 1.8, 7), m: M(Math.sin(a) * pr, .9, Math.cos(a) * pr, 0, 0, (i === 2 ? .12 : 0)) }); }
    const pal = new THREE.Mesh(mergeGeos(THREE, parts), darkWood); pal.castShadow = true; g.add(pal); const pm = new THREE.Mesh(mergeGeos(THREE, posts), wood); pm.castShadow = true; g.add(pm);
    const rack = []; rack.push({ g: new THREE.BoxGeometry(2.4, .1, .1), m: M(-4.2, 1.2, -6.4) }, { g: new THREE.BoxGeometry(2.4, .1, .1), m: M(-4.2, .5, -6.4) }, { g: new THREE.CylinderGeometry(.05, .05, 1.4, 4), m: M(-5.3, .7, -6.4) }, { g: new THREE.CylinderGeometry(.05, .05, 1.4, 4), m: M(-3.1, .7, -6.4) });
    for (let i = 0; i < 6; i++) rack.push({ g: new THREE.BoxGeometry(.07, 1.15, .045), m: M(-5 + i * .34, .85, -6.32, 0, 0, .08) });
    for (let i = 0; i < 5; i++) rack.push({ g: new THREE.BoxGeometry(.07, 1.15, .045), m: M(-1 + i * .9 + (i % 2) * .3, .05, -3 + i * 1.1, Math.PI / 2, i * 1.3, 0) });
    g.add(new THREE.Mesh(mergeGeos(THREE, rack), wood));
    const table = new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(2.6, .1, .9), m: M(3.6, .8, -5.6) }, { g: new THREE.BoxGeometry(.1, .8, .8), m: M(2.4, .4, -5.6) }, { g: new THREE.BoxGeometry(.1, .8, .8), m: M(4.8, .4, -5.6) }]), wood); g.add(table);
    const bowls = []; for (let i = 0; i < 6; i++) bowls.push({ g: new THREE.SphereGeometry(.17, 8, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m: M(2.7 + (i % 3) * .75, .99, -5.85 + (i > 2 ? .45 : 0), Math.PI, 0, 0) }); g.add(new THREE.Mesh(mergeGeos(THREE, bowls), clay));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, .5), tuff); wall.position.set(0, 1.4, -8.6); wall.castShadow = true; g.add(wall);
    const rule = panel(paintTexture(THREE, ['QUEM ERGUE O DEDO', 'PEDE A VIDA'], { w: 512, h: 220, font: 'bold 50px serif' }), 4.4, 1.5); rule.position.set(0, 1.75, -8.33); g.add(rule);
    const graf = panel(paintTexture(THREE, ['CELADO', 'O SUSPIRO DAS MOÇAS', 'III'], { w: 256, h: 192, bg: '#b9a888', fg: '#3a2c22', font: 'italic 28px serif', grime: .3 }), 1.3, .95); graf.position.set(2.65, .85, -8.33); g.add(graf);
    g.name = 'escola-vazia'; place(g, LUDUS.x, LUDUS.z, faceRoad(LUDUS), -.1); g.updateMatrixWorld(true);
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - openA), Math.cos(a - openA))) < .32 || i % 7 === 3) continue; solids.push({ ...toW(g, Math.sin(a) * r, Math.cos(a) * r), r: .3 }); }
    for (let i = 0; i < 5; i++) { const a = 2.2 + i * .55; solids.push({ ...toW(g, Math.sin(a) * 5.2, Math.cos(a) * 5.2), r: .3 }); }
    for (let k = -3; k <= 3; k++) solids.push({ ...toW(g, k, -8.6), r: .45 }); solids.push({ ...toW(g, -4.2, -6.4), r: .7 }, { ...toW(g, 3.6, -5.6), r: .8 }); }

  /* O Muro das Crianças: um pedaço de casa caída; os desenhos ficam a um metro do chão, na altura de quem desenhou. */
  { const g = new THREE.Group(); const wall = new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(7.2, 2.2, .55), m: M(0, 1.1, 0) }, { g: new THREE.BoxGeometry(2.4, .9, .55), m: M(-2.4, 2.6, 0) }, { g: new THREE.BoxGeometry(.55, 1.6, 3), m: M(3.4, .8, -1.4, 0, 0, .04) }]), tuff);
    wall.castShadow = true; g.add(wall); const art = panel(charcoalTexture(THREE), 5.8, 2.1); art.position.set(-.2, 1.05, .29); g.add(art);
    const rubble = []; for (let i = 0; i < 9; i++) rubble.push({ g: new THREE.BoxGeometry(.5 + R() * .5, .3 + R() * .3, .4 + R() * .4), m: M(-3 + R() * 6, .15, -1.2 - R() * 1.6, 0, R() * 3, 0) }); g.add(new THREE.Mesh(mergeGeos(THREE, rubble), tuff));
    g.name = 'muro-das-criancas'; place(g, MURO.x, MURO.z, faceRoad(MURO), -.05); g.updateMatrixWorld(true); for (let k = -3.5; k <= 3.5; k += .9) solids.push({ ...toW(g, k, 0), r: .42 }); for (let k = 0; k < 3; k++) solids.push({ ...toW(g, 3.4, -k), r: .42 }); }

  /* Carroça das fichas (missilia): carroça com cesto e a tábua "UM PÃO POR LUTA ASSISTIDA"; fichas de madeira no chão. */
  { const g = new THREE.Group(), C2 = MISSILIA.cart;
    g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(3, .14, 1.7), m: M(0, 1, 0) }, { g: new THREE.BoxGeometry(3, .55, .08), m: M(0, 1.33, .82) }, { g: new THREE.BoxGeometry(3, .55, .08), m: M(0, 1.33, -.82) }, { g: new THREE.BoxGeometry(.08, .55, 1.7), m: M(1.5, 1.33, 0) }, { g: new THREE.BoxGeometry(2.4, .1, .1), m: M(2.6, .8, 0, 0, 0, -.2) }]), wood));
    const wheels = mergeGeos(THREE, [{ g: new THREE.TorusGeometry(.55, .07, 5, 14), m: M(-.8, .58, .95) }, { g: new THREE.TorusGeometry(.55, .07, 5, 14), m: M(-.8, .58, -.95) }]); g.add(new THREE.Mesh(wheels, darkWood));
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(.55, .42, .6, 10), new THREE.MeshStandardMaterial({ color: 0x9a7a4a, roughness: 1 })); basket.position.set(-.4, 1.4, 0); g.add(basket);
    const tk = []; for (let i = 0; i < 22; i++) tk.push({ g: new THREE.CylinderGeometry(.07, .07, .02, 8), m: M(-.4 + (R() - .5) * .7, 1.72, (R() - .5) * .7) }); for (let i = 0; i < 40; i++) { const a = R() * 6.28, rr = 2 + R() * 5; tk.push({ g: new THREE.CylinderGeometry(.07, .07, .02, 8), m: M(Math.cos(a) * rr, .02, Math.sin(a) * rr) }); }
    g.add(new THREE.Mesh(mergeGeos(THREE, tk), new THREE.MeshStandardMaterial({ color: 0xc69a5a, roughness: .8 })));
    const board = panel(paintTexture(THREE, ['UM PÃO', 'POR LUTA ASSISTIDA'], { w: 384, h: 192, bg: '#8a6a44', fg: '#1d1209', font: 'bold 34px serif' }), 1.6, .8); board.position.set(.4, 2.05, .85); g.add(board);
    g.name = 'carroca-das-fichas'; place(g, C2.x, C2.z, faceRoad(C2) + Math.PI / 2); solids.push({ x: C2.x, z: C2.z, r: 1.9 }); }

  /* Via dos Túmulos: altar (cipo), redondo (como os da Via Appia), casinha com frontão e o túmulo vazio. */
  const tombGeo = {
    altar: mergeGeos(THREE, [{ g: new THREE.BoxGeometry(1.6, .35, 1.6), m: M(0, .17, 0) }, { g: new THREE.BoxGeometry(1.2, 1.6, 1.2), m: M(0, 1.1, 0) }, { g: new THREE.BoxGeometry(1.5, .3, 1.5), m: M(0, 2.05, 0) }, { g: new THREE.CylinderGeometry(.2, .2, 1.5, 8), m: M(0, 2.3, 0, 0, 0, Math.PI / 2) }]),
    round: mergeGeos(THREE, [{ g: new THREE.BoxGeometry(4.2, 1.4, 4.2), m: M(0, .7, 0) }, { g: new THREE.CylinderGeometry(1.9, 1.9, 2.4, 16), m: M(0, 2.6, 0) }, { g: new THREE.ConeGeometry(2, .9, 16), m: M(0, 4.25, 0) }]),
    house: mergeGeos(THREE, [{ g: new THREE.BoxGeometry(2.6, 2.4, 2.2), m: M(0, 1.2, 0) }, { g: new THREE.CylinderGeometry(1.5, 1.5, 2.4, 3, 1), m: M(0, 2.75, 0, Math.PI / 2, 0, Math.PI / 2, .55, 1, .6) }]),
    cippus: mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.6, 1.3, .35), m: M(0, .65, 0) }, { g: new THREE.CylinderGeometry(.3, .3, .35, 10, 1, false, 0, Math.PI), m: M(0, 1.3, 0, Math.PI / 2, 0, Math.PI / 2) }]),
    empty: mergeGeos(THREE, [{ g: new THREE.BoxGeometry(2.2, .25, 1.1), m: M(0, .12, -.9) }, { g: new THREE.BoxGeometry(2.2, .7, .12), m: M(0, .35, .0) }, { g: new THREE.BoxGeometry(2.2, .7, .12), m: M(0, .35, -1.8) }, { g: new THREE.BoxGeometry(.12, .7, 1.8), m: M(1.1, .35, -.9) }, { g: new THREE.BoxGeometry(.12, .7, 1.8), m: M(-1.1, .35, -.9) }])
  };
  const tombR = { altar: 1, round: 2.4, house: 1.6, cippus: .45, empty: 1.3 };
  for (const t of [...TOMBS, ...TOMB_FILLERS]) { const g = new THREE.Group(), m = new THREE.Mesh(tombGeo[t.kind], t.kind === 'round' || t.kind === 'cippus' ? marble : tuff); m.castShadow = true; m.receiveShadow = true; g.add(m);
    if (t.text) { const pl = panel(paintTexture(THREE, t.text, { w: 512, h: 256, bg: '#d4ccb8', fg: '#3a332c', font: 'bold 30px serif', grime: .35 }), t.kind === 'empty' ? 1.6 : 1.5, t.kind === 'empty' ? .55 : .8);
      const dy = { altar: 1.15, round: .75, house: 1.25, empty: .4 }[t.kind], dz = { altar: .61, round: 2.12, house: 1.12, empty: .07 }[t.kind]; pl.position.set(0, dy, dz); g.add(pl); }
    if (t.kind === 'empty') { const dirt = new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, 1.3), new THREE.MeshStandardMaterial({ color: 0x5a4430, roughness: 1 })); dirt.position.set(2.1, .2, -.8); dirt.rotation.y = .3; g.add(dirt); }
    const yaw = faceRoad(t); place(g, t.x, t.z, yaw); const dz = t.kind === 'empty' ? -.9 : 0; solids.push({ ...toW(g, 0, dz), r: tombR[t.kind] }); }
  /* Ciprestes e pinheiros-mansos ao longo dos túmulos (a silhueta da Via Appia) e oliveiras/arbustos no resto. */
  const cypress = mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.14, .2, 1.4, 5), m: M(0, .7, 0) }, { g: new THREE.ConeGeometry(.85, 5.4, 7), m: M(0, 3.6, 0) }, { g: new THREE.ConeGeometry(.62, 3.2, 7), m: M(0, 5.9, 0) }]);
  const umbrella = mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.22, .34, 6.2, 6), m: M(0, 3.1, 0, 0, 0, .06) }, { g: new THREE.SphereGeometry(3.2, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), m: M(.3, 6, 0, 0, 0, 0, 1, .42, 1) }, { g: new THREE.SphereGeometry(2.2, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), m: M(-1.6, 5.6, .9, 0, 0, 0, 1, .4, 1) }]);
  const olive = mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.18, .3, 1.6, 5), m: M(0, .8, 0, .12, 0, .1) }, { g: new THREE.IcosahedronGeometry(1.5, 0), m: M(.2, 2.2, 0, 0, 0, 0, 1.2, .75, 1.1) }, { g: new THREE.IcosahedronGeometry(1.1, 0), m: M(-.8, 1.9, .5, 0, 0, 0, 1, .7, 1) }]);
  const trees = { cypress: [], umbrella: [], olive: [] };
  const avoid = [LUDUS, MURO, MISSILIA.cart, FESTA.center, FESTA.table, VETERANO, ...EDICTS, ...TOMBS, ...TOMB_FILLERS, ...VIA_SHELTERS];
  const okSpot = (x, z, r) => !avoid.some(o => Math.hypot(o.x - x, o.z - z) < r) && Math.hypot(x - colX, z - colZ) > 62;
  for (let s = 820; s < 1140; s += 15) for (const side of [-1, 1]) { const p = viaPoint(s + (R() - .5) * 6, side * (16.5 + R() * 3)); if (okSpot(p.x, p.z, 4.5)) trees.cypress.push({ x: p.x, z: p.z, s: .85 + R() * .45 }); }
  for (let i = 0; i < 9000 && trees.umbrella.length + trees.olive.length + trees.cypress.length < (low ? 300 : 560); i++) {
    const s = 40 + R() * (VIA_TOTAL - 40), hw = viaHalfWidth(s), off = (R() < .5 ? -1 : 1) * (hw + 2 + (R() < .6 ? R() * 30 : R() * 90)), p = viaPoint(s, off), q = viaQuery(p.x, p.z);
    if (!q || q.W < .9 || q.d < q.hw + 1.5 || !okSpot(p.x, p.z, 9)) continue; const y = heightAt(p.x, p.z), rel = y - viaFloorAt(q.s); if (rel > 80) continue;
    const slope = Math.hypot(heightAt(p.x + 2, p.z) - heightAt(p.x - 2, p.z), heightAt(p.x, p.z + 2) - heightAt(p.x, p.z - 2)) / 4; if (slope > 1.1) continue;
    const k = R(); (k < .3 ? trees.umbrella : k < .45 ? trees.cypress : trees.olive).push({ x: p.x, z: p.z, s: .7 + R() * .7 }); }
  const treeMats = { cypress: new THREE.MeshStandardMaterial({ color: 0x2c4026, roughness: .95, flatShading: true }), umbrella: new THREE.MeshStandardMaterial({ color: 0x3f5a2e, roughness: .95, flatShading: true }), olive: new THREE.MeshStandardMaterial({ color: 0x6f7a52, roughness: .95, flatShading: true }) };
  const treeGeos = { cypress, umbrella, olive }, treeIMs = [];
  for (const k of Object.keys(trees)) { const L = trees[k], im = new THREE.InstancedMesh(treeGeos[k], treeMats[k], Math.max(1, L.length)); im.count = L.length; const tc = new THREE.Color();
    L.forEach((t, i) => { d.position.set(t.x, heightAt(t.x, t.z) - .15, t.z); d.rotation.set(0, hash2(t.x, t.z, 1) * 6.28, 0); d.scale.setScalar(t.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); tc.setRGB(.82 + .3 * hash2(t.x, t.z, 3), .85 + .25 * hash2(t.x, t.z, 5), .8 + .25 * hash2(t.x, t.z, 7)); im.setColorAt(i, tc);
      const q = viaQuery(t.x, t.z); if (q && q.d < q.hw + 6) solids.push({ x: t.x, z: t.z, r: k === 'umbrella' ? .5 : .4 }); });
    if (im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = true; im.name = 'via-' + k; root.add(im); treeIMs.push(im); }
  /* Rochas de tufo e touceiras de capim seco. */
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 + .2 * Math.sin(p.getX(i) * 5.1 + p.getZ(i) * 3.7); p.setXYZ(i, p.getX(i) * v, p.getY(i) * .6 * v, p.getZ(i) * v); } rockGeo.computeVertexNormals(); }
  const rocks = []; for (let i = 0; i < 4000 && rocks.length < (low ? 110 : 200); i++) { const s = 60 + R() * (VIA_GATE_S - 120), off = (R() < .5 ? -1 : 1) * (viaHalfWidth(s) * (.55 + R() * .9)), p = viaPoint(s, off), q = viaQuery(p.x, p.z); if (!q || q.W < .9 || q.d < 6 || !okSpot(p.x, p.z, 10)) continue; rocks.push({ x: p.x, z: p.z, s: .5 + R() * 1.5, yaw: R() * 6.28 }); }
  const rockIM = new THREE.InstancedMesh(rockGeo, tuff, Math.max(1, rocks.length)); rockIM.count = rocks.length;
  rocks.forEach((r, i) => { assentaPedra(THREE, d, heightAt, r.x, r.z, r.s, r.yaw, r.s * .22); d.scale.set(r.s * 1.3, r.s, r.s); d.updateMatrix(); rockIM.setMatrixAt(i, d.matrix); if (r.s > .65) for (const l of [-.4, .4]) solids.push({ x: r.x + Math.cos(r.yaw) * r.s * l, z: r.z - Math.sin(r.yaw) * r.s * l, r: r.s }); /* Mod 482: a pedra é comprida (dois círculos) e as médias também seguram o herói */ });
  rockIM.castShadow = true; rockIM.receiveShadow = true; rockIM.name = 'via-rochas'; root.add(rockIM);
  const tuft = (() => { const P = [], Nn = []; for (let k = 0; k < 7; k++) { const a = k * 2.399, r = .05 + .12 * (k % 3), lean = .2 + .1 * (k % 2), h = .4 + .1 * ((k * 5) % 4), cx = Math.cos(a) * r, cz = Math.sin(a) * r, px = -Math.sin(a) * .045, pz = Math.cos(a) * .045, tx = cx + Math.cos(a) * lean, tz = cz + Math.sin(a) * lean;
      P.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, tx, h, tz); for (let v = 0; v < 3; v++) Nn.push(Math.cos(a) * .3, .95, Math.sin(a) * .3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); return g; })();
  const tufts = []; for (let i = 0; i < 20000 && tufts.length < (low ? 800 : 2000); i++) { const s = 30 + R() * (VIA_TOTAL - 30), hw = viaHalfWidth(s), off = (R() < .5 ? -1 : 1) * (4 + R() * (hw + 6)), p = viaPoint(s, off), q = viaQuery(p.x, p.z); if (!q || q.W < .6 || q.d < 4 || q.d > q.hw + 6 || Math.hypot(p.x - colX, p.z - colZ) < 50) continue; tufts.push({ x: p.x, z: p.z, s: .7 + R() * .8, yaw: R() * 6.28 }); }
  const tuftIM = new THREE.InstancedMesh(tuft, new THREE.MeshLambertMaterial({ color: 0xa8994e, side: THREE.DoubleSide }), Math.max(1, tufts.length)); tuftIM.count = tufts.length;
  { const tc = new THREE.Color(); tufts.forEach((t, i) => { d.position.set(t.x, heightAt(t.x, t.z) - .05, t.z); d.rotation.set(0, t.yaw, 0); d.scale.set(t.s, t.s * (.8 + .5 * hash2(t.x, t.z, 2)), t.s); d.updateMatrix(); tuftIM.setMatrixAt(i, d.matrix); const k = hash2(t.x, t.z, 4); tc.setRGB(.8 + .3 * k, .78 + .22 * k, .55 + .3 * (1 - k)); tuftIM.setColorAt(i, tc); }); }
  tuftIM.name = 'via-capim'; root.add(tuftIM);
  /* Marcos miliários a cada 200 m (coluna curta com o número), como na Via Appia. */
  const miles = []; for (let s = 200; s < VIA_GATE_S - 80; s += 200) { const side = miles.length % 2 ? 1 : -1, p = viaPoint(s, side * 4.6); if (!okSpot(p.x, p.z, 5)) continue; miles.push({ x: p.x, z: p.z }); }
  const mileIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .34, 1.5, 10), marble, Math.max(1, miles.length)); mileIM.count = miles.length;
  miles.forEach((t, i) => { d.position.set(t.x, heightAt(t.x, t.z) + .7, t.z); d.rotation.set(0, 0, .03); d.scale.setScalar(1); d.updateMatrix(); mileIM.setMatrixAt(i, d.matrix); solids.push({ x: t.x, z: t.z, r: .4 }); });
  mileIM.name = 'via-miliarios'; mileIM.castShadow = true; root.add(mileIM);

  /* A festa da véspera: três mesas compridas com bancos, pão, jarras e lanternas; a mesa do Editor na cabeceira, com o
     livro dos contratos aberto e o tinteiro; toldo vermelho sobre a cabeceira. */
  const lanterns = [];
  { const F = FESTA.center, g = new THREE.Group(), parts = [], bread = [], jars = [];
    for (const row of [-3.1, 3.1]) { parts.push({ g: new THREE.BoxGeometry(26, .12, 1.3), m: M(0, .82, row) }); for (let k = -12; k <= 12; k += 6) parts.push({ g: new THREE.BoxGeometry(.12, .82, 1.1), m: M(k, .41, row) });
      for (const bs of [-1, 1]) parts.push({ g: new THREE.BoxGeometry(26, .09, .4), m: M(0, .46, row + bs * 1.05) });
      for (let k = -12; k <= 12; k += 1.6) { if (R() < .4) bread.push({ g: new THREE.SphereGeometry(.16, 7, 4), m: M(k + (R() - .5) * .5, .93, row + (R() - .5) * .6, 0, 0, 0, 1.3, .6, 1) }); if (R() < .3) jars.push({ g: new THREE.CylinderGeometry(.09, .12, .3, 7), m: M(k + .4, 1.03, row + (R() - .5) * .5) }); } }
    g.add(new THREE.Mesh(mergeGeos(THREE, parts), wood)); g.add(new THREE.Mesh(mergeGeos(THREE, bread), new THREE.MeshStandardMaterial({ color: 0xb98a4a, roughness: .9 }))); g.add(new THREE.Mesh(mergeGeos(THREE, jars), clay));
    for (const lx of [-11, -3.6, 3.6, 11]) for (const row of [-3.1, 3.1]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 2.6, 5), darkWood); pole.position.set(lx, 1.3, row * 1.55); g.add(pole); lanterns.push({ g, lx, ly: 2.7, lz: row * 1.55 }); }
    g.name = 'festa-da-vespera'; place(g, F.x, F.z, FESTA.yaw, -.05); g.updateMatrixWorld(true);
    for (const row of [-3.1, 3.1]) for (let k = -13; k <= 13; k += 1.2) solids.push({ ...toW(g, k, row), r: .62 });
    for (const lt of lanterns) { const w = toW(g, lt.lx, lt.lz); lt.x = w.x; lt.z = w.z; solids.push({ x: w.x, z: w.z, r: .2 }); } }
  { const E = FESTA.table, g = new THREE.Group();
    g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(3.2, .12, 1.4), m: M(0, .9, 0) }, { g: new THREE.BoxGeometry(3.2, .9, .1), m: M(0, .45, -.65) }, { g: new THREE.BoxGeometry(.1, .9, 1.3), m: M(-1.55, .45, 0) }, { g: new THREE.BoxGeometry(.1, .9, 1.3), m: M(1.55, .45, 0) }]), darkWood));
    const book = new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.7, .09, .52), m: M(-.36, 1.01, .1, 0, 0, .05) }, { g: new THREE.BoxGeometry(.7, .09, .52), m: M(.36, 1.01, .1, 0, 0, -.05) }]), linen); g.add(book);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(1.48, .04, .58), new THREE.MeshStandardMaterial({ color: 0x5a1a14, roughness: .7 })); cover.position.set(0, .96, .1); g.add(cover);
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .12, 8), gold); ink.position.set(1.05, 1.02, .3); g.add(ink);
    const canopy = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.6, 4, 2), cloth); canopy.rotation.x = -Math.PI / 2 + .12; canopy.position.set(0, 3.3, .2); g.add(canopy);
    const poles = mergeGeos(THREE, [[-2.5, -1.6], [2.5, -1.6], [-2.5, 1.8], [2.5, 1.8]].map(([x, z]) => ({ g: new THREE.CylinderGeometry(.07, .08, 3.4, 6), m: M(x, 1.7, z) }))); g.add(new THREE.Mesh(poles, darkWood));
    g.name = 'mesa-do-editor'; place(g, E.x, E.z, FESTA.editorYaw); g.updateMatrixWorld(true);
    for (let k = -1.5; k <= 1.5; k += .75) solids.push({ ...toW(g, k, 0), r: .62 }); for (const [x, z] of [[-2.5, -1.6], [2.5, -1.6], [-2.5, 1.8], [2.5, 1.8]]) solids.push({ ...toW(g, x, z), r: .18 }); }
  /* Lanternas: um brilho por poste (sem luz real: barato no celular); acendem à noite. */
  const lampMat = softDot ? new THREE.SpriteMaterial({ map: softDot, color: 0xffb35a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }) : null;
  const lamps = []; if (lampMat) for (const lt of lanterns) { const s = new THREE.Sprite(lampMat); s.scale.set(1.3, 1.3, 1); s.position.set(lt.x, heightAt(lt.x, lt.z) + lt.ly, lt.z); root.add(s); lamps.push(s); }
  const lampCore = new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .3, .22), new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false }), Math.max(1, lanterns.length)); lampCore.count = lanterns.length;
  lanterns.forEach((lt, i) => { d.position.set(lt.x, heightAt(lt.x, lt.z) + lt.ly, lt.z); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); lampCore.setMatrixAt(i, d.matrix); }); root.add(lampCore);

  /* A ficha de pão que a criança dourada não alcança (item que some quando o herói pega). */
  const token = new THREE.Group(); { const t = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .03, 10), new THREE.MeshStandardMaterial({ color: 0xd2a462, roughness: .7, emissive: 0x3a2408, emissiveIntensity: .6 })); token.add(t);
    if (softDot) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffe2a0, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); gl.scale.set(.8, .8, 1); gl.position.y = .15; token.add(gl); token.userData.glow = gl; }
    token.position.set(MISSILIA.token.x, heightAt(MISSILIA.token.x, MISSILIA.token.z) + .05, MISSILIA.token.z); token.name = 'ficha-de-pao'; root.add(token); }

  const solidAt = (x, z) => { for (const o of solids) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < o.r * o.r) return true; } return false; };
  function buildStep(budgetMs = 9) { const t0 = performance.now(); while (tileCursor < tiles.length && performance.now() - t0 < budgetMs) buildTile(tiles[tileCursor++]); return tileCursor >= tiles.length; }
  /** opts: { night (0..1) } */
  function update(dt, t, P, opts = {}) {
    const n = clamp(opts.night || 0, 0, 1); if (lampMat) lampMat.opacity = n * (.75 + .1 * Math.sin(t * 7));
    lampCore.material.color.setRGB(.35 + .65 * n, .25 + .5 * n, .15 + .3 * n);
    if (token.visible && token.userData.glow) token.userData.glow.material.opacity = .45 + Math.sin(t * 3) * .25;
  }
  return { root, ground, update, buildStep, solidAt, token, stats: () => ({ tiles: tiles.length, built: tileCursor, cells: cellsBuilt, tris: trisBuilt, trees: trees.cypress.length + trees.umbrella.length + trees.olive.length, rocks: rocks.length, tufts: tufts.length, miles: miles.length, solids: solids.length }) };
}
