// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 533;
export const BUILD = 'mod533-via-e-feira';
export const DESCRIPTION = 'Mod 533: feira do Coliseu, escola, túmulos, mesa do jantar e árvores da estrada do Ato V modelados de verdade.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
