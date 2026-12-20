// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 459;
export const BUILD = 'mod459-poderes-dos-bispos';
export const DESCRIPTION = 'Mod 459: poderes dos Bispos 1 e 2 refeitos com luz, fogo e chão rachado no lugar de fumaça e tubos; onda do giro do Bispo 3 em labaredas; ultimate do Bispo 2 sem travar.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
