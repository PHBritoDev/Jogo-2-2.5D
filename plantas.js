/**
 * Mod 550 (C5) — plantas e coisas raras para colher no mapa. Só regras; o desenho está em plantas3d.js.
 *
 * Pedido do criador (30/12/2026): "plantas, itens raros" para ganhar moeda. Pesquisa em docs/galaxia1/evolucao/pesquisa-pedido-3112.md:
 * cada região tem as suas (Genshin Impact), dá para colher sem parar de andar, e a rara aparece em qualquer lugar mas quase nunca.
 * O lugar de cada canteiro sai da conta, sempre o mesmo: nada para salvar e o jogador pode aprender o caminho.
 */
import { BANDOS } from './bandos-mapa.js';
const fz = Object.freeze;
/** O que nasce em cada região e com que peso. */
export const FLORA = fz({
  eldoria: fz({ campanula: 5, cogumelo: 4, favo: 2 }), vale: fz({ rosabrasa: 1 }), primavera: fz({ cerejeira: 6, favo: 1 }), inverno: fz({ liriogelo: 1 }),
  cartas: fz({ amora: 5, cogumelo: 2 }), via: fz({ amora: 3, cacto: 2 }), rio: fz({ cacto: 3, amora: 2 }), deserto: fz({ cacto: 1 })
});
export const ONDE = fz({ campanula: 'na mata de Eldória', cogumelo: 'na mata de Eldória e na serra', favo: 'em Eldória e nas cerejeiras', rosabrasa: 'no vale de Cinzária', cerejeira: 'nas cerejeiras, antes da neve', liriogelo: 'na neve de Invernália', amora: 'na serra da Torre e na estrada do Coliseu', cacto: 'no deserto', raizouro: 'em qualquer lugar, bem de vez em quando' });
export const CASA = 40, VOLTA_PLANTA = 600, RARA = 1 / 15;
const conta = (x, z, n) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(n, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** A região é a do bando mais perto: os lugares deles cobrem o mapa inteiro. */
export function regiaoEm(x, z, max = 150) { let m = null, d = max; for (const b of BANDOS) { const q = Math.hypot(b.x - x, b.z - z); if (q < d) { d = q; m = b.regiao; } } return m; }
/** O canteiro de uma casa do mapa, ou null. Cada um tem de 1 a 3 pés. */
export function canteiro(i, j) {
  if (conta(i, j, 1) > .55) return null;
  const x = (i + .15 + .7 * conta(i, j, 2)) * CASA, z = (j + .15 + .7 * conta(i, j, 3)) * CASA, r = regiaoEm(x, z); if (!r) return null;
  let id = 'raizouro', n = 1;
  if (conta(i, j, 4) > RARA) { const L = Object.entries(FLORA[r]), t = L.reduce((s, [, p]) => s + p, 0); let k = conta(i, j, 5) * t; id = L.at(-1)[0]; for (const [q, p] of L) { if (k < p) { id = q; break; } k -= p; } n = 1 + Math.floor(conta(i, j, 6) * 3); }
  return { key: i + ':' + j, id, x, z, n, giro: conta(i, j, 7) * 6.283, regiao: r };
}
/** Canteiros em volta do herói que ainda não foram colhidos. `colhidos`: Map chave → hora em que volta. */
export function perto(P, colhidos, agora, raio = 60) {
  const L = [], a = Math.floor((P.x - raio) / CASA), b = Math.floor((P.x + raio) / CASA), c = Math.floor((P.z - raio) / CASA), d = Math.floor((P.z + raio) / CASA);
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const q = canteiro(i, j); if (!q || Math.hypot(q.x - P.x, q.z - P.z) > raio) continue; const t = colhidos.get(q.key); if (t !== undefined) { if (agora < t) continue; colhidos.delete(q.key); } L.push(q); }
  return L;
}
/** As plantas que o jogador já pode achar neste ato. */
const ATO_DA = fz({ campanula: 1, cogumelo: 1, favo: 1, rosabrasa: 2, cerejeira: 3, liriogelo: 3, amora: 4, cacto: 5 });
export const plantasAte = ato => Object.keys(ATO_DA).filter(id => ATO_DA[id] <= ato);
