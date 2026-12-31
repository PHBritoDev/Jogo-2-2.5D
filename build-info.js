// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 562;
export const BUILD = 'mod562-rio-rachado-e-fim-medido';
export const DESCRIPTION = 'Mod 562: barro rachado e capim seco no rio do Ato VI, ruína e casas que abrem para mostrar o herói, bússola certa na travessia voando, revanche dos quatro Bispos mais curta e Campeão de Ouro menos mortal.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
