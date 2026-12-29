/**
 * Mod 419 — Ato VI · O RIO VENDIDO: a travessia a pé do Coliseu caído até o deserto profundo (antes era viagem rápida).
 *
 * O deserto do Ato VI é o fundo de um mar que secou (a Bíblia: "o deserto é o que sobra quando tudo é guardado"). A
 * travessia desce o vale do rio que enchia esse mar, do portão leste do Coliseu até a boca do gassi, e conta como ele
 * secou: foi guardado, parte por parte, até não sobrar nada.
 *
 * Pesquisa usada (nada inventado no vazio):
 *  - Mar de Aral: os rios Amu Darya e Syr Darya foram desviados para o algodão, o "ouro branco". O fundo seco virou o
 *    Aralkum, o deserto mais novo do mundo; em Moynaq, que era porto e tinha uma fábrica de conservas, os barcos ficaram
 *    encalhados na areia. Daí o AÇUDE DO CEIFADOR (o rio desviado para o trigo dourado de VHAZRAEL) e o CEMITÉRIO DOS BARCOS.
 *  - Foggaras do Touat e do Gourara (Argélia; patrimônio imaterial da UNESCO em salvaguarda urgente, 2018): a água sai de
 *    um túnel e é repartida na kasria, uma pedra em forma de pente; o medidor (kial el ma) mede cada parte com o louh, uma
 *    placa de cobre com furos de vários tamanhos, e as partes ficam escritas no zemmam. As partes se compram e se vendem.
 *    Daí a KASRIA DO ABEL, o louh, o zemmam e a parte da neta que ele mesmo vendeu.
 *  - Árvore do Ténéré: uma acácia sozinha a centenas de quilômetros de outra árvore. Em 1939 cavaram um poço ao lado e
 *    acharam água a ~35 m, onde já estavam as raízes dela. Os caravaneiros nunca a cortaram (era tabu). Em 1973 um
 *    caminhão a derrubou. Daí a ÁRVORE SOZINHA, o poço de 35 m de corda e a conversa com a Mira.
 *  - Gassi (Grande Erg Oriental): corredor de chão duro entre as serras de areia; o Gassi Touil segue o leito antigo do
 *    Oued Igharghar. Daí a entrada no deserto: o rio morto continua, como gassi, através do paredão de dunas.
 *
 * Este arquivo: dados + relevo (puro, testado em node) + construtor das malhas (recebe THREE) + falas.
 */
import { BORDA_VALE } from './passo-heroi.js';
import { assentaPedra } from './assenta-pedra.js';
import { saiaDoChao } from './saia-chao.js';
import { pontoRedondo } from './ponto-redondo3d.js';
import { COLOSSEUM } from './coliseum3d.js';
import { DEEP, DEEP_GASSI, DEEP_ARRIVAL, GASSI_HW, gassiFloor, deepHeight, corDaAreia, celulaDoDeserto, vestirDeAreia } from './desert-deep3d.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash2 = (x, z, s = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x, z, s = 0) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, s), b = hash2(ix + 1, iz, s), c = hash2(ix, iz + 1, s), d = hash2(ix + 1, iz + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, oct = 4, s = 0) { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < oct; i++) { t += vnoise(x * f, z * f, s + i * 17) * a; n += a; a *= .5; f *= 2.03; } return t / n; }

/* ===================== O VALE ===================== */
/** Eixo (x, z, cota). 0 = fim da Via dos Contratados (porta leste do Coliseu); o fim do vale é a boca do gassi. */
const GASSI_START = DEEP_GASSI[0];
const AUTHORED = [
  [612, 938, 40], [700, 958, 39], [790, 985, 37.5], [880, 962, 35.5], [930, 902, 33], [922, 832, 30.5], [884, 770, 27.5],
  [GASSI_START[0], GASSI_START[1], gassiFloor(0)]
];
/* o eixo continua pelo gassi (até dentro da caixa do deserto), para o vale não acabar num círculo em volta do último ponto */
{ let g = 0; for (let i = 1; i < DEEP_GASSI.length - 1; i++) { g += Math.hypot(DEEP_GASSI[i][0] - DEEP_GASSI[i - 1][0], DEEP_GASSI[i][1] - DEEP_GASSI[i - 1][1]); AUTHORED.push([DEEP_GASSI[i][0], DEEP_GASSI[i][1], gassiFloor(g)]); } }
export const RIO_ROUTE = Object.freeze(AUTHORED.map(([x, z, y]) => Object.freeze({ x, z, y })));
export const RIO_LENGTHS = (() => { const L = [0]; for (let i = 1; i < RIO_ROUTE.length; i++) L.push(L[i - 1] + Math.hypot(RIO_ROUTE[i].x - RIO_ROUTE[i - 1].x, RIO_ROUTE[i].z - RIO_ROUTE[i - 1].z)); return Object.freeze(L); })();
const AXIS_TOTAL = RIO_LENGTHS[RIO_LENGTHS.length - 1];
/** Comprimento do vale até a boca do gassi (dali em diante o chão vai virando o do deserto profundo). */
export const RIO_TOTAL = RIO_LENGTHS[AUTHORED.findIndex(p => p[0] === GASSI_START[0] && p[1] === GASSI_START[1])];
const SEG = RIO_ROUTE.slice(1).map((b, k) => { const a = RIO_ROUTE[k], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; return { a, b, dx, dz, L2, L: Math.sqrt(L2), s0: RIO_LENGTHS[k] }; });
/** Caminho inteiro a pé, do portão leste até a chegada do deserto (vale + gassi): guia e corrida da Mira. */
export const RIO_WALK = Object.freeze([...RIO_ROUTE.map(p => ({ x: p.x, z: p.z })), { x: DEEP_ARRIVAL.x, z: DEEP_ARRIVAL.z }].map(o => Object.freeze(o)));
/** A partir daqui (x) o chão é do deserto profundo (a caixa começa em DEEP.x0); antes disso o vale se mistura ao erg. */
const SEAM0 = GASSI_START[0], SEAM1 = DEEP.x0;

/** Trechos com largura própria (s = comprimento no vale; w = meia largura do chão). */
export const RIO_SITES = Object.freeze([
  { id: 'porta', s: 0, w: 40, span: 50 }, { id: 'grade', s: 34, w: 16, span: 18 }, { id: 'acude', s: 150, w: 30, span: 50 },
  { id: 'kasria', s: 330, w: 38, span: 60 }, { id: 'arvore', s: 455, w: 30, span: 50 }, { id: 'barcos', s: 535, w: 52, span: 60 },
  { id: 'gassi', s: RIO_TOTAL, w: GASSI_HW, span: 70 }
].map(o => Object.freeze(o)));
const BASE_HW = 22, OUTER = 190;
export function rioHalfWidth(s) {
  if (s >= RIO_TOTAL) return GASSI_HW;
  let hw = BASE_HW, lo = BASE_HW;
  for (const o of RIO_SITES) { const k0 = Math.max(0, 1 - Math.abs(s - o.s) / o.span), k = k0 * k0 * (3 - 2 * k0), v = BASE_HW + (o.w - BASE_HW) * k; if (o.w > BASE_HW) hw = Math.max(hw, v); else lo = Math.min(lo, v); }
  return lo < BASE_HW ? Math.min(hw, lo) : hw;
}
export function rioFloorAt(s) {
  if (s <= 0) return RIO_ROUTE[0].y; if (s >= AXIS_TOTAL) return RIO_ROUTE[RIO_ROUTE.length - 1].y;
  let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1); return g.a.y + (g.b.y - g.a.y) * t;
}
/** Ponto do eixo no comprimento s (off = deslocamento lateral, + à esquerda de quem anda). */
export function rioPoint(s, off = 0) {
  s = clamp(s, 0, AXIS_TOTAL); let i = 0; while (i < SEG.length - 1 && s > SEG[i].s0 + SEG[i].L) i++;
  const g = SEG[i], t = clamp((s - g.s0) / g.L, 0, 1), dx = g.dx / g.L, dz = g.dz / g.L;
  return { x: g.a.x + g.dx * t - dz * off, z: g.a.z + g.dz * t + dx * off, y: rioFloorAt(s), dx, dz, yaw: Math.atan2(dx, dz) };
}
/** O leito: um fio mais fundo que serpenteia dentro do chão do vale (onde corria a água). */
export function channelOffset(s) { return Math.sin(s * .021 + .6) * .3 * Math.min(rioHalfWidth(s), 30) + Math.sin(s * .057) * 2.2; }

