// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 552;
export const BUILD = 'mod552-raros';
export const DESCRIPTION = 'Mod 552: três cavalos raros em missões secundárias muito difíceis, com corrida e doma, e a doma também no cavalo solto da história.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
