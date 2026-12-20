// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 452;
export const BUILD = 'mod452-o-guardador';
export const DESCRIPTION = 'Mod 452: o fim do deserto refeito. O Guardador é uma estátua nova com um olho que segue o herói, os devedores de pedra formam a avenida até ela, a Boca da Raiz são duas mãos e a abertura do portal toma a tela.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
