// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 554;
export const BUILD = 'mod554-quatro';
export const DESCRIPTION = 'Mod 554: os quatro Bispos em seguida, com 25% de vida entre eles; quem cai recomeça do primeiro.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