export const RIO_BOX = Object.freeze({ x0: 440, x1: DEEP.x0, z0: 470, z1: 1190 });
const BOX = RIO_BOX, GRID_C = 40, GNX = Math.ceil((BOX.x1 - BOX.x0) / GRID_C), GNZ = Math.ceil((BOX.z1 - BOX.z0) / GRID_C);
const NEAR_GRID = (() => { const half = GRID_C * .7072, g = new Uint8Array(GNX * GNZ);
  for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) { const x = BOX.x0 + (i + .5) * GRID_C, z = BOX.z0 + (j + .5) * GRID_C;
    for (const s of SEG) { const t = clamp(((x - s.a.x) * s.dx + (z - s.a.z) * s.dz) / s.L2, 0, 1); if (Math.hypot(x - s.a.x - s.dx * t, z - s.a.z - s.dz * t) < rioHalfWidth(s.s0 + t * s.L) + OUTER + half + 4) { g[j * GNX + i] = 1; break; } } }
  return g; })();
/** Projeção no eixo: d = distância, s = comprimento, hw = meia largura, W = peso (1 dentro do vale e das encostas). */
export function rioQuery(x, z) {
  if (x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1) return null;
  { const i = Math.min(GNX - 1, (x - BOX.x0) / GRID_C | 0), j = Math.min(GNZ - 1, (z - BOX.z0) / GRID_C | 0); if (!NEAR_GRID[j * GNX + i]) return null; }
  let best = 1e18, bs = 0;
  for (const g of SEG) { const t = clamp(((x - g.a.x) * g.dx + (z - g.a.z) * g.dz) / g.L2, 0, 1), ex = x - g.a.x - g.dx * t, ez = z - g.a.z - g.dz * t, d2 = ex * ex + ez * ez; if (d2 < best) { best = d2; bs = g.s0 + t * g.L; } }
  const d = Math.sqrt(best), hw = rioHalfWidth(bs), W = 1 - smooth(hw + OUTER - 60, hw + OUTER, d);
  return W > 0 ? { d, s: bs, hw, W } : null;
}
/** Peso da costura com o deserto profundo (0 a oeste de SEAM0 → 1 na borda da caixa). */
export function seamWeight(x) { return smooth(SEAM0, SEAM1, x); }
/** Relevo do vale: leito seco com o fio do rio, margens de barro rachado, encostas de arenito; perto do erg, areia. */
export function rioGround(x, z, q = rioQuery(x, z)) {
  if (!q) return 0;
  const y0 = rioFloorAt(q.s), d = q.d, e = d - q.hw;
  // o fio do rio (1,3 m mais fundo, 4 m de largura) e a margem levemente subindo
  let lat = 0; { const p = rioPoint(q.s), ox = x - p.x, oz = z - p.z; lat = -ox * p.dz + oz * p.dx; }
  const ch = Math.abs(lat - channelOffset(q.s)), chan = -1.3 * (1 - smooth(1.4, 4.2, ch)) * smooth(6, 30, q.s);
  const inner = .035 * Math.max(0, Math.min(d, q.hw) - 6) + (fbm(x * .07, z * .07, 3, 9) - .5) * .7 * smooth(5, Math.max(7, q.hw), d);
  let h;
  if (e <= 0) h = y0 + inner + chan;
  else { const H = 46 + 80 * fbm(x * .0046 + 2, z * .0046 - 7, 3, 19), L = 58;
    h = y0 + .035 * Math.max(0, q.hw - 6) + H * (1 - Math.exp(-e / L)) * smooth(0, 14, e) + (fbm(x * .05, z * .05, 3, 41) - .5) * 3.4 * smooth(2, 18, e)
      + 9 * (fbm(x * .02, z * .02, 2, 5) - .5) * smooth(10, 70, e); }
  // costura com o deserto profundo: o vale vira gassi e as encostas viram o paredão do erg
  if (x > SEAM0) { const k = seamWeight(x); if (k > 0) h += (deepHeight(x, z) - h) * k; }
  return h;
}
export function rioFree(q) { return !!q && q.W > 0 && q.d < q.hw + BORDA_VALE; }

/* ===================== LUGARES ===================== */
const at = (s, off = 0) => { const p = rioPoint(s, off); return { x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, yaw: p.yaw, s }; };
export const S_ = id => RIO_SITES.find(o => o.id === id).s;
/** A grade do portão leste: fechada até o Coliseu cair ("SÓ SAI PELO LESTE QUEM GANHA"). */
export const GRADE = Object.freeze({ ...at(S_('grade')), w: 34 });
/** O açude do Ceifador: muro de pedra atravessando o vale, com a comporta trancada por uma barra de ouro. */
export const ACUDE = Object.freeze({ ...at(S_('acude')), plaque: at(S_('acude') - 6, -7.5), canal: at(S_('acude') + 4, 20) });
/** A kasria do Abel: a boca da foggara na encosta, o pente de pedra, as sete regas secas e o zemmam. */
export const KASRIA = Object.freeze({ ...at(S_('kasria'), 24), mouth: at(S_('kasria'), 41.5), abel: at(S_('kasria') + 5, 20), zemmam: at(S_('kasria') + 14, -16) });
/** A árvore sozinha, o poço de 35 m e o poste dos caravaneiros. */
export const ARVORE = Object.freeze({ ...at(S_('arvore'), -9), well: at(S_('arvore') + 7, -14), post: at(S_('arvore') - 7, -4), mira: at(S_('arvore') + 3, -4) });
/** O cemitério dos barcos: onde era a margem do mar. O píer termina na areia. */
export const BARCOS = Object.freeze({
  center: at(S_('barcos')), pier: at(S_('barcos') - 16, 30), marks: at(S_('barcos') - 12, 25.5), cistern: at(S_('barcos') + 22, -22),
  hulls: [[-28, -26, .4, 'VOLTA LOGO'], [-12, 31, -.5, ''], [6, -36, 1.2, 'NINA'], [18, 22, 2.6, ''], [32, -14, -1.1, 'ESPERANÇA DO MAR'], [-36, 12, 2.1, '']].map(([ls, off, yaw, name], i) => Object.freeze({ id: 'barco' + i, ...at(S_('barcos') + ls, off), rot: yaw, name })),
  guards: [at(S_('barcos') + 12, -6), at(S_('barcos') + 18, 6), at(S_('barcos') + 26, -2)].map(o => ({ x: o.x, z: o.z }))
});
export const GASSI_MOUTH = Object.freeze({ ...at(RIO_TOTAL - 22, 14) });

