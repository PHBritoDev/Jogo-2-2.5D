// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 462;
export const BUILD = 'mod462-castelo-vulcao-luta';
export const DESCRIPTION = 'Mod 462: primeira luta sem travar, castelo de Invernália firme no chão e caverna do vulcão sem objetos soltos nem lugares que se atravessa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
