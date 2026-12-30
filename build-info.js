// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 523;
export const BUILD = 'mod523-parado';
export const DESCRIPTION = 'Mod 523: VORGAZHEK, ZAR\'KHAEL e a Ganância ficam parados respirando; antes o começo de um golpe repetia sem parar.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
