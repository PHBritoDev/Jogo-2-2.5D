// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 405;
export const BUILD = 'mod405-sem-abismo-cinzaria';
export const DESCRIPTION = 'Mod 405: o rombo escuro com borda vermelha no chão de Cinzária (o abismo do buraco negro) saiu.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
