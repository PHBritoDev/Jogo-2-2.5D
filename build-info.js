// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 408;
export const BUILD = 'mod408-ato1-rochas-esgoto';
export const DESCRIPTION = 'Mod 408: Ato I "O Pão" (falas e cenas novas) e a bolha cinza da entrada do esgoto virou afloramento de rocha musgosa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
