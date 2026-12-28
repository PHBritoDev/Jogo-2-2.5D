/**
 * Mod 496 — a viagem do Ato III. Só regras e falas: sem Three, testável no Node.
 *
 * O problema (medido na partida inteira): 8 km de estrada, 13 minutos, com trechos de 500 a 1.000 m sem nada acontecer.
 * Pesquisa: a regra dos 30 a 40 segundos entre um acontecimento e outro, repetida em textos sobre mundo aberto (costuma ser
 * atribuída ao The Witcher 3; não achei a fonte original); Ghost of Tsushima defende o contrário, que nem todo instante precisa
 * de barulho; e a queixa mais comum do Red Dead 2 é cavalgada longa sem o que fazer. Daí: na estrada batida o cavalo rende
 * mais e acompanha a curva sozinho, e os vazios ganham conversa curta, que não para o jogo e deixa silêncio entre uma e outra.
 */
import { ROUTE } from './sakura-route3d.js';

const fz = Object.freeze;
export const RUMO = fz({ largura: 5.5, abre: .8, firme: 1.35, perto: 24, embala: 2.2 });
const curto = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Ponto da rota `dist` metros à frente da posição `i`, no sentido dado (1 = para o norte, -1 = de volta). */
export function pontoAdiante(i, sentido, dist) {
  let k = Math.max(0, Math.min(ROUTE.length - 1.001, i)), falta = dist, x = 0, z = 0;
  for (;;) {
    const n = sentido > 0 ? Math.floor(k) : Math.ceil(k) - 1; if (n < 0 || n >= ROUTE.length - 1) { const f = ROUTE[sentido > 0 ? ROUTE.length - 1 : 0]; return { x: f.x, z: f.z }; }
    const p = ROUTE[n], q = ROUTE[n + 1], L = Math.hypot(q.x - p.x, q.z - p.z), resta = (sentido > 0 ? n + 1 - k : k - n) * L;
    if (resta >= falta) { const u = k - n + sentido * falta / L; x = p.x + (q.x - p.x) * u; z = p.z + (q.z - p.z) * u; return { x, z }; }
    falta -= resta; k = sentido > 0 ? n + 1 : n;
  }
}

/**
 * Ajuda a seguir a estrada: mira num ponto dela logo à frente, então entra na curva antes do bico.
 * O jogador continua mandando: só vale quando ele já vai mais ou menos no sentido dela. `firme` = alavanca reta para a frente e
 * câmera quieta; aí a ajuda aguenta curva fechada. `aqui` é a amostra da estrada ({ d, i, kind }). Devolve o rumo, ou null.
 */
export function rumoDaEstrada(P, quer, aqui, vel, firme = false) {
  if (!aqui || aqui.kind !== 'main' || aqui.d > RUMO.largura * (firme ? 1.8 : 1)) return null;
  let rumo = null, menor = firme ? RUMO.firme : RUMO.abre;
  for (const s of [1, -1]) { const p = pontoAdiante(aqui.i, s, 6 + vel * .55), a = Math.atan2(p.x - P.x, p.z - P.z), d = Math.abs(curto(a - quer)); if (d < menor && Math.hypot(p.x - P.x, p.z - P.z) > 3) { menor = d; rumo = a; } }
  return rumo;
}

/** Metros da estrada → posição na rota (o mesmo índice que `sampleRoad` devolve em `i`). */
export function indiceEm(s) {
  let L = 0;
  for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i].x - ROUTE[i - 1].x, ROUTE[i].z - ROUTE[i - 1].z); if (L + d >= s) return i - 1 + (s - L) / d; L += d; }
  return ROUTE.length - 1;
}

/** O herói falando com o cavalo, nos trechos onde não havia nada. `s` = metros da estrada. */
export const PROSAS = fz([
  { id: 'prosa-mira', s: 830, falas: ['Cento e dezessete anos. Ela falou isso como quem fala as horas.', 'Você também achou estranho, né?', 'Deixa. Quando ela quiser contar, ela conta.'] },
  { id: 'prosa-flor', s: 1440, falas: ['A Lira ia querer levar uma flor dessas pra casa.', 'Ia chegar toda amassada no bolso, e ela ia dizer que tava bonita.', 'Na volta a gente para aqui. Nós três.'] },
  { id: 'prosa-agua', s: 2400, falas: ['Tá com sede? Aguenta mais um pouco.', 'No dojo deve ter água pra você. Chá eu acho que você não toma.'] },
  { id: 'prosa-duelo', s: 4060, falas: ['Aquele ali se curvou antes de lutar.', 'Foi educado. E ia me matar do mesmo jeito.', 'Esfriou, né? Anda que esquenta.'] },
  { id: 'prosa-silencio', s: 4830, falas: ['Escuta. Nem passarinho tem aqui.', 'A Mira cresceu nesse lugar. Saiu pra buscar mel e, quando voltou, tava tudo parado.'] },
  { id: 'prosa-demora', s: 6960, falas: ['Se a Lira estiver lá em cima, eu falo o quê?', 'Oi, Lira. Desculpa a demora.', '…É. Acho que isso serve.'] }
].map(p => fz({ ...p, falas: fz(p.falas), i: indiceEm(p.s) })));

export const tempoDaFala = t => 1.7 + t.length * .05;

/** Escolhe a conversa do trecho: `i` é a posição na estrada; `ditas`, as que já foram. */
export function prosaAqui(i, ditas) { return PROSAS.find(p => !ditas.includes(p.id) && i >= p.i && i < p.i + 1.2) || null; }
