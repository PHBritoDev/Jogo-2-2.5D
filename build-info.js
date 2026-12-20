// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 453;
export const BUILD = 'mod453-mapa-cartoes-capim';
export const DESCRIPTION = 'Mod 453: mapa novo em tela cheia, com regiões, zoom e viagem pelos abrigos; cartões de batalha com os retratos atuais dos Bispos e da Ganância; capim macio no lugar do pontiagudo; pausa redesenhada.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
