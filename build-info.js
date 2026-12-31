// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 563;
export const BUILD = 'mod563-forma-final';
export const DESCRIPTION = 'Mod 563: forma final do protagonista com corpo, armadura e capa novos, pano com física e cena de evolução com quatro correntes, uma para cada Bispo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
