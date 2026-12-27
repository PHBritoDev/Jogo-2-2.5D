/**
 * Mod 482 — como o herói encosta no limite do mapa. Lógica pura.
 *
 * Pedido do criador: "do nada tem alguma parede invisível, na maior parte do jogo, que não consigo passar".
 * Medido (Mod 482): nas estradas dos Atos IV a VI o herói parava onde a encosta subia só 19° (parece chão de andar), e a
 * encosta de verdade (mais de 50°) começava 2 m adiante. E, ao encostar numa borda na diagonal, ele travava em vez de deslizar.
 * Referência: borda de mapa boa é a que se vê — penhasco, mata, água (Game Developer, "Invisible walls and player limits").
 */
/** Metros além do chão plano do vale em que se pode subir: ali a encosta já passa de 50°. */
export const BORDA_VALE = 3.6;

const PASSOS = Object.freeze([.16, .32, .48, .64, .8, 1, 1.2]);
/**
 * O herói quer andar (dx, dz) e o destino está bloqueado: devolve o deslocamento rente ao obstáculo, ou null se ele
 * empurra de frente (aí parar é o certo). `livre(dx, dz)` diz se dá para fazer aquele passo.
 */
export function deslize(dx, dz, livre) {
  const gira = a => { const c = Math.cos(a), s = Math.sin(a); return { x: (dx * c - dz * s) * c, z: (dx * s + dz * c) * c, a }; }; // cos(a): perde a parte que vai contra a parede
  for (const a of PASSOS) {
    const e = gira(a), d = gira(-a), le = livre(e.x, e.z), ld = livre(d.x, d.z);
    if (le && ld) return null; // saída igual dos dois lados: está de frente
    if (le) return e; if (ld) return d;
  }
  return null;
}
