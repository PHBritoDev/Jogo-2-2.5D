/**
 * Mod 545 (G4, C6) — demônios e bandidos espalhados pelo mapa inteiro. Só regras; o mundo desenha e chama a luta.
 *
 * Pedido do criador (30/12/2026): "espalhar inimigos ao redor do mapa, em todo o mapa (...) eles podem dropar (...) eles renascem também".
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md. Regras tiradas dela:
 *  - ninguém é obrigado: todo bando fica fora da estrada e só ataca quem chega perto, então dá para passar direto;
 *  - o bando tem casa: se o herói foge para longe, ele desiste, volta e recupera a vida;
 *  - o comum volta em poucos minutos e o chefe de bando demora mais (Genshin Impact separa os dois tempos);
 *  - a força é a do lugar, nunca a do jogador: voltar mais forte a um lugar antigo tem de parecer fácil, e paga o preço do lugar.
 *
 * Os lugares foram achados andando o mapa de verdade em passos de 5 m (chão livre, sem degrau, longe de vila, abrigo e cena).
 */
const fz = Object.freeze;
/** ato = quem paga e com que força; de = primeira etapa em que aparece; ate = a força para de crescer aqui; some = etapas em que a história ocupa o lugar. */
export const REGRA = fz({
  eldoria: fz({ ato: 1, de: 3, ate: 8, some: [30, 33] }), vale: fz({ ato: 2, de: 9, ate: 14 }), primavera: fz({ ato: 3, de: 15, ate: 20 }), inverno: fz({ ato: 3, de: 16, ate: 20 }),
  cartas: fz({ ato: 4, de: 21, ate: 24 }), via: fz({ ato: 5, de: 25, ate: 26 }), rio: fz({ ato: 6, de: 27, ate: 30 }), deserto: fz({ ato: 6, de: 27, ate: 30 })
});
const LUGARES = {
  eldoria: [[159, -200], [-54, -140], [92, -154], [-99, -23], [58, -42], [-49, 12], [90, -242], [-53, -254], [-96, -84], [102, 6], [34, -198], [27, 10], [-1, -110]],
  vale: [[-186, -47], [-271, -73], [-389, -55], [-448, -118], [-533, -24], [-618, -60], [-1042, -10], [-1073, -106], [-1194, -90], [-1594, -329], [-1543, -451], [-1595, -540]],
  primavera: [[-1671, -677], [-1761, -761], [-1669, -883], [-1590, -926], [-1431, -980], [-1369, -1106], [-1615, -1307], [-1722, -1363], [-1704, -1496], [-1610, -1577], [-1477, -1501], [-1399, -1452], [-1331, -1361], [-1163, -1360], [-1128, -1505], [-1191, -1614], [-981, -1720], [-873, -1800], [-764, -1766], [-637, -1751], [-517, -1681], [-434, -1782]],
  inverno: [[-299, -1840], [-324, -1972], [-174, -2046], [-54, -2105], [-81, -1836], [15, -1748], [108, -1635], [185, -1706], [331, -1772], [363, -1916], [442, -1997], [597, -2009], [716, -1936], [937, -1781], [971, -1631], [1104, -1545], [1020, -1451], [988, -1323], [886, -1243], [865, -1116], [997, -1113], [1067, -983], [1029, -844], [981, -730], [856, -827], [741, -791], [621, -669], [638, -519], [773, -451], [626, -350], [587, -265]],
  cartas: [[347, 6], [333, 198], [272, 329], [182, 425], [99, 471], [6, 468], [-75, 500], [-229, 563], [-372, 659], [-464, 662], [-547, 696], [-659, 752], [-728, 829], [-809, 886]],
  via: [[-858, 974], [-757, 1000], [-674, 1015], [-598, 1049], [-477, 994], [-349, 1011], [-261, 981], [-190, 1031], [-29, 992], [131, 961], [218, 949], [391, 958], [458, 911], [585, 972]],
  rio: [[747, 951], [837, 955], [907, 761], [923, 645], [977, 548]],
  deserto: [[1083, 526], [1129, 455], [1185, 687], [1329, 505], [2211, 516], [2880, 852], [2263, 817], [2905, 625], [2644, 524], [1741, 733], [2023, 785], [2800, 467], [1557, 546], [1835, 507], [2314, 672], [1481, 845], [3034, 473], [2633, 819], [2450, 557], [1394, 707], [1924, 654], [2022, 486], [2456, 826], [2771, 699], [2156, 692], [1234, 833], [3046, 763], [1866, 850], [1584, 718], [2575, 664], [2335, 429]],
};
/** Cada ato tem o demônio dele; do V em diante, todos juntos (ordem de 29/12). Nenhum vizinho repete a mesma formação. */
const FORMAS = fz({
  1: [['common', 'common'], 'bandidos3', ['common'], ['common', 'common', 'common'], 'bandidos2', 'chefe'],
  2: [['e2', 'e2'], 'bandidos3', ['e2', 'common', 'common'], 'chefe', ['e2', 'e2', 'e2'], ['common', 'common', 'common', 'common']],
  3: [['e3', 'e3'], ['e3'], 'bandidos4', ['e3', 'e3', 'e3'], 'chefe', ['e3', 'e2'], ['e3', 'common', 'common']],
  4: [['e4', 'e4'], 'bandidos4', ['e4', 'e3'], 'chefe', ['e4', 'e4', 'e4']],
  5: [['e4', 'common', 'common'], ['e3', 'e3', 'e2'], 'bandidos5', 'chefe', ['e2', 'e2', 'e4']],
  6: [['e4', 'e3'], ['e2', 'e2', 'common', 'common'], ['e4', 'e4', 'e2'], 'chefe', ['e3', 'e3', 'e3', 'e3'], 'bandidos5']
});
/** O chefe de bando de cada ato: o mini-chefe da história, com menos vida. */
const CHEFE = fz({ 1: ['enemy1', 'warden', 260], 2: ['demonio2', 'miniboss2', 270], 3: ['demonio3', 'miniboss3', 280], 4: ['enemy4', 'miniboss4', 290], 5: ['demonio3', 'miniboss3', 300], 6: ['enemy4', 'miniboss4', 310] });
export const BANDOS = fz(Object.entries(LUGARES).flatMap(([r, l]) => l.map(([x, z], i) => {
  const R = REGRA[r], F = FORMAS[R.ato], f = F[i % F.length], chefe = f === 'chefe', band = typeof f === 'string' && !chefe, n = chefe ? 1 : band ? +f.slice(-1) : f.length;
  return fz({ id: r + i, regiao: r, ato: R.ato, x, z, n, chefe, bandidos: band, especies: Array.isArray(f) ? fz([...f]) : null, ...(chefe ? { rig: CHEFE[R.ato][0], perfil: CHEFE[R.ato][1], ficha: CHEFE[R.ato][2] } : {}),
    /** ronda = andam em volta do lugar; parado = guardam o lugar */ ronda: !chefe && i % 2 === 0 });
})));
export const RAIO = fz({ carrega: 95, mostra: 70, solta: 105, ataca: 10 /* Mod 562: com 13 quem seguia pelo meio da estrada entrava na luta sem querer (o bando mais perto fica a 12,4 m) */, desiste: 62 });
/** Segundos até voltar. Só volta com o herói longe, para ninguém nascer na cara dele. */
export const VOLTA = fz({ comum: 240, chefe: 720, longe: 55 });
/** O demônio do mapa paga menos que o da história: a renda vem de repetir, não de um golpe de sorte. */
export const PAGA = fz({ moedas: .35, xp: .35 });

