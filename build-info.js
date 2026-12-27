// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 484;
export const BUILD = 'mod484-abertura-viva';
export const DESCRIPTION = 'Mod 484: a abertura virou uma tela de título viva, com a Ganância e os quatro Bispos se mexendo e a música em volta contínua.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
