// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 525;
export const BUILD = 'mod525-cortes';
export const DESCRIPTION = 'Mod 525: cortes e garras em arco com ponta fina em todos os inimigos, raios sem listra, Demônio 1 sem garra postiça e Demônios 2 a 4 visíveis à sombra.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