export const vale = (b, etapa) => { const R = REGRA[b.regiao]; return etapa >= R.de && !(R.some && etapa >= R.some[0] && etapa <= R.some[1]); };
/** A etapa que decide vida, golpe e preço: a da história, presa ao tempo daquele lugar. */
export const etapaDoLugar = (b, etapa) => { const R = REGRA[b.regiao]; return Math.max(R.de, Math.min(R.ate, etapa)); };
/** Onde cada um fica: roda em volta do lugar, sem pilha. */
export function postos(b) { if (b.n === 1) return [{ x: b.x, z: b.z }]; const r = 1.6 + b.n * .55, g = (b.x * 7 + b.z * 13) % 6.283; return Array.from({ length: b.n }, (_, i) => ({ x: b.x + Math.cos(g + i / b.n * 6.283) * r, z: b.z + Math.sin(g + i / b.n * 6.283) * r })); }

/** Quem está vivo, quem caiu e quando volta. `agora` em segundos. */
export function criaMapa(lista = BANDOS) {
  const caiu = new Map();
  return { caiu,
    vivo: b => !caiu.has(b.id),
    vence(b, agora) { caiu.set(b.id, agora + (b.chefe ? VOLTA.chefe : VOLTA.comum)); },
    /** O bando vivo mais perto dentro do raio, ou null. Quem já passou da hora e está longe do herói volta. */
    perto(P, etapa, agora, raio = RAIO.carrega) {
      let m = null, dm = raio;
      for (const b of lista) { const d = Math.hypot(b.x - P.x, b.z - P.z); const t = caiu.get(b.id); if (t !== undefined) { if (agora >= t && d > VOLTA.longe) caiu.delete(b.id); else continue; } if (d < dm && vale(b, etapa)) { m = b; dm = d; } }
      return m;
    } };
}
