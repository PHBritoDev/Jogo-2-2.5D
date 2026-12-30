// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 521;
export const BUILD = 'mod521-pedras';
export const DESCRIPTION = 'Mod 521: na fuga de Cinzária, as pedras do vulcão são rochas de verdade, com rastro de fogo e explosão.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
