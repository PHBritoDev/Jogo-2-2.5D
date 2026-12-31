/**
 * Mod 545 (C1, C2, C3, C8) — melhorar o que já se tem com as peças dos demônios: espada, cavalo e poderes. Só regras.
 *
 * Pedido do criador (30/12/2026): "a espada evolui com item e um pouco de moeda"; "as espadas antigas alimentam a atual; no fim, todas viram
 * uma só para a Ganância"; hoje dá para trocar de espada em minutos "sem aproveitar a anterior".
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md. No Genshin a arma nova herda quase tudo que se gastou na velha, senão ninguém
 * investe na arma do meio do jogo. Aqui a fusão passa o nível inteiro: melhorar cedo nunca é desperdício.
 *
 * Substitui a Forja de sete degraus da loja (Mod 502), que só pedia moeda.
 */
import { leMarcas } from './marcas.js';
const fz = Object.freeze;
/** Da mais antiga para a mais nova. Só dá para fundir uma mais antiga na que está na mão. */
export const ORDEM = fz(['prota', 'aurora', 'vigilia', 'quantum', 'sakura', 'celeste']);
export const MAX = 10, POR_NIVEL = .06, POR_FUSAO = .08, UNICA = 1.2;
/** O que cada nível pede: peça da qualidade do momento e um pouco de moeda. */
const g = (moedas, pecas) => fz({ moedas, pecas: fz(pecas) });
export const CUSTO_ESPADA = fz([null, g(60, { garra1: 3 }), g(130, { garra1: 6 }), g(260, { garra1: 10, cristal1: 2 }), g(600, { garra2: 5 }), g(950, { garra2: 8 }), g(1500, { garra2: 12, cristal2: 2 }), g(2300, { garra2: 16, cristal2: 4 }), g(4500, { garra3: 8 }), g(7500, { garra3: 13, cristal3: 2 }), g(12000, { garra3: 20, cristal3: 4 })]);
export const CUSTO_CAVALO = fz([null, g(40, { couro1: 2 }), g(90, { couro1: 4 }), g(180, { couro1: 7 }), g(400, { couro2: 3 }), g(700, { couro2: 6 }), g(1100, { couro2: 9 }), g(1700, { couro2: 12 }), g(3200, { couro3: 6 }), g(5200, { couro3: 10 }), g(8500, { couro3: 15 })]);
export const CUSTO_FUSAO = fz({ prota: 200, aurora: 700, vigilia: 2800, quantum: 6000, sakura: 6000 });
/** Pontos que um cristal dá ao poder escolhido (maestria.js). */
export const PONTOS_CRISTAL = fz({ cristal1: 2, cristal2: 8, cristal3: 25 });

