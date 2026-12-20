// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 460;
export const BUILD = 'mod460-caverna-e-abrigos';
export const DESCRIPTION = 'Mod 460: a missão do Ato I acontece na caverna da escada gigante, com o celeiro de ouro, a prisão e o Guardião na ilha do alto; um ponto de renascer por cidade, com base firme e viagem pelo mapa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
