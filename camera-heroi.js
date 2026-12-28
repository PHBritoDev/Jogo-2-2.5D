/**
 * Mod 491 — nos poderes que vêm do céu (estrelas, fênix, dragão) a câmera olha para cima. Com parede atrás, ou com dois
 * poderes juntos, ela subia tanto que o herói saía por baixo da tela. Aqui a mira sobe só até onde o herói ainda aparece.
 */
export const HEROI_NO_QUADRO = .8; // fração da metade de baixo da tela onde ficam os joelhos do herói, no máximo
export function miraComHeroi(miraY, cam, mira, heroi, fov) {
  const dh = Math.hypot(heroi.x - cam.x, heroi.z - cam.z), dm = Math.hypot(mira.x - cam.x, mira.z - cam.z);
  if (dh < .5 || dm < .5) return miraY;
  const meia = Math.atan(Math.tan(fov * Math.PI / 360) * HEROI_NO_QUADRO), alvo = Math.min(1.4, Math.atan2(heroi.y + .4 - cam.y, dh) + meia);
  return Math.min(miraY, cam.y + Math.tan(alvo) * dm);
}
