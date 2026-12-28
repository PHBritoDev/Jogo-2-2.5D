/**
 * Mod 473 — distância até uma trilha, rio ou estrada sem varrer a linha inteira.
 * O carregamento calculava isso milhões de vezes (relevo, mata, grama): eram 3 dos 7 s em que a tela ficava parada.
 * Cada trecho guarda a sua caixa; o que não pode ganhar do melhor já achado é pulado. O resultado é o mesmo da conta completa.
 */
const FOLGA = 1 - 1e-9; // a caixa é arredondada para menos: nunca pula um trecho que empataria
export function preparaLinha(points) {
  const n = Math.max(0, points.length - 1), S = new Float64Array(n * 9); let X0 = Infinity, X1 = -Infinity, Z0 = Infinity, Z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const a = points[i], b = points[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], k = i * 9;
    S[k] = a[0]; S[k + 1] = a[1]; S[k + 2] = dx; S[k + 3] = dz; S[k + 4] = dx * dx + dz * dz;
    S[k + 5] = Math.min(a[0], b[0]); S[k + 6] = Math.max(a[0], b[0]); S[k + 7] = Math.min(a[1], b[1]); S[k + 8] = Math.max(a[1], b[1]);
    X0 = Math.min(X0, S[k + 5]); X1 = Math.max(X1, S[k + 6]); Z0 = Math.min(Z0, S[k + 7]); Z1 = Math.max(Z1, S[k + 8]);
  }
  /** Distância até a linha. Com `ate`, devolve Infinity quando ela com certeza está mais longe que isso. */
  function distancia(x, z, ate = Infinity) {
    let u = x < X0 ? X0 - x : x > X1 ? x - X1 : 0, v = z < Z0 ? Z0 - z : z > Z1 ? z - Z1 : 0;
    if (ate !== Infinity && (u * u + v * v) * FOLGA > ate * ate) return Infinity;
    let best = Infinity;
    for (let k = 0; k < S.length; k += 9) {
      u = x < S[k + 5] ? S[k + 5] - x : x > S[k + 6] ? x - S[k + 6] : 0; v = z < S[k + 7] ? S[k + 7] - z : z > S[k + 8] ? z - S[k + 8] : 0;
      if ((u * u + v * v) * FOLGA > best) continue;
      const ax = S[k], az = S[k + 1], dx = S[k + 2], dz = S[k + 3], len = S[k + 4];
      let t = len > 0 ? ((x - ax) * dx + (z - az) * dz) / len : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - (ax + dx * t), oz = z - (az + dz * t), d = ox * ox + oz * oz; if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  /** Distância, trecho mais perto e quanto da linha já passou ali (`cum` = comprimento somado até cada ponto). */
  function projeta(x, z, cum) {
    let best = Infinity, s = 0, bi = 0;
    for (let i = 0, k = 0; i < n; i++, k += 9) {
      const u = x < S[k + 5] ? S[k + 5] - x : x > S[k + 6] ? x - S[k + 6] : 0, v = z < S[k + 7] ? S[k + 7] - z : z > S[k + 8] ? z - S[k + 8] : 0;
      if ((u * u + v * v) * FOLGA > best) continue;
      const ax = S[k], az = S[k + 1], dx = S[k + 2], dz = S[k + 3], len = S[k + 4];
      let t = len > 0 ? ((x - ax) * dx + (z - az) * dz) / len : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - (ax + dx * t), oz = z - (az + dz * t), d = ox * ox + oz * oz; if (d < best) { best = d; bi = i; s = cum[i] + Math.sqrt(len) * t; }
    }
    return { d: Math.sqrt(best), s, i: bi };
  }
  return { distancia, projeta };
}
const guardadas = new WeakMap();
/** A linha preparada de uma lista de pontos fixa (as trilhas e estradas não mudam depois de criadas). */
export function linhaDe(points) { let l = guardadas.get(points); if (!l) guardadas.set(points, l = preparaLinha(points)); return l; }
