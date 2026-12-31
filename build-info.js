// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 577;
export const BUILD = 'mod577-jogo-mais-leve';
export const DESCRIPTION = 'Mod 577: jogo mais leve em todo aparelho sem mudar a imagem — tela que não se repinta à toa, peças paradas desenhadas juntas, modelos de longe com menos triângulos e nitidez que se ajusta também no Alto e no Máximo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
