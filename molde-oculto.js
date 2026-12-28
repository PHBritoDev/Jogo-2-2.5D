/**
 * Mod 492 — peças em série dos efeitos (cacos, gotas, penas) nascem todas empilhadas no ponto zero do mundo, em tamanho
 * cheio. Até o efeito ser usado pela primeira vez, elas apareciam ali: uma bola vermelha no meio da estrada de Eldória.
 * Aqui toda peça que ainda não tem lugar encolhe a zero; quando o efeito a usa, ele mesmo escreve posição e tamanho.
 */
export function escondeMoldes(...malhas) {
  for (const m of malhas) { if (!m?.instanceMatrix) continue; m.instanceMatrix.array.fill(0); m.instanceMatrix.needsUpdate = true; }
}
