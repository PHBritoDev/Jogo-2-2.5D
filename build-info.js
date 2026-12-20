// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 461;
export const BUILD = 'mod461-montanhas-ato1';
export const DESCRIPTION = 'Mod 461: montanhas do Ato I sem frestas, com grama e rocha de verdade, e os objetos que flutuavam assentados no chão.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
