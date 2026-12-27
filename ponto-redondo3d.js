/** Mod 482 — partícula sem textura é um QUADRADO chapado na tela (o criador viu "coisas 2D parecidas com papel"). Uma bolinha macia, feita uma vez. */
let pronta = null;
export function pontoRedondo(THREE) {
  if (pronta) return pronta; const N = 32, d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const r = Math.hypot(i - 15.5, j - 15.5) / 15.5, a = Math.max(0, Math.min(1, (1 - r) * 1.9)), k = (j * N + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = Math.round(255 * a * a * (3 - 2 * a)); }
  pronta = new THREE.DataTexture(d, N, N); pronta.magFilter = pronta.minFilter = THREE.LinearFilter; pronta.colorSpace = THREE.SRGBColorSpace; pronta.name = 'ponto-redondo'; pronta.needsUpdate = true; return pronta;
}
