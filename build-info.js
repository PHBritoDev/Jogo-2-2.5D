// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 495;
export const BUILD = 'mod495-equilibrio';
export const DESCRIPTION = 'Mod 495: o bando pesa mais a partir do Ato III, os Bispos recuperam vida quando o herói cai e a seta mostra o inimigo que ficou longe.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