const inteiro = v => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(MAX, n)) : 0; };
/** Lê o que está salvo. Quem tinha degraus da Forja antiga recebe o mesmo tanto na espada em uso: nada comprado se perde. */
export function leForja(raw, { tem = new Set(), espada = 'prota' } = {}) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null, nivel = {}, meu = id => id === 'prota' || tem.has(id);
  for (const id of ORDEM) { const n = meu(id) ? inteiro(r?.nivel?.[id]) : 0; if (n) nivel[id] = n; }
  const fundidas = ORDEM.slice(0, -1).filter(id => meu(id) && Array.isArray(r?.fundidas) && r.fundidas.includes(id) && ORDEM.slice(ORDEM.indexOf(id) + 1).some(meu));
  if (!r) { let d = 0; while (d < 7 && tem.has('forja' + (d + 1))) d++; if (d) nivel[meu(espada) ? espada : 'prota'] = d; }
  const cavalo = inteiro(r?.cavalo); return { nivel, fundidas, cavalo, marcas: leMarcas(r?.marcas, Math.max(0, ...Object.values(nivel)), cavalo) };
}
export const nivelDa = (f, id) => f.nivel[id] || 0;
/** A Florada é prêmio que se pode perder para sempre: ela entra na fusão, mas a espada única não depende dela. */
export const unica = f => ORDEM.slice(0, -1).every(id => id === 'sakura' || f.fundidas.includes(id));
export const usavel = (f, id) => !f.fundidas.includes(id);
/** Quanto a espada na mão bate a mais: níveis dela, espadas fundidas nela e a soma final. */
export const forca = (f, id) => (1 + nivelDa(f, id) * POR_NIVEL) * (1 + f.fundidas.length * POR_FUSAO) * (unica(f) && id === 'celeste' ? UNICA : 1);
export const custoDaEspada = (f, id) => CUSTO_ESPADA[nivelDa(f, id) + 1] || null;
export const custoDoCavalo = f => CUSTO_CAVALO[f.cavalo + 1] || null;
/** Uma peça melhor vale por três da qualidade de baixo: quem já está em outro ato não precisa voltar para caçar peça fraca. */
export const TROCO = 3;
const acima = id => { const q = +id.slice(-1); return q < 3 ? id.slice(0, -1) + (q + 1) : ''; };
export const tenho = (bolsa, id) => (bolsa[id] || 0) + (acima(id) ? TROCO * tenho(bolsa, acima(id)) : 0);
export const daPraPagar = (c, moedas, bolsa) => !!c && moedas >= c.moedas && Object.entries(c.pecas).every(([id, n]) => tenho(bolsa, id) >= n);
function tira(bolsa, id, n) { while ((bolsa[id] || 0) < n) { tira(bolsa, acima(id), 1); bolsa[id] = (bolsa[id] || 0) + TROCO; } bolsa[id] -= n; if (!bolsa[id]) delete bolsa[id]; }
const paga = daPraPagar, cobra = (c, bolsa) => { for (const [id, n] of Object.entries(c.pecas)) tira(bolsa, id, n); };
/** Devolve as moedas gastas, ou 0 se não deu. Muda `f` e `bolsa`. */
export function melhoraEspada(f, id, moedas, bolsa) { const c = custoDaEspada(f, id); if (!usavel(f, id) || !paga(c, moedas, bolsa)) return 0; cobra(c, bolsa); f.nivel[id] = nivelDa(f, id) + 1; return c.moedas; }
export function treinaCavalo(f, moedas, bolsa) { const c = custoDoCavalo(f); if (!paga(c, moedas, bolsa)) return 0; cobra(c, bolsa); f.cavalo++; return c.moedas; }
/** As espadas que ainda podem alimentar a que está na mão. */
export const fundiveis = (f, atual, tem) => ORDEM.slice(0, ORDEM.indexOf(atual)).filter(id => usavel(f, id) && (id === 'prota' || tem.has(id)));
/** A antiga some, a atual fica com o maior dos dois níveis e ganha a força da fusão para sempre. */
export function funde(f, velha, atual, moedas, tem) {
  if (!fundiveis(f, atual, tem).includes(velha) || moedas < CUSTO_FUSAO[velha]) return 0;
  f.nivel[atual] = Math.max(nivelDa(f, atual), nivelDa(f, velha)); if (!f.nivel[atual]) delete f.nivel[atual]; delete f.nivel[velha]; f.fundidas.push(velha); f.fundidas.sort((a, b) => ORDEM.indexOf(a) - ORDEM.indexOf(b)); return CUSTO_FUSAO[velha];
}
/** Vida do cavalo: uma parte da vida do herói, que cresce com a etapa da história e com o treino. */
export const vidaDoCavalo = (vidaHeroi, etapa, treino) => Math.round(vidaHeroi * (.45 + .06 * etapa + .08 * treino));
export const passoDoCavalo = treino => 1 + .018 * treino;
/** O cavalo recebe a maior parte do golpe; o resto passa para quem monta. */
export const PARTE_DO_CAVALO = .7, VOLTA_DO_CAVALO = 60;
