// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 491;
export const BUILD = 'mod491-camera';
export const DESCRIPTION = 'Mod 491: quem fica preso entre pedras se solta, e o herói não some da tela durante as magias que vêm do céu.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
