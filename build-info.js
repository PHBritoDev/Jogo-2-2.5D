// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 534;
export const BUILD = 'mod534-demonio-do-ato';
export const DESCRIPTION = 'Mod 534: cada ato usa só o seu demônio (I o 1, II o 2, III o 3, IV o 4) e do Ato V em diante aparecem todos.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
