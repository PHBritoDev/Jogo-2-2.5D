// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 446;
export const BUILD = 'mod446-o-pao-da-lira';
export const DESCRIPTION = 'Mod 446: abertura jogável com a Lira, falas novas do prólogo e do Ato I, missões da vila com motivo, o Edrik no celeiro e câmera das conversas corrigida.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
