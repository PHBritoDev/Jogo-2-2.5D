// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 550;
export const BUILD = 'mod550-relicario';
export const DESCRIPTION = 'Mod 550: loja refeita por inteiro (cenário pintado, prateleira e ficha), encomendas para aceitar ou recusar e plantas para colher no mapa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
