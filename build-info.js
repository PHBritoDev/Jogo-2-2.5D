// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 489;
export const BUILD = 'mod489-rio';
export const DESCRIPTION = 'Mod 489: o rio de Eldória não prende mais quem cai na água, e a seta da missão leva até a ponte.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
