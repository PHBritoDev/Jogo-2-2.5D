/**
 * Mod 502 (E3) — a régua das moedas num lugar só. Cada ato paga e cobra mais que o anterior (pesquisa: docs/galaxia1/evolucao/pesquisa-economia.md).
 * O valor segue o ato em que a coisa acontece. Prêmio de lugar fixo já está escrito com o valor final no arquivo do lugar.
 */
const fz = Object.freeze;
/** Última etapa de cada ato (a mesma divisão de FORCA_DO_ATO). */
const FIM = fz([8, 14, 20, 24, 26, 30, Infinity]);
export const atoDaEtapa = etapa => { const e = Number(etapa) || 0; return FIM.findIndex(f => e <= f) + 1; };
/** Um inimigo comum e um forte, em cada ato. */
export const COMUM = fz([40, 80, 140, 240, 400, 650, 1000]);
export const FORTE = fz([70, 130, 230, 380, 500, 800, 1250]);
/** Prêmio de cena: soltar presos, vencer uma onda, abrir caminho. */
export const CENA = fz([60, 120, 150, 300, 500, 800, 1200]);
export const daEtapa = (tabela, etapa) => tabela[atoDaEtapa(etapa) - 1];

/** Jogo salvo antes do Mod 502. Cada etapa usa a maior alta de preço entre os itens que ela já liberou: tudo que dava para comprar continua dando.
 *  Nunca rende menos que ×10, e passa disso só até pagar o que ainda falta comprar. */
export const TROCA = fz([[7, 10], [20, 30], [26, 37], [Infinity, 64]].map(fz));
export const fatorDaTroca = etapa => TROCA.find(([ate]) => (Number(etapa) || 0) <= ate)[1];
export const ECONOMIA = 2;
/** Converte uma vez só: o campo `economia` viaja no mesmo registro das moedas. */
export function converteEconomia(salvo, itens = []) {
  if (!salvo || typeof salvo !== 'object' || Array.isArray(salvo) || Number(salvo.economia) >= ECONOMIA) return salvo;
  const n = typeof salvo.coins === 'number' || typeof salvo.coins === 'string' && salvo.coins.trim() ? Math.floor(Number(salvo.coins)) : 0;
  const e = Number(salvo.questStep) || 0, tem = Array.isArray(salvo.owned) ? salvo.owned : [], falta = itens.reduce((t, i) => t + (i.step <= e && !tem.includes(i.id) ? i.cost : 0), 0);
  return { ...salvo, coins: Number.isFinite(n) && n > 0 ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(n * 10, Math.min(n * fatorDaTroca(e), falta))) : 0, economia: ECONOMIA };
}
export const num = n => Math.floor(Number(n) || 0).toLocaleString('pt-BR');
/** Só para a tela do jogo: de 1 milhão para cima encurta, sempre para baixo, para nunca prometer moeda que não existe. */
export const curto = n => n >= 1e6 ? (Math.floor(n / 1e5) / 10).toLocaleString('pt-BR') + ' mi' : num(n);
