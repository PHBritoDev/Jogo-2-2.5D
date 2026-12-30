// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 549;
export const BUILD = 'mod549-florada';
export const DESCRIPTION = 'Mod 549: duelo da Mestra valendo a espada Florada, combos especiais no ar (broca, roda e pisão) e marcas de perigo de energia no chão.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
