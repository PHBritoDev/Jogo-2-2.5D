// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 427;
export const BUILD = 'mod427-fundacao';
export const DESCRIPTION = 'Mod 427: sem primeira pessoa (o botão de câmera alterna perto/longe), sem casaco e sem penalidade de frio em Invernália, dash no Q (ultimate no 4 e no V) e a crosta de Cinzária engolida segue o relevo (o herói não afunda mais no magma atrás do vulcão).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
