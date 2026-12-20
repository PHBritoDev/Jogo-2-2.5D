// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 454;
export const BUILD = 'mod454-dimensoes-bichos';
export const DESCRIPTION = 'Mod 454: caverna de gelo, dimensão distorcida, torre e estalagem refeitas; pássaros, borboletas, gafanhotos e lagartos em cada região do mapa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
