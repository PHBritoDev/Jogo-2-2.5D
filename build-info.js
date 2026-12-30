// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 514;
export const BUILD = 'mod514-meteoro';
export const DESCRIPTION = 'Mod 514: VHAZRAEL volta a usar a ultimate, uma vez por luta, abaixo de metade da vida; o campo anoitece e o meteoro explode em volume.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
