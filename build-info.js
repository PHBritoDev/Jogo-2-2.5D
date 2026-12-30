// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 543;
export const BUILD = 'mod543-falas-da-estrada';
export const DESCRIPTION = 'Mod 543: conversas com o cavalo no Ato III e texto da Galáxia 1 sem a história antiga da irmã.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
