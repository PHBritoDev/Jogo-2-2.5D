/**
 * Mod 490 — socorro de quem ficou preso (lógica pura, testável em Node).
 *
 * Empurrão, esquiva ou queda podem deixar o herói num buraco entre pedras de onde não se sai andando (achado na boca do
 * vulcão, na partida completa). Quem anda por uns segundos sem sair do lugar passa por esta conta: se o espaço livre em
 * volta é fechado, o herói vai para o chão aberto mais perto. Espaço aberto (só empurrando uma parede) não muda nada.
 */
export const PRESO = Object.freeze({ espera: 3, folga: 2.2, passo: .4, aberto: 5, busca: 9, degrau: 3 });

/** Andando a partir de (x,z), dá para chegar a `raio` metros dali? `livre(x,z,deX,deZ)` diz se um passo é possível. */
export function temSaida(x, z, livre, raio = PRESO.aberto, passo = PRESO.passo) {
  const visto = new Set(['0,0']), fila = [[0, 0]], n = Math.ceil(raio / passo);
  for (let k = 0; k < fila.length; k++) {
    const [i, j] = fila[k]; if (i * i + j * j >= n * n) return true;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const c = i + a + ',' + (j + b); if (visto.has(c)) continue;
      if (!livre(x + (i + a) * passo, z + (j + b) * passo, x + i * passo, z + j * passo)) continue; visto.add(c); fila.push([i + a, j + b]);
    }
  }
  return false;
}

/** Chão aberto mais perto, ou null. `altura` evita mandar o herói para o alto de um paredão ou para o fundo de um vale. */
export function saidaPerto(x, z, livre, altura) {
  const y = altura(x, z);
  for (let r = .8; r <= PRESO.busca; r += .4) for (let i = 0, n = Math.ceil(r * 8); i < n; i++) {
    const a = i / n * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (Math.abs(altura(px, pz) - y) > PRESO.degrau || !livre(px, pz, px, pz)) continue;
    if (temSaida(px, pz, livre)) return { x: px, z: pz };
  }
  return null;
}

/** Conta o tempo de quem tenta andar e não sai de perto do mesmo ponto; devolve true quando vale a pena conferir. */
export function criaVigia() {
  let ax = 0, az = 0, t = 0;
  return (x, z, tentando, dt) => {
    if (Math.hypot(x - ax, z - az) > PRESO.folga) { ax = x; az = z; t = 0; return false; }
    if (tentando) t += dt; if (t < PRESO.espera) return false; t = 0; return true;
  };
}
