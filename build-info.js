// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 433;
export const BUILD = 'mod433-queda-morte';
export const DESCRIPTION = 'Mod 433: câmera acompanha a queda em todo o jogo e morte com tela própria (VOCÊ CAIU / DERROTADO); sequência de golpes não trava mais ninguém (postura do herói, respiro após 3 acertos, armadura curta do inimigo após 4 cambaleios).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
