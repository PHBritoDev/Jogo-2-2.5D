// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 537;
export const BUILD = 'mod537-estrada-rio-e-deserto';
export const DESCRIPTION = 'Mod 537: estrada da torre, rio seco e deserto da Ganância modelados de verdade, com pinheiros, acácia e palmeiras.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