/** Descobertas no caminho (uma vez por aparelho). */
export const RIO_EVENTS = Object.freeze([
  { id: 'porta', ...at(10), r: 16, title: 'O RIO VENDIDO', line: 'Atrás do Coliseu, o vale desce para o leste. O rio secou: sobrou o chão, rachado como pão velho. O caminho para o deserto é por dentro dele.' },
  { id: 'acude', ...ACUDE, r: 20, title: 'O AÇUDE DO CEIFADOR', line: 'Um muro de pedra fecha o rio. A comporta está trancada, e o canal sobe para o norte, para os campos de VHAZRAEL. Ele regou o trigo dele, e este vale ficou sem água.' },
  { id: 'kasria', ...at(S_('kasria'), 6), r: 26, title: 'A KASRIA', line: 'Aqui a água saía da encosta e era dividida num pente de pedra, um dente para cada família. Está tudo seco. Um velho continua sentado ao lado, com uma placa de cobre no colo.' },
  { id: 'arvore', ...ARVORE, r: 20, title: 'A ÁRVORE SOZINHA', line: 'Uma acácia viva no meio do leito seco. Alguém cavou um poço ao lado, e a corda tem trinta e cinco metros. As raízes já estavam lá embaixo.' },
  { id: 'barcos', ...BARCOS.center, r: 36, title: 'O CEMITÉRIO DOS BARCOS', line: 'Aqui era a margem do mar. A água foi embora e os barcos ficaram onde estavam, todos virados para o leste.' },
  { id: 'gassi', ...GASSI_MOUTH, r: 24, title: 'O GASSI', line: 'O rio morto entra entre duas serras de areia. O chão é duro e dá para andar. Os caravaneiros chamam isso de gassi: é o único caminho firme no meio das dunas.' }
].map(o => Object.freeze(o)));
/** Textos curtos para ler de perto (botão LER). */
export const RIO_READABLES = Object.freeze([
  { id: 'placa-acude', ...ACUDE.plaque, r: 4.2, who: 'Placa do açude', text: '"Por ordem do Bispo VHAZRAEL, o Ceifador: toda água deste vale corre para os campos dele. Quem abrir a comporta paga com a colheita." Riscado à faca, embaixo: "pagamos com o mar".' },
  { id: 'zemmam', ...KASRIA.zemmam, r: 4.4, who: 'Tábua da água', text: 'O nome de cada família e quanta água era dela. Ao lado de todos, a mesma palavra, com a mesma letra: "vendida". Na última linha: "Zaira, neta de Abel. Vendida por Abel, no ano da seca."' },
  { id: 'poste-arvore', ...ARVORE.post, r: 4, who: 'Poste dos caravaneiros', text: 'Marcas de muitas caravanas, umas por cima das outras. A mais funda, repetida em várias mãos: "QUEM PASSA NÃO CORTA."' },
  { id: 'marcas-pier', ...BARCOS.marks, r: 4.2, who: 'Postes do píer', text: 'Riscos de faca, de um poste a outro: "Ano 1 — a água batia aqui." "Ano 4 — no terceiro poste." "Ano 7 — no último." "Ano 9 — cavamos atrás dela." "Ano 12 — não se vê mais."' },
  { id: 'barco-volta', ...BARCOS.hulls[0], r: 5, who: 'Nome no casco', text: '"VOLTA LOGO". Embaixo, menor, pintado por cima da ferrugem: "voltou não".' }
].map(({ yaw, s, rot, name, ...o }) => Object.freeze(o)));
/** Abrigos (viagem rápida) e pontos do mapa. */
export const RIO_SHELTERS = Object.freeze([
  { id: 'abrigo-rio-kasria', name: 'Abrigo da Kasria', ...at(S_('kasria') - 26, -14) }
].map(({ yaw, s, ...w }) => Object.freeze(w)));
export const RIO_POIS = Object.freeze([
  { id: 'rio-acude', name: 'Açude do Ceifador', ...ACUDE, kind: 'danger', revealRadius: 28 },
  { id: 'rio-kasria', name: 'Kasria do Abel', ...KASRIA, kind: 'village', revealRadius: 30 },
  { id: 'rio-arvore', name: 'Árvore Sozinha', ...ARVORE, kind: 'secret', revealRadius: 26 },
  { id: 'rio-barcos', name: 'Cemitério dos Barcos', ...BARCOS.center, kind: 'camp', revealRadius: 40 },
  { id: 'rio-gassi', name: 'Boca do Gassi', ...GASSI_MOUTH, kind: 'clearing', revealRadius: 30 }
].map(({ yaw, s, plaque, canal, mouth, abel, zemmam, well, post, mira, ...p }) => Object.freeze(p)));
export const RIO_CHECKPOINTS = Object.freeze([40, 170, 300, 420, 500, 600].map((s, i) => Object.freeze({ id: 'rio-cp' + i, ...at(s) })));
/** Ponto da rota uns metros adiante de quem está em (x, z): a bússola faz as curvas do caminho em vez de apontar através do morro. Mod 450.
 *  `falta` é quanto de estrada ainda resta até o fim da rota (Mod 451: é essa distância que aparece na bússola). */
export function guiaNaRota(rota, x, z, adiante = 32) {
  let best = 1e18, bi = 1, bt = 0;
  for (let i = 1; i < rota.length; i++) { const a = rota[i - 1], b = rota[i], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t); if (d < best) { best = d; bi = i; bt = t; } }
  let falta = 0; for (let i = bi; i < rota.length; i++) falta += Math.hypot(rota[i].x - rota[i - 1].x, rota[i].z - rota[i - 1].z) * (i === bi ? 1 - bt : 1);
  let left = adiante, i = bi, t = bt;
  while (i < rota.length) { const a = rota[i - 1], b = rota[i], L = Math.hypot(b.x - a.x, b.z - a.z), rem = (1 - t) * L;
    if (rem >= left) { const u = t + left / L; return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, falta }; } left -= rem; i++; t = 0; }
  const f = rota[rota.length - 1]; return { x: f.x, z: f.z, falta };
}

/** Mod 463: escolhe até onde a bússola pode mirar sem apontar através de casa, fonte, pedra ou barco. `livre(a, b)` diz se dá para ir
 *  em linha reta de a até b. Encurta a mira; se a própria estrada estiver ocupada, mira ao lado dela, do lado que volta para a rota. */
/** Mod 473: longe da estrada (o herói voltou a Eldória no meio do Ato III) as 28 tentativas andavam quilômetros de colisão, 5 vezes por
 *  segundo: 220 ms cada, o jogo caía para 8 quadros. A mais de `LONGE_DA_ROTA` metros a bússola só mostra a direção. */
export const LONGE_DA_ROTA = 45;
export function miraLivre(rota, x, z, adiante, livre) {
  const pe = guiaNaRota(rota, x, z, 0); if (Math.hypot(pe.x - x, pe.z - z) > LONGE_DA_ROTA) return { adiante, lado: 0 };
  const eu = { x, z }, passos = [1, .65, .4, .22];
  for (const k of passos) if (livre(eu, guiaNaRota(rota, x, z, adiante * k))) return { adiante: adiante * k, lado: 0 };
  for (const k of [.4, .22, .65]) { const d = adiante * k; for (const lado of [2, -2, 3.5, -3.5, 5.5, -5.5, 8, -8]) { const g = pontoDaMira(rota, x, z, d, lado); if (livre(eu, g) && livre(g, guiaNaRota(rota, g.x, g.z, 6))) return { adiante: d, lado }; } }
  return { adiante: adiante * .22, lado: 0 };
}
/** Ponto da rota `adiante` metros à frente, deslocado `lado` metros para a direita da estrada. */
export function pontoDaMira(rota, x, z, adiante, lado = 0) {
  const g = guiaNaRota(rota, x, z, adiante); if (!lado) return g;
  const a = guiaNaRota(rota, x, z, Math.max(0, adiante - 1.5)), b = guiaNaRota(rota, x, z, adiante + 1.5), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
  return { x: g.x - dz / L * lado, z: g.z + dx / L * lado, falta: g.falta };
}

