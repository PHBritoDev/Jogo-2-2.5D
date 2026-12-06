/** A7 — oclusão de projétil em parede fina.
 * Amostra a cada 8 mm. Um teste só no ponto final deixa o tiro pular uma parede de 1 cm
 * e acertar quem está atrás. A locomoção da esquadra continua no cache grosso (25 cm);
 * esta função precisa de um `blocked` exato, senão a primeira amostra livre da célula
 * esconde a parede.
 *
 * Custo: um passo de 0,5 m faz ~60 consultas. `blocked` no jogo varre obstáculos em JS;
 * isso fica na casa de dezenas de milhares de testes por projétil por quadro, não um
 * raycast de GPU. Não adiciona luz nem draw call.
 */
export const PROJECTILE_WALL_SAMPLE_STEP = 0.008;

/** Fração livre ao longo do segmento, ou null se não há parede. 0 = já nasceu bloqueado. */
export function projectileWallFraction(ax, az, bx, bz, blocked) {
  const dx = bx - ax, dz = bz - az, distance = Math.hypot(dx, dz);
  const steps = Math.max(1, Math.ceil(distance / PROJECTILE_WALL_SAMPLE_STEP));
  if (blocked(ax, az)) return 0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (blocked(ax + dx * t, az + dz * t)) return (i - 1) / steps;
  }
  return null;
}
