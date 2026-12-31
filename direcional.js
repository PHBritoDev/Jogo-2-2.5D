/**
 * Mod 566 — o direcional do celular: nasce onde o dedão encosta, no lado esquerdo de baixo, e corre quando é empurrado até a borda.
 * Só conta; quem escuta o toque é o mundo-3d-prototype.js.
 */
/** Parte da tela onde um toque vira andar em vez de girar a câmera. */
export const naZona = (x, y, w, h) => x < w * .42 && y > h * (h > w ? .56 : .36);
/** Onde pôr o centro do direcional para o dedo, sem sair da tela. */
export function encaixa(x, y, w, h, raio) { const m = raio + 6; return { x: Math.max(m, Math.min(w * .5, x)), y: Math.max(m, Math.min(h - m, y)) }; }
/** Corre ao passar da borda e só volta a andar quando o dedo vem bem para dentro, para não piscar entre os dois. */
export const correndo = (dist, raio, antes) => dist > raio * (antes ? .84 : 1);
