// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 539;
export const BUILD = 'mod539-entrada';
export const DESCRIPTION = 'Mod 539: primeira tela sem congelar, Bispos sem deformar e tela da Galáxia 1 com arte própria.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
