// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 524;
export const BUILD = 'mod524-mira';
export const DESCRIPTION = 'Mod 524: a Mira luta de verdade com duas espadas de sangue, três poderes e a Lua de Sangue; o Guardião chama demônios.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