/* ===================== FALAS (Mod 449) ===================== */
/** Abel, o medidor da kasria. who: 'heroi' vira o nome do jogador. */
export const ABEL_LINES = Object.freeze({
  ask: [
    { who: 'Abel', text: 'Opa. Gente a pé, vindo do Coliseu? Fazia tempo. Senta, que pelo menos sombra ainda tem.' },
    { who: 'Abel', text: 'Eu era o medidor daqui. Quarenta anos com esta placa na mão. Cada furinho é a água de uma família, e eu nunca errei uma conta.' },
    { who: 'heroi', text: 'E pra onde foi a água?' },
    { who: 'Abel', text: 'Venderam. Uma família de cada vez. Tá tudo marcado na tábua, do outro lado do pente, mas o sol comeu os meus olhos e eu não enxergo mais.' },
    { who: 'Abel', text: 'Lê pra mim a parte da Zaira? É a minha neta. Eu só queria ouvir que ainda tá no nome dela.' },
    { who: 'heroi', text: 'Eu leio. Já volto.' }
  ],
  remind: [{ who: 'Abel', text: 'A tábua fica do outro lado do pente de pedra. A Zaira é a última linha. Ela sempre chegava por último em tudo.' }],
  tell: [
    { who: 'heroi', text: 'Seu Abel… Tá escrito "vendida". No ano da seca. E quem vendeu foi o senhor.' },
    { who: 'Abel', text: 'Eu sei. Eu sei, filho. Todo mês eu peço pra alguém ler, vai que um dia tá escrito outra coisa.' },
    { who: 'Abel', text: 'Eu vendi pra guardar ouro pra ela. Pensei: água seca, ouro não seca. Parecia tão certo.' },
    { who: 'Abel', text: 'Aí ela teve sede. Eu botei o ouro na mão dela, e ela ficou me olhando. No outro dia foi embora procurar água.' },
    { who: 'heroi', text: 'O senhor quis fazer o certo.' },
    { who: 'Abel', text: 'Quis. Olha em volta e vê no que deu. Leva a minha placa. Se um dia essa água voltar, mede direito pra todo mundo. E não vende.' }
  ],
  after: [{ who: 'Abel', text: 'Se você cruzar com a Zaira por aí, fala que o avô dela parou de medir ouro. Ela vai entender.' }]
});
export const ABEL_REWARD = Object.freeze({ coins: 600, xp: 60 });
/** A Mira na árvore sozinha: o que é cuidar e o que é guardar. */
export function miraTreeLines() {
  return [
    { who: 'Mira', text: 'Para um pouquinho. Olha essa árvore. Não tem outra num dia inteiro de caminhada, e ninguém nunca cortou ela. Nem no frio.' },
    { who: 'heroi', text: 'Como é que ela vive aqui?' },
    { who: 'Mira', text: 'A raiz desceu trinta e cinco metros atrás da água. Sozinha. Se alguém tivesse feito um muro em volta pra proteger, ela tinha morrido.' },
    { who: 'heroi', text: 'Eu fico pensando nos Bispos. Um queria que ninguém passasse fome. O outro não queria perder a mulher. Não eram monstros no começo.' },
    { who: 'Mira', text: 'Não. Começa sempre com alguém que você ama. …E você? Quando achar a menina, vai fazer o quê? Trancar em casa pra sempre?' },
    { who: 'heroi', text: 'Eu pensei nisso, sim. Pensei em guardar a Lira num lugar onde ninguém encontrasse.' },
    { who: 'Mira', text: 'Pelo menos você fala. Eu fiquei cem anos do lado do Leif achando que aquilo era amor. Era medo. Vamos, que ainda tem chão.' }
  ];
}
/** A mesma conversa como cena: primeiro a árvore, depois os dois. */
export function miraTreeScene() {
  const L = miraTreeLines().map(l => ({ type: 'say', ...l }));
  return [{ type: 'shot', id: 'arvore-sozinha', dur: 3, args: { cam: 'look', on: 'arvore', off: [11, 2.6, 11], at: [0, 4, 0] } }, { ...L[0], actor: 'plano' }, ...L.slice(1)];
}
/** Os Cobradores da Água, na boca do gassi: quem entra no deserto paga a água que vai beber. */
export function aguaBarkLines() {
  return [
    { who: 'Cobrador da Água', text: 'Alto lá. Pra entrar no deserto paga a água antes. Um gole, um anel de ouro.' },
    { who: 'Mira', text: 'Engraçado. Esses jarros têm a marca da kasria do velho Abel. Vocês tão vendendo a água que era dele.' },
    { who: 'Cobrador da Água', text: 'Era. Ele vendeu. Agora é nossa, e vocês dois também vão ficar com sede.' }
  ];
}
export function aguaAfterLine() { return 'Na cisterna dos Cobradores, cada jarro tem o nome de uma família. No menor deles está escrito "Zaira". Ainda tem um dedo de água.'; }

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function paintTexture(THREE, lines, { w = 512, h = 256, bg = '#cdb48a', fg = '#3b2414', font = 'bold 40px serif', grime = .25 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const R = rng(lines.join('').length * 31 + w); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(40,25,10,${R() * grime})`; g.fillRect(R() * w, R() * h, 2 + R() * 18, 1 + R() * 6); }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const lh = h / (lines.length + 1);
  lines.forEach((l, i) => g.fillText(l, w / 2, lh * (i + 1))); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createRioWorld(THREE, { heightAt, low = false, detail = null, near = { x: RIO_ROUTE[0].x, z: RIO_ROUTE[0].z }, skipTile = null } = {}) {
  const root = new THREE.Group(); root.name = 'rio-vendido';
  // grade alinhada com a da Via dos Contratados (X0 = -1130, Z0 = -20): as malhas se encontram sem fresta
  const R = rng(1419), cell = low ? 7 : 5, X0 = -1130 + Math.floor((BOX.x0 + 1130) / cell) * cell, Z0 = -20 + Math.floor((BOX.z0 + 20) / cell) * cell;
  const NX = Math.ceil((BOX.x1 - X0) / cell) + 1, NZ = Math.ceil((BOX.z1 - Z0) / cell) + 1, TILE = 40;
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0, map: detail || null, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, emissive: 0x1c160e, emissiveIntensity: 1 }); vestirDeAreia(groundMat, SEAM1 - 70, SEAM1 - 8);
  // Mod 482: na emenda, o chão do rio encosta na mesma linha reta da malha do deserto (15 m), sem degrau nem fio de luz
  const cd = celulaDoDeserto(low), naEmenda = z => { const j = Math.floor((z - DEEP.z0) / cd), t = (z - DEEP.z0) / cd - j, a = DEEP.z0 + j * cd; return heightAt(SEAM1, a) * (1 - t) + heightAt(SEAM1, a + cd) * t; }, areia = [0, 0, 0];
  const ground = new THREE.Group(); ground.name = 'rio-chao'; root.add(ground);
  const tiles = []; for (let tj = 0; tj < NZ - 1; tj += TILE) for (let ti = 0; ti < NX - 1; ti += TILE) { const cx = X0 + (ti + TILE / 2) * cell, cz = Z0 + (tj + TILE / 2) * cell; tiles.push({ ti, tj, d: Math.hypot(cx - near.x, cz - near.z) }); }
  tiles.sort((a, b) => a.d - b.d);
  let tileCursor = 0, cellsBuilt = 0, trisBuilt = 0;
  // Paleta: capim seco perto do Coliseu → barro rachado (takyr) → crosta de sal branca perto da antiga margem → areia do erg.
  const C = { dry: [.5, .45, .28], clay: [.5, .38, .27], crack: [.3, .22, .16], salt: [.84, .81, .74], sand: [.8, .58, .36], sand2: [.66, .45, .27], rock: [.56, .42, .3], rock2: [.44, .33, .24], scrub: [.32, .32, .19], far: [.58, .46, .32] };
  const mix = (a, b, t, o, k) => { for (let c = 0; c < 3; c++) o[k + c] = a[c] + (b[c] - a[c]) * t; };
  function buildTile(t) {
    const w = Math.min(TILE, NX - 1 - t.ti) + 1, h = Math.min(TILE, NZ - 1 - t.tj) + 1, W2 = w + 2, H2 = h + 2;
    const hs = new Float32Array(W2 * H2), qs = new Array(w * h); let any = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + (t.ti + i) * cell, z = Z0 + (t.tj + j) * cell, q = rioQuery(x, z); qs[j * w + i] = q; if (q) any = true; }
    if (!any) return;
    const keep = []; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; if (!(qs[a] || qs[a + 1] || qs[a + w] || qs[a + w + 1])) continue;
      if (X0 + (t.ti + i) * cell > SEAM1 - .5) continue; // a caixa do deserto profundo tem malha própria
      if (skipTile && skipTile(X0 + (t.ti + i + .5) * cell, Z0 + (t.tj + j + .5) * cell)) continue; keep.push(a); }
    if (!keep.length) return;
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) hs[j * W2 + i] = heightAt(X0 + (t.ti + i - 1) * cell, Z0 + (t.tj + j - 1) * cell);
    const P = new Float32Array(w * h * 3), N = new Float32Array(w * h * 3), Cc = new Float32Array(w * h * 3), UV = new Float32Array(w * h * 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, x = Math.min(SEAM1, X0 + (t.ti + i) * cell), z = Z0 + (t.tj + j) * cell, y = x === SEAM1 ? naEmenda(z) : hs[(j + 1) * W2 + i + 1];
      P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; UV[k * 2] = x * .12; UV[k * 2 + 1] = z * .12;
      const hx = hs[(j + 1) * W2 + i + 2] - hs[(j + 1) * W2 + i], hz = hs[(j + 2) * W2 + i + 1] - hs[j * W2 + i + 1], l = Math.hypot(hx, 2 * cell, hz);
      const nx = -hx / l, ny = 2 * cell / l, nz = -hz / l; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz;
      const q = qs[k] || rioQuery(x, z), o = k * 3;
      if (!q) { for (let c = 0; c < 3; c++) Cc[o + c] = C.far[c]; continue; }
      const n = fbm(x * .03, z * .03, 3, 4), steep = smooth(.84, .56, ny), dryK = smooth(40, 260, q.s), saltK = smooth(470, 660, q.s) * smooth(.38, .62, n);
      // chão do vale: capim seco → barro rachado (polígonos escuros) → sal
      mix(C.dry, C.clay, dryK, Cc, o);
      if (q.d < q.hw + 3) { const cr = Math.min(Math.abs(Math.sin(x * .9 + Math.sin(z * .7) * 1.6)), Math.abs(Math.sin(z * .85 + Math.sin(x * .6) * 1.4))) < .07;
        if (cr) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, C.crack, .7 * dryK, Cc, o); }
        const b2 = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b2, C.salt, saltK * .7, Cc, o); }
      // o fio do rio: mais escuro e liso
      { const p = rioPoint(q.s), lat = -(x - p.x) * p.dz + (z - p.z) * p.dx, ch = Math.abs(lat - channelOffset(q.s)); if (ch < 4.5 && q.s > 6) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, C.crack, smooth(4.5, 1.5, ch) * .55, Cc, o); } }
      if (q.d > q.hw) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, n > .52 ? C.rock : C.scrub, smooth(0, 36, q.d - q.hw) * (.65 - .3 * dryK), Cc, o); }
      if (steep > 0) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, n > .5 ? C.rock : C.rock2, steep, Cc, o); }
      // perto do erg: areia por cima de tudo
      const sk = Math.max(seamWeight(x), smooth(480, 600, q.s) * smooth(q.hw + 4, q.hw + 60, q.d)); if (sk > 0) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, n > .5 ? C.sand : C.sand2, sk, Cc, o); }
      const shade = .9 + .14 * hash2(x, z, 11); for (let c = 0; c < 3; c++) Cc[o + c] *= shade;
      if (q.W < 1) { const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(C.far, b, q.W, Cc, o); }
      if (x > SEAM1 - 70) { corDaAreia(x, z, areia, 0); const b = [Cc[o], Cc[o + 1], Cc[o + 2]]; mix(b, areia, smooth(SEAM1 - 70, SEAM1 - 8, x), Cc, o); }
    }
    const I = []; for (const a of keep) { const b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); }
    const S = saiaDoChao(keep, w, h, { P, N, C: Cc, UV }, I); // Mod 482: sem fresta de céu onde o chão da estrada acaba
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(S.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(S.N, 3)); g.setAttribute('color', new THREE.BufferAttribute(S.C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(S.UV, 2)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.name = 'rio-chao'; ground.add(m); cellsBuilt += keep.length; trisBuilt += keep.length * 2;
  }

  /* --- materiais --- */
  const stone = new THREE.MeshStandardMaterial({ color: 0xa88a68, roughness: .95, flatShading: true });
  const tuff = new THREE.MeshStandardMaterial({ color: 0xb9a888, roughness: .95, flatShading: true });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4d34, roughness: .95 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x8a7d6c, roughness: 1 });
  const mud = new THREE.MeshStandardMaterial({ color: 0x9a7552, roughness: 1, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: .85, roughness: .3, emissive: 0x3a2604, emissiveIntensity: .8 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xb86a3c, metalness: .7, roughness: .4, side: THREE.DoubleSide });
  const rust = new THREE.MeshStandardMaterial({ color: 0x7a4027, roughness: .9, metalness: .25, flatShading: true, side: THREE.DoubleSide });
  const paint = new THREE.MeshStandardMaterial({ color: 0x4f7a86, roughness: .95, flatShading: true, side: THREE.DoubleSide });
  const bark = new THREE.MeshStandardMaterial({ color: 0x4e3a2a, roughness: 1 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x5e6e34, roughness: 1, flatShading: true });
  const clay = new THREE.MeshStandardMaterial({ color: 0x9a5a3a, roughness: .9 });
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const solids = [];
  const place = (obj, x, z, yaw = 0, dy = 0) => { obj.position.set(x, heightAt(x, z) + dy, z); obj.rotation.y = yaw; root.add(obj); return obj; };
  const toW = (o, lx, lz) => { const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y); return { x: o.position.x + lx * c + lz * s, z: o.position.z - lx * s + lz * c }; };
  const panel = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .95, side: THREE.DoubleSide }));
  const faceRoad = (p) => { const a = rioPoint(p.s); return Math.atan2(a.x - p.x, a.z - p.z); };
  /** yaw de um objeto atravessado no vale (o eixo local X fica de margem a margem). */
  const across = (s) => rioPoint(s).yaw;

  /* A porta leste do Coliseu caído: blocos de arcada espalhados pelas margens. */
  { const parts = []; for (let i = 0; i < 26; i++) { const s = 4 + R() * 40, side = R() < .5 ? -1 : 1, off = side * (14 + R() * 22), p = rioPoint(s, off), sz = .8 + R() * 1.8;
      parts.push({ g: new THREE.BoxGeometry(sz * 1.6, sz, sz * 1.1), m: M(p.x, heightAt(p.x, p.z) + sz * .3, p.z, R() * .5, R() * 3, R() * .5) }); if (sz > 1.4) solids.push({ x: p.x, z: p.z, r: sz * .9 }); }
    const rub = new THREE.Mesh(mergeGeos(THREE, parts), tuff); rub.castShadow = true; rub.name = 'porta-leste-entulho'; root.add(rub); }

  /* A grade do leste: fechada enquanto o Coliseu está de pé. */
  const grade = new THREE.Group(); { const W = GRADE.w, bars = [];
    for (let i = 0; i <= 34; i++) { const lx = -W / 2 + i * W / 34; bars.push({ g: new THREE.BoxGeometry(.16, 6.2, .16), m: M(lx, 3.1, 0) }); }
    for (const y of [1.2, 3.4, 5.8]) bars.push({ g: new THREE.BoxGeometry(W, .2, .2), m: M(0, y, 0) });
    bars.push({ g: new THREE.BoxGeometry(1.6, 7.4, 1.6), m: M(-W / 2 - .8, 3.7, 0) }, { g: new THREE.BoxGeometry(1.6, 7.4, 1.6), m: M(W / 2 + .8, 3.7, 0) });
    const gm = new THREE.Mesh(mergeGeos(THREE, bars), rust); gm.castShadow = true; grade.add(gm);
    const sign = panel(paintTexture(THREE, ['SÓ SAI PELO LESTE', 'QUEM GANHA'], { bg: '#e8e0cc', fg: '#a3261c', font: 'bold 44px serif' }), 4.4, 2.2); sign.position.set(0, 4.4, .25); grade.add(sign);
    grade.name = 'grade-do-leste'; place(grade, GRADE.x, GRADE.z, across(GRADE.s)); }

  /* O Açude do Ceifador: muro de pedra de margem a margem, com a comporta (vão) trancada por uma barra de ouro em cima;
     o canal de pedra sobe pela margem esquerda (norte). */
  { const g = new THREE.Group(), W = rioHalfWidth(ACUDE.s) * 2 + 16, parts = [], gap = 7;
    for (const sd of [-1, 1]) { const len = (W - gap) / 2, cx = sd * (gap / 2 + len / 2); parts.push({ g: new THREE.BoxGeometry(len, 4.2, 3.2), m: M(cx, 1.4, 0) }); for (let k = 0; k < 6; k++) parts.push({ g: new THREE.BoxGeometry(1.1, .5, 3.4), m: M(cx - len / 2 + .6 + k * (len - 1.2) / 5, 3.55, 0) }); }
    parts.push({ g: new THREE.BoxGeometry(.9, 6, 3.4), m: M(-gap / 2 - .1, 2.4, 0) }, { g: new THREE.BoxGeometry(.9, 6, 3.4), m: M(gap / 2 + .1, 2.4, 0) }, { g: new THREE.BoxGeometry(gap + 1.6, .9, 3.4), m: M(0, 5.6, 0) });
    const wall = new THREE.Mesh(mergeGeos(THREE, parts), stone); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(gap + 1.2, .35, .35), gold); bar.position.set(0, 4.9, 1.75); g.add(bar);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(gap - .4, 2.6, .18), rust); plate.position.set(0, 4.3, -.2); g.add(plate); // a comporta, erguida e presa
    g.name = 'acude-do-ceifador'; place(g, ACUDE.x, ACUDE.z, across(ACUDE.s), -1.2); g.updateMatrixWorld(true);
    for (let lx = -W / 2; lx <= W / 2; lx += 1.4) if (Math.abs(lx) > gap / 2 + .3) solids.push({ ...toW(g, lx, 0), r: 1.6 });
    solids.push({ ...toW(g, -gap / 2 - .1, 0), r: .8 }, { ...toW(g, gap / 2 + .1, 0), r: .8 });
    // canal de pedra: sai do açude pela margem norte e sobe a encosta
    const can = []; for (let i = 0; i < 16; i++) { const p = rioPoint(ACUDE.s + 4 + i * 3.6, 18 + i * 2.6), y = heightAt(p.x, p.z), yaw = across(ACUDE.s);
      can.push({ g: new THREE.BoxGeometry(3.4, .5, 3.8), m: M(p.x, y + .1, p.z, 0, yaw, 0) }, { g: new THREE.BoxGeometry(.4, 1.1, 3.8), m: M(p.x + Math.cos(yaw) * 1.5, y + .55, p.z - Math.sin(yaw) * 1.5, 0, yaw, 0) }, { g: new THREE.BoxGeometry(.4, 1.1, 3.8), m: M(p.x - Math.cos(yaw) * 1.5, y + .55, p.z + Math.sin(yaw) * 1.5, 0, yaw, 0) }); }
    const canal = new THREE.Mesh(mergeGeos(THREE, can), stone); canal.castShadow = true; canal.name = 'canal-do-ceifador'; root.add(canal);
    const pg = new THREE.Group(), post = new THREE.Mesh(new THREE.BoxGeometry(.25, 2, .25), wood); post.position.y = 1; pg.add(post);
    const pl = panel(paintTexture(THREE, ['POR ORDEM DO CEIFADOR', 'TODA ÁGUA DESTE VALE', 'É DOS CAMPOS DELE'], { font: 'bold 34px serif', bg: '#d8c49a', fg: '#4a2410' }), 2.2, 1.1); pl.position.set(0, 1.75, .14); pg.add(pl);
    pg.name = 'placa-do-acude'; place(pg, ACUDE.plaque.x, ACUDE.plaque.z, faceRoad(ACUDE.plaque)); solids.push({ x: ACUDE.plaque.x, z: ACUDE.plaque.z, r: .4 }); }

  /* A Kasria do Abel: a boca da foggara (arco na encosta), a fila de poços de respiro subindo a encosta, o pente de pedra
     com sete dentes, as sete regas secas até as hortas mortas (muretas de barro e palmeiras secas), o zemmam e o louh. */
  { const g = new THREE.Group(), parts = [], teeth = [];
    // pente (kasria): base de pedra com 8 dentes → 7 vãos
    parts.push({ g: new THREE.BoxGeometry(7.6, .5, 1.4), m: M(0, .25, 0) });
    for (let i = 0; i < 8; i++) teeth.push({ g: new THREE.BoxGeometry(.32, 1, 1.4), m: M(-3.5 + i * 1, .9, 0) });
    const comb = new THREE.Mesh(mergeGeos(THREE, [...parts, ...teeth]), stone); comb.castShadow = true; g.add(comb);
    // as sete regas (seguias): canaletas rasas que se abrem em leque
    const seg = []; for (let i = 0; i < 7; i++) { const a = (-3 + i) * .26, L = 8 + (i % 3) * 1.5; seg.push({ g: new THREE.BoxGeometry(.7, .14, L), m: M(-3 + i - Math.sin(a) * L / 2, .07, -.7 - Math.cos(a) * L / 2, 0, a, 0) }); }
    g.add(new THREE.Mesh(mergeGeos(THREE, seg), mud));
    // canal de chegada (da boca da foggara até o pente)
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, .2, 16.5), mud).translateZ(8.9).translateY(.1));
    // o louh: placa de cobre com furos, encostada no pente
    { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#b86a3c'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#1a0d06';
      [3, 4, 5, 6, 8, 10, 12, 14].forEach((r, i) => { x.beginPath(); x.arc(18 + i * 30, 48, r * .9, 0, 7); x.fill(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const louh = new THREE.Mesh(new THREE.PlaneGeometry(.57 * 2.2, .18 * 2.2), new THREE.MeshStandardMaterial({ map: t, metalness: .6, roughness: .45, side: THREE.DoubleSide })); louh.position.set(2.2, .75, .75); louh.rotation.set(-.35, 0, 0); g.add(louh); }
    g.name = 'kasria-do-abel'; place(g, KASRIA.x, KASRIA.z, faceRoad(KASRIA) + Math.PI, -.05); g.updateMatrixWorld(true);
    for (let k = -3.5; k <= 3.5; k += 1) solids.push({ ...toW(g, k, 0), r: .55 });
    // hortas mortas: muretas de barro e palmeiras secas atrás do pente
    const walls = [], trunks = []; for (let i = 0; i < 6; i++) { const lx = -12 + i * 4.6, lz = -10.5 - (i % 2) * 2.5, a = toW(g, lx, lz), b = toW(g, lx - 2, lz + 1.6), ya = g.rotation.y;
      walls.push({ g: new THREE.BoxGeometry(4, .7, .35), m: M(a.x, heightAt(a.x, a.z) + .3, a.z, 0, ya, 0) }, { g: new THREE.BoxGeometry(.35, .7, 3.2), m: M(b.x, heightAt(b.x, b.z) + .3, b.z, 0, ya, 0) });
      const p = toW(g, lx + .8, lz + 1.2), hh = 5 + (i % 3); trunks.push({ g: new THREE.CylinderGeometry(.18, .26, hh, 6), m: M(p.x, heightAt(p.x, p.z) + hh / 2 - .1, p.z, (i % 2 ? .1 : -.08), 0, (i % 3 - 1) * .1) }); solids.push({ x: p.x, z: p.z, r: .35 }); }
    const hw = new THREE.Mesh(mergeGeos(THREE, walls), mud); hw.castShadow = true; hw.name = 'hortas-mortas'; root.add(hw);
    const palms = new THREE.Mesh(mergeGeos(THREE, trunks), bark); palms.castShadow = true; palms.name = 'palmeiras-secas'; root.add(palms);
    // boca da foggara: arco de pedra na encosta e a fila de respiros (anéis de terra com o furo escuro)
    const mg = new THREE.Group(), arch = mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.8, 2.6, 1.2), m: M(-1.3, 1.3, 0) }, { g: new THREE.BoxGeometry(.8, 2.6, 1.2), m: M(1.3, 1.3, 0) }, { g: new THREE.BoxGeometry(3.4, .8, 1.2), m: M(0, 2.9, 0) }]);
    mg.add(new THREE.Mesh(arch, stone)); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshBasicMaterial({ color: 0x0b0704 })); hole.position.set(0, 1.2, -.3); mg.add(hole);
    mg.name = 'boca-da-foggara'; place(mg, KASRIA.mouth.x, KASRIA.mouth.z, faceRoad(KASRIA.mouth), -.3); solids.push({ x: KASRIA.mouth.x, z: KASRIA.mouth.z, r: 2 });
    const shafts = []; const ry = faceRoad(KASRIA.mouth) + Math.PI; for (let i = 1; i <= 12; i++) { const lz = i * 11, x = KASRIA.mouth.x + Math.sin(ry) * lz, z = KASRIA.mouth.z + Math.cos(ry) * lz, y = heightAt(x, z);
      shafts.push({ g: new THREE.TorusGeometry(1.5, .65, 5, 10), m: M(x, y + .15, z, Math.PI / 2, 0, 0, 1, 1, .7) }); }
    const sm = new THREE.Mesh(mergeGeos(THREE, shafts), mud); sm.name = 'respiros-da-foggara'; root.add(sm);
    // o zemmam: tábua grande em dois postes
    const zg = new THREE.Group(); zg.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.25, 2.4, .25), m: M(-1.4, 1.2, 0) }, { g: new THREE.BoxGeometry(.25, 2.4, .25), m: M(1.4, 1.2, 0) }]), wood));
    const zt = panel(paintTexture(THREE, ['ZEMMAM', 'Lázaro ........ 4 — vendida', 'Rute .......... 2 — vendida', 'Ismael ....... 6 — vendida', 'Zaira .......... 3 — vendida'], { w: 512, h: 320, bg: '#8a6a44', fg: '#1d1209', font: 'bold 30px serif' }), 3, 1.8);
    zt.position.set(0, 1.55, .14); zg.add(zt); zg.name = 'zemmam'; place(zg, KASRIA.zemmam.x, KASRIA.zemmam.z, faceRoad(KASRIA.zemmam)); solids.push({ ...toW(zg, -1.4, 0), r: .3 }, { ...toW(zg, 1.4, 0), r: .3 }); }

  /* A Árvore Sozinha: acácia de copa chata, o poço (anel de pedra, forquilha e a corda enrolada de 35 m) e o poste. */
  { const g = new THREE.Group(), trunk = [], crown = [];
    trunk.push({ g: new THREE.CylinderGeometry(.42, .62, 3.4, 7), m: M(0, 1.7, 0, 0, 0, .06) }, { g: new THREE.CylinderGeometry(.25, .38, 3.6, 6), m: M(.9, 4.2, .2, .1, 0, -.55) }, { g: new THREE.CylinderGeometry(.22, .34, 3.4, 6), m: M(-1, 4.1, -.3, -.15, 0, .6) }, { g: new THREE.CylinderGeometry(.16, .24, 2.6, 5), m: M(.2, 4.6, -1, -.6, 0, 0) });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = i ? 2.6 + (i % 3) * .7 : 0; crown.push({ g: new THREE.SphereGeometry(2.2 - (i % 2) * .4, 7, 4), m: M(Math.cos(a) * r, 6 + (i % 3) * .3, Math.sin(a) * r, 0, 0, 0, 1.25, .32, 1.25) }); }
    const tm = new THREE.Mesh(mergeGeos(THREE, trunk), bark); tm.castShadow = true; g.add(tm); const cm = new THREE.Mesh(mergeGeos(THREE, crown), leaf); cm.castShadow = true; g.add(cm);
    g.name = 'arvore-sozinha'; place(g, ARVORE.x, ARVORE.z, 1.1, -.1); solids.push({ x: ARVORE.x, z: ARVORE.z, r: .8 });
    const w = new THREE.Group(); w.add(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, .9, 12, 1, true), stone).translateY(.45)); w.add(new THREE.Mesh(new THREE.TorusGeometry(1.45, .2, 5, 14), stone).rotateX(Math.PI / 2).translateZ(-.9));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.35, 14), new THREE.MeshBasicMaterial({ color: 0x050302 })); hole.rotation.x = -Math.PI / 2; hole.position.y = .05; w.add(hole);
    w.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.09, .11, 2.6, 5), m: M(-1.5, 1.3, 0, 0, 0, .12) }, { g: new THREE.CylinderGeometry(.09, .11, 2.6, 5), m: M(1.5, 1.3, 0, 0, 0, -.12) }, { g: new THREE.CylinderGeometry(.07, .07, 3.2, 5), m: M(0, 2.45, 0, 0, 0, Math.PI / 2) }]), wood));
    const rope = []; for (let i = 0; i < 6; i++) rope.push({ g: new THREE.TorusGeometry(.42 - i * .015, .05, 4, 12), m: M(2.2, .06 + i * .09, .4, Math.PI / 2, 0, 0) }); w.add(new THREE.Mesh(mergeGeos(THREE, rope), new THREE.MeshStandardMaterial({ color: 0xa08a60, roughness: 1 })));
    w.name = 'poco-de-35-metros'; place(w, ARVORE.well.x, ARVORE.well.z, 0); solids.push({ x: ARVORE.well.x, z: ARVORE.well.z, r: 1.7 });
    const pg = new THREE.Group(), post = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 2.4, 6), wood); post.position.y = 1.2; pg.add(post);
    const marks = panel(paintTexture(THREE, ['QUEM PASSA', 'NÃO CORTA'], { w: 256, h: 192, bg: '#6b4d34', fg: '#e8d8b8', font: 'bold 34px serif', grime: .5 }), .55, .42); marks.position.set(0, 1.6, .21); pg.add(marks);
    pg.name = 'poste-dos-caravaneiros'; place(pg, ARVORE.post.x, ARVORE.post.z, faceRoad(ARVORE.post)); solids.push({ x: ARVORE.post.x, z: ARVORE.post.z, r: .35 }); }

  /* O Cemitério dos Barcos: cascos de ferro e madeira deitados no sal, o píer que acaba na areia, a cisterna dos Cobradores. */
  { /* casco: meia esfera (bojo) esticada, proa afinando; aberto em cima, com borda de tábua */
    const hullGeo = (L, B, H) => { const g = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), bow = x > 0 ? 1 - .75 * x * x : 1 - .25 * x * x; p.setXYZ(i, x * L / 2, y * H, z * B / 2 * bow); }
      g.computeVertexNormals(); return g; };
    for (const hb of BARCOS.hulls) { const g = new THREE.Group(), L = 12 + hash2(hb.x, hb.z, 3) * 8, B = 3.4 + hash2(hb.x, hb.z, 5) * 1.6, H = 2.4;
      const hull = new THREE.Mesh(hullGeo(L, B, H), hb.name ? paint : rust); hull.position.y = H * .85; hull.castShadow = true; g.add(hull);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 4, 24), wood); rim.rotation.x = Math.PI / 2; rim.scale.set(L / 2, B / 2 * .92, 1); rim.position.y = H * .85; g.add(rim);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.2), rust); cab.position.set(-L * .2, H * .85 + .4, 0); g.add(cab);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 5.5, 5), rust); mast.position.set(L * .12, H * .85 + 2.2, 0); mast.rotation.z = .15; g.add(mast);
      if (hb.name) { const nm = panel(paintTexture(THREE, [hb.name], { w: 512, h: 96, bg: '#4f7a86', fg: '#ece3d0', font: 'bold 50px serif', grime: .45 }), Math.min(5, L * .35), .7); nm.position.set(L * .2, H * .55, B / 2 * .97 + .05); nm.rotation.y = -.08; g.add(nm); }
      g.name = 'casco-' + hb.id; place(g, hb.x, hb.z, hb.rot, -.5); g.rotation.z = (hash2(hb.x, hb.z, 9) - .5) * .5; g.rotation.x = (hash2(hb.x, hb.z, 13) - .5) * .2; g.updateMatrixWorld(true);
      for (let lx = -L / 2 + 1.5; lx <= L / 2 - 1; lx += 2) solids.push({ ...toW(g, lx, 0), r: B * .48 }); }
    // o píer: postes e tábuas, apontando para onde era a água (leste), terminando no nada
    const pg = new THREE.Group(), pp = [], yawP = faceRoad(BARCOS.pier) + Math.PI / 2;
    for (let i = 0; i < 9; i++) { pp.push({ g: new THREE.CylinderGeometry(.16, .2, 3.2, 6), m: M(i * 3, 1.1, -1.3) }, { g: new THREE.CylinderGeometry(.16, .2, 3.2, 6), m: M(i * 3, 1.1, 1.3) }); }
    for (let i = 0; i < 24; i++) if (i % 7 !== 5) pp.push({ g: new THREE.BoxGeometry(.9, .1, 2.9), m: M(i, 2.55, 0, 0, 0, (hash2(i, 2, 7) - .5) * .06) });
    const pier = new THREE.Mesh(mergeGeos(THREE, pp), wood); pier.castShadow = true; pg.add(pier); pg.name = 'pier-na-areia'; place(pg, BARCOS.pier.x, BARCOS.pier.z, yawP); pg.updateMatrixWorld(true);
    for (let i = 0; i < 9; i++) solids.push({ ...toW(pg, i * 3, -1.3), r: .3 }, { ...toW(pg, i * 3, 1.3), r: .3 });
    // cisterna dos Cobradores: jarros grandes de barro e um toldo
    const cg = new THREE.Group(), jars = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; jars.push({ g: new THREE.SphereGeometry(.7, 9, 7), m: M(Math.cos(a) * 2.6, .7, Math.sin(a) * 2.6, 0, 0, 0, 1, 1.35, 1) }); }
    cg.add(new THREE.Mesh(mergeGeos(THREE, jars), clay)); const aw = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshStandardMaterial({ color: 0x8a2a20, roughness: .9, side: THREE.DoubleSide })); aw.rotation.x = -Math.PI / 2 + .12; aw.position.y = 3.1; cg.add(aw);
    cg.add(new THREE.Mesh(mergeGeos(THREE, [[-3.3, -2.3], [3.3, -2.3], [-3.3, 2.3], [3.3, 2.3]].map(([x, z]) => ({ g: new THREE.CylinderGeometry(.08, .08, 3.2, 5), m: M(x, 1.6, z) }))), wood));
    cg.name = 'cisterna-dos-cobradores'; place(cg, BARCOS.cistern.x, BARCOS.cistern.z, 0); solids.push({ x: BARCOS.cistern.x, z: BARCOS.cistern.z, r: 3.4 }); }

  /* Boca do gassi: um marco de pedras empilhadas (quem passa põe uma). */
  { const parts = []; for (let i = 0; i < 9; i++) { const r = 1 - i * .09; parts.push({ g: new THREE.DodecahedronGeometry(r, 0), m: M((R() - .5) * .3, .5 + i * .62 * (1.05 - i * .03), (R() - .5) * .3, R(), R(), R(), 1.2, .7, 1) }); }
    const cm = new THREE.Mesh(mergeGeos(THREE, parts), grey); cm.castShadow = true; cm.name = 'marco-do-gassi'; place(cm, GASSI_MOUTH.x, GASSI_MOUTH.z, 0); solids.push({ x: GASSI_MOUTH.x, z: GASSI_MOUTH.z, r: 1.3 }); }

  /* Pedras e arbustos secos nas margens (o vale nunca fica liso). */
  { const rockGeo = new THREE.IcosahedronGeometry(1, 0), shrubGeo = new THREE.IcosahedronGeometry(.6, 0), rocks = [], shrubs = [];
    for (let i = 0; i < 900 && rocks.length < (low ? 70 : 130); i++) { const s = R() * RIO_TOTAL, side = R() < .5 ? -1 : 1, off = side * (rioHalfWidth(s) + 2 + R() * 26), p = rioPoint(s, off); if (p.x > SEAM1 - 10) continue; rocks.push({ x: p.x, z: p.z, s: .6 + R() * 2.2, y: R() * 6 }); }
    for (let i = 0; i < 900 && shrubs.length < (low ? 60 : 120); i++) { const s = R() * 520, off = (R() - .5) * 2 * (rioHalfWidth(s) + 18), p = rioPoint(s, off); if (Math.abs(off) < 5) continue; shrubs.push({ x: p.x, z: p.z, s: .5 + R() * .7 }); }
    const d = new THREE.Object3D(), rim = new THREE.InstancedMesh(rockGeo, stone, rocks.length), sim = new THREE.InstancedMesh(shrubGeo, new THREE.MeshStandardMaterial({ color: 0x6b5a36, roughness: 1, flatShading: true }), shrubs.length);
    rocks.forEach((r, i) => { assentaPedra(THREE, d, heightAt, r.x, r.z, r.s, r.y, r.s * .3); d.scale.set(r.s * 1.3, r.s * .8, r.s); d.updateMatrix(); rim.setMatrixAt(i, d.matrix); });
    shrubs.forEach((r, i) => { d.position.set(r.x, heightAt(r.x, r.z) + r.s * .2, r.z); d.rotation.set(0, i, 0); d.scale.set(r.s * 1.4, r.s * .7, r.s * 1.4); d.updateMatrix(); sim.setMatrixAt(i, d.matrix); });
    rim.castShadow = true; rim.receiveShadow = true; rim.name = 'rio-pedras'; sim.name = 'rio-arbustos-secos'; root.add(rim, sim);
    for (const r of rocks) if (r.s > 1.3) { const q = rioQuery(r.x, r.z); if (q && q.d < q.hw + BORDA_VALE + 2) solids.push({ x: r.x, z: r.z, r: r.s * 1.05 }); } }

  /* Poeira de sal soprando no leito (pontos baratos, perto do herói). */
  const dustN = low ? 160 : 320, dustPos = new Float32Array(dustN * 3), dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: pontoRedondo(THREE), color: 0xe8dcc8, size: .26, transparent: true, opacity: .5, depthWrite: false })); dust.frustumCulled = false; dust.name = 'rio-poeira-de-sal'; root.add(dust);
  const dustSeed = Array.from({ length: dustN }, () => [R() * 60 - 30, R() * 4, R() * 60 - 30, .6 + R()]);

  let gradeOpen = false, gradeT = 0;
  function solidAt(x, z, pad = .35) { for (const o of solids) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; }
  function gradeBlocks(x, z) { if (gradeOpen) return false; const c = Math.cos(grade.rotation.y), s = Math.sin(grade.rotation.y), dx = x - grade.position.x, dz = z - grade.position.z, lz = dx * s + dz * c; return Math.abs(lz) < .9 && Math.abs(dx * c - dz * s) < GRADE.w / 2 + 2; }
  return {
    root, solids, grade,
    get built() { return root.userData.built === true; }, set built(v) { root.userData.built = v; },
    buildStep(n = 6) { for (let k = 0; k < n && tileCursor < tiles.length; k++) buildTile(tiles[tileCursor++]); return tileCursor >= tiles.length; },
    solidAt, gradeBlocks,
    setGradeOpen(v, instant = false) { gradeOpen = !!v; if (instant) { gradeT = gradeOpen ? 1 : 0; grade.position.y = heightAt(GRADE.x, GRADE.z) - gradeT * 7.2; grade.visible = gradeT < 1; } },
    update(dt, t, P) {
      // a grade afunda no chão quando o Coliseu cai
      const want = gradeOpen ? 1 : 0; if (gradeT !== want) { gradeT += Math.sign(want - gradeT) * Math.min(Math.abs(want - gradeT), dt * .35); grade.position.y = heightAt(GRADE.x, GRADE.z) - gradeT * 7.2; grade.visible = gradeT < .999; }
      const q = rioQuery(P.x, P.z); dust.visible = !!q && q.s > 200;
      if (dust.visible) { const wx = 1.6, a = dustGeo.attributes.position.array; for (let i = 0; i < dustN; i++) { const sd = dustSeed[i], px = ((sd[0] + t * wx * sd[3]) % 60 + 60) % 60 - 30, pz = sd[2] + Math.sin(t * .7 + i) * .8, x = P.x + px, z = P.z + pz;
          a[i * 3] = x; a[i * 3 + 1] = heightAt(x, z) + .15 + sd[1] * (.3 + .2 * Math.sin(t * 1.3 + i)); a[i * 3 + 2] = z; } dustGeo.attributes.position.needsUpdate = true; }
    },
    stats() { return { tiles: tiles.length, cells: cellsBuilt, tris: trisBuilt, solids: solids.length, length: Math.round(RIO_TOTAL) }; }
  };
}
