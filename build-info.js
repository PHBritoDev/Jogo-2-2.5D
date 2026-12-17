// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 434;
export const BUILD = 'mod434-combate-aereo';
export const DESCRIPTION = 'Mod 434: combo aéreo com 3 cortes diferentes e herói que se move no ar; inimigo dá um tranco a cada golpe que entra.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
