// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 511;
export const BUILD = 'mod511-cerco';
export const DESCRIPTION = 'Mod 511: a magia 1 sai com um toque só: as espadas descem, partem todas juntas e o lugar explode. A câmera não encosta mais na nuca do herói perto de barraca e casa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
