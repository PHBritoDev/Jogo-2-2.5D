// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 484;
export const BUILD = 'mod484-abertura-filme';
export const DESCRIPTION = 'Mod 484: a abertura virou um filme gravado, com batalha nova dos quatro Bispos e da Ganância; toca em computador e celular fortes, e os aparelhos fracos ficam com uma imagem leve.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
