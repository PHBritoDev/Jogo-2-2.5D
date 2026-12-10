/**
 * Mod 412 — Prólogo jogável (BIBLIA.md, seção 5): Eldória à noite. Os Cobradores levam a Lira como garantia da dívida
 * do pão. O herói luta de verdade contra os três Cobradores da rua; o chefe espera com a Lira na saída da vila.
 * Quando o último cai, o herói corre atrás dela e leva o golpe final pelas costas. Tudo escurece e o céu começa.
 * A luta não mata antes da hora (vida mínima 1) e tem tempo-limite: o herói não pode vencer esta noite.
 */
export const NIGHT_FIGHT = Object.freeze({
  hour: 23.2,
  hero: { x: -9.6, z: -40.2, yaw: Math.PI * .92 },
  lira: { x: -6.8, z: -31.4 },
  chief: { x: -6.1, z: -30.6 },
  exit: [[-6.8, -31.4], [-4.2, -30.4], [-1.6, -29.4]],
  foes: [[-9.2, -35.6], [-11.2, -37.4], [-7.4, -37.2]],
  limit: 95,
  minHp: 1
});

export const NIGHT_INTRO = Object.freeze([
  { who: 'Lira', text: 'Solta! Solta, eu não fiz nada!' },
  { who: 'Cobrador', text: 'A dívida do pão da sua casa venceu. Você é a garantia.' },
  { who: 'heroi', text: 'Larga a minha irmã!' },
  { who: 'Cobrador', text: 'Então paga. Não tem? Então sai da frente.' }
]);

export const NIGHT_LAST = Object.freeze([
  { who: 'Lira', text: 'Irmão! Atrás de você!' },
  { who: 'heroi', text: 'Corre, Lira! Corre!' }
]);

/** Linhas que o Cobrador grita conforme a luta avança (0 = começo; n = Cobradores no chão). */
export function nightBark(down) {
  return ['Segura ele! O Bispo paga por cabeça.', 'Ele ainda está de pé…', 'Esse aí não sabe a hora de deitar.'][down] || '';
}

/** Posição do grupo (chefe + Lira) arrastando a menina até a saída; t em segundos, devagar e com pausas. */
export function dragAlong(path, t, speed = .35) {
  let d = Math.max(0, t) * speed;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1], L = Math.hypot(bx - ax, bz - az);
    if (d <= L) { const k = d / L; return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, yaw: Math.atan2(bx - ax, bz - az), moving: true }; }
    d -= L;
  }
  const n = path.length, [ax, az] = path[n - 2], [bx, bz] = path[n - 1];
  return { x: bx, z: bz, yaw: Math.atan2(bx - ax, bz - az), moving: false };
}

/** Linhas trocam 'heroi' pelo nome escolhido (no prólogo ainda não há nome: fica "Você"). */
export function nightPages(lines, heroName) {
  return lines.map(l => ({ who: l.who === 'heroi' ? (heroName || 'Você') : l.who, text: l.text }));
}
