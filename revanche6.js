/**
 * Mod 554 — os quatro Bispos em seguida (pedido do criador): quem cai abre a porta do próximo na hora, só volta um quarto da vida
 * entre um e outro, e quem morre recomeça do primeiro. O prêmio sai inteiro no fim, para ninguém repetir os primeiros por moeda.
 */
export const REVANCHE = Object.freeze({ cura: .25, total: 4, retoma: .5 });
export const CHAVE = 'seven-sins-3d-revanche';
/** Vida com que o herói entra na luta seguinte. */
export function vidaAoSeguir(vida, max) { const m = Math.max(1, Math.round(Number(max) || 1)), v = Math.max(1, Math.min(m, Math.round(Number(vida) || 1))); return Math.min(m, v + Math.round(m * REVANCHE.cura)); }
/** Parte da vida guardada para quem fecha o jogo no meio (o celular pode cair): volta no mesmo Bispo, com a vida que tinha. */
export function vidaGuardada(txt) { if (txt === null || txt === undefined || txt === '') return REVANCHE.retoma; const n = Number(txt); return Number.isFinite(n) ? Math.max(.05, Math.min(1, n)) : REVANCHE.retoma; }
/** O que acontece quando o Bispo `i` cai: qual é o próximo e se o prêmio sai. */
export function aoVencer(i) { const sub = Math.max(0, Math.min(REVANCHE.total, i + 1)); return { sub, segue: sub < REVANCHE.total, premio: sub >= REVANCHE.total }; }
/** Morreu: volta ao primeiro. Quem já tinha vencido os quatro não perde nada. */
export function aoCair(sub) { return sub >= REVANCHE.total ? sub : 0; }
