// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 548;
export const BUILD = 'mod548-luas';
export const DESCRIPTION = 'Mod 548: golpes gigantes para todos, um corte de energia por espada e por inimigo, alcance maior e inimigos que desviam dos poderes.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
